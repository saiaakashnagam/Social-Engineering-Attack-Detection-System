import os
import joblib
import numpy as np
from sklearn.metrics import classification_report, confusion_matrix, accuracy_score

# Optional plotting features
PLOT_AVAILABLE = False
try:
    import matplotlib.pyplot as plt
    import seaborn as sns
    PLOT_AVAILABLE = True
except ImportError:
    pass

# Import prep and features
from prep import clean_text
from url_features import extract_url_features
from train import TEXT_DATA, URL_DATA

def evaluate_models():
    print("=========================================")
    # 1. Evaluate Text Phishing Classifier
    # =========================================
    print("Evaluating Text Classifier...")
    model_path = "models/social_engineering_text_model.joblib"
    
    if not os.path.exists(model_path):
        print(f"Error: Model not found at {model_path}. Please run train.py first.")
        return
        
    pipeline = joblib.load(model_path)
    
    X = [clean_text(item[0]) for item in TEXT_DATA]
    y = np.array([item[1] for item in TEXT_DATA])
    
    predictions = pipeline.predict(X)
    probs = pipeline.predict_proba(X)[:, 1]
    
    acc = accuracy_score(y, predictions)
    cm = confusion_matrix(y, predictions)
    
    print("\n--- TEXT CLASSIFIER EVALUATION REPORT ---")
    print(f"Overall Dataset Accuracy: {acc * 100:.2f}%")
    print("\nConfusion Matrix:")
    print(f"True Negatives (Safe): {cm[0][0]}")
    print(f"False Positives (Spam Alerted): {cm[0][1]}")
    print(f"False Negatives (Missed Threat): {cm[1][0]}")
    print(f"True Positives (Threat Flagged): {cm[1][1]}")
    
    print("\nDetailed Metrics:")
    print(classification_report(y, predictions, target_names=["Safe", "Phishing/Threat"]))
    
    # 2. Evaluate URL Phishing Classifier
    # =========================================
    print("\n=========================================")
    print("Evaluating URL Classifier...")
    url_model_path = "models/social_engineering_url_model.joblib"
    
    if not os.path.exists(url_model_path):
        print(f"Error: URL Model not found at {url_model_path}. Please run train.py first.")
        return
        
    rf_model = joblib.load(url_model_path)
    
    X_url = []
    y_url = []
    
    for url, label in URL_DATA:
        feat = extract_url_features(url)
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
        X_url.append(vec)
        y_url.append(label)
        
    X_url = np.array(X_url)
    y_url = np.array(y_url)
    
    url_predictions = rf_model.predict(X_url)
    url_acc = accuracy_score(y_url, url_predictions)
    url_cm = confusion_matrix(y_url, url_predictions)
    
    print("\n--- URL CLASSIFIER EVALUATION REPORT ---")
    print(f"Overall Dataset Accuracy: {url_acc * 100:.2f}%")
    print("\nConfusion Matrix:")
    print(f"True Negatives (Safe Domain): {url_cm[0][0]}")
    print(f"False Positives (Malicious Alerted): {url_cm[0][1]}")
    print(f"False Negatives (Missed Domain): {url_cm[1][0]}")
    print(f"True Positives (Malicious Domain Flagged): {url_cm[1][1]}")
    
    print("\nDetailed Metrics:")
    print(classification_report(y_url, url_predictions, target_names=["Safe URL", "Malicious URL"]))
    
    # Render Confusion Matrices if Matplotlib is installed
    if PLOT_AVAILABLE:
        fig, axes = plt.subplots(1, 2, figsize=(12, 5))
        
        # Text Model Confusion Matrix
        sns.heatmap(cm, annot=True, fmt='d', cmap='Blues', ax=axes[0],
                    xticklabels=['Safe', 'Threat'], yticklabels=['Safe', 'Threat'])
        axes[0].set_title('Text Phishing Confusion Matrix')
        axes[0].set_ylabel('True Label')
        axes[0].set_xlabel('Predicted Label')
        
        # URL Model Confusion Matrix
        sns.heatmap(url_cm, annot=True, fmt='d', cmap='Oranges', ax=axes[1],
                    xticklabels=['Safe', 'Malicious'], yticklabels=['Safe', 'Malicious'])
        axes[1].set_title('URL Threat Confusion Matrix')
        axes[1].set_ylabel('True Label')
        axes[1].set_xlabel('Predicted Label')
        
        plt.tight_layout()
        plt.savefig("models/confusion_matrices.png")
        print("\nSuccessfully saved evaluation plots to models/confusion_matrices.png")
    else:
        print("\nNote: Matplotlib and Seaborn are not installed. Text-based metrics successfully generated.")

if __name__ == "__main__":
    evaluate_models()
