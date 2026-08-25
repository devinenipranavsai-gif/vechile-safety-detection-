import React from 'react';
import { 
  Eye, 
  EyeOff, 
  UserCheck, 
  AlertOctagon, 
  HardHat, 
  Smile, 
  Scan, 
  Activity 
} from 'lucide-react';
import { DMSData, VehicleType, DriverState } from '../../types';

interface DriverMonitoringPanelProps {
  dms: DMSData;
  vehicleType: VehicleType;
  driverName: string;
  onSimulateDriverState?: (state: DriverState) => void;
}

export const DriverMonitoringPanel: React.FC<DriverMonitoringPanelProps> = ({
  dms,
  vehicleType,
  driverName,
  onSimulateDriverState,
}) => {
  const isMotorcycle = vehicleType === 'Motorcycle';

  const getStateColor = (state: DriverState) => {
    switch (state) {
      case 'ALERT':
        return {
          bg: 'bg-[#00FF88]/15',
          border: 'border-[#00FF88]/60',
          text: 'text-[#00FF88]',
          badge: 'bg-[#00FF88]/25 text-[#00FF88]',
          label: 'ALERT & ATTENTIVE',
        };
      case 'DROWSY':
        return {
          bg: 'bg-[#FFB300]/15',
          border: 'border-[#FFB300]/60',
          text: 'text-[#FFB300]',
          badge: 'bg-[#FFB300]/25 text-[#FFB300]',
          label: 'DROWSINESS DETECTED',
        };
      case 'UNCONSCIOUS':
        return {
          bg: 'bg-[#FF0033]/20',
          border: 'border-[#FF0033]/80',
          text: 'text-[#FF0033]',
          badge: 'bg-[#FF0033]/30 text-[#FF0033] animate-pulse',
          label: 'UNCONSCIOUS / UNRESPONSIVE',
        };
    }
  };

  const stateInfo = getStateColor(dms.driverState);

  return (
    <div className="hud-panel rounded-2xl p-4 border border-[#00F0FF]/30 relative overflow-hidden h-full flex flex-col justify-between">
      <div className="hud-corner-tl" />
      <div className="hud-corner-br" />

      {/* Header */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Scan className="w-4 h-4 text-[#00F0FF] animate-pulse" />
            <h3 className="font-hud text-sm font-semibold uppercase tracking-wider text-[#00F0FF]">
              {isMotorcycle ? 'Rider Helmet Telemetry' : 'Driver Monitoring System (DMS)'}
            </h3>
          </div>
          <span className="text-[10px] font-mono-hud text-slate-400 bg-slate-800 px-2 py-0.5 rounded border border-slate-700">
            {isMotorcycle ? 'VISOR HUD' : 'NIR NIR-CAM MESH'}
          </span>
        </div>

        {/* Motorcycle View */}
        {isMotorcycle ? (
          <div className="space-y-4 py-2">
            <div className="bg-[#05080F]/90 rounded-xl p-4 border border-[#00F0FF]/40 text-center relative overflow-hidden">
              <div className="flex justify-center mb-2">
                <div className="p-3 rounded-full bg-[#00F0FF]/15 border border-[#00F0FF]/60 text-[#00F0FF] shadow-[0_0_15px_rgba(0,240,255,0.4)]">
                  <HardHat className="w-8 h-8" />
                </div>
              </div>

              <div className="font-hud font-bold text-white text-base">HELMET MODULE ACTIVE</div>
              <p className="text-xs font-mono-hud text-slate-300 mt-1">
                Operator: <span className="text-[#00F0FF]">{driverName}</span>
              </p>
              <div className="inline-flex items-center gap-1.5 mt-3 px-3 py-1 rounded-full bg-[#00FF88]/20 border border-[#00FF88] text-[#00FF88] text-xs font-mono-hud font-semibold">
                <Activity className="w-3.5 h-3.5" />
                BLUETOOTH 5.3 MESH CONNECTED
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs font-mono-hud">
              <div className="bg-[#05080F] p-2.5 rounded-lg border border-slate-800">
                <div className="text-slate-400">Head Angle Tilt</div>
                <div className="text-sm font-bold text-white mt-0.5">8.4° (Normal)</div>
              </div>
              <div className="bg-[#05080F] p-2.5 rounded-lg border border-slate-800">
                <div className="text-slate-400">Visor Impact Armor</div>
                <div className="text-sm font-bold text-[#00FF88] mt-0.5">INTACT (0.0G)</div>
              </div>
            </div>
          </div>
        ) : (
          /* Enclosed Vehicle DMS View */
          <div className="space-y-3.5">
            {/* Status Card */}
            <div className={`p-3 rounded-xl border transition-all ${stateInfo.bg} ${stateInfo.border}`}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  {dms.driverState === 'ALERT' && <Smile className="w-6 h-6 text-[#00FF88]" />}
                  {dms.driverState === 'DROWSY' && <EyeOff className="w-6 h-6 text-[#FFB300] animate-bounce" />}
                  {dms.driverState === 'UNCONSCIOUS' && <AlertOctagon className="w-6 h-6 text-[#FF0033] animate-pulse" />}
                  <div>
                    <div className="text-[11px] font-mono-hud text-slate-400">Driver Cognitive State</div>
                    <div className={`text-sm font-hud font-bold ${stateInfo.text}`}>
                      {stateInfo.label}
                    </div>
                  </div>
                </div>

                <span className={`text-xs font-mono-hud font-bold px-2 py-1 rounded-lg ${stateInfo.badge}`}>
                  {dms.driverState}
                </span>
              </div>
            </div>

            {/* Metrics: EAR & PERCLOS */}
            <div className="space-y-3 bg-[#05080F]/80 p-3 rounded-xl border border-slate-800">
              {/* Eye Aspect Ratio (EAR) */}
              <div>
                <div className="flex items-center justify-between text-xs font-mono-hud mb-1">
                  <span className="text-slate-300 flex items-center gap-1.5">
                    <Eye className="w-3.5 h-3.5 text-[#00F0FF]" /> Eye Aspect Ratio (EAR)
                  </span>
                  <span className={`font-bold ${
                    dms.ear < 0.18 ? 'text-[#FF0033]' : dms.ear < 0.25 ? 'text-[#FFB300]' : 'text-[#00FF88]'
                  }`}>
                    {dms.ear.toFixed(2)} {dms.ear < 0.18 ? '(Closed)' : dms.ear < 0.25 ? '(Drowsy)' : '(Open)'}
                  </span>
                </div>
                <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                  <div 
                    className={`h-full transition-all duration-300 ${
                      dms.ear < 0.18 ? 'bg-[#FF0033]' : dms.ear < 0.25 ? 'bg-[#FFB300]' : 'bg-[#00FF88]'
                    }`}
                    style={{ width: `${Math.min(100, (dms.ear / 0.4) * 100)}%` }}
                  />
                </div>
                <div className="flex justify-between text-[9px] font-mono-hud text-slate-500 mt-1">
                  <span>0.00 (Shut)</span>
                  <span>Threshold 0.20</span>
                  <span>0.40 (Wide)</span>
                </div>
              </div>

              {/* PERCLOS (% of Eye Closure) */}
              <div>
                <div className="flex items-center justify-between text-xs font-mono-hud mb-1">
                  <span className="text-slate-300 flex items-center gap-1.5">
                    <UserCheck className="w-3.5 h-3.5 text-[#00F0FF]" /> PERCLOS (Eye Closure Time)
                  </span>
                  <span className={`font-bold ${
                    dms.perclos > 40 ? 'text-[#FF0033]' : dms.perclos > 20 ? 'text-[#FFB300]' : 'text-[#00FF88]'
                  }`}>
                    {dms.perclos}%
                  </span>
                </div>
                <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                  <div 
                    className={`h-full transition-all duration-300 ${
                      dms.perclos > 40 ? 'bg-[#FF0033]' : dms.perclos > 20 ? 'bg-[#FFB300]' : 'bg-[#00FF88]'
                    }`}
                    style={{ width: `${dms.perclos}%` }}
                  />
                </div>
                <div className="flex justify-between text-[9px] font-mono-hud text-slate-500 mt-1">
                  <span>0% (Optimal)</span>
                  <span>Warning &gt;20%</span>
                  <span>Danger &gt;40%</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Driver Simulation Buttons for Testing */}
      {!isMotorcycle && onSimulateDriverState && (
        <div className="mt-3 pt-2.5 border-t border-slate-800 flex items-center justify-between gap-2">
          <span className="text-[10px] font-mono-hud text-slate-400 uppercase">Test Driver:</span>
          <div className="flex gap-1.5">
            <button
              onClick={() => onSimulateDriverState('ALERT')}
              className={`px-2 py-0.5 rounded text-[11px] font-mono-hud transition cursor-pointer border ${
                dms.driverState === 'ALERT'
                  ? 'bg-[#00FF88]/20 border-[#00FF88] text-[#00FF88]'
                  : 'bg-slate-900 border-slate-700 text-slate-400 hover:text-white'
              }`}
            >
              Alert
            </button>
            <button
              onClick={() => onSimulateDriverState('DROWSY')}
              className={`px-2 py-0.5 rounded text-[11px] font-mono-hud transition cursor-pointer border ${
                dms.driverState === 'DROWSY'
                  ? 'bg-[#FFB300]/20 border-[#FFB300] text-[#FFB300]'
                  : 'bg-slate-900 border-slate-700 text-slate-400 hover:text-white'
              }`}
            >
              Drowsy
            </button>
            <button
              onClick={() => onSimulateDriverState('UNCONSCIOUS')}
              className={`px-2 py-0.5 rounded text-[11px] font-mono-hud transition cursor-pointer border ${
                dms.driverState === 'UNCONSCIOUS'
                  ? 'bg-[#FF0033]/20 border-[#FF0033] text-[#FF0033]'
                  : 'bg-slate-900 border-slate-700 text-slate-400 hover:text-white'
              }`}
            >
              Unconscious
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
