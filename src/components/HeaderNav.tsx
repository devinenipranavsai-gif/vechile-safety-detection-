import React from 'react';
import { 
  ShieldAlert, 
  Radio, 
  Activity, 
  Play, 
  Pause, 
  Volume2, 
  VolumeX, 
  Users, 
  FileText, 
  Zap, 
  AlertTriangle,
  Car,
  Radar
} from 'lucide-react';
import { soundEffects } from '../utils/audioAlert';

interface HeaderNavProps {
  activeView: 'vehicle' | 'control';
  setActiveView: (view: 'vehicle' | 'control') => void;
  isSimulating: boolean;
  setIsSimulating: React.Dispatch<React.SetStateAction<boolean>>;
  autoCrashEnabled: boolean;
  setAutoCrashEnabled: React.Dispatch<React.SetStateAction<boolean>>;
  simSpeed: number;
  setSimSpeed: (speed: number) => void;
  emergencyCount: number;
  warningCount: number;
  onOpenContacts: () => void;
  onOpenLatestPacket: () => void;
  hasEmergencyPacket: boolean;
}

export const HeaderNav: React.FC<HeaderNavProps> = ({
  activeView,
  setActiveView,
  isSimulating,
  setIsSimulating,
  autoCrashEnabled,
  setAutoCrashEnabled,
  simSpeed,
  setSimSpeed,
  emergencyCount,
  warningCount,
  onOpenContacts,
  onOpenLatestPacket,
  hasEmergencyPacket,
}) => {
  const [isMuted, setIsMuted] = React.useState(soundEffects.getMuted());
  const [timeStr, setTimeStr] = React.useState('');

  React.useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date();
      setTimeStr(now.toTimeString().split(' ')[0] + ' UTC-7');
    }, 1000);
    setTimeStr(new Date().toTimeString().split(' ')[0] + ' UTC-7');
    return () => clearInterval(timer);
  }, []);

  const handleToggleMute = () => {
    const muted = soundEffects.toggleMute();
    setIsMuted(muted);
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-panel hud-border border-b border-[#00F0FF]/30 px-3 md:px-6 py-2.5 shadow-lg">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-3">
        
        {/* Brand & System Status */}
        <div className="flex items-center gap-3 w-full md:w-auto justify-between md:justify-start">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full border-2 border-[#00F0FF] flex items-center justify-center bg-[#00F0FF]/10 shadow-[0_0_10px_rgba(0,240,255,0.3)]">
              <div className="w-3 h-3 bg-[#00F0FF] rounded-full status-pulse shadow-[0_0_8px_#00F0FF]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl md:text-2xl font-bold tracking-widest text-[#00F0FF] hud-glow font-hud flex items-center gap-1.5">
                  AEGIS SENTINEL
                </h1>
                <span className="text-[10px] font-mono-hud text-[#00F0FF] opacity-70 px-1.5 py-0.5 rounded bg-[#00F0FF]/10 border border-[#00F0FF]/30 hidden sm:inline-block">
                  V.4.2 // STRATEGIC RESPONSE
                </span>
              </div>
              <p className="text-[11px] text-gray-400 font-mono-hud hidden md:block">
                Multi-Sensor Fusion &bull; DMS Verification &bull; Automated eCall CAD
              </p>
            </div>
          </div>

          {/* System status metrics for compact view */}
          <div className="text-right md:hidden font-mono-hud text-xs text-[#00F0FF]/80">
            {timeStr}
          </div>
        </div>

        {/* Center Primary View Switcher */}
        <div className="flex items-center bg-[#0A141E] p-1 rounded-xl border border-[#00F0FF]/30 shadow-inner w-full sm:w-auto justify-center">
          <button
            id="nav-vehicle-btn"
            onClick={() => setActiveView('vehicle')}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs md:text-sm font-semibold transition-all duration-200 cursor-pointer ${
              activeView === 'vehicle'
                ? 'bg-[#00F0FF]/20 text-[#00F0FF] border border-[#00F0FF]/60 shadow-[0_0_12px_rgba(0,240,255,0.3)] font-bold'
                : 'text-gray-400 hover:text-white hover:bg-slate-800/40'
            }`}
          >
            <Car className="w-4 h-4" />
            <span>Vehicle Unit Dashboard</span>
          </button>

          <button
            id="nav-control-btn"
            onClick={() => setActiveView('control')}
            className={`relative flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs md:text-sm font-semibold transition-all duration-200 cursor-pointer ${
              activeView === 'control'
                ? 'bg-[#00F0FF]/20 text-[#00F0FF] border border-[#00F0FF]/60 shadow-[0_0_12px_rgba(0,240,255,0.3)] font-bold'
                : 'text-gray-400 hover:text-white hover:bg-slate-800/40'
            }`}
          >
            <Radar className="w-4 h-4" />
            <span>Control Center</span>
            {(emergencyCount > 0 || warningCount > 0) && (
              <span className={`w-2 h-2 rounded-full ${emergencyCount > 0 ? 'bg-[#FF0033] animate-ping' : 'bg-[#FFB300]'}`} />
            )}
          </button>
        </div>

        {/* Global Controls & Telemetry Stats */}
        <div className="flex items-center gap-2 flex-wrap justify-end w-full md:w-auto">
          
          {/* Active Emergencies / Warnings Badges */}
          {emergencyCount > 0 && (
            <button 
              onClick={() => setActiveView('control')}
              className="flex items-center gap-1.5 px-2 py-1 rounded bg-[#FF0033]/20 border border-[#FF0033]/70 text-[#FF0033] text-xs font-mono-hud animate-pulse cursor-pointer"
              title="Active Critical Crashes"
            >
              <AlertTriangle className="w-3.5 h-3.5" />
              <span>{emergencyCount} CRITICAL</span>
            </button>
          )}

          {warningCount > 0 && emergencyCount === 0 && (
            <button 
              onClick={() => setActiveView('control')}
              className="flex items-center gap-1.5 px-2 py-1 rounded bg-[#FFB300]/20 border border-[#FFB300]/70 text-[#FFB300] text-xs font-mono-hud cursor-pointer"
              title="Active Warnings Under Verification"
            >
              <Activity className="w-3.5 h-3.5" />
              <span>{warningCount} VERIFYING</span>
            </button>
          )}

          {/* Simulation Toggle */}
          <div className="flex items-center bg-[#0A141E] border border-slate-700/80 rounded-lg p-0.5">
            <button
              id="sim-play-pause-btn"
              onClick={() => setIsSimulating(!isSimulating)}
              className={`p-1.5 rounded text-xs transition cursor-pointer ${
                isSimulating ? 'text-[#00FF88] hover:bg-[#00FF88]/10' : 'text-amber-400 hover:bg-amber-400/10'
              }`}
              title={isSimulating ? 'Pause 1-sec Simulation Engine' : 'Resume Simulation'}
            >
              {isSimulating ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            </button>

            {/* Speed Multiplier */}
            <button
              id="sim-speed-btn"
              onClick={() => setSimSpeed(simSpeed === 1 ? 2 : simSpeed === 2 ? 5 : 1)}
              className="px-1.5 py-0.5 text-[10px] font-mono-hud text-slate-300 hover:text-[#00F0FF] transition cursor-pointer"
              title="Change Tick Simulation Speed"
            >
              {simSpeed}x
            </button>
          </div>

          {/* Auto-Crash Toggle (2% Random Probability per tick as per specification) */}
          <button
            id="auto-crash-toggle-btn"
            onClick={() => setAutoCrashEnabled(!autoCrashEnabled)}
            className={`flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-mono-hud transition cursor-pointer border ${
              autoCrashEnabled 
                ? 'bg-[#00F0FF]/15 border-[#00F0FF]/60 text-[#00F0FF]' 
                : 'bg-slate-900 border-slate-700 text-slate-400 hover:text-slate-200'
            }`}
            title="Toggle 2% random accident simulation probability per tick"
          >
            <Zap className={`w-3 h-3 ${autoCrashEnabled ? 'text-[#00F0FF]' : 'text-slate-500'}`} />
            <span className="hidden lg:inline">Auto-Crash</span> 2%
          </button>

          {/* Audio Mute */}
          <button
            id="audio-mute-btn"
            onClick={handleToggleMute}
            className={`p-1.5 rounded-lg border transition cursor-pointer ${
              isMuted 
                ? 'bg-slate-900 border-slate-700 text-slate-500' 
                : 'bg-[#0A141E] border-[#00F0FF]/40 text-[#00F0FF] hover:bg-[#00F0FF]/10'
            }`}
            title={isMuted ? 'Unmute HUD Audio' : 'Mute HUD Audio'}
          >
            {isMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
          </button>

          {/* Emergency Packet Inspector Button */}
          {hasEmergencyPacket && (
            <button
              id="view-emergency-packet-btn"
              onClick={onOpenLatestPacket}
              className="flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-mono-hud bg-[#FF0033]/20 border border-[#FF0033]/60 text-[#FF0033] hover:bg-[#FF0033]/30 transition cursor-pointer"
              title="Inspect Latest Generated eCall Data Packet"
            >
              <FileText className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">eCall Packet</span>
            </button>
          )}

          {/* Emergency Contacts Button */}
          <button
            id="open-contacts-btn"
            onClick={onOpenContacts}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-mono-hud bg-[#0A141E] border border-slate-700 hover:border-[#00F0FF]/50 text-slate-300 hover:text-white transition cursor-pointer"
            title="View Registered Emergency Contacts"
          >
            <Users className="w-3.5 h-3.5 text-[#00F0FF]" />
            <span className="hidden sm:inline">Contacts</span>
          </button>

          {/* Desktop Clock */}
          <div className="hidden xl:flex items-center gap-1.5 pl-2 font-mono-hud text-xs text-[#00F0FF]/80">
            <Radio className="w-3 h-3 text-[#00FF88] animate-pulse" />
            <span>{timeStr}</span>
          </div>

        </div>

      </div>
    </header>
  );
};
