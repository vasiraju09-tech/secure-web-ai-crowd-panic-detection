
import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Camera, Upload, StopCircle, RefreshCw, X, AlertOctagon, UserCheck, ShieldAlert, Activity, LayoutDashboard, LogOut } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { CrowdState, MotionDataPoint, AnalysisResult } from '../types';
import MotionAnalyzer from './MotionAnalyzer';
import { analyzeScene } from '../services/geminiService';
import { audioService } from '../services/audioService';

interface DashboardProps {
  onLogout?: () => void;
}

const Dashboard: React.FC<DashboardProps> = ({ onLogout }) => {
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [videoFile, setVideoFile] = useState<string | null>(null);
  const [crowdState, setCrowdState] = useState<CrowdState>(CrowdState.NORMAL);
  const [motionData, setMotionData] = useState<MotionDataPoint[]>([]);
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Sound logic
  useEffect(() => {
    if (crowdState === CrowdState.DANGER) {
      audioService.startDangerAlert();
    } else if (crowdState === CrowdState.OVERCROWDED) {
      audioService.stopDangerAlert();
      audioService.playSingleBeep(440, 0.3);
    } else {
      audioService.stopDangerAlert();
    }
  }, [crowdState]);

  // Handle Motion Intensity
  const handleIntensityChange = useCallback((intensity: number) => {
    setMotionData(prev => {
      const newData = [...prev, { time: new Date().toLocaleTimeString(), intensity }];
      if (newData.length > 50) return newData.slice(1);
      return newData;
    });
  }, []);

  // Periodic AI Analysis (every 5 seconds)
  useEffect(() => {
    let interval: number;
    if (isCameraActive || videoFile) {
      interval = window.setInterval(async () => {
        if (!videoRef.current || isAnalyzing) return;
        
        const canvas = document.createElement('canvas');
        canvas.width = videoRef.current.videoWidth;
        canvas.height = videoRef.current.videoHeight;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(videoRef.current, 0, 0);
          const base64 = canvas.toDataURL('image/jpeg', 0.7);
          setIsAnalyzing(true);
          const result = await analyzeScene(base64);
          if (result) setAnalysis(result);
          setIsAnalyzing(false);
        }
      }, 5000);
    }
    return () => clearInterval(interval);
  }, [isCameraActive, videoFile, isAnalyzing]);

  const startCamera = async () => {
    try {
      setVideoFile(null);
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        setIsCameraActive(true);
      }
    } catch (err) {
      console.error("Camera access denied", err);
    }
  };

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
      videoRef.current.srcObject = null;
      setIsCameraActive(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      stopCamera();
      const url = URL.createObjectURL(file);
      setVideoFile(url);
      if (videoRef.current) {
        videoRef.current.src = url;
        videoRef.current.play();
      }
    }
  };

  const removeVideo = () => {
    setVideoFile(null);
    if (videoRef.current) {
      videoRef.current.src = '';
    }
  };

  const getStatusClasses = () => {
    switch (crowdState) {
      case CrowdState.DANGER: return 'bg-red-500/10 border-red-500/50 text-red-500';
      case CrowdState.OVERCROWDED: return 'bg-amber-500/10 border-amber-500/50 text-amber-500';
      default: return 'bg-emerald-500/10 border-emerald-500/50 text-emerald-500';
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col p-4 md:p-8 space-y-6">
      {/* Navbar */}
      <div className="flex items-center justify-between border-b border-slate-900 pb-6">
        <div className="flex items-center space-x-3">
          <div className="bg-emerald-500 p-2 rounded-lg">
            <LayoutDashboard className="w-6 h-6 text-white" />
          </div>
          <h1 className="text-xl font-bold text-white tracking-tight">Secure Web AI</h1>
        </div>
        <div className="flex items-center space-x-4">
          <div className="hidden sm:flex items-center space-x-3 bg-slate-900 px-4 py-2 rounded-full border border-slate-800">
            <div className="w-2 h-2 bg-emerald-500 rounded-full"></div>
            <span className="text-xs text-slate-400 font-medium">Monitoring Active</span>
          </div>
          <button 
            onClick={onLogout}
            className="p-2.5 bg-slate-900 border border-slate-800 text-slate-400 rounded-xl hover:text-white hover:border-slate-700 transition-all group"
            title="Sign Out"
          >
            <LogOut className="w-5 h-5 group-hover:translate-x-0.5 transition-transform" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 flex-grow">
        
        {/* Main Workspace */}
        <div className="lg:col-span-8 flex flex-col space-y-6">
          <div className="relative aspect-video bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
            {!(isCameraActive || videoFile) && (
              <div className="absolute inset-0 flex flex-col items-center justify-center space-y-6 bg-slate-950/80 z-10 backdrop-blur-sm">
                <div className="text-center space-y-2">
                  <h3 className="text-white font-semibold">Ready to Monitor</h3>
                  <p className="text-slate-500 text-sm">Select a video source to begin analysis</p>
                </div>
                <div className="flex space-x-3">
                  <button onClick={startCamera} className="flex items-center space-x-2 bg-emerald-500 text-white px-5 py-2.5 rounded-xl font-semibold hover:bg-emerald-400 transition-all shadow-lg shadow-emerald-500/20">
                    <Camera className="w-4 h-4" /> <span>Live Feed</span>
                  </button>
                  <button onClick={() => fileInputRef.current?.click()} className="flex items-center space-x-2 bg-slate-800 text-white px-5 py-2.5 rounded-xl font-semibold hover:bg-slate-700 transition-all">
                    <Upload className="w-4 h-4" /> <span>Upload</span>
                  </button>
                </div>
              </div>
            )}
            
            <video 
              ref={videoRef} 
              autoPlay 
              muted 
              loop 
              playsInline 
              className="w-full h-full object-cover"
            />
            
            {/* Status Indicator */}
            <div className="absolute top-6 right-6 z-20">
              <div className={`flex items-center space-x-2 px-5 py-2.5 border rounded-full font-bold uppercase text-xs tracking-wider backdrop-blur-md shadow-2xl transition-all duration-300 ${getStatusClasses()}`}>
                {crowdState === CrowdState.DANGER ? <AlertOctagon className="w-4 h-4" /> : 
                 crowdState === CrowdState.OVERCROWDED ? <Activity className="w-4 h-4" /> : 
                 <UserCheck className="w-4 h-4" />}
                <span>{crowdState}</span>
              </div>
            </div>

            {/* Controls Overlay */}
            {(isCameraActive || videoFile) && (
              <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex space-x-3 bg-slate-950/50 backdrop-blur-md p-2 rounded-2xl border border-slate-800 shadow-2xl opacity-0 hover:opacity-100 transition-opacity">
                {isCameraActive ? (
                  <button onClick={stopCamera} className="flex items-center space-x-2 px-4 py-2 bg-red-500/20 text-red-400 rounded-xl hover:bg-red-500/30 transition-colors">
                    <StopCircle className="w-4 h-4" /> <span className="text-xs font-bold uppercase">Stop</span>
                  </button>
                ) : (
                  <button onClick={removeVideo} className="flex items-center space-x-2 px-4 py-2 bg-slate-800 text-white rounded-xl hover:bg-slate-700 transition-colors">
                    <X className="w-4 h-4" /> <span className="text-xs font-bold uppercase">Clear</span>
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Metrics Card */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 h-60">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                <Activity className="w-4 h-4 text-emerald-500" /> Movement Intensity Log
              </h3>
              <div className="flex items-center gap-4 text-[10px] uppercase font-bold text-slate-500">
                <div className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-emerald-500"></span> Normal</div>
                <div className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-amber-500"></span> Caution</div>
                <div className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-red-500"></span> Warning</div>
              </div>
            </div>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={motionData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                <XAxis dataKey="time" hide />
                <YAxis domain={[0, 100]} hide />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #334155', borderRadius: '12px', fontSize: '12px' }}
                />
                <Line 
                  type="monotone" 
                  dataKey="intensity" 
                  stroke={crowdState === CrowdState.DANGER ? '#ef4444' : crowdState === CrowdState.OVERCROWDED ? '#f59e0b' : '#10b981'} 
                  strokeWidth={3} 
                  dot={false}
                  animationDuration={500}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Sidebar */}
        <div className="lg:col-span-4 flex flex-col space-y-6">
          {/* Status Advisory Card */}
          <div className={`p-8 rounded-2xl border transition-all duration-300 space-y-4 shadow-xl ${getStatusClasses()}`}>
            <div className="space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-widest opacity-60">Safety Level</span>
              <p className="text-2xl font-bold">
                {crowdState === CrowdState.DANGER ? 'Urgent Alert' : 
                 crowdState === CrowdState.OVERCROWDED ? 'High Density' : 
                 'Normal Activity'}
              </p>
            </div>
            <p className="text-sm leading-relaxed font-medium">
              {crowdState === CrowdState.DANGER ? 
                "Emergency procedures required. Sudden kinetic energy spike detected. Evacuation routes should be cleared." : 
               crowdState === CrowdState.OVERCROWDED ? 
                "Area reaching maximum capacity. Flow stabilization suggested to prevent bottlenecks." : 
                "All patterns within normal operational limits. Scene status stable."}
            </p>
          </div>

          {/* AI Insights Card */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 flex flex-col flex-grow">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                <RefreshCw className={`w-4 h-4 text-emerald-500 ${isAnalyzing ? 'animate-spin' : ''}`} /> Semantic Insight
              </h3>
              {isAnalyzing && <span className="text-[10px] text-emerald-500 font-bold uppercase animate-pulse">Analyzing...</span>}
            </div>
            
            {!analysis ? (
              <div className="flex flex-col items-center justify-center flex-grow py-12 text-slate-600 text-center">
                <Activity className="w-10 h-10 mb-4 opacity-20" />
                <p className="text-xs max-w-[180px]">Stream video for real-time situational AI analysis.</p>
              </div>
            ) : (
              <div className="space-y-6">
                <div>
                  <h4 className="text-[10px] font-bold text-slate-500 uppercase mb-3 tracking-widest">Entities Detected</h4>
                  <div className="flex flex-wrap gap-2">
                    {analysis.objects.map((obj, i) => (
                      <span key={i} className="text-[11px] font-medium px-3 py-1 bg-slate-800 border border-slate-700 rounded-full text-slate-300">
                        {obj}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
                  <h4 className="text-[10px] font-bold text-slate-500 uppercase mb-2 tracking-widest">Situation Summary</h4>
                  <p className="text-xs text-slate-300 leading-relaxed italic">
                    "{analysis.situation}"
                  </p>
                </div>
                <div className="space-y-2">
                  <h4 className="text-[10px] font-bold text-emerald-500 uppercase tracking-widest">Recommendation</h4>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    {analysis.recommendation}
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Source Management Buttons */}
          <div className="grid grid-cols-2 gap-3">
            <button 
              onClick={() => setIsCameraActive(prev => prev ? (stopCamera(), false) : (startCamera(), true))}
              className={`flex items-center justify-center space-x-2 py-3.5 rounded-xl font-bold text-xs transition-all ${isCameraActive ? 'bg-red-500/10 text-red-500 border border-red-500/30' : 'bg-slate-900 border border-slate-800 text-white hover:bg-slate-800'}`}
            >
              {isCameraActive ? <StopCircle className="w-4 h-4" /> : <Camera className="w-4 h-4" />}
              <span>{isCameraActive ? 'Stop Stream' : 'Live Source'}</span>
            </button>
            <button 
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center justify-center space-x-2 py-3.5 bg-slate-900 border border-slate-800 text-white hover:bg-slate-800 rounded-xl font-bold text-xs transition-all"
            >
              <Upload className="w-4 h-4" />
              <span>Load Video</span>
            </button>
          </div>
        </div>
      </div>

      <input type="file" ref={fileInputRef} onChange={handleFileUpload} accept="video/*" className="hidden" />
      <MotionAnalyzer videoRef={videoRef} onIntensityChange={handleIntensityChange} onStateChange={setCrowdState} />
      
      <div className="mt-8 flex items-center justify-center space-x-6 text-[10px] text-slate-600 font-medium uppercase tracking-widest">
        <p>Anonymous Tracking Active</p>
        <span className="w-1 h-1 bg-slate-800 rounded-full"></span>
        <p>GDPR Compliant System</p>
        <span className="w-1 h-1 bg-slate-800 rounded-full"></span>
        <p>© 2025 Secure Web AI</p>
      </div>
    </div>
  );
};

export default Dashboard;
