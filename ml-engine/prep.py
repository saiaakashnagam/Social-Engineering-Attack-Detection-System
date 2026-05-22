import re

# Custom list of standard stopwords to ensure the code executes cleanly without network downloads.
STOPWORDS = set([
    'i', 'me', 'my', 'myself', 'we', 'our', 'ours', 'ourselves', 'you', "you're", "you've", "you'll", "you'd",
    'your', 'yours', 'yourself', 'yourselves', 'he', 'him', 'his', 'himself', 'she', "she's", 'her', 'hers',
    'herself', 'it', "it's", 'its', 'itself', 'they', 'them', 'their', 'theirs', 'themselves', 'what', 'which',
    'who', 'whom', 'this', 'that', "that'll", 'these', 'those', 'am', 'is', 'are', 'was', 'were', 'be', 'been',
    'being', 'have', 'has', 'had', 'having', 'do', 'does', 'did', 'doing', 'a', 'an', 'the', 'and', 'but', 'if',
    'or', 'because', 'as', 'until', 'while', 'of', 'at', 'by', 'for', 'with', 'about', 'against', 'between',
    'into', 'through', 'during', 'before', 'after', 'above', 'below', 'to', 'from', 'up', 'down', 'in', 'out',
    'on', 'off', 'over', 'under', 'again', 'further', 'then', 'once', 'here', 'there', 'when', 'where', 'why',
    'how', 'all', 'any', 'both', 'each', 'few', 'more', 'most', 'other', 'some', 'such', 'no', 'nor', 'not',
    'only', 'own', 'same', 'so', 'than', 'too', 'very', 's', 't', 'can', 'will', 'just', 'don', "don't", 'should',
    "should've", 'now', 'd', 'll', 'm', 'o', 're', 've', 'y', 'ain', 'aren', "aren't", 'couldn', "couldn't",
    'didn', "didn't", 'doesn', "doesn't", 'hadn', "hadn't", 'hasn', "hasn't", 'haven', "haven't", 'isn', "isn't",
    'ma', 'mightn', "mightn't", 'mustn', "mustn't", 'needn', "needn't", 'shan', "shan't", 'shouldn', "shouldn't",
    'wasn', "wasn't", 'weren', "weren't", 'won', "won't", 'wouldn', "wouldn't"
])

def clean_text(text: str) -> str:
    """
    Standardizes and cleans input text:
    1. Removes HTML tags and email headers.
    2. Lowercases text.
    3. Replaces URLs and email addresses with standard tokens.
    4. Removes punctuation and numeric digits.
    5. Tokenizes and filters out stopwords.
    6. Performs light suffix-based stemming/lemmatization.
    """
    if not text or not isinstance(text, str):
        return ""
    
    # 1. Remove Email Headers (e.g., "Subject:", "From:", "To:")
    text = re.sub(r'^(Subject|From|To|Cc|Bcc|Date|Reply-To):.*$', '', text, flags=re.MULTILINE | re.IGNORECASE)
    
    # 2. Strip HTML tags
    text = re.sub(r'<[^>]+>', ' ', text)
    
    # 3. Lowercase conversion
    text = text.lower()
    
    # 4. Standardize URLs and Emails
    text = re.sub(r'https?://\S+|www\.\S+', ' httpaddr ', text)
    text = re.sub(r'\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b', ' emailaddr ', text)
    
    # 5. Remove numbers and punctuation
    text = re.sub(r'\d+', ' ', text)
    text = re.sub(r'[^\w\s]', ' ', text)
    
    # 6. Tokenize & Stopword filtering
    tokens = text.split()
    cleaned_tokens = []
    
    for token in tokens:
        if token not in STOPWORDS and len(token) > 1:
            # Simple stemming rule for demonstration (reducing plural and active suffixes)
            if token.endswith('ing') and len(token) > 5:
                token = token[:-3]
            elif token.endswith('ly') and len(token) > 4:
                token = token[:-2]
            elif token.endswith('es') and len(token) > 4:
                token = token[:-2]
            elif token.endswith('s') and not token.endswith('ss') and len(token) > 3:
                token = token[:-1]
            cleaned_tokens.append(token)
            
    return " ".join(cleaned_tokens)

if __name__ == "__main__":
    sample_email = """
    From: support@secure-bank-login.com
    To: victim@example.com
    Subject: URGENT: Verify Your Bank Account Now!
    
    <p>Dear customer, we detected suspicious activity. Please click <a href="http://malicious-site.com/login">here</a> 
    to log in and verify your banking details immediately. Failure to do so in 24 hours will result in account suspension.</p>
    """
    
    print("Original Text:\n", sample_email)
    print("\nCleaned Text:\n", clean_text(sample_email))
