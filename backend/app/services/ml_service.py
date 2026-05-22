import os
import joblib
import logging
from typing import Dict, Any, List, Tuple
from datetime import datetime
from urllib.parse import urlparse
import re

# Local imports
from app.config import settings

logger = logging.getLogger("MLService")

# Locate static models path inside container/local backend app
BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MODEL_DIR = os.path.join(BASE_DIR, "static_models")

# ----------------------------------------------------
# 1. LOCAL SELF-CONTAINED NLP & URL EXTRACTORS
# ----------------------------------------------------

STOPWORDS = {"i", "me", "my", "myself", "we", "our", "ours", "ourselves", "you", "your", "yours", "he", "him", "his", "she", "her", "it", "its", "they", "them", "what", "which", "who", "whom", "this", "that", "am", "is", "are", "was", "were", "be", "been", "being", "have", "has", "had", "a", "an", "the", "and", "but", "if", "or", "because", "as", "until", "of", "at", "by", "for", "with", "about", "against", "between", "into", "through", "to", "from", "in", "out", "on", "off", "over", "then", "once", "here", "there", "when", "where", "why", "how", "all", "any", "both", "each", "few", "more", "other", "some", "such", "no", "nor", "not", "only", "own", "same", "so", "than", "too", "very", "can", "will", "just", "should", "now"}

def clean_text_local(text: str) -> str:
    """Self-contained NLP preprocessing to avoid cross-directory requirements."""
    if not text or not isinstance(text, str):
        return ""
    text = re.sub(r'^(Subject|From|To|Cc|Bcc|Date|Reply-To):.*$', '', text, flags=re.MULTILINE | re.IGNORECASE)
    text = re.sub(r'<[^>]+>', ' ', text)
    text = text.lower()
    text = re.sub(r'https?://\S+|www\.\S+', ' httpaddr ', text)
    text = re.sub(r'\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b', ' emailaddr ', text)
    text = re.sub(r'\d+', ' ', text)
    text = re.sub(r'[^\w\s]', ' ', text)
    tokens = text.split()
    cleaned = [t for t in tokens if t not in STOPWORDS and len(t) > 1]
    return " ".join(cleaned)

SHORTENERS = {'bit.ly', 'tinyurl.com', 't.co', 'goo.gl', 'rebrand.ly', 'ow.ly', 'is.gd'}
SUSPICIOUS_TLDS = {'xyz', 'top', 'club', 'info', 'work', 'click', 'support', 'live', 'cf', 'gq', 'tk'}
SENSITIVE_KEYWORDS = ['login', 'signin', 'secure', 'verify', 'update', 'bank', 'account', 'paypal', 'ebay', 'amazon', 'crypto', 'wallet']

def extract_url_features_local(url: str) -> dict:
    """Self-contained URL lexical feature engineering extraction."""
    original_url = url
    if not url.startswith(('http://', 'https://')):
        url = 'http://' + url
    try:
        parsed = urlparse(url)
        hostname = parsed.hostname or ''
        path = parsed.path or ''
    except Exception:
        hostname = ''
        path = ''
        
    feat = {}
    feat['url_length'] = len(original_url)
    feat['hostname_length'] = len(hostname)
    feat['dot_count'] = original_url.count('.')
    feat['hyphen_count'] = original_url.count('-')
    feat['underline_count'] = original_url.count('_')
    feat['slash_count'] = original_url.count('/')
    feat['question_count'] = original_url.count('?')
    feat['equal_count'] = original_url.count('=')
    feat['at_count'] = original_url.count('@')
    feat['double_slash_count'] = original_url.count('//')
    
    ip_pattern = r'^(?:[0-9]{1,3}\.){3}[0-9]{1,3}$'
    feat['has_ip_hostname'] = int(bool(re.match(ip_pattern, hostname)))
    feat['is_https'] = int(original_url.lower().startswith('https://'))
    feat['is_shortened'] = int(hostname.lower() in SHORTENERS)
    
    tld = hostname.split('.')[-1].lower() if '.' in hostname else ''
    feat['suspicious_tld'] = int(tld in SUSPICIOUS_TLDS)
    
    kw_count = sum(int(kw in original_url.lower()) for kw in SENSITIVE_KEYWORDS)
    feat['sensitive_keyword_count'] = kw_count
    
    subdomains = hostname.split('.')
    feat['subdomain_count'] = max(0, len(subdomains) - 2) if len(subdomains) > 2 else 0
    
    # Simple static heuristic fallback score
    risk = 0.0
    threats = []
    if feat['url_length'] > 75:
        risk += 0.15
        threats.append("Abnormally long URL length")
    if feat['dot_count'] >= 4:
        risk += 0.20
        threats.append("High subdomain or dot count")
    if feat['has_ip_hostname']:
        risk += 0.40
        threats.append("Uses raw IP address instead of domain")
    if not feat['is_https'] and original_url.startswith(('http://', 'https://')):
        risk += 0.15
        threats.append("Insecure HTTP protocol")
    if feat['is_shortened']:
        risk += 0.35
        threats.append("Uses known URL shortening redirection service")
    if feat['suspicious_tld']:
        risk += 0.25
        threats.append(f"Uses highly suspicious TLD (. {tld})")
    if feat['sensitive_keyword_count'] > 0:
        risk += min(0.30, feat['sensitive_keyword_count'] * 0.15)
        threats.append("Contains phishing/harvesting target keywords")
    if feat['at_count'] > 0:
        risk += 0.30
        threats.append("Contains '@' character (obfuscated authority)")
        
    feat['risk_score'] = min(1.0, risk)
    feat['threats'] = threats
    return feat

