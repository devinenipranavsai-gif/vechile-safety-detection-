import React from 'react';
import { 
  Terminal, 
  Trash2, 
  Download, 
  Info, 
  AlertTriangle, 
  Flame, 
  CheckCircle2 
} from 'lucide-react';
import { EventLogItem } from '../../types';

interface VehicleEventLogProps {
  logs: EventLogItem[];
  vehicleId: string;
  onClearLogs: () => void;
}

export const VehicleEventLog: React.FC<VehicleEventLogProps> = ({
  logs,
  vehicleId,
  onClearLogs,
}) => {
  const [filter, setFilter] = React.useState<'ALL' | 'CRITICAL' | 'WARNING' | 'INFO'>('ALL');

  const filteredLogs = logs.filter((log) => {
    if (filter === 'ALL') return true;
    return log.type === filter;
  });

  const getLogIcon = (type: EventLogItem['type']) => {
    switch (type) {
      case 'CRITICAL':
        return <Flame className="w-3.5 h-3.5 text-[#FF0033] shrink-0" />;
      case 'WARNING':
        return <AlertTriangle className="w-3.5 h-3.5 text-[#FFB300] shrink-0" />;
      case 'SUCCESS':
        return <CheckCircle2 className="w-3.5 h-3.5 text-[#00FF88] shrink-0" />;
      case 'INFO':
      default:
        return <Info className="w-3.5 h-3.5 text-[#00F0FF] shrink-0" />;
    }
  };

  const handleExport = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(logs, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `aegis-log-${vehicleId}-${Date.now()}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  return (
    <div className="hud-panel rounded-2xl p-4 border border-[#00F0FF]/30 relative overflow-hidden flex flex-col h-[320px]">
      <div className="hud-corner-tl" />
      <div className="hud-corner-br" />

      {/* Header */}
      <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <Terminal className="w-4 h-4 text-[#00F0FF]" />
          <h3 className="font-hud text-sm font-semibold uppercase tracking-wider text-[#00F0FF]">
            Unit Telemetry & Event Log
          </h3>
          <span className="text-[10px] font-mono-hud text-slate-400 bg-slate-900 px-2 py-0.5 rounded border border-slate-800">
            {vehicleId}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          {/* Severity Filters */}
          <div className="flex items-center bg-[#05080F] p-0.5 rounded-lg border border-slate-800 text-[10px] font-mono-hud">
            {(['ALL', 'CRITICAL', 'WARNING', 'INFO'] as const).map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-2 py-0.5 rounded transition cursor-pointer ${
                  filter === f 
                    ? 'bg-[#00F0FF]/20 text-[#00F0FF] font-bold' 
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {f}
              </button>
            ))}
          </div>

          {/* Export Button */}
          <button
            onClick={handleExport}
            className="p-1 rounded bg-[#05080F] border border-slate-800 text-slate-400 hover:text-[#00F0FF] transition cursor-pointer"
            title="Export JSON Log"
          >
            <Download className="w-3.5 h-3.5" />
          </button>

          {/* Clear Button */}
          <button
            onClick={onClearLogs}
            className="p-1 rounded bg-[#05080F] border border-slate-800 text-slate-400 hover:text-[#FF0033] transition cursor-pointer"
            title="Clear Log History"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Log Feed */}
      <div className="flex-1 overflow-y-auto space-y-1.5 pr-1 font-mono-hud text-xs">
        {filteredLogs.length === 0 ? (
          <div className="h-full flex items-center justify-center text-slate-500 italic text-xs">
            No events logged for current filter criteria.
          </div>
        ) : (
          filteredLogs.map((item) => (
            <div
              key={item.id}
              className={`p-2 rounded-lg border flex items-start gap-2.5 transition-colors ${
                item.type === 'CRITICAL'
                  ? 'bg-[#FF0033]/15 border-[#FF0033]/40 text-red-200'
                  : item.type === 'WARNING'
                  ? 'bg-[#FFB300]/10 border-[#FFB300]/30 text-amber-200'
                  : item.type === 'SUCCESS'
                  ? 'bg-[#00FF88]/10 border-[#00FF88]/30 text-emerald-200'
                  : 'bg-[#05080F]/80 border-slate-800 text-slate-300'
              }`}
            >
              <div className="mt-0.5">{getLogIcon(item.type)}</div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between text-[10px] text-slate-400 mb-0.5">
                  <span className="font-semibold text-slate-300">{item.timestamp}</span>
                  <span className="uppercase text-[9px] px-1 rounded bg-slate-900/80">
                    {item.type}
                  </span>
                </div>
                <div className="text-xs font-medium leading-relaxed break-words">
                  {item.message}
                </div>
                {item.details && (
                  <div className="text-[11px] text-slate-400 mt-1 pl-2 border-l-2 border-slate-700 font-mono-hud">
                    {item.details}
                  </div>
                )}
              </div>
            </div>
          ))
        )}
      </div>

    </div>
  );
};
