import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.ensemble import RandomForestClassifier
import joblib

def train_model():
    df = pd.read_csv("dataset.csv")
    
    # Feature extraction
    vectorizer = TfidfVectorizer(token_pattern=r"(?u)\b\w+\b|\S")
    X = vectorizer.fit_transform(df['code'])
    y = df['label']
    
    # Train
    clf = RandomForestClassifier(n_estimators=50, random_state=42)
    clf.fit(X, y)
    
    # Save
    joblib.dump(clf, "rf_model.pkl")
    joblib.dump(vectorizer, "vectorizer.pkl")
    print("Model and Vectorizer trained and saved successfully.")

if __name__ == "__main__":
    train_model()
