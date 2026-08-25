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
  ChevronRight, 
  Search, 
  ExternalLink 
} from 'lucide-react';
import { Vehicle, VehicleType, VehicleStatus } from '../../types';

interface FleetVehicleListProps {
  vehicles: Vehicle[];
  selectedVehicleId: string;
  onSelectVehicle: (id: string) => void;
  onOpenCockpit: (id: string) => void;
}

export const FleetVehicleList: React.FC<FleetVehicleListProps> = ({
  vehicles,
  selectedVehicleId,
  onSelectVehicle,
  onOpenCockpit,
}) => {
  const [searchTerm, setSearchTerm] = React.useState('');
  const [statusFilter, setStatusFilter] = React.useState<'ALL' | 'NORMAL' | 'WARNING' | 'CRITICAL'>('ALL');

  const getVehicleIcon = (type: VehicleType) => {
    switch (type) {
      case 'Motorcycle': return <Bike className="w-4 h-4" />;
      case 'Bus': return <Bus className="w-4 h-4" />;
      case 'Truck': return <Truck className="w-4 h-4" />;
      case 'EV': return <Zap className="w-4 h-4 text-cyan-400" />;
      case 'Ambulance': return <Ambulance className="w-4 h-4 text-rose-400" />;
      case 'Car':
      default:
        return <Car className="w-4 h-4" />;
    }
  };

  const getStatusBadge = (vehicle: Vehicle) => {
    if (vehicle.status === 'CRITICAL' || vehicle.emergencyDispatched) {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-mono-hud font-bold bg-[#FF0033]/25 border border-[#FF0033] text-[#FF0033] animate-pulse">
          <Flame className="w-2.5 h-2.5" /> CRITICAL
        </span>
      );
    }
    if (vehicle.isVerifying || vehicle.status === 'WARNING') {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-mono-hud font-bold bg-[#FFB300]/25 border border-[#FFB300] text-[#FFB300]">
          <AlertTriangle className="w-2.5 h-2.5" /> VERIFY ({vehicle.verificationCountdown}s)
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-mono-hud font-semibold bg-[#00FF88]/15 border border-[#00FF88]/40 text-[#00FF88]">
        <ShieldCheck className="w-2.5 h-2.5" /> NORMAL
      </span>
    );
  };

  const filteredVehicles = vehicles.filter((v) => {
    const matchesSearch = 
      v.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      v.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      v.type.toLowerCase().includes(searchTerm.toLowerCase()) ||
      v.assignedDriver.toLowerCase().includes(searchTerm.toLowerCase());

    if (!matchesSearch) return false;
    if (statusFilter === 'ALL') return true;
    if (statusFilter === 'CRITICAL') return v.status === 'CRITICAL' || v.emergencyDispatched;
    if (statusFilter === 'WARNING') return v.status === 'WARNING' || v.isVerifying;
    if (statusFilter === 'NORMAL') return v.status === 'NORMAL' && !v.isVerifying && !v.emergencyDispatched;
    return true;
  });

  return (
    <div className="hud-panel rounded-2xl p-4 border border-[#00F0FF]/30 relative overflow-hidden flex flex-col h-[460px] lg:h-[580px]">
      <div className="hud-corner-tl" />
      <div className="hud-corner-br" />

      {/* Header */}
      <div className="pb-3 mb-3 border-b border-slate-800 space-y-2.5">
        <div className="flex items-center justify-between">
          <h3 className="font-hud text-sm font-semibold uppercase tracking-wider text-[#00F0FF]">
            Fleet Operations Directory
          </h3>
          <span className="text-[10px] font-mono-hud text-slate-400">
            {filteredVehicles.length} of {vehicles.length} Units
          </span>
        </div>

        {/* Search Input */}
        <div className="relative">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search ID, driver, vehicle type..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-[#05080F] border border-slate-700/80 rounded-xl pl-9 pr-3 py-1.5 text-xs font-mono-hud text-white placeholder-slate-500 focus:outline-none focus:border-[#00F0FF]"
          />
        </div>

        {/* Status Filters */}
        <div className="flex items-center justify-between gap-1 text-[10px] font-mono-hud">
          {(['ALL', 'NORMAL', 'WARNING', 'CRITICAL'] as const).map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`flex-1 py-1 rounded-lg border text-center transition cursor-pointer ${
                statusFilter === st
                  ? 'bg-[#00F0FF]/20 border-[#00F0FF] text-[#00F0FF] font-bold shadow-[0_0_8px_rgba(0,240,255,0.2)]'
                  : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:text-white'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Vehicle Cards List */}
      <div className="flex-1 overflow-y-auto space-y-2 pr-1 font-mono-hud text-xs">
        {filteredVehicles.map((v) => {
          const isSelected = v.id === selectedVehicleId;
          const isCritical = v.status === 'CRITICAL' || v.emergencyDispatched;
          const isWarning = v.status === 'WARNING' || v.isVerifying;

          return (
            <div
              key={v.id}
              onClick={() => onSelectVehicle(v.id)}
              className={`p-3 rounded-xl border transition-all cursor-pointer relative overflow-hidden ${
                isSelected
                  ? 'bg-[#00F0FF]/15 border-[#00F0FF] shadow-[0_0_15px_rgba(0,240,255,0.25)]'
                  : isCritical
                  ? 'bg-[#FF0033]/10 border-[#FF0033]/60 hover:bg-[#FF0033]/20'
                  : isWarning
                  ? 'bg-[#FFB300]/10 border-[#FFB300]/60 hover:bg-[#FFB300]/20'
                  : 'bg-[#05080F]/90 border-slate-800 hover:border-slate-700 hover:bg-slate-900/60'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2">
                  <div className={`p-2 rounded-lg border ${
                    isCritical ? 'bg-[#FF0033]/20 border-[#FF0033] text-[#FF0033]' : 'bg-slate-800 border-slate-700 text-[#00F0FF]'
                  }`}>
                    {getVehicleIcon(v.type)}
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <strong className="text-white font-bold">{v.id}</strong>
                      <span className="text-[10px] text-slate-400">&bull; {v.name}</span>
                    </div>
                    <div className="text-[11px] text-slate-400 truncate max-w-[140px]">
                      {v.assignedDriver.split('(')[0]}
                    </div>
                  </div>
                </div>

                <div className="text-right">
                  {getStatusBadge(v)}
                </div>
              </div>

              {/* Telemetry Bar inside item */}
              <div className="grid grid-cols-3 gap-1 mt-2 pt-2 border-t border-slate-800/80 text-[10px] text-slate-400">
                <div>Speed: <span className="text-white font-bold">{v.sensors.speed.toFixed(0)} km/h</span></div>
                <div>Confidence: <span className={`font-bold ${isCritical ? 'text-[#FF0033]' : isWarning ? 'text-[#FFB300]' : 'text-[#00FF88]'}`}>{v.fusion.totalScore}%</span></div>
                <div className="text-right">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onOpenCockpit(v.id);
                    }}
                    className="inline-flex items-center gap-0.5 text-[#00F0FF] hover:underline cursor-pointer"
                    title="Open Cockpit"
                  >
                    <span>Cockpit</span>
                    <ChevronRight className="w-2.5 h-2.5" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

    </div>
  );
};
