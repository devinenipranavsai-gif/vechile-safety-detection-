export type VehicleType = 'Motorcycle' | 'Car' | 'Bus' | 'Truck' | 'EV' | 'Ambulance';

export type VehicleStatus = 'NORMAL' | 'WARNING' | 'CRITICAL';

export type DriverState = 'ALERT' | 'DROWSY' | 'UNCONSCIOUS';

export type ConfidenceLevel = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export interface SensorData {
  accelX: number; // in Gs (e.g. 0.02)
  accelY: number; // in Gs
  accelZ: number; // in Gs (typically ~1.0 due to gravity when level)
  gyroX: number; // deg/s
  gyroY: number; // deg/s
  gyroZ: number; // deg/s
  inclination: number; // tilt/roll angle in degrees (0 = level, >60 = rollover/spill)
  speed: number; // km/h
  speedDrop: number; // km/h drop in last tick
  airbagDeployed: boolean;
  batteryVoltage: number; // Volts (e.g. 12.6V for 12V or 398V for EV)
  batteryTemp?: number; // Celsius (for EV)
  cabinTemp: number; // Celsius
  smokeDetected: boolean;
  helmetImpactG?: number; // Gs on helmet (Motorcycle only)
}

export interface DMSData {
  ear: number; // Eye Aspect Ratio (normal > 0.25, drowsy 0.18-0.25, closed < 0.18)
  perclos: number; // % eye closure (0-100%)
  driverState: DriverState;
  helmetActive?: boolean;
}

export interface FusionBreakdown {
  accelScore: number;
  gyroScore: number;
  inclinationScore: number;
  speedDropScore: number;
  airbagScore: number;
  driverStateScore: number;
  fireSmokeScore: number;
  totalScore: number;
  level: ConfidenceLevel;
}

export interface EmergencyPacket {
  packetId: string;
  timestamp: string;
  vehicleId: string;
  vehicleType: VehicleType;
  coordinates: {
    lat: number;
    lng: number;
    address: string;
  };
  crashSignature: {
    impactG: number;
    rollover: boolean;
    fireDetected: boolean;
    airbagDeployed: boolean;
    suddenDecel: number;
  };
  occupantStatus: {
    driverState: DriverState;
    estimatedOccupants: number;
    isUnresponsive: boolean;
  };
  batteryStatus?: {
    voltage: number;
    temp: number;
    thermalRunawayRisk: boolean;
  };
  dispatchedServices: {
    ambulance: string;
    hospital: string;
    fleetCenter: boolean;
    eCallPsap: boolean;
    contactsNotified: string[];
  };
}

export interface EventLogItem {
  id: string;
  timestamp: string;
  vehicleId: string;
  type: 'INFO' | 'WARNING' | 'CRITICAL' | 'SUCCESS';
  message: string;
  details?: string;
}

export interface EmergencyContact {
  id: string;
  name: string;
  phone: string;
  email: string;
  role: string;
  notifySMS: boolean;
  notifyEmail: boolean;
}

export interface Vehicle {
  id: string;
  name: string;
  type: VehicleType;
  model: string;
  licensePlate: string;
  status: VehicleStatus;
  lat: number;
  lng: number;
  heading: number;
  sensors: SensorData;
  dms: DMSData;
  fusion: FusionBreakdown;
  verificationCountdown: number; // 20 down to 0
  isVerifying: boolean;
  emergencyDispatched: boolean;
  lastEmergencyPacket?: EmergencyPacket;
  assignedDriver: string;
  historyLogs: EventLogItem[];
}
