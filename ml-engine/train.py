import os
import joblib
import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.ensemble import RandomForestClassifier
from sklearn.naive_bayes import MultinomialNB
from sklearn.pipeline import Pipeline
from sklearn.model_selection import train_test_split
from sklearn.metrics import classification_report, accuracy_score, confusion_matrix

# Import our custom NLP cleaner
from prep import clean_text
# Import our custom URL feature extractor
from url_features import extract_url_features

# Ensure output model directory exists
os.makedirs("models", exist_ok=True)
os.makedirs("../backend/app/static_models", exist_ok=True)

# ----------------------------------------------------
# 1. GENERATE HIGH-FIDELITY BENCHMARK DATASET
# ----------------------------------------------------

# Phishing and Spam/Scam Email & Message Text Data
TEXT_DATA = [
    # Phishing (Label: 1)
    ("URGENT: Verify your bank account login details now! Suspicious transactions detected.", 1),
    ("Dear customer, your Amazon account has been suspended. Click here to reactive billing credentials.", 1),
    ("You have won a lottery ticket prize of $1,000,000! Reply with your social security number and details.", 1),
    ("Verify your Netflix password immediately to avoid cancellation of your subscription service.", 1),
    ("Official security update from Microsoft support team. Download this attachment to patch your operating system.", 1),
    ("Inheritance offer: Dr. Bakare Tunde needs your banking routing number to transfer $10M from bank vault.", 1),
    ("Your invoice #8382 is overdue. Please click the link to verify invoice details and complete transaction.", 1),
    ("Log in to your cryptocurrency wallet using this recovery seed phrase to prevent digital asset locking.", 1),
    ("Congratulations! You are selected for a work from home job earning $500 per hour. Send bank details.", 1),
    ("Your credit card statement shows fraudulent charges. Reset password on this portal immediately.", 1),
    
    # Benign Communication (Label: 0)
    ("Hey, are we still meeting today at 3 PM for the project synchronization meeting?", 0),
    ("Here is the monthly report for the Q1 financial review. Let me know if you have any questions.", 0),
    ("Hi Mom, I will be coming home for dinner tonight around 7 PM. See you soon!", 0),
    ("Please review the pull request on GitHub. Added the new dashboard cards and websocket alerting tests.", 0),
    ("Your subscription renewal receipt is attached. Thanks for choosing our software team.", 0),
    ("Can you send me the slide deck for tomorrow's security architecture review?", 0),
    ("The team dinner has been scheduled at the Italian restaurant on Friday. Hope you can make it.", 0),
    ("Hi, just wanted to check if you had time to review the resume bullet points we discussed.", 0),
    ("Good morning, here is the syllabus for the final year computer science project guidelines.", 0),
    ("Your appointment with Dr. Smith is confirmed for Monday at 10 AM. Thank you.", 0)
]

# URLs Dataset (Label 1: Malicious/Phishing, Label 0: Benign)
URL_DATA = [
    # Phishing/Malicious (Label: 1)
    ("http://www.secure-paypal-login-portal.xyz/verify", 1),
    ("http://192.168.99.102/billing/update/amazon.html", 1),
    ("http://bit.ly/bank-security-alert-ref-9892", 1),
    ("https://netflix-account-activation-support.top/index.php", 1),
    ("http://signin-ebay-com-security-check.club/accounts", 1),
    ("https://wallet-metamask-crypto-recovery.work/login", 1),
    ("http://verification-chase-online.click/security/login.html", 1),
    ("http://appleid-login-verify-account.support/auth", 1),
    ("https://shorturl.at/secure-microsoft-office-login", 1),
    ("http://google-drive-shared-file-access.xyz/download", 1),
    
    # Benign (Label: 0)
    ("https://www.paypal.com/signin", 0),
    ("https://www.amazon.com/gp/css/homepage.html", 0),
    ("https://github.com/google/jax", 0),
    ("https://www.netflix.com/youraccount", 0),
    ("https://www.ebay.com/itm/12345", 0),
    ("https://metamask.io/download", 0),
    ("https://www.chase.com/personal/online-banking", 0),
    ("https://appleid.apple.com", 0),
    ("https://www.microsoft.com/en-us/store", 0),
    ("https://drive.google.com/drive/my-drive", 0)
]

def train_text_classifier():
    print("\n--- TRAINING TEXT PHISHING & SCAM DETECTION MODELS ---")
    
    # Preprocess text data
    X = [clean_text(item[0]) for item in TEXT_DATA]
    y = np.array([item[1] for item in TEXT_DATA])
    
    # Oversample dataset slightly to make split viable for demo testing
    X_expanded = X * 5
    y_expanded = np.concatenate([y] * 5)
    
    X_train, X_test, y_train, y_test = train_test_split(
        X_expanded, y_expanded, test_size=0.3, random_state=42, stratify=y_expanded
    )
    
    # Define models to compare
    models = {
        "Naive Bayes": MultinomialNB(),
        "Logistic Regression": LogisticRegression(),
        "Random Forest": RandomForestClassifier(n_estimators=50, random_state=42)
    }
    
    best_acc = -1
    best_pipeline = None
    best_name = ""
    
    for name, model in models.items():
        pipeline = Pipeline([
            ('tfidf', TfidfVectorizer(ngram_range=(1, 2))),
            ('classifier', model)
        ])
        
        pipeline.fit(X_train, y_train)
        predictions = pipeline.predict(X_test)
        acc = accuracy_score(y_test, predictions)
        
        print(f"\nModel: {name}")
        print(f"Accuracy: {acc:.4f}")
        print("Classification Report:")
        print(classification_report(y_test, predictions))
        
        if acc > best_acc:
            best_acc = acc
            best_pipeline = pipeline
            best_name = name
            
    print(f"\nBest Performing Text Model: {best_name} ({best_acc:.4f} accuracy)")
    
    # Export best text model to both ML engine folder and backend folder
    joblib.dump(best_pipeline, "models/social_engineering_text_model.joblib")
    joblib.dump(best_pipeline, "../backend/app/static_models/social_engineering_text_model.joblib")
    print("Exported best text pipeline models successfully.")

def train_url_classifier():
    print("\n--- TRAINING URL PHISHING & MALICIOUS PATTERN MODELS ---")
    
    # Extract numerical features for each URL
    X = []
    y = []
    
    for url, label in URL_DATA:
        feat = extract_url_features(url)
        # Numerical feature list for classifier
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
        X.append(vec)
        y.append(label)
        
    X = np.array(X)
    y = np.array(y)
    
    # Oversample dataset slightly for viable split
    X_expanded = np.tile(X, (5, 1))
    y_expanded = np.concatenate([y] * 5)
    
    X_train, X_test, y_train, y_test = train_test_split(
        X_expanded, y_expanded, test_size=0.3, random_state=42, stratify=y_expanded
    )
    
    # Train Random Forest Classifier
    rf_model = RandomForestClassifier(n_estimators=50, random_state=42)
    rf_model.fit(X_train, y_train)
    
    predictions = rf_model.predict(X_test)
    acc = accuracy_score(y_test, predictions)
    
    print(f"\nModel: Random Forest URL Classifier")
    print(f"Accuracy: {acc:.4f}")
    print("Classification Report:")
    print(classification_report(y_test, predictions))
    
    # Export URL model
    joblib.dump(rf_model, "models/social_engineering_url_model.joblib")
    joblib.dump(rf_model, "../backend/app/static_models/social_engineering_url_model.joblib")
    print("Exported URL classifier models successfully.")

if __name__ == "__main__":
    train_text_classifier()
    train_url_classifier()
