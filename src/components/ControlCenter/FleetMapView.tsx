import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import { Vehicle } from '../../types';
import { Maximize2, Navigation, Layers } from 'lucide-react';

interface FleetMapViewProps {
  vehicles: Vehicle[];
  selectedVehicleId: string;
  onSelectVehicle: (vehicleId: string) => void;
  onOpenCockpit: (vehicleId: string) => void;
}

export const FleetMapView: React.FC<FleetMapViewProps> = ({
  vehicles,
  selectedVehicleId,
  onSelectVehicle,
  onOpenCockpit,
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markersRef = useRef<Map<string, L.Marker>>(new Map());

  // Initialize Map
  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    // Create Leaflet Map centered on San Francisco
    const map = L.map(mapContainerRef.current, {
      center: [37.7749, -122.4194],
      zoom: 13,
      zoomControl: false,
      attributionControl: false,
    });

    // Dark-themed tile layer (CartoDB Dark Matter)
    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
      maxZoom: 19,
      subdomains: 'abcd',
    }).addTo(map);

    // Zoom control in top right
    L.control.zoom({ position: 'topright' }).addTo(map);

    mapInstanceRef.current = map;

    return () => {
      map.remove();
      mapInstanceRef.current = null;
    };
  }, []);

  // Update Markers
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    vehicles.forEach((v) => {
      const isSelected = v.id === selectedVehicleId;
      const isCritical = v.status === 'CRITICAL' || v.emergencyDispatched;
      const isWarning = v.isVerifying || v.status === 'WARNING';

      const pulseClass = isCritical
        ? 'marker-pulse-red'
        : isWarning
        ? 'marker-pulse-amber'
        : 'marker-pulse-green';

      const colorHex = isCritical ? '#FF0033' : isWarning ? '#FFB300' : '#00FF88';
      const borderHex = isSelected ? '#00F0FF' : 'rgba(255,255,255,0.4)';

      // Custom HTML Icon
      const customIcon = L.divIcon({
        className: 'custom-leaflet-marker',
        iconSize: [36, 36],
        iconAnchor: [18, 18],
        popupAnchor: [0, -20],
        html: `
          <div class="relative flex items-center justify-center cursor-pointer">
            <div class="w-8 h-8 rounded-full ${pulseClass} flex items-center justify-center font-mono-hud font-bold text-[10px] text-white shadow-lg transition-transform duration-300" 
                 style="background: ${colorHex}; border: 2px solid ${borderHex}; transform: ${isSelected ? 'scale(1.25)' : 'scale(1)'}">
              ${v.id.replace('VEH-', '#')}
            </div>
          </div>
        `,
      });

      let marker = markersRef.current.get(v.id);

      if (!marker) {
        marker = L.marker([v.lat, v.lng], { icon: customIcon }).addTo(map);
        markersRef.current.set(v.id, marker);

        marker.on('click', () => {
          onSelectVehicle(v.id);
        });
      } else {
        marker.setLatLng([v.lat, v.lng]);
        marker.setIcon(customIcon);
      }

      // Bind dynamic popup content
      const popupHtml = `
        <div style="background: #0A141E; color: #E2E8F0; padding: 10px; border-radius: 12px; border: 1px solid #00F0FF; font-family: 'Plus Jakarta Sans', sans-serif; min-width: 190px;">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px;">
            <strong style="color: #00F0FF; font-family: 'Chakra Petch', sans-serif; font-size: 13px;">${v.id} &bull; ${v.name}</strong>
            <span style="font-size: 9px; padding: 2px 6px; border-radius: 4px; font-weight: bold; background: ${colorHex}22; color: ${colorHex}; border: 1px solid ${colorHex};">${v.status}</span>
          </div>
          <div style="font-size: 11px; font-family: 'JetBrains Mono', monospace; line-height: 1.5; color: #94A3B8;">
            <div>Type: <strong style="color: #FFF;">${v.type}</strong></div>
            <div>Speed: <strong style="color: #FFF;">${v.sensors.speed.toFixed(1)} km/h</strong></div>
            <div>Driver: <strong style="color: #FFF;">${v.assignedDriver.split('(')[0]}</strong></div>
            <div>Confidence: <strong style="color: ${colorHex};">${v.fusion.totalScore}%</strong></div>
          </div>
          <button id="popup-btn-${v.id}" style="width: 100%; margin-top: 8px; padding: 5px; background: rgba(0,240,255,0.2); border: 1px solid #00F0FF; color: #00F0FF; border-radius: 6px; font-size: 11px; font-weight: bold; cursor: pointer;">
            OPEN IN-VEHICLE COCKPIT &rarr;
          </button>
        </div>
      `;

      marker.bindPopup(popupHtml, { className: 'custom-hud-popup' });
      marker.on('popupopen', () => {
        const btn = document.getElementById(`popup-btn-${v.id}`);
        if (btn) {
          btn.onclick = () => onOpenCockpit(v.id);
        }
      });
    });
  }, [vehicles, selectedVehicleId, onSelectVehicle, onOpenCockpit]);

  // Center on selected vehicle if changed
  const handleRecenter = () => {
    const map = mapInstanceRef.current;
    const selected = vehicles.find((v) => v.id === selectedVehicleId);
    if (map && selected) {
      map.flyTo([selected.lat, selected.lng], 14, { duration: 1 });
    }
  };

  const handleFitAll = () => {
    const map = mapInstanceRef.current;
    if (!map || vehicles.length === 0) return;
    const bounds = L.latLngBounds(vehicles.map((v) => [v.lat, v.lng]));
    map.fitBounds(bounds, { padding: [40, 40] });
  };

  return (
    <div className="hud-panel rounded-2xl p-3 border border-[#00F0FF]/30 relative overflow-hidden h-[460px] lg:h-[580px] flex flex-col">
      <div className="hud-corner-tl" />
      <div className="hud-corner-br" />

      {/* Map Header Overlay */}
      <div className="flex items-center justify-between z-10 pb-2 mb-1 border-b border-slate-800 px-1">
        <div className="flex items-center gap-2">
          <Navigation className="w-4 h-4 text-[#00F0FF] animate-pulse" />
          <h3 className="font-hud text-sm font-semibold uppercase tracking-wider text-[#00F0FF]">
            Live Metropolitan Fleet Grid (SF Sector)
          </h3>
          <span className="text-[10px] font-mono-hud text-slate-400 bg-slate-900 px-2 py-0.5 rounded border border-slate-800">
            {vehicles.length} Units Active
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleRecenter}
            className="flex items-center gap-1 px-2 py-1 rounded bg-[#05080F] border border-slate-700 text-xs font-mono-hud text-slate-300 hover:text-[#00F0FF] transition cursor-pointer"
            title="Focus On Selected Vehicle"
          >
            <Navigation className="w-3 h-3 text-[#00F0FF]" />
            <span className="hidden sm:inline">Track Unit</span>
          </button>

          <button
            onClick={handleFitAll}
            className="flex items-center gap-1 px-2 py-1 rounded bg-[#05080F] border border-slate-700 text-xs font-mono-hud text-slate-300 hover:text-[#00F0FF] transition cursor-pointer"
            title="Fit All Fleet Units in View"
          >
            <Maximize2 className="w-3 h-3 text-[#00F0FF]" />
            <span className="hidden sm:inline">Fit All</span>
          </button>
        </div>
      </div>

      {/* Leaflet Map Div */}
      <div 
        id="fleet-leaflet-map"
        ref={mapContainerRef} 
        className="flex-1 w-full rounded-xl overflow-hidden z-0 border border-slate-800"
      />

      {/* Map Legend Footer */}
      <div className="pt-2 mt-1 flex flex-wrap items-center justify-between gap-3 text-[11px] font-mono-hud text-slate-400 px-1">
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#00FF88] shadow-[0_0_6px_#00FF88]" />
            <span>Normal ({vehicles.filter(v => v.status === 'NORMAL').length})</span>
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#FFB300] shadow-[0_0_6px_#FFB300]" />
            <span>Verifying ({vehicles.filter(v => v.isVerifying || v.status === 'WARNING').length})</span>
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#FF0033] shadow-[0_0_6px_#FF0033] animate-pulse" />
            <span>Critical ({vehicles.filter(v => v.status === 'CRITICAL' || v.emergencyDispatched).length})</span>
          </span>
        </div>

        <span className="text-[10px] text-slate-500 hidden sm:inline">
          Drift Active &bull; Click marker for telemetry popups
        </span>
      </div>
    </div>
  );
};
