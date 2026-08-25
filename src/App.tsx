import React, { useState, useEffect, useRef, useCallback } from 'react';
import { 
  Vehicle, 
  VehicleType, 
  DriverState, 
  EmergencyPacket, 
  EmergencyContact, 
  EventLogItem 
} from './types';
import { INITIAL_VEHICLES, INITIAL_CONTACTS } from './data/initialFleet';
import { calculateSensorFusion } from './utils/fusionEngine';
import { generateEmergencyPacket } from './utils/dispatchService';
import { soundEffects } from './utils/audioAlert';

// Components
import { HeaderNav } from './components/HeaderNav';
import { VehicleSelector } from './components/VehicleDashboard/VehicleSelector';
import { LiveTelemetryGrid } from './components/VehicleDashboard/LiveTelemetryGrid';
import { DriverMonitoringPanel } from './components/VehicleDashboard/DriverMonitoringPanel';
import { SensorFusionGauge } from './components/VehicleDashboard/SensorFusionGauge';
import { VerificationOverlay } from './components/VehicleDashboard/VerificationOverlay';
import { VehicleEventLog } from './components/VehicleDashboard/VehicleEventLog';
import { ManualSensorTuner } from './components/ManualSensorTuner';
import { FleetMapView } from './components/ControlCenter/FleetMapView';
import { FleetVehicleList } from './components/ControlCenter/FleetVehicleList';
import { EmergencyAlertsFeed } from './components/ControlCenter/EmergencyAlertsFeed';
import { ContactsModal } from './components/ContactsModal';
import { EmergencyPacketModal } from './components/EmergencyPacketModal';

// Toast Notification Interface
interface ToastMessage {
  id: string;
  title: string;
  message: string;
  type: 'emergency' | 'sms' | 'info' | 'success';
}

