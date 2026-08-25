import React from 'react';
import { 
  Zap, 
  RotateCcw, 
  Flame, 
  Cpu, 
  Info, 
  Sliders, 
  CheckCircle2, 
  AlertTriangle, 
  AlertOctagon 
} from 'lucide-react';
import { FusionBreakdown, Vehicle } from '../../types';

interface SensorFusionGaugeProps {
  fusion: FusionBreakdown;
  vehicle: Vehicle;
  onSimulateCrash: () => void;
  onResetVehicle: () => void;
  onToggleManualOverride?: () => void;
  isOverrideOpen?: boolean;
}

export const SensorFusionGauge: React.FC<SensorFusionGaugeProps> = ({
  fusion,
  vehicle,
  onSimulateCrash,
  onResetVehicle,
  onToggleManualOverride,
  isOverrideOpen,
}) => {
  const { totalScore, level } = fusion;

  // Compute rotation angle for gauge needle: -90 deg (0 score) to +90 deg (100 score)
  const needleAngle = -90 + (totalScore / 100) * 180;

  const getLevelBadge = () => {
    switch (level) {
      case 'CRITICAL':
        return {
          bg: 'bg-[#FF0033]/25',
          border: 'border-[#FF0033]',
          text: 'text-[#FF0033]',
          icon: AlertOctagon,
          glow: 'shadow-[0_0_20px_rgba(255,0,51,0.6)]',
          label: 'CRITICAL SEVERITY',
        };
      case 'HIGH':
        return {
          bg: 'bg-[#FF0033]/15',
          border: 'border-[#FF0033]/80',
          text: 'text-[#FF0033]',
          icon: AlertTriangle,
          glow: 'shadow-[0_0_15px_rgba(255,0,51,0.4)]',
          label: 'HIGH PROBABILITY',
        };
      case 'MEDIUM':
        return {
          bg: 'bg-[#FFB300]/20',
          border: 'border-[#FFB300]',
          text: 'text-[#FFB300]',
          icon: AlertTriangle,
          glow: 'shadow-[0_0_15px_rgba(255,179,0,0.4)]',
          label: 'MEDIUM SUSPECTED',
        };
      case 'LOW':
      default:
        return {
          bg: 'bg-[#00FF88]/15',
          border: 'border-[#00FF88]/70',
          text: 'text-[#00FF88]',
          icon: CheckCircle2,
          glow: 'shadow-[0_0_12px_rgba(0,255,136,0.3)]',
          label: 'NOMINAL (LOW)',
        };
    }
  };

  const badge = getLevelBadge();
  const LevelIcon = badge.icon;

  return (
    <div className={`hud-panel rounded-2xl p-4 border transition-all ${
      level === 'CRITICAL' ? 'border-[#FF0033] hud-panel-critical' : 'border-[#00F0FF]/30'
    } relative overflow-hidden flex flex-col justify-between`}>
      <div className="hud-corner-tl" />
      <div className="hud-corner-br" />

      {/* Header */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <Cpu className="w-4 h-4 text-[#00F0FF] animate-pulse" />
            <h3 className="font-hud text-sm font-semibold uppercase tracking-wider text-[#00F0FF]">
              Sensor Fusion Engine
            </h3>
          </div>
          <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-mono-hud font-bold border ${badge.bg} ${badge.border} ${badge.text} ${badge.glow}`}>
            <LevelIcon className="w-3 h-3" />
            {level}
          </span>
        </div>

        {/* Semi-Circle SVG Gauge */}
        <div className="relative flex flex-col items-center justify-center my-2">
          <svg viewBox="0 0 220 120" className="w-48 sm:w-56 h-auto">
            <defs>
              <linearGradient id="gaugeGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#00FF88" />
                <stop offset="40%" stopColor="#00F0FF" />
                <stop offset="65%" stopColor="#FFB300" />
                <stop offset="90%" stopColor="#FF0033" />
              </linearGradient>
              <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="3" result="blur" />
                <feComposite in="SourceGraphic" in2="blur" operator="over" />
              </filter>
            </defs>

            {/* Background Arc */}
            <path
              d="M 20 110 A 90 90 0 0 1 200 110"
              fill="none"
              stroke="rgba(30, 41, 59, 0.8)"
              strokeWidth="14"
              strokeLinecap="round"
            />

            {/* Ticks and Zone Markings */}
            {/* Low zone: 0 to 40% (0 to 72 deg) */}
            {/* Med zone: 40 to 60% (72 to 108 deg) */}
            {/* High zone: 60 to 80% (108 to 144 deg) */}
            {/* Crit zone: 80 to 100% (144 to 180 deg) */}
            
            {/* Active Filled Arc with Glow */}
            <path
              d="M 20 110 A 90 90 0 0 1 200 110"
              fill="none"
              stroke="url(#gaugeGradient)"
              strokeWidth="14"
              strokeLinecap="round"
              strokeDasharray="283"
              strokeDashoffset={283 - (283 * totalScore) / 100}
              filter="url(#glow)"
              className="transition-all duration-500 ease-out"
            />

            {/* Pivot Center */}
            <circle cx="110" cy="110" r="8" fill="#0A141E" stroke="#00F0FF" strokeWidth="3" />

            {/* Needle */}
            <g transform={`rotate(${needleAngle} 110 110)`} className="transition-transform duration-500 ease-out">
              <line
                x1="110"
                y1="110"
                x2="110"
                y2="30"
                stroke={level === 'CRITICAL' ? '#FF0033' : level === 'MEDIUM' ? '#FFB300' : '#00F0FF'}
                strokeWidth="3"
                strokeLinecap="round"
                filter="url(#glow)"
              />
              <circle cx="110" cy="30" r="3" fill="#FFFFFF" />
            </g>
          </svg>

          {/* Large Center Readout */}
          <div className="text-center -mt-6">
            <div className={`font-mono-hud text-3xl font-extrabold tracking-tight ${
              totalScore >= 80 ? 'text-[#FF0033]' : totalScore >= 40 ? 'text-[#FFB300]' : 'text-[#00FF88]'
            } drop-shadow-[0_0_10px_currentColor]`}>
              {totalScore}
              <span className="text-sm font-normal text-slate-400">/100</span>
            </div>
            <div className="text-[11px] font-mono-hud text-slate-400 uppercase tracking-wider">
              Collision Probability Index
            </div>
          </div>
        </div>

        {/* Factor Breakdown Weights Table */}
        <div className="space-y-1.5 bg-[#05080F]/90 p-2.5 rounded-xl border border-slate-800 text-[11px] font-mono-hud">
          <div className="flex items-center justify-between text-slate-400 pb-1 border-b border-slate-800">
            <span>Factor (Weight)</span>
            <span>Raw Score &rarr; Weighted</span>
          </div>

          <div className="space-y-1">
            {/* Accel 25% */}
            <div className="flex items-center justify-between">
              <span className="text-slate-300">Accel Mag (25%)</span>
              <div className="flex items-center gap-2">
                <span className="text-slate-400">{fusion.accelScore}%</span>
                <span className="text-[#00F0FF] font-bold">+{Math.round(fusion.accelScore * 0.25)}</span>
              </div>
            </div>

            {/* Gyro 20% */}
            <div className="flex items-center justify-between">
              <span className="text-slate-300">Gyro Rotation (20%)</span>
              <div className="flex items-center gap-2">
                <span className="text-slate-400">{fusion.gyroScore}%</span>
                <span className="text-[#00F0FF] font-bold">+{Math.round(fusion.gyroScore * 0.20)}</span>
              </div>
            </div>

            {/* Inclination 15% */}
            <div className="flex items-center justify-between">
              <span className="text-slate-300">Inclination / Tilt (15%)</span>
              <div className="flex items-center gap-2">
                <span className="text-slate-400">{fusion.inclinationScore}%</span>
                <span className="text-[#00F0FF] font-bold">+{Math.round(fusion.inclinationScore * 0.15)}</span>
              </div>
            </div>

            {/* Speed Drop 10% */}
            <div className="flex items-center justify-between">
              <span className="text-slate-300">Decel Drop (10%)</span>
              <div className="flex items-center gap-2">
                <span className="text-slate-400">{fusion.speedDropScore}%</span>
                <span className="text-[#00F0FF] font-bold">+{Math.round(fusion.speedDropScore * 0.10)}</span>
              </div>
            </div>

            {/* Airbag 15% */}
            <div className="flex items-center justify-between">
              <span className="text-slate-300">Airbag Matrix (15%)</span>
              <div className="flex items-center gap-2">
                <span className="text-slate-400">{fusion.airbagScore}%</span>
                <span className="text-[#00F0FF] font-bold">+{Math.round(fusion.airbagScore * 0.15)}</span>
              </div>
            </div>

            {/* Driver State 10% */}
            <div className="flex items-center justify-between">
              <span className="text-slate-300">Driver State (10%)</span>
              <div className="flex items-center gap-2">
                <span className="text-slate-400">{fusion.driverStateScore}%</span>
                <span className="text-[#00F0FF] font-bold">+{Math.round(fusion.driverStateScore * 0.10)}</span>
              </div>
            </div>

            {/* Fire / Smoke 5% */}
            <div className="flex items-center justify-between">
              <span className="text-slate-300">Fire / Thermal (5%)</span>
              <div className="flex items-center gap-2">
                <span className="text-slate-400">{fusion.fireSmokeScore}%</span>
                <span className="text-[#00F0FF] font-bold">+{Math.round(fusion.fireSmokeScore * 0.05)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Action Controls: Simulate Crash & Reset */}
      <div className="mt-3 pt-3 border-t border-slate-800 space-y-2">
        <div className="grid grid-cols-2 gap-2">
          
          {/* Simulate Crash Button */}
          <button
            id="simulate-crash-btn"
            onClick={onSimulateCrash}
            className="flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-gradient-to-r from-[#FF0033] to-[#CC0029] hover:from-[#FF1A4B] hover:to-[#FF0033] text-white font-hud font-bold text-xs uppercase tracking-wider transition-all duration-200 cursor-pointer shadow-[0_0_18px_rgba(255,0,51,0.5)] active:scale-95"
          >
            <Flame className="w-4 h-4 animate-pulse" />
            <span>Simulate Crash</span>
          </button>

          {/* Reset Button */}
          <button
            id="reset-vehicle-btn"
            onClick={onResetVehicle}
            className="flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-slate-900 border border-[#00F0FF]/40 hover:bg-[#00F0FF]/15 text-[#00F0FF] font-hud font-bold text-xs uppercase tracking-wider transition-all duration-200 cursor-pointer hover:shadow-[0_0_12px_rgba(0,240,255,0.3)] active:scale-95"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Reset System</span>
          </button>

        </div>

        {/* Manual Diagnostics Toggle */}
        {onToggleManualOverride && (
          <button
            onClick={onToggleManualOverride}
            className="w-full flex items-center justify-center gap-1.5 py-1 text-[11px] font-mono-hud text-slate-400 hover:text-[#00F0FF] transition cursor-pointer"
          >
            <Sliders className="w-3 h-3" />
            <span>{isOverrideOpen ? 'Hide Manual Sensor Tuner' : 'Open Manual Sensor Diagnostics'}</span>
          </button>
        )}
      </div>

    </div>
  );
};
