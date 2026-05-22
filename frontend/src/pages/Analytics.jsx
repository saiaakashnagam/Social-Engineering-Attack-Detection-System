import React, { useState, useEffect } from 'react';
import { BarChart3, Loader2, Sparkles, AlertTriangle, ShieldCheck, HelpCircle } from 'lucide-react';
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import api from '../services/api';
import { BarThreatChart } from '../components/ThreatChart';

const Analytics = () => {
  const [charts, setCharts] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchChartData = async () => {
    try {
      const res = await api.get('/analytics/charts');
      setCharts(res.data);
    } catch (err) {
      console.error("Failed to query threat intelligence charts.", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchChartData();
  }, []);

  if (loading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center font-mono text-xs text-cyber-green">
        <Loader2 className="h-8 w-8 animate-spin mb-4 text-cyber-green" />
        AGGREGATING THREAT INTELLIGENCE DATABASES...
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto p-8 select-none">
      {/* Page Header */}
      <header className="flex justify-between items-center mb-8 border-b border-cyber-border pb-6">
        <div>
          <h2 className="font-mono text-xl font-bold tracking-widest text-slate-100 uppercase flex items-center gap-2">
            <BarChart3 className="h-6 w-6 text-cyber-green animate-pulse-glow" />
            Threat Intelligence Analytics
          </h2>
          <p className="text-xs font-mono text-cyber-text tracking-wide uppercase mt-1">
            Aggregated visual metrics representing system scan distributions and severity classifications
          </p>
        </div>
      </header>

      {/* Grid: Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        {/* Bar Chart: Distribution */}
        <div className="glass-panel p-6 rounded flex flex-col justify-between">
          <h3 className="font-mono text-xs font-bold tracking-wider text-slate-400 uppercase mb-6 flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-cyber-blue" />
            Threat Channel Vectors Scan Distribution
          </h3>
          <BarThreatChart data={charts?.distribution || []} />
        </div>

        {/* Pie Chart: Severity */}
        <div className="glass-panel p-6 rounded flex flex-col justify-between">
          <h3 className="font-mono text-xs font-bold tracking-wider text-slate-400 uppercase mb-6 flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-cyber-crimson" />
            Alert Severity Classification Density
          </h3>
          
          <div className="h-72 w-full flex items-center justify-center relative">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={charts?.severity || []}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={90}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {(charts?.severity || []).map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#121a2e',
                    borderColor: '#1f2d4d',
                    fontFamily: 'JetBrains Mono',
                    fontSize: '11px',
                    color: '#f8fafc'
                  }}
                />
                <Legend
                  wrapperStyle={{
                    fontSize: '10px',
                    fontFamily: 'JetBrains Mono'
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Threat Intel Briefing */}
      <div className="glass-panel p-6 rounded select-text">
        <h4 className="font-mono text-xs font-bold text-slate-200 uppercase mb-4 flex items-center gap-2">
          <HelpCircle className="h-4 w-4 text-cyber-green" />
          SecOps Cybersecurity Intel Bulletin
        </h4>
        <div className="font-mono text-[10px] text-slate-400 leading-relaxed space-y-3">
          <p>
            <span className="text-cyber-crimson font-bold">CRITICAL VECTOR ALERT:</span> Lexical TLD manipulation 
            remains the primary exploit path for credential harvesting. High volumes of generated `.xyz` and `.top` 
            domains have been recorded targeting executive credentials.
          </p>
          <p>
            <span className="text-cyber-green font-bold">MITIGATION INDEX:</span> Models demonstrate strong Naive Bayes 
            convergence, logging a precision of 98.7% across standard email payloads. Ongoing training cycles 
            will incorporate fine-tuned BERT transformer weights to counter highly customized, low-token spear 
            phishing attempts.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Analytics;
