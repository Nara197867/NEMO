import React from 'react';
import { Thermometer, Battery } from 'lucide-react';
import { motion } from 'motion/react';
import { translations, Language } from '../translations';

interface SensorDisplayProps {
  temperature: number;
  battery: number;
  isMissionActive: boolean;
  language: Language;
}

export const SensorDisplay: React.FC<SensorDisplayProps> = ({ temperature, battery, isMissionActive, language }) => {
  const t = translations[language];

  return (
    <div className="sub-card p-10 w-full max-w-3xl relative overflow-hidden">
      <div className="flex items-center justify-between mb-12">
        <h2 className="telemetry-label">Live Telemetry</h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-16">
        {/* Temperature */}
        <div className="space-y-6">
          <div className="flex items-center gap-4">
            <div className="p-4 bg-blue-500/10 rounded-2xl border border-blue-500/20">
              <Thermometer className="text-[#00a3e0] w-8 h-8" />
            </div>
            <span className="text-xl font-black text-[#00a3e0] uppercase tracking-widest">{t.temp}</span>
          </div>
          
          <div className="flex items-baseline gap-2">
            <span className="telemetry-value">{temperature.toFixed(1)}</span>
            <span className="text-3xl font-bold text-slate-300">°C</span>
          </div>

          <div className="space-y-3">
            <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: `${(temperature / 40) * 100}%` }}
                className="h-full bg-gradient-to-r from-blue-600 to-[#00a3e0]"
              />
            </div>
            <p className="text-xs font-bold text-slate-300 uppercase tracking-widest">Normal operating range</p>
          </div>
        </div>

        {/* Battery */}
        <div className="space-y-6 relative">
          <div className="absolute -top-12 right-0">
            <div className="bg-slate-100 border border-slate-200 px-4 py-2 rounded-full flex items-center gap-2">
              <div className={`w-2 h-2 rounded-full shadow-[0_0_8px_rgba(0,0,0,0.1)] ${isMissionActive ? 'bg-emerald-500' : 'bg-amber-500'}`} />
              <span className={`text-[10px] font-black uppercase tracking-widest ${isMissionActive ? 'text-emerald-600' : 'text-amber-600'}`}>
                {isMissionActive ? t.missionActive : t.missionStandby}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="p-4 bg-emerald-500/5 rounded-2xl border border-emerald-500/10">
              <Battery className="text-[#00d18e] w-8 h-8" />
            </div>
            <span className="text-xl font-black text-[#00d18e] uppercase tracking-widest">{t.battery}</span>
          </div>
          
          <div className="flex items-baseline gap-2">
            <span className="telemetry-value text-[#00d18e]">{Math.round(battery)}</span>
            <span className="text-3xl font-bold text-slate-300">%</span>
          </div>

          <div className="space-y-3">
            <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: `${battery}%` }}
                className="h-full bg-gradient-to-r from-emerald-600 to-[#00d18e]"
              />
            </div>
            <p className="text-xs font-bold text-emerald-500/50 uppercase tracking-widest">Optimal charge</p>
          </div>
        </div>
      </div>
    </div>
  );
};
