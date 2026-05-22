import re
from urllib.parse import urlparse

# Common URL Shortening Services
SHORTENERS = {
    'bit.ly', 'tinyurl.com', 't.co', 'goo.gl', 'rebrand.ly', 'ow.ly', 
    'is.gd', 'buff.ly', 'adf.ly', 'bit.do', 'lnkd.in', 'db.tt', 'qr.ae'
}

# Suspicious TLDs widely used in phishing attacks
SUSPICIOUS_TLDS = {
    'xyz', 'top', 'club', 'info', 'work', 'click', 'support', 'live', 
    'gq', 'cf', 'tk', 'ml', 'ga', 'bid', 'country', 'stream', 'download'
}

# Sensitive keywords indicating credential harvesting or social engineering
SENSITIVE_KEYWORDS = [
    'login', 'signin', 'secure', 'verify', 'update', 'bank', 'account', 
    'paypal', 'ebay', 'amazon', 'netflix', 'wallet', 'crypto', 'billing'
]

def extract_url_features(url: str) -> dict:
    """
    Extracts high-fidelity lexical and structural features from a URL.
    Returns a dictionary of features and risk metrics.
    """
    features = {}
    
    # Ensure protocol is present for proper urlparse execution
    original_url = url
    if not url.startswith(('http://', 'https://')):
        url = 'http://' + url
        
    try:
        parsed = urlparse(url)
        hostname = parsed.hostname or ''
        path = parsed.path or ''
        query = parsed.query or ''
    except Exception:
        hostname = ''
        path = ''
        query = ''
        
    # Lexical features
    features['url_length'] = len(original_url)
    features['hostname_length'] = len(hostname)
    features['dot_count'] = original_url.count('.')
    features['hyphen_count'] = original_url.count('-')
    features['underline_count'] = original_url.count('_')
    features['slash_count'] = original_url.count('/')
    features['question_count'] = original_url.count('?')
    features['equal_count'] = original_url.count('=')
    features['at_count'] = original_url.count('@')
    features['double_slash_count'] = original_url.count('//')
    
    # Security patterns
    # 1. IP Address usage in Hostname
    ip_pattern = r'^(?:[0-9]{1,3}\.){3}[0-9]{1,3}$'
    features['has_ip_hostname'] = int(bool(re.match(ip_pattern, hostname)))
    
    # 2. HTTP vs HTTPS (if protocol specified in original, else default to HTTPS risk)
    features['is_https'] = int(original_url.lower().startswith('https://'))
    
    # 3. URL Shortener detection
    features['is_shortened'] = int(hostname.lower() in SHORTENERS)
    
    # 4. Suspicious TLD detection
    tld = hostname.split('.')[-1].lower() if '.' in hostname else ''
    features['suspicious_tld'] = int(tld in SUSPICIOUS_TLDS)
    
    # 5. Sensitive Keywords presence
    keyword_count = sum(int(kw in original_url.lower()) for kw in SENSITIVE_KEYWORDS)
    features['sensitive_keyword_count'] = keyword_count
    
    # 6. Subdomain count
    subdomains = hostname.split('.')
    # Subtract 2 for domain + TLD (e.g. www.google.com -> 3 items -> 1 subdomain)
    features['subdomain_count'] = max(0, len(subdomains) - 2) if len(subdomains) > 2 else 0

    # Risk Scoring Engine (Static Heuristics for direct threat scoring)
    risk_score = 0.0
    threats = []
    
    if features['url_length'] > 75:
        risk_score += 0.15
        threats.append("Abnormally long URL length")
    if features['dot_count'] >= 4:
        risk_score += 0.20
        threats.append("High subdomain or dot count")
    if features['has_ip_hostname']:
        risk_score += 0.40
        threats.append("Uses raw IP address instead of domain")
    if not features['is_https'] and original_url.startswith(('http://', 'https://')):
        risk_score += 0.15
        threats.append("Insecure HTTP protocol")
    if features['is_shortened']:
        risk_score += 0.35
        threats.append("Uses known URL shortening redirection service")
    if features['suspicious_tld']:
        risk_score += 0.25
        threats.append(f"Uses highly suspicious TLD (. {tld})")
    if features['sensitive_keyword_count'] > 0:
        risk_score += min(0.30, features['sensitive_keyword_count'] * 0.15)
        threats.append("Contains phishing/harvesting target keywords")
    if features['at_count'] > 0:
        risk_score += 0.30
        threats.append("Contains '@' character (obfuscated authority)")
        
    features['risk_score'] = min(1.0, risk_score)
    features['threats'] = threats
    
    return features

if __name__ == "__main__":
    test_urls = [
        "https://www.paypal.com-secure-login-portal.xyz/login.php?user=verify",
        "http://192.168.1.105/bank/update.html",
        "https://bit.ly/3x8FD2",
        "https://github.com/google/jax"
    ]
    
    for u in test_urls:
        print(f"\nURL: {u}")
        feat = extract_url_features(u)
        print(f"Risk Score: {feat['risk_score']:.2f}")
        print(f"Threats: {feat['threats']}")
