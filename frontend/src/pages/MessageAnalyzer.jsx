import React, { useState } from 'react';
import { MessageSquare, Terminal, Loader2, Sparkles, AlertCircle, ShieldCheck } from 'lucide-react';
import api from '../services/api';

const MessageAnalyzer = () => {
  const [msgInput, setMsgInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const handleScan = async (e) => {
    e.preventDefault();
    if (!msgInput || msgInput.length < 5) return;
    
    setLoading(true);
    setError(null);
    setResult(null);
    
    try {
      const res = await api.post('/analyze/message', { message_text: msgInput });
      setResult(res.data);
    } catch (err) {
      setError(err.response?.data?.detail || "SMS Threat analysis failed on gateway.");
    } finally {
      setLoading(false);
    }
  };

  const loadBenchmarkSample = () => {
    setMsgInput("CONGRATS! You have won a $1,000 Walmart Gift Card! Click this link now to verify credit details and claim rewards: http://walmart-rewards.top/claim");
  };

  return (
    <div className="flex-1 overflow-y-auto p-8 select-none">
      {/* Page Header */}
      <header className="flex justify-between items-center mb-8 border-b border-cyber-border pb-6">
        <div>
          <h2 className="font-mono text-xl font-bold tracking-widest text-slate-100 uppercase flex items-center gap-2">
            <MessageSquare className="h-6 w-6 text-cyber-amber animate-pulse" />
            SMS Scam Shield
          </h2>
          <p className="text-xs font-mono text-cyber-text tracking-wide uppercase mt-1">
            Analyze mobile SMS and chat logs using NLP TF-IDF text classifiers
          </p>
        </div>
        
        <button
          onClick={loadBenchmarkSample}
          className="px-4 py-2 border border-cyber-blue border-opacity-35 hover:bg-cyber-blue hover:bg-opacity-10 text-cyber-blue font-mono text-xs rounded transition-all duration-300"
        >
          LOAD BENCHMARK SMS SAMPLE
        </button>
      </header>

      {/* Grid: Form and Results */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* SMS Form Panel */}
        <div className="glass-panel p-6 rounded flex flex-col justify-between">
          <form onSubmit={handleScan} className="space-y-4">
            <div className="flex justify-between items-center">
              <label className="font-mono text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                <Terminal className="h-4 w-4 text-cyber-amber" />
                Raw SMS / Chat Message Body
              </label>
              <span className="text-[10px] font-mono text-slate-500">
                CHAR_COUNT: {msgInput.length}
              </span>
            </div>

            <textarea
              required
              rows={9}
              value={msgInput}
              onChange={(e) => setMsgInput(e.target.value)}
              placeholder="Paste SMS message details here..."
              className="w-full cyber-input text-xs leading-relaxed p-4 bg-cyber-dark bg-opacity-80 resize-none font-mono"
            />

            {error && (
              <div className="p-3 bg-cyber-crimson bg-opacity-10 border border-cyber-crimson border-opacity-30 text-cyber-crimson font-mono text-[10px] uppercase rounded">
                GATEWAY_ERROR: {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading || msgInput.length < 5}
              className="w-full py-3 bg-cyber-amber hover:bg-opacity-80 text-cyber-dark font-mono font-bold text-xs uppercase tracking-widest rounded transition-all duration-300 shadow-glow-amber flex justify-center items-center gap-2"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  TOKENIZING TEXT VECTOR SPACES...
                </>
              ) : (
                "ACTIVATE CHAT HEURISTIC EVALUATOR"
              )}
            </button>
          </form>
        </div>

        {/* SMS Results Panel */}
        <div className="glass-panel p-6 rounded flex flex-col justify-between">
          {!result && !loading && (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-slate-400 font-mono">
              <Sparkles className="h-10 w-10 text-cyber-amber opacity-50 mb-3 animate-pulse-glow" />
              <p className="text-xs uppercase tracking-wider">Awaiting Threat Telemetries...</p>
              <p className="text-[10px] text-slate-500 mt-2 max-w-xs leading-relaxed">
                Submit an SMS block to trigger our natural language preprocessing and Scikit-learn Naive Bayes models.
              </p>
            </div>
          )}

          {loading && (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-cyber-amber font-mono text-xs">
              <Loader2 className="h-8 w-8 animate-spin mb-4 text-cyber-amber" />
              ANALYZING CORPUS DATA...
            </div>
          )}

          {result && (
            <div className="flex-1 flex flex-col justify-between space-y-6">
              {/* Alert Ribbon */}
              <div className={`p-4 rounded border flex items-center gap-4 ${
                result.result === 'malicious' 
                  ? 'bg-cyber-crimson bg-opacity-10 border-cyber-crimson text-cyber-crimson shadow-glow-crimson'
                  : (result.result === 'suspicious' ? 'bg-cyber-amber bg-opacity-10 border-cyber-amber text-cyber-amber shadow-glow-amber' : 'bg-cyber-green bg-opacity-10 border-cyber-green text-cyber-green shadow-glow-green')
              }`}>
                {result.result !== 'safe' ? <AlertCircle className="h-8 w-8 animate-bounce" /> : <ShieldCheck className="h-8 w-8 animate-pulse-glow" />}
                <div>
                  <h4 className="font-mono text-xs font-bold uppercase tracking-widest">
                    THREAT STATUS: {result.result?.toUpperCase()}
                  </h4>
                  <p className="text-[10px] text-slate-200 mt-0.5 tracking-wide leading-relaxed">
                    Scam probability index: {(result.confidence_score * 100).toFixed(1)}%
                  </p>
                </div>
              </div>

              {/* Grid: Gauge and Features */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Confidence Bar Gauge */}
                <div className="bg-cyber-dark bg-opacity-50 border border-cyber-border rounded p-4 flex flex-col justify-center items-center">
                  <span className="font-mono text-[9px] text-slate-400 uppercase tracking-wider mb-3">
                    Model Confidence Rating
                  </span>
                  
                  {/* Linear Glowing Bar */}
                  <div className="w-full bg-slate-800 rounded-full h-3 border border-cyber-border overflow-hidden relative">
                    <div 
                      className={`h-full rounded-full transition-all duration-1000 ${
                        result.result === 'malicious' ? 'bg-cyber-crimson shadow-glow-crimson' : (result.result === 'suspicious' ? 'bg-cyber-amber shadow-glow-amber' : 'bg-cyber-green shadow-glow-green')
                      }`}
                      style={{ width: `${result.confidence_score * 100}%` }}
                    ></div>
                  </div>
                  <span className="font-mono text-lg font-bold text-slate-100 mt-3">
                    {(result.confidence_score * 100).toFixed(0)}%
                  </span>
                </div>

                {/* Scraped Keywords */}
                <div className="bg-cyber-dark bg-opacity-50 border border-cyber-border rounded p-4 font-mono text-[10px]">
                  <span className="text-slate-400 uppercase tracking-widest block mb-2">
                    Key Features Extracted
                  </span>
                  <div className="space-y-1 text-slate-300">
                    <p>Raw text size: <span className="text-slate-100">{result.features_extracted?.raw_text_length || 0} bytes</span></p>
                    <p>Cleaned tokens: <span className="text-slate-100">{result.features_extracted?.cleaned_token_length || 0} items</span></p>
                    <p>NLP preprocessor: <span className="text-cyber-green">online</span></p>
                  </div>
                </div>
              </div>

              {/* Bulleted Threats */}
              {result.threats_detected?.length > 0 && (
                <div className="bg-cyber-dark bg-opacity-60 border border-cyber-border rounded p-4 font-mono text-[10px]">
                  <span className="text-slate-400 uppercase tracking-widest block mb-2 text-cyber-crimson font-bold">
                    Identified Social Engineering Traits
                  </span>
                  <ul className="list-disc pl-4 space-y-1.5 text-slate-300">
                    {result.threats_detected.map((t, idx) => (
                      <li key={idx} className="leading-relaxed">{t}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MessageAnalyzer;
