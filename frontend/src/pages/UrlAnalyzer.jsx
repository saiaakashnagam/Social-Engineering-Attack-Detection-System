import React, { useState } from 'react';
import { Link2, Terminal, Loader2, Sparkles, AlertCircle, ShieldCheck, CheckCircle, HelpCircle } from 'lucide-react';
import api from '../services/api';

const UrlAnalyzer = () => {
  const [urlInput, setUrlInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const handleScan = async (e) => {
    e.preventDefault();
    if (!urlInput || urlInput.length < 4) return;
    
    setLoading(true);
    setError(null);
    setResult(null);
    
    try {
      const res = await api.post('/analyze/url', { url: urlInput });
      setResult(res.data);
    } catch (err) {
      setError(err.response?.data?.detail || "URL Threat analysis failed on gateway.");
    } finally {
      setLoading(false);
    }
  };

  const loadBenchmarkSample = () => {
    setUrlInput("http://secure-paypal-login-portal.xyz/billing/verify.php?session=active");
  };

  return (
    <div className="flex-1 overflow-y-auto p-8 select-none">
      {/* Page Header */}
      <header className="flex justify-between items-center mb-8 border-b border-cyber-border pb-6">
        <div>
          <h2 className="font-mono text-xl font-bold tracking-widest text-slate-100 uppercase flex items-center gap-2">
            <Link2 className="h-6 w-6 text-cyber-blue animate-pulse-glow" />
            Lexical Domain Scan
          </h2>
          <p className="text-xs font-mono text-cyber-text tracking-wide uppercase mt-1">
            Analyze URL structures and TLD signatures using Random Forest lexical feature mapping
          </p>
        </div>
        
        <button
          onClick={loadBenchmarkSample}
          className="px-4 py-2 border border-cyber-blue border-opacity-35 hover:bg-cyber-blue hover:bg-opacity-10 text-cyber-blue font-mono text-xs rounded transition-all duration-300"
        >
          LOAD BENCHMARK MALICIOUS URL
        </button>
      </header>

      {/* Grid: Form and Results */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* URL Form Panel */}
        <div className="glass-panel p-6 rounded flex flex-col justify-between">
          <form onSubmit={handleScan} className="space-y-4">
            <div className="flex justify-between items-center">
              <label className="font-mono text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                <Terminal className="h-4 w-4 text-cyber-blue" />
                Target Scan Address URL
              </label>
            </div>

            <input
              type="text"
              required
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              placeholder="e.g. www.paypal.com-secure-login-vault.xyz/update"
              className="w-full cyber-input text-xs"
            />

            {error && (
              <div className="p-3 bg-cyber-crimson bg-opacity-10 border border-cyber-crimson border-opacity-30 text-cyber-crimson font-mono text-[10px] uppercase rounded">
                GATEWAY_ERROR: {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading || urlInput.length < 4}
              className="w-full py-3 bg-cyber-blue hover:bg-opacity-80 text-cyber-dark font-mono font-bold text-xs uppercase tracking-widest rounded transition-all duration-300 shadow-glow-blue flex justify-center items-center gap-2"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  PROFILING LEXICAL COEFFICIENTS...
                </>
              ) : (
                "ACTIVATE LEXICAL DOMAIN DISCRIMINATOR"
              )}
            </button>
          </form>

          {/* Lexical explanation sidebar */}
          <div className="mt-6 bg-cyber-dark bg-opacity-40 border border-cyber-border rounded p-4 text-[10px] font-mono leading-relaxed text-slate-400">
            <h4 className="text-slate-200 uppercase mb-2 font-bold flex items-center gap-1.5">
              <HelpCircle className="h-4 w-4 text-cyber-blue" />
              What is Lexical Domain Mapping?
            </h4>
            <p>
              Attackers utilize URL shortening, subdomain compounding, and raw IP hosting to trick victims. 
              Our service extracts 16 distinct numerical properties (including TLD risk, dot frequencies, 
              entropy indexes, and authority shifts) to evaluate the structural integrity of domains.
            </p>
          </div>
        </div>

        {/* URL Results Panel */}
        <div className="glass-panel p-6 rounded flex flex-col justify-between">
          {!result && !loading && (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-slate-400 font-mono">
              <Sparkles className="h-10 w-10 text-cyber-blue opacity-50 mb-3 animate-pulse-glow" />
              <p className="text-xs uppercase tracking-wider">Awaiting Scan Telemetries...</p>
              <p className="text-[10px] text-slate-500 mt-2 max-w-xs leading-relaxed">
                Submit a URL pointer to check domain TLD safety indexes and security configurations.
              </p>
            </div>
          )}

          {loading && (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-cyber-blue font-mono text-xs">
              <Loader2 className="h-8 w-8 animate-spin mb-4 text-cyber-blue" />
              ANALYZING DOMAIN SIGNATURES...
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
                    Risk coefficient calculated at: {(result.confidence_score * 100).toFixed(1)}%
                  </p>
                </div>
              </div>

              {/* Lexical Metric Checklist */}
              <div className="bg-cyber-dark bg-opacity-50 border border-cyber-border rounded p-4 font-mono text-[10px]">
                <span className="text-slate-400 uppercase tracking-widest block mb-3 font-bold text-cyber-blue">
                  Lexical Feature Coefficients
                </span>
                
                <div className="grid grid-cols-2 gap-x-6 gap-y-2 text-slate-300">
                  <div className="flex justify-between border-b border-cyber-border pb-1">
                    <span>URL LENGTH:</span>
                    <span className="text-slate-100">{result.features_extracted?.url_length || 0}</span>
                  </div>
                  <div className="flex justify-between border-b border-cyber-border pb-1">
                    <span>DOT COUNT:</span>
                    <span className="text-slate-100">{result.features_extracted?.dot_count || 0}</span>
                  </div>
                  <div className="flex justify-between border-b border-cyber-border pb-1">
                    <span>SUSPICIOUS TLD:</span>
                    <span className={result.features_extracted?.suspicious_tld ? 'text-cyber-crimson' : 'text-cyber-green'}>
                      {result.features_extracted?.suspicious_tld ? 'YES' : 'NO'}
                    </span>
                  </div>
                  <div className="flex justify-between border-b border-cyber-border pb-1">
                    <span>IS HTTPS SECURE:</span>
                    <span className={result.features_extracted?.is_https ? 'text-cyber-green' : 'text-cyber-crimson'}>
                      {result.features_extracted?.is_https ? 'YES' : 'NO'}
                    </span>
                  </div>
                  <div className="flex justify-between border-b border-cyber-border pb-1">
                    <span>USES SHORTENER:</span>
                    <span className={result.features_extracted?.is_shortened ? 'text-cyber-crimson' : 'text-cyber-green'}>
                      {result.features_extracted?.is_shortened ? 'YES' : 'NO'}
                    </span>
                  </div>
                  <div className="flex justify-between border-b border-cyber-border pb-1">
                    <span>RAW IP HOSTNAME:</span>
                    <span className={result.features_extracted?.has_ip_hostname ? 'text-cyber-crimson' : 'text-cyber-green'}>
                      {result.features_extracted?.has_ip_hostname ? 'YES' : 'NO'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Bulleted Threats */}
              {result.threats_detected?.length > 0 && (
                <div className="bg-cyber-dark bg-opacity-60 border border-cyber-border rounded p-4 font-mono text-[10px]">
                  <span className="text-slate-400 uppercase tracking-widest block mb-2 text-cyber-crimson font-bold">
                    Security Vulnerability Indicators Flagged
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

export default UrlAnalyzer;
