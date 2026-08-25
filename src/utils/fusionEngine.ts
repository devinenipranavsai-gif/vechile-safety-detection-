import { SensorData, DMSData, FusionBreakdown, ConfidenceLevel, VehicleType } from '../types';

export function calculateSensorFusion(
  sensors: SensorData,
  dms: DMSData,
  vehicleType: VehicleType
): FusionBreakdown {
  // 1. Acceleration magnitude: sqrt(ax^2 + ay^2 + az^2)
  const accelMag = Math.sqrt(
    sensors.accelX * sensors.accelX +
    sensors.accelY * sensors.accelY +
    sensors.accelZ * sensors.accelZ
  );
  
  // Baseline stationary/cruising has magnitude ~1.0 G (Earth gravity on Z axis)
  // Severe impact is > 3.0 G, catastrophic is > 7.0 G
  let accelScore = 0;
  const netGDeviation = Math.abs(accelMag - 1.0);
  if (netGDeviation > 0.5) {
    accelScore = Math.min(100, Math.max(0, ((netGDeviation - 0.5) / 4.0) * 100));
  }
  if (sensors.helmetImpactG && sensors.helmetImpactG > 5.0) {
    accelScore = Math.max(accelScore, Math.min(100, (sensors.helmetImpactG / 15.0) * 100));
  }

  // 2. Gyroscope rotation magnitude: sqrt(gx^2 + gy^2 + gz^2) deg/s
  const gyroMag = Math.sqrt(
    sensors.gyroX * sensors.gyroX +
    sensors.gyroY * sensors.gyroY +
    sensors.gyroZ * sensors.gyroZ
  );
  // Normal turns are < 35 deg/s, spin/tumble is > 100 deg/s
  let gyroScore = 0;
  if (gyroMag > 25) {
    gyroScore = Math.min(100, Math.max(0, ((gyroMag - 25) / 120) * 100));
  }

  // 3. Inclination / Rollover angle
  // Normal driving: 0-15 deg. Motorcycle lean: up to 40 deg. Rollover > 55 deg.
  const angleThreshold = vehicleType === 'Motorcycle' ? 45 : 25;
  let inclinationScore = 0;
  if (sensors.inclination > angleThreshold) {
    inclinationScore = Math.min(100, Math.max(0, ((sensors.inclination - angleThreshold) / 45) * 100));
  }

  // 4. Sudden speed drop (delta km/h)
  let speedDropScore = 0;
  if (sensors.speedDrop > 10) {
    speedDropScore = Math.min(100, Math.max(0, ((sensors.speedDrop - 10) / 45) * 100));
  }

  // 5. Airbag deployment (15%) or severe motorcycle helmet impact
  let airbagScore = 0;
  if (sensors.airbagDeployed) {
    airbagScore = 100;
  } else if (vehicleType === 'Motorcycle' && sensors.helmetImpactG && sensors.helmetImpactG > 7.0) {
    airbagScore = 90;
  }

  // 6. Driver state (10%)
  let driverStateScore = 0;
  if (dms.driverState === 'UNCONSCIOUS') {
    driverStateScore = 100;
  } else if (dms.driverState === 'DROWSY') {
    driverStateScore = 50;
  } else {
    driverStateScore = 0;
  }

  // 7. Fire / Smoke detector (5%)
  let fireSmokeScore = 0;
  if (sensors.smokeDetected || sensors.cabinTemp > 65 || (sensors.batteryTemp && sensors.batteryTemp > 75)) {
    fireSmokeScore = 100;
  }

  // Calculate Weighted Total:
  // Accel: 25%, Gyro: 20%, Inclination: 15%, SpeedDrop: 10%, Airbag: 15%, Driver: 10%, Fire: 5%
  const totalScore = Math.round(
    (accelScore * 0.25) +
    (gyroScore * 0.20) +
    (inclinationScore * 0.15) +
    (speedDropScore * 0.10) +
    (airbagScore * 0.15) +
    (driverStateScore * 0.10) +
    (fireSmokeScore * 0.05)
  );

  let level: ConfidenceLevel = 'LOW';
  if (totalScore >= 80) {
    level = 'CRITICAL';
  } else if (totalScore >= 60) {
    level = 'HIGH';
  } else if (totalScore >= 40) {
    level = 'MEDIUM';
  } else {
    level = 'LOW';
  }

  return {
    accelScore: Math.round(accelScore),
    gyroScore: Math.round(gyroScore),
    inclinationScore: Math.round(inclinationScore),
    speedDropScore: Math.round(speedDropScore),
    airbagScore: Math.round(airbagScore),
    driverStateScore: Math.round(driverStateScore),
    fireSmokeScore: Math.round(fireSmokeScore),
    totalScore: Math.min(100, Math.max(0, totalScore)),
    level,
  };
}
