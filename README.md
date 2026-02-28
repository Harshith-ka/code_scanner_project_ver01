# SecureScan AI 🛡️

**SecureScan AI** is a hybrid DevSecOps code vulnerability scanner built specifically to catch security flaws like SQL Injection, XSS, RCE, and Local File Inclusion (LFI) before they reach production.

By combining lightweight **Regex Pattern Matching** with an intelligent **Scikit-Learn Machine Learning Classifier**, it massively reduces false positives common in traditional static analysis tools while remaining blazing fast.

---

## 🚀 Features (Hackathon MVP)

- **Hybrid Detection Engine**: Uses a two-step verification process (Regex → ML validation).
- **Line-Level Accuracy**: Instantly points out exactly which line the vulnerability originated from.
- **Smart Syntax Highlighting**: Automatically detects and highlights `.py`, `.js`, `.php`, and `.java` uploads.
- **Machine Learning**: Uses a trained `RandomForestClassifier` with TF-IDF vectorization to confirm vulnerabilities.
- **Dynamic Security Scoring**: Calculates a project's overall security grade (`100` being perfectly safe) based on severity weights.
- **JSON Export**: One-click download of the vulnerability report JSON for CI/CD integration.
- **Scan History Analytics**: Caches your previous scans, snippet data, and timestamps locally so you never lose track of a test.
- **Modern UI Dashboard**: A sleek, dark-mode glassmorphism interface built with React, Tailwind CSS, & Vite.

---

## 💻 Tech Stack

- **Frontend**: React, Vite, Tailwind CSS, PrismJS (Syntax Highlighting), Chart.js
- **Backend**: FastAPI, Uvicorn, Python
- **Machine Learning**: Scikit-Learn (Random Forest), Pandas
- **Data Transfer**: REST API (`POST /api/scan`)

---

## ⚙️ Running Locally

### 1. Start the Backend API (FastAPI)

Ensure you have Python installed. The backend requires a few libraries:

```bash
cd backend
# Install Dependencies (if not already installed globally)
pip install fastapi "uvicorn[standard]" scikit-learn pandas

# Train the ML Model (generates .pkl files)
python ml_trainer.py

# Start the Backend Server on Port 8000
python -m uvicorn main:app --reload --port 8000
```

### 2. Start the Frontend Dashboard (React/Vite)

In a new terminal window:

```bash
cd frontend
# Install Dependencies
npm install

# Start the Dev Server
npm run dev
```

Visit **[http://localhost:5173](http://localhost:5173)** in your browser!

---

## 📡 API endpoint (CI/CD Integration)

You can easily integrate SecureScan AI into a CI/CD pipeline using the backend API endpoint.

**POST** `/api/scan`
```json
// Request Payload
{
  "code": "cursor.execute('SELECT * FROM users WHERE name = ' + user_input)",
  "file_name": "auth.py"
}
```

```json
// Response Payload
{
  "vulnerabilities": [
    {
      "file_name": "auth.py",
      "type": "SQLi",
      "severity": "Critical",
      "line_number": 1,
      "matched_code": "cursor.execute('SELECT * FROM users WHERE name = ' + user_input)",
      "suggestion": "Use parameterized queries or ORM instead of string concatenation.",
      "confidence": 0.98
    }
  ],
  "security_score": 75,
  "ml_snippet_classification": "SQLi",
  "status": "failed"
}
```
*Note: The `status` flag automatically changes to `"failed"` if any `Critical` vulnerabilities are detected, allowing a pipeline stage to break the build.*

---

*Built for Hackathons. Securing code efficiently.* 🚀
