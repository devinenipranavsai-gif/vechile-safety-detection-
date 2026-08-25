import React from 'react';
import { 
  ShieldAlert, 
  Flame, 
  AlertTriangle, 
  ExternalLink, 
  RotateCcw, 
  FileText, 
  Ambulance, 
  Radio 
} from 'lucide-react';
import { Vehicle, EmergencyPacket } from '../../types';

interface EmergencyAlertsFeedProps {
  vehicles: Vehicle[];
  onSelectVehicle: (id: string) => void;
  onOpenCockpit: (id: string) => void;
  onViewPacket: (packet: EmergencyPacket) => void;
  onResetVehicle: (id: string) => void;
}

export const EmergencyAlertsFeed: React.FC<EmergencyAlertsFeedProps> = ({
  vehicles,
  onSelectVehicle,
  onOpenCockpit,
  onViewPacket,
  onResetVehicle,
}) => {
  // Filter vehicles that have warning or critical state or emergency dispatched
  const alertVehicles = vehicles.filter(
    (v) => v.status === 'CRITICAL' || v.status === 'WARNING' || v.isVerifying || v.emergencyDispatched
  );

  return (
    <div className="hud-panel rounded-2xl p-4 border border-[#00F0FF]/30 relative overflow-hidden flex flex-col h-[340px]">
      <div className="hud-corner-tl" />
      <div className="hud-corner-br" />

      {/* Header */}
      <div className="flex items-center justify-between pb-2 mb-3 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <ShieldAlert className="w-4 h-4 text-[#FF0033] animate-pulse" />
          <h3 className="font-hud text-sm font-semibold uppercase tracking-wider text-white flex items-center gap-2">
            <span>Fleet Emergency Alerts & Dispatch Feed</span>
          </h3>
          <span className={`text-[10px] font-mono-hud px-2 py-0.5 rounded-full font-bold ${
            alertVehicles.length > 0 ? 'bg-[#FF0033]/25 text-[#FF0033] border border-[#FF0033]' : 'bg-[#00FF88]/20 text-[#00FF88]'
          }`}>
            {alertVehicles.length} Incidents Active
          </span>
        </div>

        <span className="text-[10px] font-mono-hud text-slate-400 flex items-center gap-1">
          <Radio className="w-3 h-3 text-[#00FF88] animate-pulse" />
          eCall CAD Dispatch Gateway Connected
        </span>
      </div>

      {/* Alert Feed */}
      <div className="flex-1 overflow-y-auto space-y-2 pr-1 font-mono-hud text-xs">
        {alertVehicles.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-slate-500 italic">
            <div className="p-3 rounded-full bg-[#00FF88]/10 text-[#00FF88] mb-2">
              <Ambulance className="w-6 h-6" />
            </div>
            <span>No critical collisions or active emergency dispatches in fleet sector.</span>
          </div>
        ) : (
          alertVehicles.map((v) => {
            const isCritical = v.status === 'CRITICAL' || v.emergencyDispatched;
            return (
              <div
                key={v.id}
                className={`p-3 rounded-xl border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 transition-all ${
                  isCritical
                    ? 'bg-[#FF0033]/15 border-[#FF0033] shadow-[0_0_15px_rgba(255,0,51,0.25)]'
                    : 'bg-[#FFB300]/15 border-[#FFB300]'
                }`}
              >
                <div className="flex items-start gap-2.5">
                  <div className={`p-2 rounded-lg ${isCritical ? 'bg-[#FF0033] text-white animate-pulse' : 'bg-[#FFB300] text-black'}`}>
                    {isCritical ? <Flame className="w-4 h-4" /> : <AlertTriangle className="w-4 h-4" />}
                  </div>

                  <div>
                    <div className="flex items-center gap-2">
                      <strong className="text-white text-sm font-hud">{v.id} &bull; {v.name}</strong>
                      <span className="text-[10px] px-1.5 py-0.2 rounded bg-black/40 text-slate-200">
                        {v.type}
                      </span>
                      <span className="text-[10px] text-slate-400">
                        {new Date().toLocaleTimeString()}
                      </span>
                    </div>

                    <p className="text-xs text-slate-200 mt-1 leading-snug">
                      {isCritical
                        ? `EMERGENCY DISPATCHED: High Impact Collision (${Math.sqrt(v.sensors.accelX**2 + v.sensors.accelY**2 + v.sensors.accelZ**2).toFixed(1)}G), ${v.sensors.inclination > 40 ? 'Rollover,' : ''} Driver Unresponsive. SFFD EMS-09 en route.`
                        : `ACCIDENT SUSPECTED: Verification countdown in progress (${v.verificationCountdown}s). Awaiting driver response.`
                      }
                    </p>
                    <div className="text-[10px] text-slate-400 mt-0.5">
                      Driver: {v.assignedDriver} &bull; Coordinates: {v.lat.toFixed(4)}°N, {v.lng.toFixed(4)}°W
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                  {v.lastEmergencyPacket && (
                    <button
                      onClick={() => onViewPacket(v.lastEmergencyPacket!)}
                      className="px-2.5 py-1.5 rounded-lg bg-[#00F0FF]/20 border border-[#00F0FF] text-[#00F0FF] hover:bg-[#00F0FF]/30 font-hud font-bold text-[11px] uppercase transition cursor-pointer flex items-center gap-1"
                    >
                      <FileText className="w-3 h-3" />
                      <span>Packet</span>
                    </button>
                  )}

                  <button
                    onClick={() => onOpenCockpit(v.id)}
                    className="px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 hover:border-[#00F0FF] text-slate-200 hover:text-white font-hud font-bold text-[11px] uppercase transition cursor-pointer flex items-center gap-1"
                  >
                    <ExternalLink className="w-3 h-3" />
                    <span>Cockpit</span>
                  </button>

                  <button
                    onClick={() => onResetVehicle(v.id)}
                    className="p-1.5 rounded-lg bg-slate-900 border border-slate-700 text-slate-400 hover:text-[#00FF88] hover:border-[#00FF88] transition cursor-pointer"
                    title="Reset Incident"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

    </div>
  );
};
