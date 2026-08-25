import React from 'react';
import { 
  Activity, 
  Compass, 
  Gauge, 
  ShieldCheck, 
  ShieldAlert, 
  Zap, 
  Thermometer, 
  Flame, 
  HardHat, 
  MoveHorizontal, 
  Layers 
} from 'lucide-react';
import { Vehicle } from '../../types';

interface LiveTelemetryGridProps {
  vehicle: Vehicle;
}

export const LiveTelemetryGrid: React.FC<LiveTelemetryGridProps> = ({ vehicle }) => {
  const { sensors, type } = vehicle;

  // Compute composite vectors
  const accelMagnitude = Math.sqrt(
    sensors.accelX * sensors.accelX +
    sensors.accelY * sensors.accelY +
    sensors.accelZ * sensors.accelZ
  ).toFixed(2);

  const gyroMagnitude = Math.sqrt(
    sensors.gyroX * sensors.gyroX +
    sensors.gyroY * sensors.gyroY +
    sensors.gyroZ * sensors.gyroZ
  ).toFixed(1);

  const isHighG = parseFloat(accelMagnitude) > 3.0;
  const isHighGyro = parseFloat(gyroMagnitude) > 60;
  const isSevereTilt = sensors.inclination > 35;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-hud text-sm font-semibold uppercase tracking-wider text-[#00F0FF] flex items-center gap-2">
          <Activity className="w-4 h-4 text-[#00F0FF]" />
          <span>Live Multi-Sensor Array</span>
          <span className="text-[10px] font-mono-hud text-slate-400 font-normal px-2 py-0.5 rounded bg-slate-800 border border-slate-700">
            Real-Time 1000ms Poll
          </span>
        </h3>
        <span className="text-xs font-mono-hud text-emerald-400 flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
          CALIBRATED
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5">
        
        {/* 1. 3-Axis Accelerometer */}
        <div className={`hud-panel rounded-xl p-3.5 border transition-all ${
          isHighG ? 'border-[#FF0033] bg-[#FF0033]/10 shadow-[0_0_15px_rgba(255,0,51,0.3)]' : 'border-[#00F0FF]/30'
        }`}>
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-mono-hud text-slate-400 uppercase flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-[#00F0FF]" /> 3-Axis Accelerometer
            </span>
            <span className={`text-xs font-mono-hud font-bold px-1.5 py-0.5 rounded ${
              isHighG ? 'bg-[#FF0033]/30 text-[#FF0033]' : 'bg-[#00F0FF]/15 text-[#00F0FF]'
            }`}>
              |G| {accelMagnitude} G
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2 text-center my-2">
            <div className="bg-[#05080F]/90 p-1.5 rounded border border-slate-800">
              <div className="text-[10px] font-mono-hud text-slate-500">X (Lat)</div>
              <div className="text-xs font-mono-hud font-bold text-white">
                {sensors.accelX >= 0 ? `+${sensors.accelX.toFixed(2)}` : sensors.accelX.toFixed(2)} G
              </div>
            </div>
            <div className="bg-[#05080F]/90 p-1.5 rounded border border-slate-800">
              <div className="text-[10px] font-mono-hud text-slate-500">Y (Long)</div>
              <div className="text-xs font-mono-hud font-bold text-white">
                {sensors.accelY >= 0 ? `+${sensors.accelY.toFixed(2)}` : sensors.accelY.toFixed(2)} G
              </div>
            </div>
            <div className="bg-[#05080F]/90 p-1.5 rounded border border-slate-800">
              <div className="text-[10px] font-mono-hud text-slate-500">Z (Vert)</div>
              <div className="text-xs font-mono-hud font-bold text-white">
                {sensors.accelZ >= 0 ? `+${sensors.accelZ.toFixed(2)}` : sensors.accelZ.toFixed(2)} G
              </div>
            </div>
          </div>

          <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden mt-2">
            <div 
              className={`h-full transition-all duration-300 ${
                isHighG ? 'bg-[#FF0033]' : 'bg-[#00F0FF]'
              }`}
              style={{ width: `${Math.min(100, (parseFloat(accelMagnitude) / 6) * 100)}%` }}
            />
          </div>
        </div>

        {/* 2. 3-Axis Gyroscope */}
        <div className={`hud-panel rounded-xl p-3.5 border transition-all ${
          isHighGyro ? 'border-[#FFB300] bg-[#FFB300]/10' : 'border-[#00F0FF]/30'
        }`}>
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-mono-hud text-slate-400 uppercase flex items-center gap-1.5">
              <Compass className="w-3.5 h-3.5 text-[#00F0FF]" /> 3-Axis Gyroscope
            </span>
            <span className={`text-xs font-mono-hud font-bold px-1.5 py-0.5 rounded ${
              isHighGyro ? 'bg-[#FFB300]/30 text-[#FFB300]' : 'bg-[#00F0FF]/15 text-[#00F0FF]'
            }`}>
              {gyroMagnitude} °/s
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2 text-center my-2">
            <div className="bg-[#05080F]/90 p-1.5 rounded border border-slate-800">
              <div className="text-[10px] font-mono-hud text-slate-500">Roll (X)</div>
              <div className="text-xs font-mono-hud font-bold text-white">{sensors.gyroX.toFixed(1)}°</div>
            </div>
            <div className="bg-[#05080F]/90 p-1.5 rounded border border-slate-800">
              <div className="text-[10px] font-mono-hud text-slate-500">Pitch (Y)</div>
              <div className="text-xs font-mono-hud font-bold text-white">{sensors.gyroY.toFixed(1)}°</div>
            </div>
            <div className="bg-[#05080F]/90 p-1.5 rounded border border-slate-800">
              <div className="text-[10px] font-mono-hud text-slate-500">Yaw (Z)</div>
              <div className="text-xs font-mono-hud font-bold text-white">{sensors.gyroZ.toFixed(1)}°</div>
            </div>
          </div>

          <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden mt-2">
            <div 
              className={`h-full transition-all duration-300 ${
                isHighGyro ? 'bg-[#FFB300]' : 'bg-[#00F0FF]'
              }`}
              style={{ width: `${Math.min(100, (parseFloat(gyroMagnitude) / 120) * 100)}%` }}
            />
          </div>
        </div>

        {/* 3. Inclination & Artificial Horizon */}
        <div className={`hud-panel rounded-xl p-3.5 border transition-all ${
          isSevereTilt ? 'border-[#FF0033] bg-[#FF0033]/10' : 'border-[#00F0FF]/30'
        }`}>
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-xs font-mono-hud text-slate-400 uppercase flex items-center gap-1.5">
              <MoveHorizontal className="w-3.5 h-3.5 text-[#00F0FF]" /> Inclination Angle
            </span>
            <span className={`text-xs font-mono-hud font-bold px-1.5 py-0.5 rounded ${
              isSevereTilt ? 'bg-[#FF0033]/30 text-[#FF0033]' : 'bg-[#00FF88]/20 text-[#00FF88]'
            }`}>
              {sensors.inclination.toFixed(1)}°
            </span>
          </div>

          {/* Horizon Visualizer */}
          <div className="relative h-12 bg-[#05080F] rounded-lg border border-slate-800 flex items-center justify-center overflow-hidden my-1">
            <div className="absolute inset-0 flex items-center justify-center">
              <div 
                className="w-20 h-0.5 bg-[#00F0FF] shadow-[0_0_8px_#00F0FF] transition-transform duration-300"
                style={{ transform: `rotate(${sensors.inclination * (sensors.gyroY >= 0 ? 1 : -1)}deg)` }}
              />
              <div className="w-2 h-2 rounded-full border border-amber-400 bg-amber-400/40 absolute" />
            </div>
            <div className="absolute bottom-1 right-2 text-[9px] font-mono-hud text-slate-500">
              {sensors.inclination > 45 ? 'ROLLOVER DANGER' : 'BANK STABLE'}
            </div>
          </div>

          <div className="flex justify-between text-[10px] font-mono-hud text-slate-400">
            <span>Level 0°</span>
            <span>Threshold: {type === 'Motorcycle' ? '50°' : '35°'}</span>
            <span>Invert 90°</span>
          </div>
        </div>

        {/* 4. GPS Speed & Sudden Deceleration */}
        <div className="hud-panel rounded-xl p-3.5 border border-[#00F0FF]/30">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-mono-hud text-slate-400 uppercase flex items-center gap-1.5">
              <Gauge className="w-3.5 h-3.5 text-[#00F0FF]" /> GPS Speed
            </span>
            <span className="text-xs font-mono-hud text-[#00F0FF] font-bold">
              {sensors.speed.toFixed(1)} km/h
            </span>
          </div>

          <div className="flex items-center justify-between bg-[#05080F]/90 p-2 rounded-lg border border-slate-800 my-1">
            <div>
              <div className="text-[10px] font-mono-hud text-slate-400">Sudden Decel Drop</div>
              <div className={`text-sm font-mono-hud font-bold ${
                sensors.speedDrop > 25 ? 'text-[#FF0033]' : 'text-slate-200'
              }`}>
                {sensors.speedDrop > 0 ? `-${sensors.speedDrop.toFixed(1)} km/h` : '0.0 km/h'}
              </div>
            </div>
            <div className="text-right">
              <div className="text-[10px] font-mono-hud text-slate-400">MPH Eqv</div>
              <div className="text-xs font-mono-hud text-slate-300">
                {(sensors.speed * 0.621371).toFixed(1)} mph
              </div>
            </div>
          </div>

          <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden mt-2">
            <div 
              className="h-full bg-gradient-to-r from-[#00FF88] via-[#00F0FF] to-[#FFB300] transition-all duration-300"
              style={{ width: `${Math.min(100, (sensors.speed / 140) * 100)}%` }}
            />
          </div>
        </div>

      </div>

      {/* Secondary Sensor Row: Airbags, Battery/BMS, Environment & Specialized Helmet Module */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        
        {/* Airbag Deployment Module */}
        <div className={`hud-panel rounded-xl p-3 border transition-all ${
          sensors.airbagDeployed 
            ? 'border-[#FF0033] bg-[#FF0033]/15 shadow-[0_0_12px_rgba(255,0,51,0.4)]' 
            : 'border-[#00F0FF]/30'
        }`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              {sensors.airbagDeployed ? (
                <ShieldAlert className="w-5 h-5 text-[#FF0033] animate-bounce" />
              ) : (
                <ShieldCheck className="w-5 h-5 text-[#00FF88]" />
              )}
              <div>
                <div className="text-xs font-mono-hud text-slate-400">Airbag Matrix</div>
                <div className={`text-xs font-hud font-bold uppercase ${
                  sensors.airbagDeployed ? 'text-[#FF0033]' : 'text-[#00FF88]'
                }`}>
                  {sensors.airbagDeployed ? 'DEPLOYED (CRASH)' : 'ARMED / READY'}
                </div>
              </div>
            </div>
            <span className={`text-[10px] font-mono-hud px-2 py-0.5 rounded ${
              sensors.airbagDeployed ? 'bg-[#FF0033]/30 text-[#FF0033]' : 'bg-[#00FF88]/20 text-[#00FF88]'
            }`}>
              {sensors.airbagDeployed ? 'FIRED' : 'OK'}
            </span>
          </div>
        </div>

        {/* Battery / BMS System */}
        <div className="hud-panel rounded-xl p-3 border border-[#00F0FF]/30">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Zap className="w-5 h-5 text-amber-400" />
              <div>
                <div className="text-xs font-mono-hud text-slate-400">
                  {type === 'EV' ? 'High-Volt BMS (800V)' : 'Battery Subsystem'}
                </div>
                <div className="text-xs font-mono-hud font-bold text-white">
                  {sensors.batteryVoltage.toFixed(1)} V {sensors.batteryTemp ? `• ${sensors.batteryTemp.toFixed(1)}°C` : ''}
                </div>
              </div>
            </div>
            <span className="text-[10px] font-mono-hud bg-amber-400/20 text-amber-300 px-2 py-0.5 rounded">
              {type === 'EV' ? 'BMS ON' : '12V AUX'}
            </span>
          </div>
        </div>

        {/* Cabin Environmental & Smoke Detector */}
        <div className={`hud-panel rounded-xl p-3 border transition-all ${
          sensors.smokeDetected 
            ? 'border-[#FF0033] bg-[#FF0033]/15' 
            : 'border-[#00F0FF]/30'
        }`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              {sensors.smokeDetected ? (
                <Flame className="w-5 h-5 text-[#FF0033] animate-pulse" />
              ) : (
                <Thermometer className="w-5 h-5 text-[#00F0FF]" />
              )}
              <div>
                <div className="text-xs font-mono-hud text-slate-400">Cabin & Smoke</div>
                <div className={`text-xs font-mono-hud font-bold ${
                  sensors.smokeDetected ? 'text-[#FF0033]' : 'text-white'
                }`}>
                  {sensors.cabinTemp.toFixed(1)}°C • {sensors.smokeDetected ? 'SMOKE DETECTED' : 'CLEAR'}
                </div>
              </div>
            </div>
            <span className={`text-[10px] font-mono-hud px-2 py-0.5 rounded ${
              sensors.smokeDetected ? 'bg-[#FF0033]/30 text-[#FF0033]' : 'bg-[#00FF88]/20 text-[#00FF88]'
            }`}>
              {sensors.smokeDetected ? 'ALERT' : 'NORMAL'}
            </span>
          </div>
        </div>

        {/* Specialized Helmet Sensor (Motorcycle) OR Specialized Chassis Bus/Truck/Ambulance */}
        <div className="hud-panel rounded-xl p-3 border border-[#00F0FF]/30">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <HardHat className={`w-5 h-5 ${type === 'Motorcycle' ? 'text-cyan-400' : 'text-slate-400'}`} />
              <div>
                <div className="text-xs font-mono-hud text-slate-400">
                  {type === 'Motorcycle' ? 'Helmet Impact G' : `${type} Chassis Safety`}
                </div>
                <div className="text-xs font-mono-hud font-bold text-white">
                  {type === 'Motorcycle' 
                    ? `${(sensors.helmetImpactG || 0.1).toFixed(1)} G Impact`
                    : 'Chassis Interlock OK'
                  }
                </div>
              </div>
            </div>
            <span className={`text-[10px] font-mono-hud px-2 py-0.5 rounded ${
              (sensors.helmetImpactG || 0) > 4 ? 'bg-[#FF0033]/30 text-[#FF0033]' : 'bg-[#00F0FF]/20 text-[#00F0FF]'
            }`}>
              {type === 'Motorcycle' ? 'VISOR SYNC' : 'ACTIVE'}
            </span>
          </div>
        </div>

      </div>
    </div>
  );
};