export default function App() {
  const [vehicles, setVehicles] = useState<Vehicle[]>(INITIAL_VEHICLES);
  const [selectedVehicleId, setSelectedVehicleId] = useState<string>('VEH-001');
  const [activeView, setActiveView] = useState<'vehicle' | 'control'>('vehicle');
  
  // Simulation Controls
  const [isSimulating, setIsSimulating] = useState<boolean>(true);
  const [autoCrashEnabled, setAutoCrashEnabled] = useState<boolean>(true);
  const [simSpeed, setSimSpeed] = useState<number>(1);
  const [isTunerOpen, setIsTunerOpen] = useState<boolean>(false);

  // Modals
  const [isContactsOpen, setIsContactsOpen] = useState<boolean>(false);
  const [activePacketModal, setActivePacketModal] = useState<EmergencyPacket | null>(null);
  const [contacts] = useState<EmergencyContact[]>(INITIAL_CONTACTS);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // Selected vehicle object reference
  const currentVehicle = vehicles.find((v) => v.id === selectedVehicleId) || vehicles[0];

  // Helper to append a log to a specific vehicle
  const addVehicleLog = useCallback((vehicleId: string, type: EventLogItem['type'], message: string, details?: string) => {
    setVehicles((prev) =>
      prev.map((v) => {
        if (v.id !== vehicleId) return v;
        const newLog: EventLogItem = {
          id: `log-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
          timestamp: new Date().toLocaleTimeString(),
          vehicleId,
          type,
          message,
          details,
        };
        return {
          ...v,
          historyLogs: [newLog, ...v.historyLogs].slice(0, 50),
        };
      })
    );
  }, []);

  // Helper to push a toast notification
  const showToast = useCallback((title: string, message: string, type: ToastMessage['type'] = 'info') => {
    const newToast: ToastMessage = {
      id: `toast-${Date.now()}-${Math.random()}`,
      title,
      message,
      type,
    };
    setToasts((prev) => [...prev, newToast].slice(-5));
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== newToast.id));
    }, 4500);
  }, []);

  // Trigger Automatic Emergency Dispatch for a vehicle
  const triggerEmergencyDispatch = useCallback((vehicleId: string) => {
    setVehicles((prev) =>
      prev.map((v) => {
        if (v.id !== vehicleId) return v;
        if (v.emergencyDispatched) return v;

        const packet = generateEmergencyPacket(v, contacts);
        soundEffects.playCriticalAlarm();

        // Dispatch notifications to contacts
        contacts.forEach((contact) => {
          showToast(
            `SMS Sent: ${contact.name}`,
            `Emergency alert dispatched to ${contact.phone}: Collision on ${v.id} at ${packet.coordinates.address}`,
            'sms'
          );
        });

        showToast(
          `eCall Automated CAD Dispatched: ${v.id}`,
          `SFFD Paramedics & SF General Hospital notified. Coordinates: ${packet.coordinates.lat}°N, ${packet.coordinates.lng}°W`,
          'emergency'
        );

        const newLog: EventLogItem = {
          id: `log-${Date.now()}-disp`,
          timestamp: new Date().toLocaleTimeString(),
          vehicleId: v.id,
          type: 'CRITICAL',
          message: `AUTOMATIC EMERGENCY DISPATCH TRANSMITTED: High-impact collision. Driver unresponsive.`,
          details: `eCall Packet ID: ${packet.packetId} • Nearest EMS: SFFD Unit EMS-09`,
        };

        return {
          ...v,
          status: 'CRITICAL',
          isVerifying: false,
          emergencyDispatched: true,
          lastEmergencyPacket: packet,
          historyLogs: [newLog, ...v.historyLogs],
        };
      })
    );
  }, [contacts, showToast]);

  // Main Simulation Loop (1 Second Tick)
  useEffect(() => {
    if (!isSimulating) return;

    const intervalMs = Math.round(1000 / simSpeed);

    const timer = setInterval(() => {
      setVehicles((prevVehicles) => {
        return prevVehicles.map((vehicle) => {
          let updatedVehicle = { ...vehicle };

          // If in CRITICAL or Emergency Dispatched, no movement
          if (updatedVehicle.emergencyDispatched || updatedVehicle.status === 'CRITICAL') {
            return updatedVehicle;
          }

          // If currently verifying countdown
          if (updatedVehicle.isVerifying) {
            const nextCountdown = updatedVehicle.verificationCountdown - 1;
            if (nextCountdown <= 0) {
              // Time expired with zero response -> Confirm emergency
              setTimeout(() => triggerEmergencyDispatch(updatedVehicle.id), 0);
              return {
                ...updatedVehicle,
                verificationCountdown: 0,
                isVerifying: false,
                status: 'CRITICAL',
              };
            } else {
              // Sound warning beep periodically
              if (nextCountdown % 2 === 0) {
                soundEffects.playWarningBeep();
              }
              return {
                ...updatedVehicle,
                verificationCountdown: nextCountdown,
                status: 'WARNING',
              };
            }
          }

          // If in NORMAL state:
          // 1. Add minor sensor jitter
          const jitterSpeed = Math.max(10, Math.min(130, updatedVehicle.sensors.speed + (Math.random() - 0.5) * 1.5));
          const jitterAccelX = (Math.random() - 0.5) * 0.05;
          const jitterAccelY = (Math.random() - 0.5) * 0.05;
          const jitterAccelZ = 1.0 + (Math.random() - 0.5) * 0.04;
          const jitterGyroX = (Math.random() - 0.5) * 1.5;
          const jitterGyroY = (Math.random() - 0.5) * 1.5;
          const jitterGyroZ = (Math.random() - 0.5) * 2.0;

          // 2. Small random walk drift in SF area (+- 0.0004 deg)
          const latDelta = (Math.random() - 0.5) * 0.0008;
          const lngDelta = (Math.random() - 0.5) * 0.0008;

          updatedVehicle = {
            ...updatedVehicle,
            lat: updatedVehicle.lat + latDelta,
            lng: updatedVehicle.lng + lngDelta,
            sensors: {
              ...updatedVehicle.sensors,
              speed: jitterSpeed,
              accelX: jitterAccelX,
              accelY: jitterAccelY,
              accelZ: jitterAccelZ,
              gyroX: jitterGyroX,
              gyroY: jitterGyroY,
              gyroZ: jitterGyroZ,
              speedDrop: 0,
            },
          };

          // 3. 2% probability auto-trigger crash (per prompt requirement)
          if (autoCrashEnabled && Math.random() < 0.02) {
            // Auto crash event!
            const crashAccelX = (Math.random() > 0.5 ? 1 : -1) * (4.5 + Math.random() * 3.5);
            const crashAccelY = -(5.0 + Math.random() * 4.0);
            const crashAccelZ = 2.2 + Math.random() * 2.0;
            const crashTilt = 48 + Math.random() * 30; // Rollover tilt

            updatedVehicle = {
              ...updatedVehicle,
              sensors: {
                ...updatedVehicle.sensors,
                accelX: crashAccelX,
                accelY: crashAccelY,
                accelZ: crashAccelZ,
                gyroZ: 110 + Math.random() * 40,
                inclination: crashTilt,
                speedDrop: updatedVehicle.sensors.speed * 0.85,
                speed: 0,
                airbagDeployed: true,
                smokeDetected: Math.random() > 0.3,
                helmetImpactG: updatedVehicle.type === 'Motorcycle' ? 12.4 : undefined,
              },
              dms: {
                ...updatedVehicle.dms,
                driverState: 'UNCONSCIOUS',
                ear: 0.08,
                perclos: 95,
              },
              isVerifying: true,
              verificationCountdown: 20,
              status: 'WARNING',
            };

            soundEffects.playWarningBeep();

            const fusion = calculateSensorFusion(updatedVehicle.sensors, updatedVehicle.dms, updatedVehicle.type);
            updatedVehicle.fusion = fusion;

            const log: EventLogItem = {
              id: `log-${Date.now()}-auto`,
              timestamp: new Date().toLocaleTimeString(),
              vehicleId: updatedVehicle.id,
              type: 'WARNING',
              message: `AUTO-COLLISION DETECTED: Multi-sensor spike (${Math.abs(crashAccelX).toFixed(1)}G). Verification protocol initiated.`,
            };
            updatedVehicle.historyLogs = [log, ...updatedVehicle.historyLogs];

            showToast(
              `⚠️ Accident Suspected: ${updatedVehicle.id}`,
              `Verification countdown active (20s). Driver consciousness verification underway.`,
              'info'
            );

            return updatedVehicle;
          }

          // Recalculate sensor fusion for normal telemetry
          updatedVehicle.fusion = calculateSensorFusion(
            updatedVehicle.sensors,
            updatedVehicle.dms,
            updatedVehicle.type
          );

          return updatedVehicle;
        });
      });
    }, intervalMs);

    return () => clearInterval(timer);
  }, [isSimulating, autoCrashEnabled, simSpeed, triggerEmergencyDispatch, showToast]);

  // Handler: Manually Simulate Crash on Current Vehicle
  const handleSimulateCrash = () => {
    soundEffects.playWarningBeep();
    setVehicles((prev) =>
      prev.map((v) => {
        if (v.id !== selectedVehicleId) return v;

        const crashSensors = {
          ...v.sensors,
          accelX: 5.4,
          accelY: -7.8,
          accelZ: 3.2,
          gyroX: 45.0,
          gyroY: 28.0,
          gyroZ: 135.0,
          inclination: 56.0, // Severe Rollover
          speedDrop: v.sensors.speed > 10 ? v.sensors.speed : 65.0,
          speed: 0,
          airbagDeployed: true,
          smokeDetected: true,
          helmetImpactG: v.type === 'Motorcycle' ? 14.8 : undefined,
        };

        const crashDms = {
          ...v.dms,
          driverState: 'UNCONSCIOUS' as DriverState,
          ear: 0.05,
          perclos: 100,
        };

        const fusion = calculateSensorFusion(crashSensors, crashDms, v.type);

        const newLog: EventLogItem = {
          id: `log-${Date.now()}-crash`,
          timestamp: new Date().toLocaleTimeString(),
          vehicleId: v.id,
          type: 'WARNING',
          message: `MANUAL CRASH TRIGGER: Severe impact (${Math.sqrt(5.4**2 + 7.8**2 + 3.2**2).toFixed(1)}G), Rollover 56°, Airbags Deployed.`,
          details: `Fusion Confidence Score: ${fusion.totalScore}/100 (${fusion.level})`,
        };

        return {
          ...v,
          sensors: crashSensors,
          dms: crashDms,
          fusion,
          isVerifying: true,
          verificationCountdown: 20,
          status: 'WARNING',
          emergencyDispatched: false,
          historyLogs: [newLog, ...v.historyLogs],
        };
      })
    );

    showToast(
      `⚠️ Accident Suspected: ${currentVehicle.id}`,
      `Verification countdown started. Driver consciousness prompt active.`,
      'info'
    );
  };

  // Handler: Reset Vehicle System to Normal
  const handleResetVehicle = (vehicleId: string = selectedVehicleId) => {
    soundEffects.playSafeChime();
    setVehicles((prev) =>
      prev.map((v) => {
        if (v.id !== vehicleId) return v;

        const normalSensors = {
          ...v.sensors,
          accelX: 0.02,
          accelY: -0.01,
          accelZ: 1.01,
          gyroX: 0.8,
          gyroY: 0.5,
          gyroZ: 1.5,
          inclination: v.type === 'Motorcycle' ? 12.0 : 1.5,
          speed: 58.0,
          speedDrop: 0,
          airbagDeployed: false,
          smokeDetected: false,
          helmetImpactG: v.type === 'Motorcycle' ? 0.1 : undefined,
        };

        const normalDms = {
          ...v.dms,
          driverState: 'ALERT' as DriverState,
          ear: 0.32,
          perclos: 8,
        };

        const fusion = calculateSensorFusion(normalSensors, normalDms, v.type);

        const newLog: EventLogItem = {
          id: `log-${Date.now()}-reset`,
          timestamp: new Date().toLocaleTimeString(),
          vehicleId: v.id,
          type: 'SUCCESS',
          message: `System reset by operator. All sensor matrixes recalibrated to nominal baseline.`,
        };

        return {
          ...v,
          sensors: normalSensors,
          dms: normalDms,
          fusion,
          isVerifying: false,
          verificationCountdown: 20,
          emergencyDispatched: false,
          status: 'NORMAL',
          historyLogs: [newLog, ...v.historyLogs],
        };
      })
    );

    showToast(`System Restored: ${vehicleId}`, `Vehicle telemetry returned to nominal status.`, 'success');
  };

  // Handler: "I AM SAFE" button in Verification overlay
  const handleCancelVerification = () => {
    soundEffects.playSafeChime();
    setVehicles((prev) =>
      prev.map((v) => {
        if (v.id !== selectedVehicleId) return v;

        const newLog: EventLogItem = {
          id: `log-${Date.now()}-safe`,
          timestamp: new Date().toLocaleTimeString(),
          vehicleId: v.id,
          type: 'SUCCESS',
          message: `False alarm – driver responded "I AM SAFE". Verification aborted.`,
        };

        const normalSensors = {
          ...v.sensors,
          accelX: 0.02,
          accelY: 0.01,
          accelZ: 1.0,
          inclination: 2.0,
          speedDrop: 0,
          airbagDeployed: false,
          smokeDetected: false,
          helmetImpactG: v.type === 'Motorcycle' ? 0.1 : undefined,
        };

        const normalDms = {
          ...v.dms,
          driverState: 'ALERT' as DriverState,
          ear: 0.32,
          perclos: 10,
        };

        return {
          ...v,
          sensors: normalSensors,
          dms: normalDms,
          fusion: calculateSensorFusion(normalSensors, normalDms, v.type),
          isVerifying: false,
          verificationCountdown: 20,
          status: 'NORMAL',
          emergencyDispatched: false,
          historyLogs: [newLog, ...v.historyLogs],
        };
      })
    );

    showToast(
      `Verification Cancelled`,
      `Driver confirmed safe on ${currentVehicle.id}. Emergency dispatch suppressed.`,
      'success'
    );
  };

  // Handler: Force Emergency Dispatch Immediately
  const handleForceEmergencyDispatch = () => {
    triggerEmergencyDispatch(selectedVehicleId);
  };

  // Handler: Change Vehicle Type
  const handleChangeVehicleType = (type: VehicleType) => {
    setVehicles((prev) =>
      prev.map((v) => {
        if (v.id !== selectedVehicleId) return v;
        const updated = {
          ...v,
          type,
          dms: {
            ...v.dms,
            helmetActive: type === 'Motorcycle',
          },
          sensors: {
            ...v.sensors,
            batteryVoltage: type === 'EV' ? 780.0 : type === 'Bus' ? 580.0 : 13.8,
            batteryTemp: type === 'EV' ? 32.0 : undefined,
            helmetImpactG: type === 'Motorcycle' ? 0.1 : undefined,
          },
        };
        updated.fusion = calculateSensorFusion(updated.sensors, updated.dms, type);
        return updated;
      })
    );
    addVehicleLog(selectedVehicleId, 'INFO', `Vehicle array profile updated to [${type}]. Dynamic telemetry reconfigured.`);
  };

  // Handler: Update Sensor values manually via Diagnostics Tuner
  const handleUpdateSensors = (updatedSensors: Partial<Vehicle['sensors']>) => {
    setVehicles((prev) =>
      prev.map((v) => {
        if (v.id !== selectedVehicleId) return v;
        const newSensors = { ...v.sensors, ...updatedSensors };
        const fusion = calculateSensorFusion(newSensors, v.dms, v.type);
        
        let newIsVerifying = v.isVerifying;
        let newStatus = v.status;
        if (fusion.totalScore >= 40 && !v.isVerifying && !v.emergencyDispatched) {
          newIsVerifying = true;
          newStatus = 'WARNING';
        }

        return {
          ...v,
          sensors: newSensors,
          fusion,
          isVerifying: newIsVerifying,
          status: newStatus,
        };
      })
    );
  };

  // Handler: Update DMS manually
  const handleUpdateDMS = (updatedDMS: Partial<Vehicle['dms']>) => {
    setVehicles((prev) =>
      prev.map((v) => {
        if (v.id !== selectedVehicleId) return v;
        const newDMS = { ...v.dms, ...updatedDMS };
        const fusion = calculateSensorFusion(v.sensors, newDMS, v.type);
        return {
          ...v,
          dms: newDMS,
          fusion,
        };
      })
    );
  };

  // Counts for Header Navigation
  const emergencyCount = vehicles.filter((v) => v.status === 'CRITICAL' || v.emergencyDispatched).length;
  const warningCount = vehicles.filter((v) => v.isVerifying || v.status === 'WARNING').length;
  const latestEmergencyPacket = vehicles.find((v) => v.lastEmergencyPacket)?.lastEmergencyPacket || null;

  return (
    <div 
      className="min-h-screen bg-[#05080F] text-white flex flex-col relative selection:bg-[#00F0FF]/30 selection:text-white"
      style={{ backgroundImage: 'radial-gradient(circle at 50% 50%, #0A141E 0%, #05080F 100%)' }}
    >
      <div className="grid-bg absolute inset-0 pointer-events-none opacity-80 z-0"></div>
      
      {/* Top HUD Navigation */}
      <HeaderNav
        activeView={activeView}
        setActiveView={setActiveView}
        isSimulating={isSimulating}
        setIsSimulating={setIsSimulating}
        autoCrashEnabled={autoCrashEnabled}
        setAutoCrashEnabled={setAutoCrashEnabled}
        simSpeed={simSpeed}
        setSimSpeed={setSimSpeed}
        emergencyCount={emergencyCount}
        warningCount={warningCount}
        onOpenContacts={() => setIsContactsOpen(true)}
        onOpenLatestPacket={() => {
          if (latestEmergencyPacket) setActivePacketModal(latestEmergencyPacket);
        }}
        hasEmergencyPacket={Boolean(latestEmergencyPacket)}
      />

      {/* Global Toast Notifications Stack */}
      <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`p-3 rounded-xl border shadow-2xl backdrop-blur-md pointer-events-auto font-mono-hud text-xs animate-slideUp flex items-start gap-2.5 ${
              toast.type === 'emergency'
                ? 'bg-[#FF0033]/25 border-[#FF0033] text-white shadow-[0_0_20px_rgba(255,0,51,0.5)]'
                : toast.type === 'sms'
                ? 'bg-[#00F0FF]/20 border-[#00F0FF] text-white shadow-[0_0_15px_rgba(0,240,255,0.4)]'
                : toast.type === 'success'
                ? 'bg-[#00FF88]/20 border-[#00FF88] text-white'
                : 'bg-slate-900/90 border-slate-700 text-slate-200'
            }`}
          >
            <div className="flex-1">
              <div className="font-hud font-bold text-xs uppercase tracking-wider">{toast.title}</div>
              <p className="text-[11px] text-slate-300 mt-0.5 leading-snug">{toast.message}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Main View Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-3 md:p-6 relative z-10">
        
        {/* VIEW 1: VEHICLE UNIT DASHBOARD (IN-VEHICLE COCKPIT) */}
        {activeView === 'vehicle' && (
          <div className="space-y-5 animate-fadeIn">
            
            {/* 1. Vehicle Configuration Selector */}
            <VehicleSelector
              vehicles={vehicles}
              currentVehicle={currentVehicle}
              onSelectVehicle={(id) => setSelectedVehicleId(id)}
              onChangeVehicleType={handleChangeVehicleType}
            />

            {/* Manual Sensor Diagnostics Collapsible Tuner */}
            {isTunerOpen && (
              <ManualSensorTuner
                vehicle={currentVehicle}
                onUpdateSensors={handleUpdateSensors}
                onUpdateDMS={handleUpdateDMS}
                onResetToNormal={() => handleResetVehicle(currentVehicle.id)}
                onClose={() => setIsTunerOpen(false)}
              />
            )}

            {/* 2. Live Sensor Data Grid */}
            <LiveTelemetryGrid vehicle={currentVehicle} />

            {/* 3. Mid Grid: Driver Monitoring (DMS) + Sensor Fusion Engine Gauge */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              
              {/* Driver Monitoring Panel (5 cols) */}
              <div className="lg:col-span-5">
                <DriverMonitoringPanel
                  dms={currentVehicle.dms}
                  vehicleType={currentVehicle.type}
                  driverName={currentVehicle.assignedDriver}
                  onSimulateDriverState={(state) => handleUpdateDMS({ driverState: state })}
                />
              </div>

              {/* Sensor Fusion Engine (7 cols) */}
              <div className="lg:col-span-7">
                <SensorFusionGauge
                  fusion={currentVehicle.fusion}
                  vehicle={currentVehicle}
                  onSimulateCrash={handleSimulateCrash}
                  onResetVehicle={() => handleResetVehicle(currentVehicle.id)}
                  onToggleManualOverride={() => setIsTunerOpen(!isTunerOpen)}
                  isOverrideOpen={isTunerOpen}
                />
              </div>

            </div>

            {/* 4. Bottom Row: Vehicle Event Log & Quick Telemetry Info */}
            <VehicleEventLog
              logs={currentVehicle.historyLogs}
              vehicleId={currentVehicle.id}
              onClearLogs={() => {
                setVehicles((prev) =>
                  prev.map((v) => (v.id === currentVehicle.id ? { ...v, historyLogs: [] } : v))
                );
              }}
            />

          </div>
        )}

        {/* VIEW 2: CONTROL CENTER DASHBOARD (FLEET MONITORING) */}
        {activeView === 'control' && (
          <div className="space-y-5 animate-fadeIn">
            
            {/* Top Grid: Interactive Leaflet Map + Fleet Vehicle List Sidebar */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              
              {/* Leaflet Map (8 cols) */}
              <div className="lg:col-span-8">
                <FleetMapView
                  vehicles={vehicles}
                  selectedVehicleId={selectedVehicleId}
                  onSelectVehicle={(id) => setSelectedVehicleId(id)}
                  onOpenCockpit={(id) => {
                    setSelectedVehicleId(id);
                    setActiveView('vehicle');
                  }}
                />
              </div>

              {/* Fleet Directory List (4 cols) */}
              <div className="lg:col-span-4">
                <FleetVehicleList
                  vehicles={vehicles}
                  selectedVehicleId={selectedVehicleId}
                  onSelectVehicle={(id) => setSelectedVehicleId(id)}
                  onOpenCockpit={(id) => {
                    setSelectedVehicleId(id);
                    setActiveView('vehicle');
                  }}
                />
              </div>

            </div>

            {/* Bottom Row: Emergency Alerts Incident Stream */}
            <EmergencyAlertsFeed
              vehicles={vehicles}
              onSelectVehicle={(id) => setSelectedVehicleId(id)}
              onOpenCockpit={(id) => {
                setSelectedVehicleId(id);
                setActiveView('vehicle');
              }}
              onViewPacket={(packet) => setActivePacketModal(packet)}
              onResetVehicle={(id) => handleResetVehicle(id)}
            />

          </div>
        )}

      </main>

      {/* Verification Protocol Modal (Accident Suspected 20s Countdown) */}
      {(currentVehicle.isVerifying || currentVehicle.emergencyDispatched) && activeView === 'vehicle' && (
        <VerificationOverlay
          vehicle={currentVehicle}
          onCancelVerification={handleCancelVerification}
          onConfirmEmergency={handleForceEmergencyDispatch}
          onViewPacket={(packet) => setActivePacketModal(packet)}
        />
      )}

      {/* Emergency Contacts Management Modal */}
      {isContactsOpen && (
        <ContactsModal
          contacts={contacts}
          onClose={() => setIsContactsOpen(false)}
          onSendTestNotification={(contact) => {
            showToast(
              `Test SMS Dispatched: ${contact.name}`,
              `Simulation ping sent to ${contact.phone} & ${contact.email}. Transmission confirmed.`,
              'sms'
            );
          }}
        />
      )}

      {/* Emergency Packet Visualizer Modal */}
      {activePacketModal && (
        <EmergencyPacketModal
          packet={activePacketModal}
          onClose={() => setActivePacketModal(null)}
        />
      )}

      {/* Global HUD Footer */}
      <footer className="w-full bg-[#05080F]/90 backdrop-blur-md border-t border-[#00F0FF]/20 px-4 py-3 text-center text-[10px] md:text-xs font-mono-hud text-gray-400 flex flex-col md:flex-row items-center justify-between gap-3 max-w-7xl mx-auto relative z-10">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-[#00FF88] status-pulse shadow-[0_0_6px_#00FF88]" />
          <span className="text-[#00FF88] font-bold">ALL NODES ACTIVE</span>
          <span className="text-gray-600">//</span>
          <span className="text-gray-400">ENCRYPTION: AES-256 ACTIVE</span>
        </div>
        <div className="text-gray-400 flex items-center gap-2">
          <span>CHANNEL: <strong className="text-[#00F0FF]">SECURE_NET_4</strong></span>
          <span className="text-gray-600">//</span>
          <span>SATELLITE: <strong className="text-gray-300">AEGIS_01 (ORBITAL_LOW)</strong></span>
          <span className="text-gray-600">//</span>
          <span>LATENCY: <strong className="text-[#00FF88]">12ms</strong></span>
        </div>
        <div className="text-[10px] text-gray-500 tracking-wider">
          TERMINAL: <span className="text-[#00F0FF]">SENTINEL-ALPHA-ONE</span>
        </div>
      </footer>

    </div>
  );
}
