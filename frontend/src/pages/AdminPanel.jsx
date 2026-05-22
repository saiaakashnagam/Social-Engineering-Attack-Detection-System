import React, { useState, useEffect } from 'react';
import { Sliders, Loader2, ShieldCheck, Terminal, Users, History, BellRing, Check } from 'lucide-react';
import api from '../services/api';

const AdminPanel = () => {
  const [activeTab, setActiveTab] = useState('alerts');
  const [alerts, setAlerts] = useState([]);
  const [detections, setDetections] = useState([]);
  const [users, setUsers] = useState([]);
  const [audits, setAudits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(null);

  const fetchAdminData = async () => {
    try {
      const [alertsRes, detectionsRes, usersRes, auditsRes] = await Promise.all([
        api.get('/admin/alerts'),
        api.get('/admin/detections'),
        api.get('/admin/users'),
        api.get('/admin/audit-logs')
      ]);
      setAlerts(alertsRes.data);
      setDetections(detectionsRes.data);
      setUsers(usersRes.data);
      setAudits(auditsRes.data);
    } catch (err) {
      console.error("Failed to query administration logs.", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, []);

  const handleResolveAlert = async (alertId) => {
    setActionLoading(alertId);
    try {
      await api.post(`/admin/alerts/${alertId}/resolve`);
      
      // Update state immediately
      setAlerts(prev => prev.map(a => a.id === alertId ? { ...a, resolved: true } : a));
      
      // Refetch audits to append dismiss logs
      const auditsRes = await api.get('/admin/audit-logs');
      setAudits(auditsRes.data);
    } catch (err) {
      console.error("Failed to dismiss alert.", err);
    } finally {
      setActionLoading(null);
    }
  };

  if (loading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center font-mono text-xs text-cyber-crimson">
        <Loader2 className="h-8 w-8 animate-spin mb-4 text-cyber-crimson" />
        DECRYPTING SECOPS DATASTORES...
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto p-8 select-none">
      {/* Page Header */}
      <header className="flex justify-between items-center mb-8 border-b border-cyber-border pb-6">
        <div>
          <h2 className="font-mono text-xl font-bold tracking-widest text-slate-100 uppercase flex items-center gap-2">
            <Sliders className="h-6 w-6 text-cyber-crimson animate-pulse" />
            SecOps Admin Console
          </h2>
          <p className="text-xs font-mono text-cyber-text tracking-wide uppercase mt-1">
            Audit Enterprise Detections, Operator Session logs, and System Alarms
          </p>
        </div>
      </header>

      {/* Tabs */}
      <div className="flex border-b border-cyber-border mb-6">
        <button
          onClick={() => setActiveTab('alerts')}
          className={`px-6 py-3 font-mono text-xs uppercase tracking-wider flex items-center gap-2 transition-colors border-b-2 ${
            activeTab === 'alerts' ? 'border-cyber-crimson text-cyber-crimson' : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <BellRing className="h-4 w-4" />
          Active Alarms ({alerts.filter(a => !a.resolved).length})
        </button>

        <button
          onClick={() => setActiveTab('detections')}
          className={`px-6 py-3 font-mono text-xs uppercase tracking-wider flex items-center gap-2 transition-colors border-b-2 ${
            activeTab === 'detections' ? 'border-cyber-blue text-cyber-blue' : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Terminal className="h-4 w-4" />
          Threat Log
        </button>

        <button
          onClick={() => setActiveTab('users')}
          className={`px-6 py-3 font-mono text-xs uppercase tracking-wider flex items-center gap-2 transition-colors border-b-2 ${
            activeTab === 'users' ? 'border-cyber-green text-cyber-green' : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Users className="h-4 w-4" />
          Operators
        </button>

        <button
          onClick={() => setActiveTab('audits')}
          className={`px-6 py-3 font-mono text-xs uppercase tracking-wider flex items-center gap-2 transition-colors border-b-2 ${
            activeTab === 'audits' ? 'border-cyber-blue text-cyber-blue' : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <History className="h-4 w-4" />
          Audit Trail
        </button>
      </div>

      {/* Tab Panels */}
      <div className="glass-panel p-6 rounded min-h-[380px] overflow-x-auto select-text">
        {/* TAB 1: SYSTEM ALERTS */}
        {activeTab === 'alerts' && (
          <div className="space-y-4">
            {alerts.length === 0 ? (
              <div className="flex flex-col items-center justify-center p-8 text-center text-slate-400 font-mono text-xs">
                <ShieldCheck className="h-10 w-10 text-cyber-green mb-2 animate-pulse-glow" />
                ALL SYSTEM THREATS MITIGATED. NO CORE ALARMS RUNNING.
              </div>
            ) : (
              <div className="space-y-3">
                {alerts.map((a) => (
                  <div
                    key={a.id}
                    className={`p-4 rounded border font-mono text-xs flex justify-between items-center ${
                      a.resolved 
                        ? 'bg-cyber-dark bg-opacity-30 border-cyber-border opacity-60'
                        : (a.severity === 'critical' ? 'bg-cyber-crimson bg-opacity-10 border-cyber-crimson' : 'bg-cyber-amber bg-opacity-10 border-cyber-amber')
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className={`px-2 py-0.5 rounded text-[8px] font-bold uppercase tracking-wider ${
                          a.resolved ? 'bg-slate-800 text-slate-400' : 'bg-cyber-crimson bg-opacity-20 text-cyber-crimson'
                        }`}>
                          {a.severity}
                        </span>
                        <span className="text-[10px] text-slate-400">
                          {new Date(a.created_at).toLocaleString()}
                        </span>
                      </div>
                      <p className="text-slate-200">{a.message}</p>
                    </div>

                    {!a.resolved ? (
                      <button
                        onClick={() => handleResolveAlert(a.id)}
                        disabled={actionLoading === a.id}
                        className="px-4 py-2 bg-cyber-green hover:bg-opacity-80 text-cyber-dark font-mono font-bold text-[10px] uppercase tracking-widest rounded transition-all duration-300 flex items-center gap-1.5"
                      >
                        {actionLoading === a.id ? (
                          <Loader2 className="h-3 w-3 animate-spin" />
                        ) : (
                          <Check className="h-3.5 w-3.5" />
                        )}
                        RESOLVE ALARM
                      </button>
                    ) : (
                      <span className="text-[10px] text-cyber-green font-bold flex items-center gap-1 uppercase tracking-wider select-none">
                        <ShieldCheck className="h-4 w-4" /> RESOLVED
                      </span>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: DETECTIONS THREAT LOG */}
        {activeTab === 'detections' && (
          <table className="w-full font-mono text-xs text-left border-collapse">
            <thead>
              <tr className="border-b border-cyber-border text-slate-400 uppercase tracking-widest font-bold text-[10px]">
                <th className="pb-3 pr-4">Scan ID</th>
                <th className="pb-3 px-4">Channel</th>
                <th className="pb-3 px-4">Content Checked</th>
                <th className="pb-3 px-4">Threat Level</th>
                <th className="pb-3 px-4">Conf.</th>
                <th className="pb-3 pl-4">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-cyber-border divide-opacity-30">
              {detections.map((d) => (
                <tr key={d.id} className="hover:bg-slate-800 hover:bg-opacity-25 transition-colors">
                  <td className="py-3.5 pr-4 text-cyber-blue font-bold truncate max-w-[80px]" title={d.id}>
                    {d.id.substring(0, 8)}...
                  </td>
                  <td className="py-3.5 px-4 font-semibold uppercase text-slate-300">
                    {d.type}
                  </td>
                  <td className="py-3.5 px-4 text-slate-400 truncate max-w-[200px]" title={d.input_content}>
                    {d.input_content}
                  </td>
                  <td className="py-3.5 px-4 font-bold">
                    <span className={`px-2 py-0.5 rounded text-[10px] uppercase ${
                      d.result === 'malicious' ? 'text-cyber-crimson bg-cyber-crimson bg-opacity-10' : (d.result === 'suspicious' ? 'text-cyber-amber bg-cyber-amber bg-opacity-10' : 'text-cyber-green bg-cyber-green bg-opacity-10')
                    }`}>
                      {d.result}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-slate-300">
                    {(d.confidence_score * 100).toFixed(0)}%
                  </td>
                  <td className="py-3.5 pl-4 text-slate-400">
                    {new Date(d.timestamp).toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {/* TAB 3: OPERATORS LIST */}
        {activeTab === 'users' && (
          <table className="w-full font-mono text-xs text-left border-collapse">
            <thead>
              <tr className="border-b border-cyber-border text-slate-400 uppercase tracking-widest font-bold text-[10px]">
                <th className="pb-3 pr-4">User Callsign</th>
                <th className="pb-3 px-4">Operator Email</th>
                <th className="pb-3 px-4">Access Level</th>
                <th className="pb-3 pl-4">Enrolled Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-cyber-border divide-opacity-30">
              {users.map((u) => (
                <tr key={u.id} className="hover:bg-slate-800 hover:bg-opacity-25 transition-colors">
                  <td className="py-3.5 pr-4 text-slate-200 font-semibold">{u.username}</td>
                  <td className="py-3.5 px-4 text-slate-400">{u.email}</td>
                  <td className="py-3.5 px-4">
                    <span className={`px-2.5 py-0.5 rounded text-[10px] uppercase font-bold ${
                      u.role === 'admin' ? 'bg-cyber-crimson bg-opacity-20 text-cyber-crimson border border-cyber-crimson border-opacity-30' : 'bg-cyber-blue bg-opacity-20 text-cyber-blue border border-cyber-blue border-opacity-30'
                    }`}>
                      {u.role}
                    </span>
                  </td>
                  <td className="py-3.5 pl-4 text-slate-400">
                    {new Date(u.created_at).toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {/* TAB 4: AUDIT TRAIL LOGS */}
        {activeTab === 'audits' && (
          <table className="w-full font-mono text-xs text-left border-collapse">
            <thead>
              <tr className="border-b border-cyber-border text-slate-400 uppercase tracking-widest font-bold text-[10px]">
                <th className="pb-3 pr-4">Timestamp</th>
                <th className="pb-3 px-4">SecOps Action</th>
                <th className="pb-3 px-4">Gateway Node</th>
                <th className="pb-3 px-4">Task Status</th>
                <th className="pb-3 pl-4">Audited Event Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-cyber-border divide-opacity-30">
              {audits.map((l) => (
                <tr key={l.id} className="hover:bg-slate-800 hover:bg-opacity-25 transition-colors">
                  <td className="py-3.5 pr-4 text-slate-400">
                    {new Date(l.timestamp).toLocaleString()}
                  </td>
                  <td className="py-3.5 px-4 text-cyber-blue font-bold uppercase">{l.action}</td>
                  <td className="py-3.5 px-4 text-slate-300 font-semibold">{l.ip_address}</td>
                  <td className="py-3.5 px-4">
                    <span className={`font-semibold uppercase ${
                      l.status === 'success' ? 'text-cyber-green' : 'text-cyber-crimson'
                    }`}>
                      {l.status}
                    </span>
                  </td>
                  <td className="py-3.5 pl-4 text-slate-400 truncate max-w-[280px]" title={l.details}>
                    {l.details}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default AdminPanel;
