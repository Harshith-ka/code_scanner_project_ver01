import re

VULNERABILITY_PATTERNS = [
    # SQLi Patterns
    {
        "type": "SQLi",
        "severity": "Critical",
        "regex": re.compile(r"(SELECT|UPDATE|INSERT|DELETE|CREATE|DROP)\s+.*?\s+(WHERE|VALUES|SET)\s+.*?\s*(=|>|<|LIKE)\s*(.*['\"]?\s*\+.*|f['\"].*?\{.*?\})", re.IGNORECASE),
        "suggestion": "Use parameterized queries or ORM instead of string concatenation."
    },
    {
        "type": "SQLi",
        "severity": "Critical",
        "regex": re.compile(r"(cursor\.execute|db\.execute|db\.query|\.query|execute|executeQuery)\s*\(\s*.*?['\"].*?(%|\+|f['\"]).*?\)", re.IGNORECASE),
        "suggestion": "Use parameterized queries (e.g. cursor.execute('... %s', (val,)))"
    },
    {
        "type": "SQLi",
        "severity": "Critical",
        "regex": re.compile(r"['\"]\s*\+\s*.*\s*\+\s*['\"]|['\"].*?\{.*?\}", re.IGNORECASE),  # General string concat in SQL context
        "suggestion": "Avoid mixing dynamic content directly into SQL strings."
    },
    
    # XSS Patterns
    {
        "type": "XSS",
        "severity": "High",
        "regex": re.compile(r"\.(innerHTML|outerHTML|document\.write)\s*=?\s*.*?(request|req|window\.location|document\.url|userInput).*?", re.IGNORECASE),
        "suggestion": "Use .textContent or .innerText instead of assigning direct user input to HTML."
    },
    {
        "type": "XSS",
        "severity": "High",
        "regex": re.compile(r"(response\.send|res\.send|document\.write|echo\s|print\s)\s*\(?\s*.*?(\$_GET|\$_POST|\$_REQUEST|req\.|request\.).*?", re.IGNORECASE),
        "suggestion": "Sanitize output before rendering it to the client."
    },
    
    # RCE Patterns
    {
        "type": "RCE",
        "severity": "Critical",
        "regex": re.compile(r"(eval|exec|os\.system|subprocess\..*?|system|shell_exec|exec_sql|Runtime\.getRuntime\(\)\.exec|child_process\.exec)\s*\(\s*.*?(request|req|\$_GET|\$_POST|userInput).*?", re.IGNORECASE),
        "suggestion": "Avoid evaluating dynamic strings or passing unfiltered input to system processes."
    },
    {
        "type": "RCE",
        "severity": "Critical",
        "regex": re.compile(r"(eval|exec)\s*\(.*?\)", re.IGNORECASE),
        "suggestion": "Avoid dynamic code execution. Use safer architectures."
    },

    # LFI Patterns
    {
        "type": "LFI",
        "severity": "Medium",
        "regex": re.compile(r"(include|require|require_once|include_once|fs\.readFile|open|readfile)\s*\(\s*.*?(\$_|req\.|request\.).*?", re.IGNORECASE),
        "suggestion": "Validate and whitelist file paths. Do not pass direct user input to file operations."
    },
    {
        "type": "LFI",
        "severity": "Medium",
        "regex": re.compile(r"\/\.\.\/|\.\.\/|\.\.\\", re.IGNORECASE), # Catch directory traversal path traversal attempts anywhere
        "suggestion": "Directory traversal payload detected. Ensure strict path normalization."
    }
]

def scan_code_with_regex(code: str, file_name: str = "snippet"):
    findings = []
    lines = code.split('\n')
    
    for i, line in enumerate(lines):
        for pattern in VULNERABILITY_PATTERNS:
            if pattern["regex"].search(line):
                findings.append({
                    "file_name": file_name,
                    "type": pattern["type"],
                    "severity": pattern["severity"],
                    "line_number": i + 1,
                    "matched_code": line.strip(),
                    "suggestion": pattern["suggestion"]
                })
    
    return findings
