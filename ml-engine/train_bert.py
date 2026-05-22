"""
BERT Fine-Tuning Pipeline Blueprint
-----------------------------------
This script contains the production-grade deep learning pipeline for fine-tuning a
'bert-base-uncased' model for advanced social engineering and phishing classification.
Suitable for GPU/CPU training, utilizing PyTorch, Hugging Face Transformers, and AdamW optimizer.
"""

import os
import torch
import torch.nn as nn
from torch.utils.data import Dataset, DataLoader
from sklearn.model_selection import train_test_split

# Graceful loading of transformers for compatibility
TRANSFORMERS_AVAILABLE = False
try:
    from transformers import BertTokenizer, BertModel, AdamW, get_linear_schedule_with_warmup
    TRANSFORMERS_AVAILABLE = True
except ImportError:
    pass

class PhishingDataset(Dataset):
    """Custom Dataset class for tokenizing social engineering text on the fly."""
    def __init__(self, texts, labels, tokenizer, max_len=128):
        self.texts = texts
        self.labels = labels
        self.tokenizer = tokenizer
        self.max_len = max_len
        
    def __len__(self):
        return len(self.texts)
        
    def __getitem__(self, idx):
        text = str(self.texts[idx])
        label = self.labels[idx]
        
        encoding = self.tokenizer.encode_plus(
            text,
            add_special_tokens=True,
            max_length=self.max_len,
            return_token_type_ids=False,
            padding='max_length',
            truncation=True,
            return_attention_mask=True,
            return_tensors='pt',
        )
        
        return {
            'text': text,
            'input_ids': encoding['input_ids'].flatten(),
            'attention_mask': encoding['attention_mask'].flatten(),
            'label': torch.tensor(label, dtype=torch.long)
        }

class BERTPhishingClassifier(nn.Module):
    """Fine-tuning architecture: BERT Base with a Custom Dropout and Dense Classification Head."""
    def __init__(self, n_classes=2):
        super(BERTPhishingClassifier, self).__init__()
        if TRANSFORMERS_AVAILABLE:
            self.bert = BertModel.from_pretrained('bert-base-uncased')
        else:
            self.bert = None
        self.drop = nn.Dropout(p=0.3)
        self.out = nn.Linear(768, n_classes)  # BERT hidden dimensions = 768
        
    def forward(self, input_ids, attention_mask):
        if self.bert is None:
            raise RuntimeError("Hugging Face 'transformers' is not installed. Unable to execute BERT forward pass.")
            
        outputs = self.bert(
            input_ids=input_ids,
            attention_mask=attention_mask
        )
        # We utilize the pooled output representing the [CLS] classification token
        pooled_output = outputs[1]
        output = self.drop(pooled_output)
        return self.out(output)

def train_epoch(model, data_loader, loss_fn, optimizer, device, scheduler, n_examples):
    model = model.train()
    losses = []
    correct_predictions = 0
    
    for d in data_loader:
        input_ids = d["input_ids"].to(device)
        attention_mask = d["attention_mask"].to(device)
        labels = d["label"].to(device)
        
        outputs = model(
            input_ids=input_ids,
            attention_mask=attention_mask
        )
        
        _, preds = torch.max(outputs, dim=1)
        loss = loss_fn(outputs, labels)
        
        correct_predictions += torch.sum(preds == labels)
        losses.append(loss.item())
        
        loss.backward()
        nn.utils.clip_grad_norm_(model.parameters(), max_norm=1.0)
        optimizer.step()
        scheduler.step()
        optimizer.zero_grad()
        
    return correct_predictions.double() / n_examples, np.mean(losses)

def run_fine_tuning(texts, labels, epochs=3, batch_size=8, max_len=128):
    """
    Main training pipeline harness. Initiates tokenization, splits data,
    configures optimizer & scheduler, and triggers the epochs.
    """
    if not TRANSFORMERS_AVAILABLE:
        print("[WARNING] Hugging Face 'transformers' package is missing. This training blueprint cannot be run live.")
        print("Please install requirements using: pip install torch transformers")
        return
        
    print("\n--- INITIALIZING DEEP LEARNING BERT FINE-TUNING PIPELINE ---")
    device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
    print(f"Executing on hardware device: {device}")
    
    tokenizer = BertTokenizer.from_pretrained('bert-base-uncased')
    
    # Train / Val Split
    train_texts, val_texts, train_labels, val_labels = train_test_split(
        texts, labels, test_size=0.2, random_state=42
    )
    
    train_dataset = PhishingDataset(train_texts, train_labels, tokenizer, max_len)
    val_dataset = PhishingDataset(val_texts, val_labels, tokenizer, max_len)
    
    train_loader = DataLoader(train_dataset, batch_size=batch_size, shuffle=True)
    val_loader = DataLoader(val_dataset, batch_size=batch_size)
    
    model = BERTPhishingClassifier(n_classes=2).to(device)
    
    optimizer = AdamW(model.parameters(), lr=2e-5, correct_bias=False)
    total_steps = len(train_loader) * epochs
    
    scheduler = get_linear_schedule_with_warmup(
        optimizer,
        num_warmup_steps=0,
        num_training_steps=total_steps
    )
    
    loss_fn = nn.CrossEntropyLoss().to(device)
    
    for epoch in range(epochs):
        print(f"Epoch {epoch + 1}/{epochs}")
        print("-" * 10)
        
        train_acc, train_loss = train_epoch(
            model, train_loader, loss_fn, optimizer, device, scheduler, len(train_texts)
        )
        print(f"Train loss {train_loss:.4f} accuracy {train_acc:.4f}")
        
    # Save the model state dictionary
    os.makedirs("models", exist_ok=True)
    torch.save(model.state_dict(), "models/bert_phishing_detector.pt")
    print("Fine-tuned BERT weights saved successfully as: models/bert_phishing_detector.pt")

if __name__ == "__main__":
    # Sample training trigger
    sample_texts = [
        "Please confirm your security routing credentials now.",
        "Your bank statement for this month is ready for viewing.",
        "Lottery prize winner! Claim your credit rewards instantly.",
        "Meeting notes from the cybersecurity alignment session."
    ] * 4
    sample_labels = [1, 0, 1, 0] * 4
    
    run_fine_tuning(sample_texts, sample_labels, epochs=1)