# ----------------------------------------------------
# 2. MACHINE LEARNING ENGINE SERVICE WRAPPER
# ----------------------------------------------------

class MachineLearningInferenceService:
    def __init__(self):
        self.text_model = None
        self.url_model = None
        self.load_models()

    def load_models(self):
        """Loads Scikit-learn pipelines with dynamic fallback support."""
        text_model_path = os.path.join(MODEL_DIR, "social_engineering_text_model.joblib")
        url_model_path = os.path.join(MODEL_DIR, "social_engineering_url_model.joblib")
        
        try:
            if os.path.exists(text_model_path):
                self.text_model = joblib.load(text_model_path)
                logger.info("Social engineering text model loaded successfully.")
            else:
                logger.warning("Text classification model not found. Running static heuristics engine.")
                
            if os.path.exists(url_model_path):
                self.url_model = joblib.load(url_model_path)
                logger.info("URL threat classification model loaded successfully.")
            else:
                logger.warning("URL classification model not found. Running static heuristics engine.")
        except Exception as e:
            logger.error(f"Failed to load joblib machine learning model artifacts: {e}")

    def analyze_email(self, text: str) -> Tuple[str, float, List[str], Dict[str, Any]]:
        """Analyzes email text for phishing content using loaded models or rule engine."""
        cleaned = clean_text_local(text)
        threats = []
        
        # Look for priority social engineering keywords
        urgency_words = ["urgent", "verify", "suspend", "action required", "billing", "immediate", "inheritance", "password", "bank", "routing"]
        matched_keywords = [w for w in urgency_words if w in text.lower()]
        if matched_keywords:
            threats.append(f"Identified priority threat urgency keywords: {matched_keywords}")
            
        if "httpaddr" in cleaned:
            threats.append("Contains hyperlinked external HTTP/HTTPS addresses")
        if "emailaddr" in cleaned:
            threats.append("Contains obfuscated email domains")
            
        # Model Inference
        if self.text_model:
            try:
                pred = self.text_model.predict([cleaned])[0]
                prob = self.text_model.predict_proba([cleaned])[0][1]
                confidence = float(prob)
                
                # Dynamic labels
                if confidence > 0.75:
                    result = "malicious"
                    threats.append("Model classification indicates high phishing probability")
                elif confidence > 0.40:
                    result = "suspicious"
                    threats.append("Model classification flags potential social engineering threat")
                else:
                    result = "safe"
            except Exception as e:
                logger.error(f"Text model inference failure, running fallback rule engine: {e}")
                result, confidence = self._rule_engine_text(text, threats)
        else:
            result, confidence = self._rule_engine_text(text, threats)
            
        features = {
            "cleaned_token_length": len(cleaned.split()),
            "matched_keywords": matched_keywords,
            "raw_text_length": len(text)
        }
        
        return result, confidence, threats, features

    def analyze_url(self, url: str) -> Tuple[str, float, List[str], Dict[str, Any]]:
        """Analyzes URLs using statistical model features and local lexical rules."""
        feat = extract_url_features_local(url)
        threats = feat['threats'].copy()
        
        # Build numerical feature vector for the model
        vec = [
            feat['url_length'],
            feat['hostname_length'],
            feat['dot_count'],
            feat['hyphen_count'],
            feat['underline_count'],
            feat['slash_count'],
            feat['question_count'],
            feat['equal_count'],
            feat['at_count'],
            feat['double_slash_count'],
            feat['has_ip_hostname'],
            feat['is_https'],
            feat['is_shortened'],
            feat['suspicious_tld'],
            feat['sensitive_keyword_count'],
            feat['subdomain_count']
        ]
        
        confidence = feat['risk_score']
        
        if self.url_model:
            try:
                pred = self.url_model.predict([vec])[0]
                prob = self.url_model.predict_proba([vec])[0][1]
                confidence = float(prob)
                
                if confidence > 0.75:
                    result = "malicious"
                    threats.append("Random Forest URL model classifies signature as highly malicious")
                elif confidence > 0.40:
                    result = "suspicious"
                    threats.append("Random Forest URL model flags suspicious lexical domain structures")
                else:
                    result = "safe"
            except Exception as e:
                logger.error(f"URL model inference failure, running lexical rule engine: {e}")
                result = "malicious" if confidence > 0.70 else ("suspicious" if confidence > 0.35 else "safe")
        else:
            result = "malicious" if confidence > 0.70 else ("suspicious" if confidence > 0.35 else "safe")
            
        return result, confidence, threats, feat

    def analyze_message(self, text: str) -> Tuple[str, float, List[str], Dict[str, Any]]:
        """Analyzes SMS/Chat messages using local preprocessor and Scikit models."""
        cleaned = clean_text_local(text)
        threats = []
        
        # Chat-specific heuristics
        sms_keywords = ["prize", "won", "gift card", "verify", "urgent", "link", "bank", "mobile bank", "refund", "claim"]
        matched = [w for w in sms_keywords if w in text.lower()]
        
        if matched:
            threats.append(f"SMS contains spam/scam keyword indicators: {matched}")
            
        if self.text_model:
            try:
                pred = self.text_model.predict([cleaned])[0]
                prob = self.text_model.predict_proba([cleaned])[0][1]
                confidence = float(prob)
                
                if confidence > 0.70:
                    result = "malicious"
                    threats.append("NLP Model flags text body as active chat scam attempt")
                elif confidence > 0.35:
                    result = "suspicious"
                    threats.append("NLP Model flags suspicious text indicators")
                else:
                    result = "safe"
            except Exception as e:
                logger.error(f"SMS model inference failure: {e}")
                result, confidence = self._rule_engine_sms(text, threats)
        else:
            result, confidence = self._rule_engine_sms(text, threats)
            
        features = {
            "cleaned_token_length": len(cleaned.split()),
            "matched_keywords": matched,
            "raw_text_length": len(text)
        }
        
        return result, confidence, threats, features

    def _rule_engine_text(self, text: str, threats: List[str]) -> Tuple[str, float]:
        """High-fidelity heuristics rule engine fallback for emails."""
        score = 0.0
        txt = text.lower()
        
        if "verify" in txt or "login" in txt or "signin" in txt:
            score += 0.25
        if "urgent" in txt or "immediate" in txt or "action required" in txt:
            score += 0.30
        if "bank" in txt or "routing" in txt or "routing number" in txt or "credit card" in txt:
            score += 0.25
        if "won" in txt or "lottery" in txt or "prize" in txt or "cash" in txt:
            score += 0.35
            
        confidence = min(1.0, score)
        result = "malicious" if confidence > 0.70 else ("suspicious" if confidence > 0.35 else "safe")
        if result != "safe":
            threats.append("Rule Heuristics engine detects phishing patterns")
        return result, confidence

    def _rule_engine_sms(self, text: str, threats: List[str]) -> Tuple[str, float]:
        """High-fidelity heuristics rule engine fallback for chat messages."""
        score = 0.0
        txt = text.lower()
        
        if "prize" in txt or "won" in txt or "gift card" in txt or "free" in txt:
            score += 0.40
        if "click here" in txt or "visit" in txt or "http" in txt:
            score += 0.30
        if "verify" in txt or "suspend" in txt or "urgent" in txt:
            score += 0.25
            
        confidence = min(1.0, score)
        result = "malicious" if confidence > 0.65 else ("suspicious" if confidence > 0.30 else "safe")
        if result != "safe":
            threats.append("Rule Heuristics engine flags potential chat scam activity")
        return result, confidence

# Global Instance
ml_service = MachineLearningInferenceService()
