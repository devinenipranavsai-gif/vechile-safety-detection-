import React from 'react';
import { 
  Car, 
  Bike, 
  Bus, 
  Truck, 
  Zap, 
  Ambulance, 
  ShieldCheck, 
  AlertTriangle, 
  Flame, 
  User, 
  Hash, 
  CreditCard 
} from 'lucide-react';
import { Vehicle, VehicleType } from '../../types';

interface VehicleSelectorProps {
  vehicles: Vehicle[];
  currentVehicle: Vehicle;
  onSelectVehicle: (vehicleId: string) => void;
  onChangeVehicleType: (type: VehicleType) => void;
}

export const VehicleSelector: React.FC<VehicleSelectorProps> = ({
  vehicles,
  currentVehicle,
  onSelectVehicle,
  onChangeVehicleType,
}) => {
  const vehicleTypes: { type: VehicleType; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { type: 'Car', label: 'Sedan / SUV', icon: Car },
    { type: 'Motorcycle', label: 'Motorcycle', icon: Bike },
    { type: 'Bus', label: 'Transit Bus', icon: Bus },
    { type: 'Truck', label: 'Heavy Truck', icon: Truck },
    { type: 'EV', label: 'Electric EV', icon: Zap },
    { type: 'Ambulance', label: 'Ambulance', icon: Ambulance },
  ];

  const getStatusBadge = () => {
    if (currentVehicle.status === 'CRITICAL' || currentVehicle.emergencyDispatched) {
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FF0033]/20 border border-[#FF0033] text-[#FF0033] font-mono-hud text-xs font-bold animate-pulse shadow-[0_0_10px_rgba(255,0,51,0.5)]">
          <Flame className="w-3.5 h-3.5" />
          EMERGENCY DISPATCHED
        </span>
      );
    }
    if (currentVehicle.isVerifying || currentVehicle.status === 'WARNING') {
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FFB300]/20 border border-[#FFB300] text-[#FFB300] font-mono-hud text-xs font-bold animate-bounce shadow-[0_0_10px_rgba(255,179,0,0.5)]">
          <AlertTriangle className="w-3.5 h-3.5" />
          VERIFICATION IN PROGRESS ({currentVehicle.verificationCountdown}s)
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#00FF88]/20 border border-[#00FF88]/70 text-[#00FF88] font-mono-hud text-xs font-semibold shadow-[0_0_8px_rgba(0,255,136,0.3)]">
        <ShieldCheck className="w-3.5 h-3.5" />
        ALL SENSORS NORMAL
      </span>
    );
  };

  return (
    <div className="hud-panel rounded-2xl p-4 border border-[#00F0FF]/30 mb-5 relative overflow-hidden">
      <div className="hud-corner-tl" />
      <div className="hud-corner-br" />

      <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
        
        {/* Left Side: Vehicle ID Selector & Details */}
        <div className="flex flex-wrap items-center gap-4 w-full lg:w-auto">
          
          {/* Active Vehicle Picker */}
          <div className="flex items-center gap-2">
            <label className="text-xs font-mono-hud text-[#00F0FF] uppercase tracking-wider flex items-center gap-1">
              <Hash className="w-3.5 h-3.5" /> Unit:
            </label>
            <select
              id="vehicle-id-select"
              value={currentVehicle.id}
              onChange={(e) => onSelectVehicle(e.target.value)}
              className="bg-[#05080F] border border-[#00F0FF]/50 text-white font-mono-hud text-sm rounded-lg px-3 py-1.5 focus:outline-none focus:border-[#00F0FF] focus:ring-1 focus:ring-[#00F0FF] cursor-pointer shadow-inner"
            >
              {vehicles.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.id} - {v.name} ({v.type})
                </option>
              ))}
            </select>
          </div>

          {/* Vehicle Metadata Strip */}
          <div className="flex flex-wrap items-center gap-3 text-xs font-mono-hud text-slate-300">
            <div className="flex items-center gap-1.5 bg-slate-900/80 px-2.5 py-1 rounded-md border border-slate-700/60">
              <CreditCard className="w-3 h-3 text-[#00F0FF]" />
              <span>Plate: <strong className="text-white">{currentVehicle.licensePlate}</strong></span>
            </div>

            <div className="flex items-center gap-1.5 bg-slate-900/80 px-2.5 py-1 rounded-md border border-slate-700/60">
              <User className="w-3 h-3 text-[#00FF88]" />
              <span>Operator: <span className="text-slate-200">{currentVehicle.assignedDriver}</span></span>
            </div>

            <div className="text-slate-400 text-xs hidden xl:block">
              Model: <span className="text-slate-200">{currentVehicle.model}</span>
            </div>
          </div>

        </div>

        {/* Right Side: Status Badge & Vehicle Type Switcher */}
        <div className="flex flex-wrap items-center gap-3 justify-between lg:justify-end w-full lg:w-auto">
          {getStatusBadge()}

          {/* Quick Vehicle Type Selector */}
          <div className="flex items-center gap-1 bg-[#05080F]/90 p-1 rounded-xl border border-slate-800">
            {vehicleTypes.map(({ type, label, icon: Icon }) => {
              const isActive = currentVehicle.type === type;
              return (
                <button
                  key={type}
                  id={`vehicle-type-btn-${type.toLowerCase()}`}
                  onClick={() => onChangeVehicleType(type)}
                  className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium transition cursor-pointer ${
                    isActive
                      ? 'bg-[#00F0FF]/25 text-[#00F0FF] border border-[#00F0FF]/60 shadow-[0_0_8px_rgba(0,240,255,0.4)]'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                  }`}
                  title={`Configure telemetry array for ${label}`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">{type}</span>
                </button>
              );
            })}
          </div>

        </div>

      </div>

      {/* Vehicle Specific Special Sensors Notification Banner */}
      <div className="mt-3 pt-2.5 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-2 text-xs font-mono-hud text-slate-400">
        <div className="flex items-center gap-2">
          <span className="text-[#00F0FF] uppercase text-[10px] tracking-wider px-1.5 py-0.5 rounded bg-[#00F0FF]/10 border border-[#00F0FF]/30">
            Array Config
          </span>
          {currentVehicle.type === 'Motorcycle' && (
            <span className="text-cyan-300">
              Active: Smart Helmet Impact Sensor (G-force), Lean Banking Horizon, Visor HUD Synced (DMS bypassed).
            </span>
          )}
          {currentVehicle.type === 'EV' && (
            <span className="text-cyan-300">
              Active: 800V High-Voltage Battery Management (BMS), Thermal Runaway Sensors, Regenerative Decel Monitor.
            </span>
          )}
          {currentVehicle.type === 'Bus' && (
            <span className="text-cyan-300">
              Active: Passenger Multi-Zone Occupancy, 4-Way Emergency Exit Sensor, Chassis Tilt Telemetry.
            </span>
          )}
          {currentVehicle.type === 'Truck' && (
            <span className="text-cyan-300">
              Active: Heavy Cargo Shift Monitor, 3-Axle Anti-Rollover Inclinometer, Airbrake Pressure Lines.
            </span>
          )}
          {currentVehicle.type === 'Ambulance' && (
            <span className="text-cyan-300">
              Active: Priority Siren Interlock, Medical Bay Stabilization G-Sensor, Oxygen Line Safety Monitor.
            </span>
          )}
          {currentVehicle.type === 'Car' && (
            <span className="text-cyan-300">
              Active: 8-Airbag Deployment Grid, Cabin Microclimate & Smoke Sensor, Dual-Eye DMS Facial Mesh.
            </span>
          )}
        </div>

        <div className="text-slate-500 text-[11px]">
          GPS: {currentVehicle.lat.toFixed(4)}°N, {currentVehicle.lng.toFixed(4)}°W
        </div>
      </div>

    </div>
  );
};
