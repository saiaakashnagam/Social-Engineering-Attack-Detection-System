import React, { useState } from 'react';
import { ShieldAlert, User, Mail, KeyRound, Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Signup = ({ onToggle }) => {
  const { signup } = useAuth();
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [localErr, setLocalErr] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLocalErr('');
    setLoading(true);
    
    try {
      await signup(username, email, password);
    } catch (err) {
      setLocalErr(err.message || 'Operator registration failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-cyber-dark flex items-center justify-center p-4 relative overflow-hidden select-none">
      {/* Decorative background gradients */}
      <div className="absolute w-[450px] h-[450px] rounded-full bg-cyber-blue opacity-5 blur-[120px] -top-24 -left-24 animate-pulse-glow"></div>
      <div className="absolute w-[450px] h-[450px] rounded-full bg-cyber-green opacity-5 blur-[120px] -bottom-24 -right-24 animate-pulse-glow"></div>
      <div className="matrix-bg"></div>

      <div className="w-full max-w-md glass-panel p-8 rounded relative z-10">
        {/* Brand */}
        <div className="text-center mb-8">
          <div className="inline-flex p-4 rounded bg-cyber-green bg-opacity-10 text-cyber-green mb-4 border border-cyber-green border-opacity-20 shadow-glow-green animate-pulse-glow">
            <ShieldAlert className="h-10 w-10" />
          </div>
          <h2 className="font-mono text-lg font-bold tracking-widest text-slate-100 uppercase">
            Aegis Registration
          </h2>
          <p className="text-xs font-mono text-cyber-text tracking-wide uppercase mt-1">
            Enroll New Operator Profile
          </p>
        </div>

        {localErr && (
          <div className="mb-6 p-4 rounded bg-cyber-crimson bg-opacity-10 border border-cyber-crimson border-opacity-25 text-cyber-crimson font-mono text-[11px] uppercase tracking-wide">
            {localErr}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1">
            <label className="block font-mono text-[9px] font-bold text-slate-400 uppercase tracking-widest">
              Operator Callsign (Username)
            </label>
            <div className="relative">
              <User className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-500" />
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="cyber_analyst"
                className="w-full pl-11 pr-4 py-2.5 cyber-input text-xs"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="block font-mono text-[9px] font-bold text-slate-400 uppercase tracking-widest">
              SecOps Email Address
            </label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-500" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="officer@aegis.io"
                className="w-full pl-11 pr-4 py-2.5 cyber-input text-xs"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="block font-mono text-[9px] font-bold text-slate-400 uppercase tracking-widest">
              Security Passcode
            </label>
            <div className="relative">
              <KeyRound className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-500" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Min 6 characters"
                className="w-full pl-11 pr-4 py-2.5 cyber-input text-xs"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-cyber-green hover:bg-opacity-80 text-cyber-dark font-mono font-bold text-xs uppercase tracking-widest rounded transition-all duration-300 shadow-glow-green hover:scale-[1.01] flex justify-center items-center gap-2 mt-4"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Registering Signature...
              </>
            ) : (
              "Establish Profile"
            )}
          </button>
        </form>

        <div className="text-center mt-6">
          <button
            onClick={onToggle}
            className="font-mono text-[10px] text-slate-400 hover:text-cyber-green uppercase tracking-widest transition-colors"
          >
            Authorized Login Gateway
          </button>
        </div>
      </div>
    </div>
  );
};

export default Signup;
