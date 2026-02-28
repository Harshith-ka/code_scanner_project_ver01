import { Shield, FileWarning, RefreshCw, Upload, FileCode, Download, History } from 'lucide-react';
import { useState } from 'react';
import axios from 'axios';
import ScoreWidget from './components/ScoreWidget';
import VulnerabilityList from './components/VulnerabilityList';
import CodeInputPane from './components/CodeInputPane';

const API_URL = 'http://localhost:8000/api/scan';

function App() {
  const [code, setCode] = useState('');
  const [fileName, setFileName] = useState('snippet');
  const [isScanning, setIsScanning] = useState(false);
  const [results, setResults] = useState(null);
  const [error, setError] = useState('');
  const [showHistory, setShowHistory] = useState(false);
  const [scanHistory, setScanHistory] = useState(() => {
    const saved = localStorage.getItem('securescan_history');
    return saved ? JSON.parse(saved) : [];
  });

  const handleScan = async () => {
    if (!code.trim()) {
      setError('Please enter some code to scan.');
      return;
    }

    setError('');
    setIsScanning(true);

    try {
      const response = await axios.post(API_URL, { code, file_name: fileName });
      const newResult = response.data;
      setResults(newResult);

      // Save to history
      const historyEntry = {
        id: Date.now(),
        date: new Date().toISOString(),
        score: newResult.security_score,
        issues: newResult.vulnerabilities?.length || 0,
        codeSnippet: code.substring(0, 100) + (code.length > 100 ? '...' : '')
      };

      setScanHistory(prev => {
        const updated = [historyEntry, ...prev].slice(0, 50); // Keep last 50
        localStorage.setItem('securescan_history', JSON.stringify(updated));
        return updated;
      });

    } catch (err) {
      setError(err.message || 'Failed to connect to the scanning service.');
    } finally {
      setIsScanning(false);
    }
  };

  const handleReset = () => {
    setCode('');
    setFileName('snippet');
    setResults(null);
    setError('');
  };

  const handleExport = () => {
    if (!results) return;
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(results, null, 2));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href", dataStr);
    downloadAnchorNode.setAttribute("download", "securescan_report.json");
    document.body.appendChild(downloadAnchorNode);
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
  };

  const loadHistoryItem = (item) => {
    // We only saved snippet and score in history for lightweight cache, 
    // real app might fetch full report by ID. Here we just set the code back.
    setCode(item.codeSnippet.replace('...', ''));
    setShowHistory(false);
  };

  const clearHistory = () => {
    localStorage.removeItem('securescan_history');
    setScanHistory([]);
  };

  return (
    <div className="min-h-screen p-4 md:p-8 flex flex-col items-center">
      {/* Header */}
      <header className="w-full max-w-7xl mb-12 flex items-center justify-between">
        <div className="flex items-center justify-between w-full">
          <div className="flex items-center space-x-3">
            <div className="bg-blue-600/20 p-3 rounded-xl border border-blue-500/30">
              <Shield className="w-8 h-8 text-blue-400" />
            </div>
            <div>
              <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-purple-400">
                SecureScan AI
              </h1>
              <p className="text-slate-400 text-sm font-medium">Hybrid DevSecOps Vulnerability Scanner</p>
            </div>
          </div>

          <button
            onClick={() => setShowHistory(!showHistory)}
            className={`flex items-center px-4 py-2 rounded-lg text-sm font-medium transition-colors border ${showHistory ? 'bg-indigo-500/20 border-indigo-500/50 text-indigo-300' : 'bg-slate-800/80 border-slate-700 hover:bg-slate-700 text-slate-300'}`}
          >
            <History className="w-4 h-4 mr-2" />
            Scan History
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="w-full max-w-7xl grid grid-cols-1 lg:grid-cols-2 gap-8 relative z-10">

        {/* Left Pane: Input */}
        <section className="glass-panel flex flex-col h-[750px]">
          <div className="p-4 border-b border-white/5 flex items-center justify-between bg-white/5 rounded-t-xl">
            <h2 className="text-lg font-semibold flex items-center text-slate-200">
              <FileCode className="w-5 h-5 mr-2 text-slate-400" />
              Source Code Entry
            </h2>
            <div className="flex space-x-2">
              <button
                onClick={handleReset}
                className="px-3 py-1.5 text-sm font-medium text-slate-400 hover:text-white bg-white/5 hover:bg-white/10 rounded-lg transition-colors flex items-center"
              >
                <RefreshCw className="w-4 h-4 mr-1.5" /> Reset
              </button>
              <button
                onClick={handleScan}
                disabled={isScanning || !code.trim()}
                className="px-5 py-1.5 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg shadow-lg shadow-blue-500/20 transition-all flex items-center"
              >
                {isScanning ? (
                  <><RefreshCw className="w-4 h-4 mr-2 animate-spin" /> Scanning...</>
                ) : (
                  <><Shield className="w-4 h-4 mr-2" /> Run Scan</>
                )}
              </button>
            </div>
          </div>

          <CodeInputPane code={code} setCode={setCode} setFileName={setFileName} disabled={isScanning} />

          {error && (
            <div className="m-4 p-4 rounded-xl bg-red-500/10 border border-red-500/30 flex items-start text-red-400 text-sm">
              <FileWarning className="w-5 h-5 mr-3 shrink-0" />
              <p>{error}</p>
            </div>
          )}
        </section>

        {/* Right Pane: Results */}
        <section className="glass-panel h-[750px] overflow-hidden flex flex-col">
          <div className="p-4 border-b border-white/5 bg-white/5 rounded-t-xl flex items-center justify-between">
            <h2 className="text-lg font-semibold flex items-center text-slate-200">
              Analysis Results
            </h2>
            {results && !isScanning && (
              <button
                onClick={handleExport}
                className="px-3 py-1.5 text-xs font-semibold text-white bg-slate-700 hover:bg-slate-600 rounded-lg flex items-center transition-colors shadow-sm"
              >
                <Download className="w-3.5 h-3.5 mr-1.5" /> Export JSON
              </button>
            )}
          </div>

          <div className="flex-1 overflow-y-auto p-6 custom-scrollbar">
            {!results && !isScanning && (
              <div className="h-full flex flex-col items-center justify-center text-slate-400 opacity-60">
                <Shield className="w-16 h-16 mb-4 opacity-50" />
                <p>Enter code and run scan to see results</p>
              </div>
            )}

            {isScanning && (
              <div className="h-full flex flex-col items-center justify-center space-y-6">
                <div className="relative">
                  <div className="w-20 h-20 rounded-full border-4 border-blue-500/20 animate-pulse"></div>
                  <div className="w-20 h-20 rounded-full border-4 border-t-blue-500 border-r-purple-500 border-b-transparent border-l-transparent animate-spin absolute top-0 left-0"></div>
                </div>
                <div className="text-center">
                  <p className="text-slate-300 font-medium">Analyzing patterns...</p>
                  <p className="text-slate-500 text-sm mt-1">Applying hybrid ML + Regex models</p>
                </div>
              </div>
            )}

            {results && !isScanning && (
              <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <ScoreWidget score={results.security_score} snippetClass={results.ml_snippet_classification} />
                <VulnerabilityList vulnerabilities={results.vulnerabilities} />
              </div>
            )}
          </div>
        </section>

      </main>

      {/* History Sidebar Overlay (Simple Implementation) */}
      {showHistory && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setShowHistory(false)}></div>
          <div className="relative w-full max-w-md bg-[#0b1121] border-l border-slate-800 h-full shadow-2xl flex flex-col animate-in slide-in-from-right duration-300">
            <div className="p-6 border-b border-slate-800 flex items-center justify-between">
              <h2 className="text-xl font-bold text-white flex items-center">
                <History className="w-5 h-5 mr-2 text-indigo-400" />
                Recent Scans
              </h2>
              <button
                onClick={clearHistory}
                className="text-xs text-red-400 hover:text-red-300 font-medium px-2 py-1 rounded hover:bg-red-400/10"
              >
                Clear All
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-3 custom-scrollbar">
              {scanHistory.length === 0 ? (
                <div className="text-center text-slate-500 mt-10">No previous scans found.</div>
              ) : (
                scanHistory.map(item => {
                  const date = new Date(item.date);
                  return (
                    <div
                      key={item.id}
                      onClick={() => loadHistoryItem(item)}
                      className="bg-slate-800/40 p-4 rounded-xl border border-slate-700/50 hover:border-indigo-500/50 cursor-pointer transition-colors group"
                    >
                      <div className="flex justify-between items-start mb-2">
                        <span className={`text-xl font-bold ${item.score >= 90 ? 'text-green-500' : item.score >= 70 ? 'text-yellow-500' : item.score >= 40 ? 'text-orange-500' : 'text-red-500'}`}>
                          {item.score}
                        </span>
                        <span className="text-xs text-slate-400">
                          {date.toLocaleDateString()} {date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                      <div className="text-xs text-slate-300 font-mono bg-black/30 p-2 rounded truncate group-hover:text-blue-200 transition-colors">
                        {item.codeSnippet}
                      </div>
                      <div className="mt-2 text-xs flex items-center text-slate-400">
                        <FileWarning className="w-3 h-3 mr-1" /> {item.issues} vulnerabilities found
                      </div>
                    </div>
                  )
                })
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
