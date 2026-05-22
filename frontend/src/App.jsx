import React, { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import EmailAnalyzer from './pages/EmailAnalyzer';
import UrlAnalyzer from './pages/UrlAnalyzer';
import MessageAnalyzer from './pages/MessageAnalyzer';
import Analytics from './pages/Analytics';
import AdminPanel from './pages/AdminPanel';
import Login from './pages/Login';
import Signup from './pages/Signup';

const MainLayout = () => {
  const [currentPage, setCurrentPage] = useState('dashboard');
  const { user } = useAuth();

  const renderPage = () => {
    switch (currentPage) {
      case 'dashboard':
        return <Dashboard />;
      case 'email':
        return <EmailAnalyzer />;
      case 'url':
        return <UrlAnalyzer />;
      case 'message':
        return <MessageAnalyzer />;
      case 'analytics':
        return <Analytics />;
      case 'admin':
        return user?.role === 'admin' ? <AdminPanel /> : <Dashboard />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-cyber-dark text-slate-100 select-none">
      {/* Dynamic matrix background animation under the dashboard */}
      <div className="matrix-bg"></div>
      
      {/* Sidebar Nav */}
      <Sidebar currentPage={currentPage} setCurrentPage={setCurrentPage} />

      {/* Main Core View Area */}
      <main className="flex-1 flex flex-col min-w-0 bg-cyber-dark bg-opacity-20 overflow-hidden">
        {renderPage()}
      </main>
    </div>
  );
};

const AuthGate = () => {
  const { user, loading } = useAuth();
  const [isLogin, setIsLogin] = useState(true);

  if (loading) {
    return (
      <div className="min-h-screen bg-cyber-dark flex flex-col items-center justify-center font-mono text-xs text-cyber-blue">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-cyber-blue mb-4"></div>
        BOOTSTRAPPING AEGIS NETWORK PROTOCOLS...
      </div>
    );
  }

  if (!user) {
    return isLogin ? (
      <Login onToggle={() => setIsLogin(false)} />
    ) : (
      <Signup onToggle={() => setIsLogin(true)} />
    );
  }

  return <MainLayout />;
};

const App = () => {
  return (
    <AuthProvider>
      <AuthGate />
    </AuthProvider>
  );
};

export default App;
