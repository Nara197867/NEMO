import React, { useState, useEffect, useRef } from 'react';
import { auth, googleProvider, db } from './firebase';
import { signInWithPopup, signOut, onAuthStateChanged, User } from 'firebase/auth';
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import { motion, AnimatePresence } from 'motion/react';
import logoImg from '../NN.jpg';
import { 
  LayoutDashboard, 
  Camera, 
  Image as ImageIcon, 
  BookOpen, 
  Settings, 
  LogOut, 
  Globe,
  Moon,
  Sun,
  ChevronRight,
  Activity,
  Play,
  Square,
  Camera as CameraIcon,
  Lock,
  User as UserIcon,
  ShieldCheck,
  Wifi,
  WifiOff
} from 'lucide-react';
import { SensorDisplay } from './components/SensorDisplay';
import { CameraFeed } from './components/CameraFeed';
import { Gallery } from './components/Gallery';
import { MarineGuide } from './components/MarineGuide';
import { translations, Language } from './translations';
import type { ThrusterCommand } from './types';
import { speakVoiceAlert } from './services/voiceAlertService';

type Tab = 'dashboard' | 'pilot' | 'gallery' | 'guide' | 'settings';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<Tab>('dashboard');
  const [language, setLanguage] = useState<Language>('en');
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [galleryCount, setGalleryCount] = useState(0);
  const [isMissionActive, setIsMissionActive] = useState(false);
  const [isPilotAuthorized, setIsPilotAuthorized] = useState(false);
  const [pilotName, setPilotName] = useState('NEMO');
  const [accessCode, setAccessCode] = useState('');
  const [loginError, setLoginError] = useState('');

  // ── ROV WebSocket ────────────────────────────────────────────────────────────
  const [rovIp, setRovIp] = useState('192.168.4.1');
  const [camIp, setCamIp] = useState('192.168.4.3');
  const [wsConnected, setWsConnected] = useState(false);
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hasConnectedRef = useRef(false);

  const sendThrusterCommands = (commands: ThrusterCommand[]) => {
    if (!wsRef.current || wsRef.current.readyState !== WebSocket.OPEN) {
      return false;
    }

    try {
      commands.forEach((command) => {
        wsRef.current?.send(JSON.stringify(command));
      });
      return true;
    } catch (error) {
      console.warn('[NEMO] Thruster command failed:', error);
      return false;
    }
  };

  const t = translations[language];

  // Simulated Sensor Data
  const [sensors, setSensors] = useState({
    temperature: 12.4,
    battery: 85,
    depth: 1240
  });

  useEffect(() => {
    const authUnsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user);
      setLoading(false);
    });

    const userId = user?.uid || 'pilot-sarah';
    const q = query(collection(db, 'gallery'), where('userId', '==', userId));
    const unsubGallery = onSnapshot(q, (snapshot) => {
      setGalleryCount(snapshot.size);
    }, (error) => {
      console.warn("Gallery listener error (expected if rules deny unauth):", error);
    });

    return () => {
      authUnsubscribe();
      unsubGallery();
    };
  }, [user]);

  // Simulate sensors only when mission is active AND no real telemetry is coming
  useEffect(() => {
    if (!isMissionActive || wsConnected) return;
    const interval = setInterval(() => {
      setSensors(prev => ({
        temperature: prev.temperature + (Math.random() - 0.5) * 0.1,
        battery: Math.max(0, prev.battery - 0.01),
        depth: prev.depth + Math.floor((Math.random() - 0.5) * 2)
      }));
    }, 3000);
    return () => clearInterval(interval);
  }, [isMissionActive, wsConnected]);

  // WebSocket connection to ESP32 DevKit
  useEffect(() => {
    if (!isPilotAuthorized) return;

    let active = true;

    const connect = () => {
      if (!active) return;
      const socket = new WebSocket(`ws://${rovIp}:8080`);
      wsRef.current = socket;

      socket.onopen = () => {
        hasConnectedRef.current = true;
        setWsConnected(true);
        console.log('[NEMO] WebSocket connected');
      };

      socket.onclose = () => {
        if (hasConnectedRef.current && active) {
          speakVoiceAlert('Connection lost');
        }
        setWsConnected(false);
        wsRef.current = null;
        console.log('[NEMO] WebSocket closed — retrying in 3s');
        if (active) {
          reconnectRef.current = setTimeout(connect, 3000);
        }
      };

      socket.onerror = () => {
        socket.close();
      };

      socket.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          if (data.type === 'telemetry') {
            // battery arrives as voltage (e.g. 12.1 V) → convert to % (10.5V=0%, 12.7V=100%)
            const battPct = data.battery != null
              ? Math.round(Math.max(0, Math.min(100, ((data.battery - 10.5) / 2.2) * 100)))
              : undefined;
            setSensors(prev => ({
              ...prev,
              temperature: data.temperature ?? prev.temperature,
              battery: battPct ?? prev.battery,
            }));
          }
        } catch { /* ignore malformed frames */ }
      };
    };

    connect();

    return () => {
      active = false;
      hasConnectedRef.current = false;
      if (reconnectRef.current) clearTimeout(reconnectRef.current);
      wsRef.current?.close();
      wsRef.current = null;
      setWsConnected(false);
    };
  }, [isPilotAuthorized, rovIp]);

  const handleLogin = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      console.error("Login Error:", err);
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      setIsPilotAuthorized(false);
      setPilotName('');
      setAccessCode('');
    } catch (err) {
      console.error("Logout Error:", err);
    }
  };

  const handleManualLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (pilotName.toUpperCase() === 'NEMO' && accessCode === '2026') {
      setIsPilotAuthorized(true);
      setLoginError('');
    } else {
      setLoginError('Invalid Pilot Credentials. Access Denied.');
    }
  };

  const handleGoogleLogin = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
      setIsPilotAuthorized(true);
    } catch (err) {
      console.error("Login Error:", err);
    }
  };

  const handleLanguageChange = (newLang: Language) => {
    setLanguage(newLang);
  };

  if (loading) {
    return (
      <div className="h-screen w-screen flex items-center justify-center bg-[#f8fafc]">
        <Activity className="w-12 h-12 text-[#1AABE4] animate-pulse" />
      </div>
    );
  }

  if (!isPilotAuthorized) {
    return (
      <div className="h-screen w-screen flex items-center justify-center p-6 bg-[#f8fafc] relative overflow-hidden">
        {/* Background Effects */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,#f8fafc_0%,#e2e8f0_100%)]" />
        
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="sub-card p-10 max-w-md w-full relative z-10 space-y-8 border-t-4 border-t-[#023E8A]"
        >
          <div className="text-center space-y-2">
            <img src={logoImg} className="w-40 h-40 object-contain mx-auto" alt="NEMO Logo" />
            <h1 className="-mt-8 text-3xl font-black tracking-tighter uppercase italic text-[#FF6B1A]">{t.title}</h1>
            <p className="text-[#023E8A]/40 text-xs font-bold uppercase tracking-widest">{t.subtitle}</p>
          </div>

          <form onSubmit={handleManualLogin} className="space-y-4">
            <div className="space-y-1">
              <label className="text-[10px] font-black uppercase tracking-widest text-[#023E8A] ml-1">{t.pilotName}</label>
              <div className="relative">
                <UserIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#023E8A]/20" />
                <input 
                  type="text" 
                  placeholder={t.enterName}
                  value={pilotName}
                  onChange={(e) => setPilotName(e.target.value)}
                  className="w-full bg-white border border-[#023E8A]/10 rounded-2xl py-4 pl-12 pr-4 text-sm font-bold focus:border-[#023E8A] focus:ring-1 focus:ring-[#023E8A] transition-all outline-none placeholder:text-[#023E8A]/10 uppercase text-[#023E8A]"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-black uppercase tracking-widest text-[#023E8A] ml-1">{t.accessCode}</label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#023E8A]/20" />
                <input 
                  type="password" 
                  placeholder="••••••••"
                  value={accessCode}
                  onChange={(e) => setAccessCode(e.target.value)}
                  className="w-full bg-white border border-[#023E8A]/10 rounded-2xl py-4 pl-12 pr-4 text-sm font-bold focus:border-[#023E8A] focus:ring-1 focus:ring-[#023E8A] transition-all outline-none placeholder:text-[#023E8A]/10 text-[#023E8A]"
                />
              </div>
            </div>

            {loginError && (
              <motion.p 
                initial={{ opacity: 0 }} 
                animate={{ opacity: 1 }} 
                className="text-center text-[10px] font-bold text-red-500 uppercase tracking-widest"
              >
                {loginError === 'Invalid Pilot Credentials. Access Denied.' ? t.invalidCreds : loginError}
              </motion.p>
            )}

            <button type="submit" className="sub-button-primary w-full py-5 text-sm font-black uppercase tracking-[0.2em]">
              {t.initLogin}
            </button>
          </form>

          <div className="relative">
            <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-[#023E8A]/5"></div></div>
            <div className="relative flex justify-center text-[10px] uppercase font-black text-[#023E8A]/20 tracking-widest bg-[#f8fafc] px-2 w-fit mx-auto">{t.or}</div>
          </div>

          <button
            onClick={handleGoogleLogin}
            className="w-full py-4 bg-white hover:bg-slate-50 border border-[#023E8A]/10 rounded-2xl flex items-center justify-center gap-3 transition-all group"
          >
            <ShieldCheck className="w-5 h-5 text-[#023E8A] group-hover:scale-110 transition-transform" />
            <span className="text-xs font-black uppercase tracking-widest text-[#023E8A]">{t.authGoogle}</span>
          </button>

          <div className="text-center">
            <p className="text-[9px] text-[#023E8A]/20 font-bold uppercase tracking-widest">
              {t.demoAccess}: <span className="text-[#023E8A]/40">NEMO</span> / <span className="text-[#023E8A]/40">2026</span>
            </p>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className={`h-screen w-screen flex flex-col transition-colors relative ${isDarkMode ? 'bg-[#001a2e]' : 'bg-[#f8fafc]'}`}>
      {/* Top Bar */}
      <header className={`w-full flex justify-between items-center px-10 py-4 border-b ${isDarkMode ? 'bg-[#001a2e]/80 border-white/5' : 'bg-white/80 border-slate-200'} backdrop-blur-md z-50`}>
        <div className="flex items-center gap-4">
          <img src={logoImg} className="w-20 h-20 object-contain" alt="NEMO Logo" />
          <h1 className={`-ml-3 text-lg font-black tracking-tighter uppercase italic ${isDarkMode ? 'text-[#FF6B1A]' : 'text-[#FF6B1A]'}`}>
            {t.title}
          </h1>
          <div className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${
            wsConnected
              ? 'bg-emerald-500/10 text-emerald-500'
              : 'bg-red-500/10 text-red-400'
          }`}>
            {wsConnected ? <Wifi className="w-3 h-3" /> : <WifiOff className="w-3 h-3" />}
            {wsConnected ? 'ROV Online' : 'ROV Offline'}
          </div>
        </div>
        
        <div className="flex items-center gap-6">
          <button 
            onClick={() => setActiveTab('settings')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl transition-all group ${isDarkMode ? 'text-white/40 hover:text-white hover:bg-white/5' : 'text-[#1AABE4]/40 hover:text-[#1AABE4] hover:bg-[#023E8A]/5'}`}
            title={t.settings}
          >
            <span className="text-[10px] font-black uppercase tracking-widest hidden sm:block">{t.settings}</span>
            <Settings className="w-5 h-5" />
          </button>
          <button 
            onClick={handleLogout}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl transition-all group ${isDarkMode ? 'text-white/40 hover:text-red-400 hover:bg-red-500/5' : 'text-[#1AABE4]/40 hover:text-red-600 hover:bg-red-500/5'}`}
            title={t.terminate}
          >
            <span className="text-[10px] font-black uppercase tracking-widest hidden sm:block">{t.terminate}</span>
            <LogOut className="w-5 h-5" />
          </button>
        </div>
      </header>

      <div className="flex-1 flex flex-col md:flex-row p-6 gap-6 overflow-hidden">
        {/* Sidebar - Redesigned to match the right card in the image */}
        <aside className="w-full md:w-96 flex flex-col gap-6 order-2 md:order-2 overflow-y-auto">
          <div className={`sub-card p-10 flex-1 flex flex-col gap-8 ${!isDarkMode ? 'bg-white border-slate-200 text-[#1AABE4] shadow-xl shadow-blue-900/5' : ''}`}>
          <div className="space-y-6">
            <div className="space-y-4">
              <h2 className="text-4xl font-black leading-tight">{t.visualFeed}</h2>
            </div>
          </div>

          <div className="flex flex-col gap-4 mt-auto">
            <button 
              onClick={() => setActiveTab('gallery')}
              className={`sub-button-outline justify-center ${activeTab === 'gallery' ? 'border-[#023E8A] text-[#1AABE4]' : ''} ${!isDarkMode ? 'border-slate-200 text-slate-600 hover:bg-slate-50' : ''}`}
            >
              <ImageIcon className="w-5 h-5" />
              {t.gallery} ({galleryCount})
            </button>
            <button 
              onClick={() => setActiveTab('guide')}
              className={`sub-button-outline justify-center ${activeTab === 'guide' ? 'border-[#023E8A] text-[#1AABE4]' : ''} ${!isDarkMode ? 'border-slate-200 text-slate-600 hover:bg-slate-50' : ''}`}
            >
              <span className="text-xl">🐠</span>
              {t.guide}
            </button>
            <button 
              onClick={() => setActiveTab('pilot')}
              className="sub-button-primary"
            >
              <CameraIcon className="w-5 h-5" />
              {t.openCamera}
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col gap-6 order-1 md:order-1 overflow-y-auto">
        <AnimatePresence mode="wait">
          {activeTab === 'dashboard' && (
            <motion.div
              key="dashboard"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="flex flex-col gap-12"
            >
              <SensorDisplay temperature={sensors.temperature} battery={sensors.battery} isMissionActive={isMissionActive} language={language} />
            </motion.div>
          )}

          {activeTab === 'pilot' && (
            <motion.div key="pilot" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="h-full">
              <div className="flex items-center justify-between mb-6">
                <h2 className={`text-2xl font-black uppercase tracking-widest ${!isDarkMode ? 'text-slate-900' : ''}`}>{t.pilot}</h2>
                <button onClick={() => setActiveTab('dashboard')} className={`transition-colors text-sm font-bold uppercase tracking-widest ${isDarkMode ? 'text-white/40 hover:text-white' : 'text-slate-400 hover:text-slate-900'}`}>{t.backToDash}</button>
              </div>
              <CameraFeed 
                temperature={sensors.temperature} 
                onClose={() => setActiveTab('dashboard')}
                language={language}
                sendThrusterCommands={sendThrusterCommands}
                wsConnected={wsConnected}
                camIp={camIp}
              />
            </motion.div>
          )}

          {activeTab === 'gallery' && (
            <motion.div key="gallery" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <button onClick={() => setActiveTab('dashboard')} className={`mb-6 transition-colors text-sm font-bold uppercase tracking-widest ${isDarkMode ? 'text-white/40 hover:text-white' : 'text-slate-400 hover:text-slate-900'}`}>← {t.back}</button>
              <Gallery language={language} />
            </motion.div>
          )}

          {activeTab === 'guide' && (
            <motion.div key="guide" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <button onClick={() => setActiveTab('dashboard')} className={`mb-6 transition-colors text-sm font-bold uppercase tracking-widest ${isDarkMode ? 'text-white/40 hover:text-white' : 'text-slate-400 hover:text-slate-900'}`}>← {t.back}</button>
              <MarineGuide language={language} />
            </motion.div>
          )}

          {activeTab === 'settings' && (
            <motion.div key="settings" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="max-w-xl space-y-8">
              <button onClick={() => setActiveTab('dashboard')} className={`transition-colors text-sm font-bold uppercase tracking-widest ${isDarkMode ? 'text-white/40 hover:text-white' : 'text-slate-400 hover:text-[#1AABE4]'}`}>← {t.back}</button>
              <h2 className={`text-4xl font-black uppercase tracking-tighter ${!isDarkMode ? 'text-[#1AABE4]' : ''}`}>{t.settings}</h2>
              <div className="space-y-4">
                <div className={`sub-card p-6 flex items-center justify-between ${!isDarkMode ? 'bg-white border-slate-200 text-[#1AABE4] shadow-xl shadow-blue-900/5' : ''}`}>
                  <div className="flex items-center gap-4">
                    <div className={`p-3 rounded-xl ${isDarkMode ? 'bg-white/5' : 'bg-slate-100'}`}>
                      {isDarkMode ? <Moon className="w-6 h-6" /> : <Sun className="w-6 h-6 text-[#1AABE4]" />}
                    </div>
                    <span className="font-bold">{t.darkMode}</span>
                  </div>
                  <button onClick={() => setIsDarkMode(!isDarkMode)} className={`w-14 h-8 rounded-full transition-colors relative ${isDarkMode ? 'bg-[#00a3e0]' : 'bg-slate-200'}`}>
                    <div className={`absolute top-1 w-6 h-6 bg-white rounded-full transition-all ${isDarkMode ? 'left-7' : 'left-1'}`} />
                  </button>
                </div>
                <div className={`sub-card p-6 flex items-center justify-between ${!isDarkMode ? 'bg-white border-slate-200 text-[#1AABE4] shadow-xl shadow-blue-900/5' : ''}`}>
                  <div className="flex items-center gap-4">
                    <div className={`p-3 rounded-xl ${isDarkMode ? 'bg-white/5' : 'bg-slate-100'}`}><Globe className={`w-6 h-6 ${!isDarkMode ? 'text-[#1AABE4]' : ''}`} /></div>
                    <span className="font-bold">{t.language}</span>
                  </div>
                  <select 
                    value={language} 
                    onChange={(e) => handleLanguageChange(e.target.value as Language)} 
                    className={`border border-white/10 rounded-xl px-4 py-2 text-sm font-bold ${isDarkMode ? 'bg-zinc-800' : 'bg-slate-50 border-slate-200 text-[#1AABE4]'}`}
                  >
                    <option value="en">English</option>
                    <option value="fr">Français</option>
                    <option value="es">Español</option>
                  </select>
                </div>

                <div className={`sub-card p-6 flex items-center justify-between ${!isDarkMode ? 'bg-white border-slate-200 text-[#1AABE4] shadow-xl shadow-blue-900/5' : ''}`}>
                  <div className="flex items-center gap-4">
                    <div className={`p-3 rounded-xl ${isDarkMode ? 'bg-white/5' : 'bg-slate-100'}`}>
                      <Wifi className={`w-6 h-6 ${!isDarkMode ? 'text-[#1AABE4]' : ''}`} />
                    </div>
                    <span className="font-bold">ROV IP Address</span>
                  </div>
                  <input
                    type="text"
                    value={rovIp}
                    onChange={(e) => setRovIp(e.target.value)}
                    className={`border rounded-xl px-4 py-2 text-sm font-bold w-36 text-center ${isDarkMode ? 'bg-zinc-800 border-white/10 text-white' : 'bg-slate-50 border-slate-200 text-[#1AABE4]'}`}
                  />
                </div>

                <div className={`sub-card p-6 flex items-center justify-between ${!isDarkMode ? 'bg-white border-slate-200 text-[#1AABE4] shadow-xl shadow-blue-900/5' : ''}`}>
                  <div className="flex items-center gap-4">
                    <div className={`p-3 rounded-xl ${isDarkMode ? 'bg-white/5' : 'bg-slate-100'}`}>
                      <Camera className={`w-6 h-6 ${!isDarkMode ? 'text-[#1AABE4]' : ''}`} />
                    </div>
                    <span className="font-bold">Camera IP Address</span>
                  </div>
                  <input
                    type="text"
                    value={camIp}
                    onChange={(e) => setCamIp(e.target.value)}
                    className={`border rounded-xl px-4 py-2 text-sm font-bold w-36 text-center ${isDarkMode ? 'bg-zinc-800 border-white/10 text-white' : 'bg-slate-50 border-slate-200 text-[#1AABE4]'}`}
                  />
                </div>

                <div className={`sub-card p-6 flex items-center justify-between border-red-500/20 ${!isDarkMode ? 'bg-white border-slate-200 shadow-xl shadow-blue-900/5' : ''}`}>
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-red-500/10 rounded-xl"><LogOut className="w-6 h-6 text-red-500" /></div>
                    <div className="flex flex-col">
                      <span className="font-bold text-red-500">{t.pilotSession}</span>
                      <span className={`text-[10px] uppercase font-bold ${isDarkMode ? 'text-white/20' : 'text-slate-400'}`}>{t.terminateDesc}</span>
                    </div>
                  </div>
                  <button 
                    onClick={handleLogout}
                    className="px-6 py-2 bg-red-500/10 hover:bg-red-500/20 text-red-500 border border-red-500/20 rounded-xl text-xs font-black uppercase tracking-widest transition-all"
                  >
                    {t.terminate}
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
      </div>
    </div>
  );
}
