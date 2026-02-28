import { FileCode, Upload, Code } from 'lucide-react';
import { useRef } from 'react';
import Editor from 'react-simple-code-editor';
import Prism from 'prismjs';
import 'prismjs/components/prism-python';
import 'prismjs/components/prism-javascript';
import 'prismjs/components/prism-java';
import 'prismjs/components/prism-php';
import 'prismjs/themes/prism-tomorrow.css';

import 'prismjs/themes/prism-tomorrow.css';
import { useState } from 'react';

const CodeInputPane = ({ code, setCode, disabled }) => {
    const fileInputRef = useRef(null);
    const [language, setLanguage] = useState('javascript');

    const handleFileUpload = (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const ext = file.name.split('.').pop().toLowerCase();
        if (ext === 'py') setLanguage('python');
        else if (ext === 'php') setLanguage('php');
        else if (ext === 'java') setLanguage('java');
        else setLanguage('javascript');

        const reader = new FileReader();
        reader.onload = (e) => {
            setCode(e.target.result);
        };
        reader.readAsText(file);
        e.target.value = null;
    };

    const highlightCode = (input) => {
        try {
            if (language === 'python') return Prism.highlight(input || '', Prism.languages.python, 'python');
            if (language === 'php') return Prism.highlight(input || '', Prism.languages.php, 'php');
            if (language === 'java') return Prism.highlight(input || '', Prism.languages.java, 'java');
            return Prism.highlight(input || '', Prism.languages.javascript, 'javascript');
        } catch (e) {
            return input;
        }
    };

    return (
        <div className="flex-1 flex flex-col relative custom-scrollbar bg-[#1d1f21] rounded-b-xl overflow-hidden border-t border-[#1d1f21]">
            {/* File Upload Overlay Action */}
            <div className="absolute top-4 right-8 z-10 flex space-x-2">
                <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileUpload}
                    accept=".js,.py,.java,.php,.ts,.jsx,.tsx,.html"
                    className="hidden"
                    disabled={disabled}
                />
                <button
                    onClick={() => fileInputRef.current?.click()}
                    disabled={disabled}
                    className="bg-slate-800/90 hover:bg-slate-700/90 text-slate-200 p-2 rounded-lg border border-slate-600/50 backdrop-blur-md transition-colors flex items-center shadow-2xl"
                    title="Upload File"
                >
                    <Upload className="w-4 h-4 mr-2 text-blue-400" />
                    <span className="text-xs font-medium">Upload File</span>
                </button>
            </div>

            {/* Syntax language indicator */}
            <div className="absolute top-4 left-6 z-10">
                <span className="bg-[#121415] border border-slate-700/50 text-slate-400 text-xs px-2 py-1 rounded font-mono uppercase shadow-md">
                    {language}
                </span>
            </div>

            <div className="flex-1 overflow-auto custom-scrollbar relative mt-8">
                <Editor
                    value={code}
                    onValueChange={code => setCode(code)}
                    highlight={highlightCode}
                    padding={24}
                    disabled={disabled}
                    placeholder="// Paste your Python, JavaScript, PHP, or Java code here to scan for vulnerabilities..."
                    className={`font-mono text-sm min-h-full w-full ${disabled ? 'opacity-70' : ''}`}
                    textareaClassName="focus:outline-none"
                    style={{
                        fontFamily: '"Fira Code", "Consolas", monospace',
                        minHeight: '100%',
                        backgroundColor: '#1d1f21', // Matches prism-tomorrow
                        color: '#c5c8c6'
                    }}
                />
            </div>

            {!code && (
                <div className="absolute inset-0 pointer-events-none flex flex-col items-center justify-center text-slate-500/50 z-0">
                    <Code className="w-24 h-24 mb-6 opacity-20" />
                    <p className="text-lg font-medium tracking-wide">Awaiting Source Code</p>
                </div>
            )}
        </div>
    );
};

export default CodeInputPane;
