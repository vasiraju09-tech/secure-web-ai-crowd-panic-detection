
import React from 'react';
import { Shield, Eye, AlertTriangle, Play, Info } from 'lucide-react';

interface LandingPageProps {
  onStart: () => void;
}

const LandingPage: React.FC<LandingPageProps> = ({ onStart }) => {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-slate-950 space-y-12">
      <div className="text-center space-y-4 max-w-3xl">
        <div className="inline-flex items-center justify-center p-4 bg-emerald-500/10 rounded-2xl mb-4">
          <Shield className="w-12 h-12 text-emerald-500" />
        </div>
        <h1 className="text-5xl font-bold tracking-tight text-white">
          Secure Web AI
        </h1>
        <p className="text-xl text-slate-400">
          Professional crowd safety and movement analysis for smarter public space management.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-6xl w-full">
        <FeatureCard 
          icon={<Eye className="w-6 h-6" />}
          title="Motion Dynamics"
          description="Monitors speed and pattern of movement to detect anomalies instantly."
        />
        <FeatureCard 
          icon={<AlertTriangle className="w-6 h-6 text-amber-500" />}
          title="Safety Alerts"
          description="Automatic classification of crowd states into Normal, Overcrowded, or Danger."
        />
        <FeatureCard 
          icon={<Shield className="w-6 h-6 text-emerald-500" />}
          title="Privacy Focused"
          description="No individual tracking or facial recognition. Optimized for ethical surveillance."
        />
      </div>

      <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl max-w-2xl w-full">
        <div className="flex items-start space-x-4">
          <Info className="w-5 h-5 text-slate-500 flex-shrink-0 mt-1" />
          <p className="text-sm leading-relaxed text-slate-400">
            <strong>Security Notice:</strong> This platform is designed for dynamic crowd monitoring. We do not store personal data or identify individuals. Our focus is purely on kinetic safety patterns.
          </p>
        </div>
      </div>

      <button 
        onClick={onStart}
        className="flex items-center space-x-2 bg-emerald-500 hover:bg-emerald-400 text-white font-semibold py-4 px-12 rounded-xl transition-all shadow-lg shadow-emerald-500/20 active:scale-95"
      >
        <Play className="w-5 h-5 fill-current" />
        <span className="text-lg">Get Started</span>
      </button>

      <footer className="text-slate-600 text-sm">
        Version 2.5.0 • Enterprise Safety Solution
      </footer>
    </div>
  );
};

const FeatureCard = ({ icon, title, description }: { icon: React.ReactNode, title: string, description: string }) => (
  <div className="p-8 bg-slate-900/50 border border-slate-800 rounded-2xl space-y-4 hover:bg-slate-900 transition-colors">
    <div className="text-emerald-500">{icon}</div>
    <h3 className="text-lg font-semibold text-white">{title}</h3>
    <p className="text-sm text-slate-400 leading-relaxed">{description}</p>
  </div>
);

export default LandingPage;
