import React, { useState } from 'react';
import { MailWarning, Terminal, Loader2, Sparkles, AlertCircle, ShieldCheck } from 'lucide-react';
import api from '../services/api';

const EmailAnalyzer = () => {
  const [emailText, setEmailText] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const handleScan = async (e) => {
    e.preventDefault();
    if (!emailText || emailText.length < 10) return;
    
    setLoading(true);
    setError(null);
    setResult(null);
    
    try {
      const res = await api.post('/analyze/email', { email_text: emailText });
      setResult(res.data);
    } catch (err) {
      setError(err.response?.data?.detail || "Threat analysis failed on gateway.");
    } finally {
      setLoading(false);
    }
  };

  const loadBenchmarkSample = () => {
    const sample = `From: billing-update@secure-bank-alerts-routing.xyz
To: customer-vault@corporation.com
Subject: URGENT ACTION REQUIRED: Verify banking routing number now

Dear banking customer,
We detected highly suspicious credit card transactions on your online account. 
To prevent permanent account suspension, you must immediately click the link below 
and log in to verify your billing credentials:
http://verification-secure-portal.xyz/bank/login.php

Failure to complete account verification within 24 hours will result in permanent locking.
Thank you,
SecOps Financial Department`;
    setEmailText(sample);
  };

  return (
    <div className="flex-1 overflow-y-auto p-8 select-none">
      {/* Page Header */}
      <header className="flex justify-between items-center mb-8 border-b border-cyber-border pb-6">
        <div>
          <h2 className="font-mono text-xl font-bold tracking-widest text-slate-100 uppercase flex items-center gap-2">
            <MailWarning className="h-6 w-6 text-cyber-crimson animate-pulse" />
            Social Phishing Shield
          </h2>
          <p className="text-xs font-mono text-cyber-text tracking-wide uppercase mt-1">
            Analyze Email Payloads Using NLP & TF-IDF Machine Learning Classifiers
          </p>
        </div>
        
        <button
          onClick={loadBenchmarkSample}
          className="px-4 py-2 border border-cyber-blue border-opacity-35 hover:bg-cyber-blue hover:bg-opacity-10 text-cyber-blue font-mono text-xs rounded transition-all duration-300"
        >
          LOAD BENCHMARK SCAM SAMPLE
        </button>
      </header>

      {/* Grid: Form and Results */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Email Form Panel */}
        <div className="glass-panel p-6 rounded flex flex-col justify-between">
          <form onSubmit={handleScan} className="space-y-4">
            <div className="flex justify-between items-center">
              <label className="font-mono text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                <Terminal className="h-4 w-4 text-cyber-green" />
                Raw Email Message Payload
              </label>
              <span className="text-[10px] font-mono text-slate-500">
                CHAR_COUNT: {emailText.length}
              </span>
            </div>

            <textarea
              required
              rows={11}
              value={emailText}
              onChange={(e) => setEmailText(e.target.value)}
              placeholder="Paste email headers and body here..."
              className="w-full cyber-input text-[11px] leading-relaxed p-4 bg-cyber-dark bg-opacity-80 resize-none font-mono"
            />

            {error && (
              <div className="p-3 bg-cyber-crimson bg-opacity-10 border border-cyber-crimson border-opacity-30 text-cyber-crimson font-mono text-[10px] uppercase rounded">
                GATEWAY_ERROR: {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading || emailText.length < 10}
              className="w-full py-3 bg-cyber-crimson hover:bg-opacity-80 text-white font-mono font-bold text-xs uppercase tracking-widest rounded transition-all duration-300 shadow-glow-crimson flex justify-center items-center gap-2"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  TOKENIZING & CLASSIFYING...
                </>
              ) : (
                "ACTIVATE NLP THREAT SCAN"
              )}
            </button>
          </form>
        </div>

        {/* Inference Results Panel */}
        <div className="glass-panel p-6 rounded flex flex-col justify-between">
          {!result && !loading && (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-slate-400 font-mono">
              <Sparkles className="h-10 w-10 text-cyber-blue opacity-50 mb-3 animate-pulse-glow" />
              <p className="text-xs uppercase tracking-wider">Awaiting Threat Telemetries...</p>
              <p className="text-[10px] text-slate-500 mt-2 max-w-xs leading-relaxed">
                Submit an email block to trigger our natural language preprocessing and Scikit-learn Naive Bayes models.
              </p>
            </div>
          )}

          {loading && (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-cyber-crimson font-mono text-xs">
              <Loader2 className="h-8 w-8 animate-spin mb-4 text-cyber-crimson" />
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
                    Confidence assessment score calculated at: {(result.confidence_score * 100).toFixed(1)}%
                  </p>
                </div>
              </div>

              {/* Grid: Gauge and Features */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Confidence Bar Gauge */}
                <div className="bg-cyber-dark bg-opacity-50 border border-cyber-border rounded p-4 flex flex-col justify-center items-center">
                  <span className="font-mono text-[9px] text-slate-400 uppercase tracking-wider mb-3">
                    Inference Confidence Rating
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
                      <li key={idx}>{t}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Interactive preprocessed code viewer */}
              <div className="bg-cyber-dark bg-opacity-80 border border-cyber-border rounded p-3 text-[9px] font-mono text-cyber-blue select-text">
                <span className="text-slate-400 uppercase tracking-widest block mb-1">
                  NLP Pipeline Cleaned Token Stream
                </span>
                <div className="max-h-20 overflow-y-auto leading-relaxed leading-3 p-1">
                  {result.features_extracted?.cleaned_token_length > 0 ? (
                    `[ ${result.input_content.toLowerCase().split(' ').slice(0, 15).join(' , ')} ... ]`
                  ) : (
                    "No cleaned tokens parsed."
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default EmailAnalyzer;
