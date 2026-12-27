from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import joblib
import re

# Initialize FastAPI
app = FastAPI(title="Mailtrix AI Spam Detection API")
app.add_middleware(
    CORSMiddleware,
    allow_origins=[     "http://localhost:5173",     "https://mailtrix-ai.vercel.app" ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Load trained ML components
model = joblib.load("spam_classifier.pkl")
tfidf = joblib.load("tfidf_vectorizer.pkl")


class EmailInput(BaseModel):
    subject: str = ""
    message: str


def clean_text(text):
    text = str(text).lower()
    text = re.sub(r"<[^>]+>", " ", text)
    text = re.sub(r"http\S+|www\S+", " URL ", text)
    text = re.sub(r"\s+", " ", text)
    return text.strip()


@app.get("/")
def home():
    return {"message": "Mailtrix AI Spam Detection API is running"}


@app.post("/predict")
def predict_email(email: EmailInput):
    email_text = email.subject + " " + email.message
    cleaned_email = clean_text(email_text)

    features = tfidf.transform([cleaned_email])
    prediction = model.predict(features)[0]

    probabilities = model.predict_proba(features)[0]
    confidence = float(max(probabilities)) * 100

    return {
        "prediction": prediction,
        "confidence": round(confidence, 2),
        "message": (
            "Spam email detected"
            if prediction == "spam"
            else "Legitimate email"
        )
    }
