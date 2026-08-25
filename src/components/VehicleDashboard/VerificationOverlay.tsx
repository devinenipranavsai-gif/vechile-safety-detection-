import React from 'react';
import { 
  AlertTriangle, 
  ShieldCheck, 
  PhoneCall, 
  MapPin, 
  Flame, 
  Activity, 
  Ambulance, 
  CheckCircle,
  XCircle,
  Volume2
} from 'lucide-react';
import { Vehicle, EmergencyPacket } from '../../types';

interface VerificationOverlayProps {
  vehicle: Vehicle;
  onCancelVerification: () => void;
  onConfirmEmergency: () => void;
  onViewPacket?: (packet: EmergencyPacket) => void;
}

export const VerificationOverlay: React.FC<VerificationOverlayProps> = ({
  vehicle,
  onCancelVerification,
  onConfirmEmergency,
  onViewPacket,
}) => {
  const { verificationCountdown, emergencyDispatched, lastEmergencyPacket, fusion } = vehicle;
  const isEmergency = emergencyDispatched || verificationCountdown <= 0;

  // Calculate percentage of 20s remaining
  const progressPercent = Math.max(0, Math.min(100, (verificationCountdown / 20) * 100));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#05080F]/90 backdrop-blur-xl animate-fadeIn">
      {/* Outer Glow Halo */}
      <div className={`absolute inset-0 pointer-events-none transition-all duration-500 ${
        isEmergency 
          ? 'bg-gradient-to-t from-[#FF0033]/25 via-transparent to-[#FF0033]/25' 
          : 'bg-gradient-to-t from-[#FFB300]/20 via-transparent to-[#FFB300]/20'
      }`} />

      {/* Main Alert Card */}
      <div 
        id="verification-modal"
        className={`relative w-full max-w-2xl bg-[#0A141E] border-2 rounded-3xl p-6 md:p-8 shadow-2xl transition-all duration-300 ${
          isEmergency 
            ? 'border-[#FF0033] shadow-[0_0_60px_rgba(255,0,51,0.5)] hud-panel-critical' 
            : 'border-[#FFB300] shadow-[0_0_50px_rgba(255,179,0,0.4)]'
        }`}
      >
        <div className="hud-corner-tl" />
        <div className="hud-corner-br" />

        {/* Header Icon and Title */}
        <div className="text-center">
          <div className="flex justify-center mb-3">
            <div className={`p-4 rounded-2xl border-2 transition-all ${
              isEmergency 
                ? 'bg-[#FF0033]/20 border-[#FF0033] text-[#FF0033] animate-pulse shadow-[0_0_30px_#FF0033]' 
                : 'bg-[#FFB300]/20 border-[#FFB300] text-[#FFB300] animate-bounce shadow-[0_0_20px_#FFB300]'
            }`}>
              {isEmergency ? <Flame className="w-12 h-12" /> : <AlertTriangle className="w-12 h-12" />}
            </div>
          </div>

          <h2 className={`font-hud font-extrabold text-2xl md:text-3xl tracking-wide uppercase ${
            isEmergency ? 'text-[#FF0033] drop-shadow-[0_0_15px_rgba(255,0,51,0.8)]' : 'text-[#FFB300]'
          }`}>
            {isEmergency ? '🚨 EMERGENCY CONFIRMED 🚨' : 'ACCIDENT SUSPECTED — ARE YOU SAFE?'}
          </h2>

          <p className="text-xs md:text-sm font-mono-hud text-slate-300 mt-2 max-w-md mx-auto">
            {isEmergency 
              ? 'Zero driver response detected. Automated emergency dispatch protocol active. Nearest trauma center and EMS units engaged.'
              : `High-impact telemetry detected on ${vehicle.id} (${vehicle.name}). If you are unhurt, tap cancel immediately.`
            }
          </p>
        </div>

        {/* Verification Active Mode (Counting down 20s) */}
        {!isEmergency ? (
          <div className="my-6 space-y-6">
            {/* Big Countdown Display with Circular Ring or Dual Bar */}
            <div className="flex flex-col items-center justify-center">
              <div className="relative flex items-center justify-center">
                <svg className="w-36 h-36 transform -rotate-90">
                  <circle
                    cx="72"
                    cy="72"
                    r="60"
                    stroke="#1e293b"
                    strokeWidth="10"
                    fill="transparent"
                  />
                  <circle
                    cx="72"
                    cy="72"
                    r="60"
                    stroke="#FFB300"
                    strokeWidth="10"
                    strokeDasharray="377"
                    strokeDashoffset={377 - (377 * progressPercent) / 100}
                    strokeLinecap="round"
                    fill="transparent"
                    className="transition-all duration-1000 ease-linear shadow-[0_0_15px_#FFB300]"
                  />
                </svg>
                <div className="absolute flex flex-col items-center justify-center">
                  <span className="font-mono-hud font-extrabold text-4xl text-white tracking-tighter">
                    {verificationCountdown}
                  </span>
                  <span className="text-[10px] font-mono-hud text-[#FFB300] uppercase tracking-widest">
                    SECONDS
                  </span>
                </div>
              </div>

              <div className="text-xs font-mono-hud text-slate-400 mt-2 flex items-center gap-1.5">
                <Volume2 className="w-3.5 h-3.5 text-[#FFB300] animate-pulse" />
                <span>Auditory Alert Pulse Broadcasting in Cabin</span>
              </div>
            </div>

            {/* Live Detected Triggers Grid */}
            <div className="grid grid-cols-3 gap-2 text-center text-xs font-mono-hud bg-[#05080F]/90 p-3 rounded-2xl border border-slate-800">
              <div>
                <div className="text-slate-400">Impact Force</div>
                <div className="text-sm font-bold text-[#FF0033]">
                  {Math.sqrt(vehicle.sensors.accelX**2 + vehicle.sensors.accelY**2 + vehicle.sensors.accelZ**2).toFixed(1)} G
                </div>
              </div>
              <div>
                <div className="text-slate-400">Tilt Angle</div>
                <div className="text-sm font-bold text-amber-400">{vehicle.sensors.inclination.toFixed(1)}°</div>
              </div>
              <div>
                <div className="text-slate-400">Confidence</div>
                <div className="text-sm font-bold text-[#FFB300]">{fusion.totalScore}%</div>
              </div>
            </div>

            {/* Prominent Action Button: I AM SAFE - CANCEL */}
            <div className="space-y-3">
              <button
                id="i-am-safe-btn"
                onClick={onCancelVerification}
                className="w-full py-4 px-6 rounded-2xl bg-gradient-to-r from-[#00FF88] to-[#00CC6A] hover:from-[#33FF9F] hover:to-[#00FF88] text-black font-hud font-extrabold text-lg uppercase tracking-wider transition-all duration-200 cursor-pointer shadow-[0_0_30px_rgba(0,255,136,0.6)] active:scale-98 flex items-center justify-center gap-2"
              >
                <ShieldCheck className="w-6 h-6" />
                <span>I AM SAFE — CANCEL ALARM</span>
              </button>

              <button
                id="force-dispatch-btn"
                onClick={onConfirmEmergency}
                className="w-full py-2 text-xs font-mono-hud text-[#FF0033] hover:text-white transition cursor-pointer flex items-center justify-center gap-1.5"
              >
                <XCircle className="w-3.5 h-3.5" />
                <span>Force Immediate Emergency Dispatch (Skip Timer)</span>
              </button>
            </div>
          </div>
        ) : (
          /* Emergency Confirmed State */
          <div className="my-6 space-y-5 animate-fadeIn">
            <div className="bg-[#FF0033]/15 border border-[#FF0033]/60 rounded-2xl p-4 text-xs font-mono-hud space-y-2.5">
              <div className="flex items-center justify-between text-[#FF0033] font-bold border-b border-[#FF0033]/30 pb-2">
                <span className="flex items-center gap-1.5">
                  <Ambulance className="w-4 h-4" /> DISPATCH CHANNEL 911 ACTIVE
                </span>
                <span>STATUS: TRANSMITTED</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-slate-200">
                <div>
                  <span className="text-slate-400">Target Location:</span>
                  <div className="font-semibold text-white truncate">
                    {lastEmergencyPacket?.coordinates.address || `${vehicle.lat.toFixed(4)}°N, ${vehicle.lng.toFixed(4)}°W`}
                  </div>
                </div>
                <div>
                  <span className="text-slate-400">Assigned Paramedic:</span>
                  <div className="font-semibold text-[#00FF88]">SFFD Medic 09 (ETA 4 min)</div>
                </div>
              </div>

              <div className="text-slate-300">
                <span className="text-slate-400">Emergency Contacts Alerted:</span>
                <div className="text-xs text-white mt-0.5">
                  &bull; John Doe (+1-555-0101) - SMS Delivered<br />
                  &bull; Jane Smith (+1-555-0102) - SMS Delivered<br />
                  &bull; Fleet Control (+1-555-0103) - Webhook Dispatched
                </div>
              </div>
            </div>

            {/* Action Buttons for Confirmed State */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {lastEmergencyPacket && onViewPacket && (
                <button
                  id="view-dispatched-packet-btn"
                  onClick={() => onViewPacket(lastEmergencyPacket)}
                  className="py-3 px-4 rounded-xl bg-[#00F0FF]/20 border border-[#00F0FF] text-[#00F0FF] font-hud font-bold text-xs uppercase tracking-wider hover:bg-[#00F0FF]/30 transition cursor-pointer"
                >
                  Inspect eCall Data Packet
                </button>
              )}

              <button
                id="dismiss-emergency-btn"
                onClick={onCancelVerification}
                className="py-3 px-4 rounded-xl bg-slate-900 border border-slate-700 text-slate-300 font-hud font-bold text-xs uppercase tracking-wider hover:text-white hover:border-slate-500 transition cursor-pointer"
              >
                Acknowledge & Close Overlay
              </button>
            </div>
          </div>
        )}

        {/* Footer Info */}
        <div className="pt-3 border-t border-slate-800 flex items-center justify-between text-[10px] font-mono-hud text-slate-500">
          <span>Protocol: eCall EU / NHTSA-NextGen</span>
          <span>Aegis Sentinel Autonomous HMI</span>
        </div>
      </div>
    </div>
  );
};
