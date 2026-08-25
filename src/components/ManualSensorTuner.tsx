import React from 'react';
import { Sliders, X, RefreshCw } from 'lucide-react';
import { Vehicle, DriverState } from '../types';

interface ManualSensorTunerProps {
  vehicle: Vehicle;
  onUpdateSensors: (updatedSensors: Partial<Vehicle['sensors']>) => void;
  onUpdateDMS: (updatedDMS: Partial<Vehicle['dms']>) => void;
  onResetToNormal: () => void;
  onClose: () => void;
}

export const ManualSensorTuner: React.FC<ManualSensorTunerProps> = ({
  vehicle,
  onUpdateSensors,
  onUpdateDMS,
  onResetToNormal,
  onClose,
}) => {
  const { sensors, dms, type } = vehicle;

  return (
    <div className="hud-panel rounded-2xl p-4 border border-[#00F0FF]/50 bg-[#0A141E]/95 mb-5 relative shadow-2xl animate-fadeIn">
      <div className="hud-corner-tl" />
      <div className="hud-corner-br" />

      {/* Header */}
      <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <Sliders className="w-5 h-5 text-[#00F0FF]" />
          <div>
            <h3 className="font-hud text-sm font-bold uppercase tracking-wider text-[#00F0FF]">
              Live Sensor Diagnostics & Fusion Tuner
            </h3>
            <p className="text-[11px] font-mono-hud text-slate-400">
              Manually slide values to simulate collisions, rollovers, or sensor malfunctions in real time.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={onResetToNormal}
            className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-700 text-xs font-mono-hud text-slate-300 hover:text-[#00F0FF] transition cursor-pointer"
          >
            <RefreshCw className="w-3 h-3" /> Reset Nominal
          </button>

          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Controls Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 font-mono-hud text-xs">
        
        {/* Accel G-Force X/Y/Z */}
        <div className="bg-[#05080F]/90 p-3 rounded-xl border border-slate-800 space-y-2">
          <div className="flex justify-between text-slate-300 font-semibold">
            <span>Acc Impact X/Y/Z</span>
            <span className="text-[#00F0FF]">{sensors.accelX.toFixed(1)}G / {sensors.accelY.toFixed(1)}G</span>
          </div>
          <div>
            <div className="text-[10px] text-slate-400">Lateral Force X (Gs)</div>
            <input
              type="range"
              min="-8"
              max="8"
              step="0.2"
              value={sensors.accelX}
              onChange={(e) => onUpdateSensors({ accelX: parseFloat(e.target.value) })}
              className="w-full accent-[#00F0FF] cursor-pointer"
            />
          </div>
          <div>
            <div className="text-[10px] text-slate-400">Frontal Force Y (Gs)</div>
            <input
              type="range"
              min="-8"
              max="8"
              step="0.2"
              value={sensors.accelY}
              onChange={(e) => onUpdateSensors({ accelY: parseFloat(e.target.value) })}
              className="w-full accent-[#00F0FF] cursor-pointer"
            />
          </div>
        </div>

        {/* Gyro & Inclination */}
        <div className="bg-[#05080F]/90 p-3 rounded-xl border border-slate-800 space-y-2">
          <div className="flex justify-between text-slate-300 font-semibold">
            <span>Tilt & Rotation</span>
            <span className="text-amber-400">{sensors.inclination.toFixed(0)}° / {sensors.gyroZ.toFixed(0)}°/s</span>
          </div>
          <div>
            <div className="text-[10px] text-slate-400">Inclination / Rollover Angle</div>
            <input
              type="range"
              min="0"
              max="90"
              step="1"
              value={sensors.inclination}
              onChange={(e) => onUpdateSensors({ inclination: parseFloat(e.target.value) })}
              className="w-full accent-amber-400 cursor-pointer"
            />
          </div>
          <div>
            <div className="text-[10px] text-slate-400">Yaw Spin Gyro (°/s)</div>
            <input
              type="range"
              min="0"
              max="180"
              step="2"
              value={sensors.gyroZ}
              onChange={(e) => onUpdateSensors({ gyroZ: parseFloat(e.target.value) })}
              className="w-full accent-amber-400 cursor-pointer"
            />
          </div>
        </div>

        {/* Speed & Sudden Decel */}
        <div className="bg-[#05080F]/90 p-3 rounded-xl border border-slate-800 space-y-2">
          <div className="flex justify-between text-slate-300 font-semibold">
            <span>Speed & Deceleration</span>
            <span className="text-emerald-400">{sensors.speed.toFixed(0)} km/h</span>
          </div>
          <div>
            <div className="text-[10px] text-slate-400">GPS Cruising Speed</div>
            <input
              type="range"
              min="0"
              max="160"
              step="5"
              value={sensors.speed}
              onChange={(e) => onUpdateSensors({ speed: parseFloat(e.target.value) })}
              className="w-full accent-[#00FF88] cursor-pointer"
            />
          </div>
          <div>
            <div className="text-[10px] text-slate-400">Sudden Decel Drop (Impact)</div>
            <input
              type="range"
              min="0"
              max="80"
              step="5"
              value={sensors.speedDrop}
              onChange={(e) => onUpdateSensors({ speedDrop: parseFloat(e.target.value) })}
              className="w-full accent-[#FF0033] cursor-pointer"
            />
          </div>
        </div>

        {/* Airbag, Smoke & Driver State */}
        <div className="bg-[#05080F]/90 p-3 rounded-xl border border-slate-800 space-y-2">
          <div className="text-slate-300 font-semibold">Discrete Matrix Flags</div>
          
          <div className="flex items-center justify-between">
            <span className="text-slate-400">Airbag Deployed:</span>
            <button
              onClick={() => onUpdateSensors({ airbagDeployed: !sensors.airbagDeployed })}
              className={`px-2 py-0.5 rounded text-[11px] font-bold transition cursor-pointer ${
                sensors.airbagDeployed ? 'bg-[#FF0033] text-white' : 'bg-slate-800 text-slate-400'
              }`}
            >
              {sensors.airbagDeployed ? 'DEPLOYED' : 'ARMED'}
            </button>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-slate-400">Smoke / Fire:</span>
            <button
              onClick={() => onUpdateSensors({ smokeDetected: !sensors.smokeDetected })}
              className={`px-2 py-0.5 rounded text-[11px] font-bold transition cursor-pointer ${
                sensors.smokeDetected ? 'bg-[#FF0033] text-white animate-pulse' : 'bg-slate-800 text-slate-400'
              }`}
            >
              {sensors.smokeDetected ? 'FIRE DETECTED' : 'CLEAR'}
            </button>
          </div>

          {type === 'Motorcycle' ? (
            <div className="flex items-center justify-between">
              <span className="text-slate-400">Helmet Impact G:</span>
              <input
                type="range"
                min="0"
                max="20"
                step="1"
                value={sensors.helmetImpactG || 0}
                onChange={(e) => onUpdateSensors({ helmetImpactG: parseFloat(e.target.value) })}
                className="w-20 accent-cyan-400 cursor-pointer"
              />
            </div>
          ) : (
            <div className="flex items-center justify-between">
              <span className="text-slate-400">Driver State:</span>
              <select
                value={dms.driverState}
                onChange={(e) => onUpdateDMS({ driverState: e.target.value as DriverState })}
                className="bg-[#0A141E] border border-slate-700 text-white rounded px-2 py-0.5 text-[10px]"
              >
                <option value="ALERT">ALERT</option>
                <option value="DROWSY">DROWSY</option>
                <option value="UNCONSCIOUS">UNCONSCIOUS</option>
              </select>
            </div>
          )}
        </div>

      </div>
    </div>
  );
};
