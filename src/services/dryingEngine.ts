import { MachineState } from '../types';

export interface DryingEstimationResult {
  progressPercentage: number;
  estimatedMinutesRemaining: number;
  recommendedStage: MachineState['dryingStage'];
  trayVarianceDelta: number;
  isUniform: boolean;
  dryingRateKgPerHour: number;
}

/**
 * Prototype Drying Estimation Engine
 * Uses current chamber temperature, humidity, multi-tray delta, and weight loss rate
 * to calculate estimated drying progress and completion time.
 * Note: Designed with an abstract interface so a trained Machine Learning model
 * can seamlessly replace this rule-based engine in production.
 */
export function calculateDryingEstimation(
  initialWeight: number,
  currentWeight: number,
  targetWeight: number,
  currentTemp: number,
  currentHumidity: number,
  topTray: number,
  middleTray: number,
  bottomTray: number,
  elapsedSeconds: number,
  targetHumidity: number = 25
): DryingEstimationResult {
  // Prevent division by zero
  const totalMoistureToEvaporate = Math.max(0.01, initialWeight - targetWeight);
  const currentMoistureEvaporated = Math.max(0, initialWeight - currentWeight);

  // Progress percentage based on weight loss + humidity drop
  let progressPercentage = Math.min(100, Math.max(0, (currentMoistureEvaporated / totalMoistureToEvaporate) * 100));

  // Multi-tray temperature difference
  const maxTrayTemp = Math.max(topTray, middleTray, bottomTray);
  const minTrayTemp = Math.min(topTray, middleTray, bottomTray);
  const trayVarianceDelta = Number((maxTrayTemp - minTrayTemp).toFixed(1));
  const isUniform = trayVarianceDelta <= 2.0;

  // Rate of drying (kg / hr)
  const hoursElapsed = Math.max(0.001, elapsedSeconds / 3600);
  const dryingRateKgPerHour = currentMoistureEvaporated / hoursElapsed;

  // Estimated remaining time in minutes
  const remainingMoisture = Math.max(0, currentWeight - targetWeight);
  let estimatedMinutesRemaining = 0;

  if (progressPercentage >= 100 || currentHumidity <= targetHumidity) {
    progressPercentage = 100;
    estimatedMinutesRemaining = 0;
  } else if (dryingRateKgPerHour > 0) {
    const hoursRemaining = remainingMoisture / dryingRateKgPerHour;
    estimatedMinutesRemaining = Math.max(1, Math.round(hoursRemaining * 60));
  } else {
    // Fallback baseline estimate based on humidity gap
    const humidityGap = Math.max(0, currentHumidity - targetHumidity);
    estimatedMinutesRemaining = Math.round(humidityGap * 1.5);
  }

  // Recommended stage based on progress
  let recommendedStage: MachineState['dryingStage'] = 'ACTIVE DRYING';
  if (progressPercentage === 0) {
    recommendedStage = 'PREHEAT';
  } else if (progressPercentage >= 100) {
    recommendedStage = 'COMPLETE';
  } else if (progressPercentage >= 85) {
    recommendedStage = 'FINAL DRYING';
  }

  return {
    progressPercentage: Math.round(progressPercentage),
    estimatedMinutesRemaining,
    recommendedStage,
    trayVarianceDelta,
    isUniform,
    dryingRateKgPerHour: Number(dryingRateKgPerHour.toFixed(3)),
  };
}
