import React from 'react';
import { 
  FileText, 
  X, 
  Download, 
  Copy, 
  Check, 
  MapPin, 
  Activity, 
  ShieldAlert, 
  Battery, 
  Ambulance 
} from 'lucide-react';
import { EmergencyPacket } from '../types';

interface EmergencyPacketModalProps {
  packet: EmergencyPacket | null;
  onClose: () => void;
}

export const EmergencyPacketModal: React.FC<EmergencyPacketModalProps> = ({
  packet,
  onClose,
}) => {
  const [copied, setCopied] = React.useState(false);
  const [rawView, setRawView] = React.useState(false);

  if (!packet) return null;

  const handleCopy = () => {
    navigator.clipboard.writeText(JSON.stringify(packet, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(packet, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `ecall-packet-${packet.packetId}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#05080F]/90 backdrop-blur-md animate-fadeIn">
      <div className="relative w-full max-w-2xl bg-[#0A141E] border border-[#00F0FF]/60 rounded-3xl p-6 shadow-2xl hud-panel flex flex-col max-h-[90vh]">
        <div className="hud-corner-tl" />
        <div className="hud-corner-br" />

        {/* Header */}
        <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-[#FF0033]/15 border border-[#FF0033]/40 text-[#FF0033]">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-hud text-base font-bold uppercase tracking-wider text-white">
                  Automated eCall Emergency Data Packet
                </h3>
                <span className="text-[10px] font-mono-hud px-1.5 py-0.5 rounded bg-[#FF0033]/25 text-[#FF0033] border border-[#FF0033]/40">
                  DISPATCHED
                </span>
              </div>
              <p className="text-xs font-mono-hud text-slate-400">
                ID: <span className="text-[#00F0FF]">{packet.packetId}</span> &bull; Time: {new Date(packet.timestamp).toLocaleString()}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* View Mode Toggle */}
        <div className="flex items-center justify-between mb-3 text-xs font-mono-hud">
          <div className="flex gap-2">
            <button
              onClick={() => setRawView(false)}
              className={`px-3 py-1 rounded-lg border transition cursor-pointer ${
                !rawView ? 'bg-[#00F0FF]/20 border-[#00F0FF] text-[#00F0FF] font-bold' : 'bg-slate-900 border-slate-800 text-slate-400'
              }`}
            >
              Structured CAD View
            </button>
            <button
              onClick={() => setRawView(true)}
              className={`px-3 py-1 rounded-lg border transition cursor-pointer ${
                rawView ? 'bg-[#00F0FF]/20 border-[#00F0FF] text-[#00F0FF] font-bold' : 'bg-slate-900 border-slate-800 text-slate-400'
              }`}
            >
              Raw JSON Packet
            </button>
          </div>

          <div className="flex gap-1.5">
            <button
              onClick={handleCopy}
              className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-700 text-slate-300 hover:text-[#00F0FF] transition cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-[#00FF88]" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied' : 'Copy'}</span>
            </button>
            <button
              onClick={handleDownload}
              className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-700 text-slate-300 hover:text-[#00F0FF] transition cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download</span>
            </button>
          </div>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto pr-1 font-mono-hud text-xs space-y-3">
          {rawView ? (
            <pre className="bg-[#05080F] p-4 rounded-xl border border-slate-800 text-emerald-400 text-[11px] overflow-x-auto whitespace-pre-wrap">
              {JSON.stringify(packet, null, 2)}
            </pre>
          ) : (
            <div className="space-y-3">
              {/* Section 1: Vehicle & Position */}
              <div className="bg-[#05080F]/90 p-3.5 rounded-xl border border-slate-800 space-y-2">
                <div className="text-slate-400 font-bold uppercase text-[11px] flex items-center gap-1.5 text-[#00F0FF]">
                  <MapPin className="w-3.5 h-3.5" /> 1. Vehicle Identification & Geolocation
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  <div>
                    <span className="text-slate-500">Unit ID:</span>
                    <div className="font-bold text-white">{packet.vehicleId}</div>
                  </div>
                  <div>
                    <span className="text-slate-500">Vehicle Type:</span>
                    <div className="font-bold text-white">{packet.vehicleType}</div>
                  </div>
                  <div>
                    <span className="text-slate-500">Coordinates:</span>
                    <div className="font-bold text-[#00F0FF]">{packet.coordinates.lat}°N, {packet.coordinates.lng}°W</div>
                  </div>
                </div>
                <div className="text-slate-300">
                  <span className="text-slate-500">Geocoded Site:</span>
                  <div className="font-semibold text-white">{packet.coordinates.address}</div>
                </div>
              </div>

              {/* Section 2: Crash Signature */}
              <div className="bg-[#05080F]/90 p-3.5 rounded-xl border border-slate-800 space-y-2">
                <div className="text-slate-400 font-bold uppercase text-[11px] flex items-center gap-1.5 text-[#FF0033]">
                  <Activity className="w-3.5 h-3.5" /> 2. Impact Signature & Dynamic Telemetry
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  <div>
                    <span className="text-slate-500">Peak G-Force:</span>
                    <div className="font-bold text-[#FF0033]">{packet.crashSignature.impactG} G</div>
                  </div>
                  <div>
                    <span className="text-slate-500">Rollover:</span>
                    <div className={`font-bold ${packet.crashSignature.rollover ? 'text-[#FF0033]' : 'text-[#00FF88]'}`}>
                      {packet.crashSignature.rollover ? 'YES (Inverted)' : 'NO'}
                    </div>
                  </div>
                  <div>
                    <span className="text-slate-500">Fire/Smoke:</span>
                    <div className={`font-bold ${packet.crashSignature.fireDetected ? 'text-[#FF0033]' : 'text-[#00FF88]'}`}>
                      {packet.crashSignature.fireDetected ? 'FIRE DETECTED' : 'CLEAR'}
                    </div>
                  </div>
                  <div>
                    <span className="text-slate-500">Airbag Status:</span>
                    <div className={`font-bold ${packet.crashSignature.airbagDeployed ? 'text-[#FF0033]' : 'text-slate-400'}`}>
                      {packet.crashSignature.airbagDeployed ? 'DEPLOYED' : 'NOT DEPLOYED'}
                    </div>
                  </div>
                </div>
              </div>

              {/* Section 3: Occupant & Battery */}
              <div className="bg-[#05080F]/90 p-3.5 rounded-xl border border-slate-800 space-y-2">
                <div className="text-slate-400 font-bold uppercase text-[11px] flex items-center gap-1.5 text-amber-400">
                  <ShieldAlert className="w-3.5 h-3.5" /> 3. Occupant Status & Hazardous Hazards
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <span className="text-slate-500">Driver Cognitive State:</span>
                    <div className="font-bold text-[#FF0033]">{packet.occupantStatus.driverState} (Unresponsive)</div>
                  </div>
                  <div>
                    <span className="text-slate-500">Estimated Occupants:</span>
                    <div className="font-bold text-white">{packet.occupantStatus.estimatedOccupants} Persons</div>
                  </div>
                </div>
                {packet.batteryStatus && (
                  <div className="pt-2 border-t border-slate-800 flex items-center justify-between text-slate-300">
                    <span className="flex items-center gap-1 text-cyan-400">
                      <Battery className="w-3.5 h-3.5" /> EV High-Voltage Pack (800V):
                    </span>
                    <span>{packet.batteryStatus.voltage.toFixed(1)}V • {packet.batteryStatus.temp.toFixed(1)}°C • {packet.batteryStatus.thermalRunawayRisk ? 'CRITICAL THERMAL' : 'NOMINAL'}</span>
                  </div>
                )}
              </div>

              {/* Section 4: Automated Dispatch Broadcasts */}
              <div className="bg-[#05080F]/90 p-3.5 rounded-xl border border-slate-800 space-y-1.5">
                <div className="text-slate-400 font-bold uppercase text-[11px] flex items-center gap-1.5 text-[#00FF88]">
                  <Ambulance className="w-3.5 h-3.5" /> 4. Transmission Broadcast Network
                </div>
                <div className="text-slate-300 space-y-1">
                  <div>&bull; <strong className="text-white">EMS / Ambulance:</strong> {packet.dispatchedServices.ambulance}</div>
                  <div>&bull; <strong className="text-white">Trauma Hospital:</strong> {packet.dispatchedServices.hospital}</div>
                  <div>&bull; <strong className="text-white">eCall 911 PSAP:</strong> Automated Packet Delivered (ACK Received)</div>
                  <div>&bull; <strong className="text-white">Emergency Contacts:</strong> {packet.dispatchedServices.contactsNotified.join(', ')}</div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="mt-4 pt-3 border-t border-slate-800 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white font-hud text-xs uppercase hover:bg-slate-800 transition cursor-pointer"
          >
            Close Packet View
          </button>
        </div>
      </div>
    </div>
  );
};
