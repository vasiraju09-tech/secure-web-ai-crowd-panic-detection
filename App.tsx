
import React, { useState } from 'react';
import LandingPage from './components/LandingPage';
import Dashboard from './components/Dashboard';
import AuthPage from './components/AuthPage';

type AppStep = 'landing' | 'auth' | 'dashboard';

const App: React.FC = () => {
  const [step, setStep] = useState<AppStep>('landing');

  return (
    <div className="min-h-screen bg-slate-950 text-slate-50 selection:bg-emerald-500 selection:text-white">
      {step === 'landing' && (
        <LandingPage onStart={() => setStep('auth')} />
      )}
      
      {step === 'auth' && (
        <AuthPage onAuthSuccess={() => setStep('dashboard')} />
      )}
      
      {step === 'dashboard' && (
        <Dashboard onLogout={() => setStep('landing')} />
      )}
    </div>
  );
};

export default App;
