from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import os
import joblib

from regex_engine import scan_code_with_regex

app = FastAPI(title="SecureScan AI - API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class ScanRequest(BaseModel):
    code: str
    file_name: str = "snippet"

# Load the ML model and vectorizer globally
try:
    if os.path.exists("rf_model.pkl") and os.path.exists("vectorizer.pkl"):
        model = joblib.load("rf_model.pkl")
        vectorizer = joblib.load("vectorizer.pkl")
        print("Model loaded successfully")
    else:
        model = None
        vectorizer = None
        print("Model not found. Run ml_trainer.py first.")
except Exception as e:
    model = None
    vectorizer = None
    print(f"Error loading model: {e}")

def calculate_security_score(vulnerabilities):
    # Score = 100 - (Critical*25 + High*15 + Medium*10 + Low*5)
    score = 100
    for v in vulnerabilities:
        if v["severity"] == "Critical":
            score -= 25
        elif v["severity"] == "High":
            score -= 15
        elif v["severity"] == "Medium":
            score -= 10
        elif v["severity"] == "Low":
            score -= 5
    
    return max(0, score)

@app.post("/api/scan")
def scan_code(request: ScanRequest):
    code = request.code
    if not code:
        raise HTTPException(status_code=400, detail="No code provided")

    vulnerabilities = []

    # 1. Run Regex Engine
    regex_findings = scan_code_with_regex(code, request.file_name)

    # 2. Run ML Confirmation
    # For MVP: If Regex flags it, ML confirms or lowers confidence.
    # Since it's a snippet, ML might classify the entire snippet. 
    snippet_prediction = "Safe"
    snippet_confidence = 1.0
    
    if model and vectorizer:
        transformed = vectorizer.transform([code])
        prediction = model.predict(transformed)[0]
        probabilities = model.predict_proba(transformed)[0]
        snippet_prediction = prediction
        snippet_confidence = max(probabilities)

    for finding in regex_findings:
        # Cross reference with ML 
        if model and vectorizer:
            # If the snippet is classified as safe, and regex caught something, maybe reduce confidence
            if snippet_prediction == "Safe":
                finding["confidence"] = round(snippet_confidence * 0.5, 2)
                if finding["severity"] == "Critical":
                    finding["severity"] = "High" # Downgrade severity due to ML conflicting
            else:
                # If ML and regex agree somewhat, or ML says vulnerable
                finding["confidence"] = round(snippet_confidence, 2)
        else:
            finding["confidence"] = 1.0 # Default if no model
        
        vulnerabilities.append(finding)

    score = calculate_security_score(vulnerabilities)
    has_critical = any(v["severity"] == "Critical" for v in vulnerabilities)

    return {
        "vulnerabilities": vulnerabilities,
        "security_score": score,
        "ml_snippet_classification": snippet_prediction if model else "N/A",
        "status": "failed" if has_critical else "passed"
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)

