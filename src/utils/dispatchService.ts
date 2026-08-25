import { Vehicle, EmergencyPacket, EmergencyContact } from '../types';

const SF_DISTRICTS = [
  'Market St & 4th St, Downtown SOMA, San Francisco, CA',
  'Van Ness Ave & Geary Blvd, Civic Center, San Francisco, CA',
  'Embarcadero Blvd & Mission St, Financial District, CA',
  'Mission St & 16th St, Mission District, San Francisco, CA',
  'Lombard St & Columbus Ave, North Beach, San Francisco, CA',
  'Castro St & 18th St, Castro District, San Francisco, CA',
  '19th Ave & Winston Dr, Sunset District, San Francisco, CA',
  'King St & 3rd St, Oracle Park Precinct, San Francisco, CA',
];

export function generateEmergencyPacket(
  vehicle: Vehicle,
  contacts: EmergencyContact[]
): EmergencyPacket {
  const hash = Math.abs(Math.floor(vehicle.lat * 1000 + vehicle.lng * 1000)) % SF_DISTRICTS.length;
  const address = SF_DISTRICTS[hash] || `${vehicle.lat.toFixed(5)}°N, ${vehicle.lng.toFixed(5)}°W (San Francisco)`;

  const impactG = Math.max(
    3.8,
    Number(
      Math.sqrt(
        vehicle.sensors.accelX ** 2 +
        vehicle.sensors.accelY ** 2 +
        vehicle.sensors.accelZ ** 2
      ).toFixed(2)
    )
  );

  const isRollover = vehicle.sensors.inclination > 45;
  const isFire = vehicle.sensors.smokeDetected || vehicle.sensors.cabinTemp > 60;
  
  const packet: EmergencyPacket = {
    packetId: `EPKT-${Date.now().toString(36).toUpperCase()}-${vehicle.id}`,
    timestamp: new Date().toISOString(),
    vehicleId: vehicle.id,
    vehicleType: vehicle.type,
    coordinates: {
      lat: Number(vehicle.lat.toFixed(6)),
      lng: Number(vehicle.lng.toFixed(6)),
      address,
    },
    crashSignature: {
      impactG,
      rollover: isRollover,
      fireDetected: isFire,
      airbagDeployed: vehicle.sensors.airbagDeployed,
      suddenDecel: vehicle.sensors.speedDrop || 45,
    },
    occupantStatus: {
      driverState: vehicle.dms.driverState,
      estimatedOccupants: vehicle.type === 'Bus' ? 28 : (vehicle.type === 'Motorcycle' ? 1 : 2),
      isUnresponsive: vehicle.dms.driverState === 'UNCONSCIOUS',
    },
    batteryStatus: vehicle.type === 'EV' ? {
      voltage: vehicle.sensors.batteryVoltage,
      temp: vehicle.sensors.batteryTemp || 35,
      thermalRunawayRisk: (vehicle.sensors.batteryTemp || 35) > 65,
    } : undefined,
    dispatchedServices: {
      ambulance: 'SFFD Paramedic Unit EMS-09 (Dispatched - Priority Code 3)',
      hospital: 'Zuckerberg SF General Hospital & Trauma Center (Informed)',
      fleetCenter: true,
      eCallPsap: true,
      contactsNotified: contacts.map(c => `${c.name} (${c.phone})`),
    },
  };

  return packet;
}
