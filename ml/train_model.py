
import pandas as pd
import re
import json
import joblib

from sklearn.model_selection import train_test_split
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import (
    accuracy_score,
    precision_score,
    recall_score,
    f1_score,
    classification_report,
    confusion_matrix
)

# =====================================
# 1. LOAD DATASET
# =====================================

df = pd.read_csv("ml/enron_spam_data.csv")

print("\n========== DATASET OVERVIEW ==========")
print("Original records:", len(df))
print("Columns:", df.columns.tolist())
print("\nMissing values:\n", df.isnull().sum())

# =====================================
# 2. DATA CLEANING
# =====================================

df["Subject"] = df["Subject"].fillna("").astype(str)
df["Message"] = df["Message"].fillna("").astype(str)

df["Email_Text"] = df["Subject"] + " " + df["Message"]

def clean_text(text):
    text = str(text).lower()
    text = re.sub(r"<[^>]+>", " ", text)
    text = re.sub(r"http\S+|www\S+", " URL ", text)
    text = re.sub(r"\s+", " ", text)
    return text.strip()

df["Email_Text"] = df["Email_Text"].apply(clean_text)
df["Spam/Ham"] = df["Spam/Ham"].astype(str).str.lower().str.strip()

# Keep only valid labels and non-empty emails
df = df[df["Spam/Ham"].isin(["spam", "ham"])]
df = df[df["Email_Text"] != ""]

# Check duplicate email text
duplicate_count = df.duplicated(subset=["Email_Text"]).sum()
print("\nDuplicate email texts found:", duplicate_count)

# Remove duplicate email texts to reduce leakage
df = df.drop_duplicates(subset=["Email_Text"]).copy()

print("Records after cleaning:", len(df))
print("\nClass distribution:\n", df["Spam/Ham"].value_counts())

# =====================================
# 3. SPLIT DATASET
# =====================================

X = df["Email_Text"]
y = df["Spam/Ham"]

X_train, X_test, y_train, y_test = train_test_split(
    X,
    y,
    test_size=0.20,
    random_state=42,
    stratify=y
)

print("\nTraining records:", len(X_train))
print("Testing records:", len(X_test))

# =====================================
# 4. TF-IDF FEATURE EXTRACTION
# =====================================

tfidf = TfidfVectorizer(
    stop_words="english",
    max_features=10000,
    ngram_range=(1, 2)
)

X_train_tfidf = tfidf.fit_transform(X_train)
X_test_tfidf = tfidf.transform(X_test)

# =====================================
# 5. TRAIN LOGISTIC REGRESSION
# =====================================

model = LogisticRegression(max_iter=1000)
model.fit(X_train_tfidf, y_train)

# =====================================
# 6. MODEL EVALUATION
# =====================================

y_pred = model.predict(X_test_tfidf)

accuracy = accuracy_score(y_test, y_pred)
precision = precision_score(y_test, y_pred, pos_label="spam")
recall = recall_score(y_test, y_pred, pos_label="spam")
f1 = f1_score(y_test, y_pred, pos_label="spam")

print("\n========== MODEL EVALUATION ==========")
print(f"Accuracy:  {accuracy * 100:.2f}%")
print(f"Precision: {precision * 100:.2f}%")
print(f"Recall:    {recall * 100:.2f}%")
print(f"F1-Score:  {f1 * 100:.2f}%")

print("\n========== CLASSIFICATION REPORT ==========")
report = classification_report(
    y_test,
    y_pred,
    labels=["ham", "spam"],
    target_names=["Legitimate (Ham)", "Spam"],
    zero_division=0
)
print(report)

print("\n========== CONFUSION MATRIX ==========")
cm = confusion_matrix(
    y_test,
    y_pred,
    labels=["ham", "spam"]
)

print("Rows = Actual | Columns = Predicted")
print("                 Ham    Spam")
print(f"Ham           {cm[0][0]:6} {cm[0][1]:6}")
print(f"Spam          {cm[1][0]:6} {cm[1][1]:6}")

# =====================================
# 7. SAVE MODEL AND VECTORIZER
# =====================================

joblib.dump(model, "ml/spam_classifier.pkl")
joblib.dump(tfidf, "ml/tfidf_vectorizer.pkl")

# Save evaluation metrics for project documentation
evaluation = {
    "accuracy": round(accuracy * 100, 2),
    "precision_spam": round(precision * 100, 2),
    "recall_spam": round(recall * 100, 2),
    "f1_score_spam": round(f1 * 100, 2),
    "training_records": len(X_train),
    "testing_records": len(X_test),
    "duplicate_texts_removed": int(duplicate_count),
    "confusion_matrix": cm.tolist()
}

with open("ml/evaluation_metrics.json", "w") as file:
    json.dump(evaluation, file, indent=4)

print("\nModel saved successfully!")
print("Vectorizer saved successfully!")
print("Evaluation metrics saved successfully!")
