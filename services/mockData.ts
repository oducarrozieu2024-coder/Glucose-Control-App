import { GlucoseReading, InsulinLog, MealLog, InsulinType } from '../types';

export const generateGlucoseData = (): GlucoseReading[] => {
  const data: GlucoseReading[] = [];
  const now = new Date();
  
  // Medical constants for simulation (mg/dL)
  // Fasting/Base: 100-120 (Controlled Diabetic)
  // Target Range: 70-180
  // Post-meal Peak: ~160-190
  
  // Start from 24 hours ago
  for (let i = 24 * 4; i >= 0; i--) {
    const time = new Date(now.getTime() - i * 15 * 60000);
    const hour = time.getHours();
    const minute = time.getMinutes();
    const timeDecimal = hour + (minute / 60);

    let baseValue = 110; // Baseline glucose

    // 1. Dawn Phenomenon (Morning rise) - 4am to 8am
    if (timeDecimal >= 4 && timeDecimal < 8) {
      // Slow rise in early morning
      baseValue += (timeDecimal - 4) * 8; 
    }
    
    // 2. Meal Simulations
    // Breakfast spike (Starts ~8am, peaks ~9:30am, recovers by 11am)
    if (timeDecimal >= 8 && timeDecimal < 11.5) {
      const t = timeDecimal - 8;
      // Rise fast, fall slow
      if (t < 1.5) baseValue += t * 45; // Peak addition ~67
      else baseValue += (3.5 - t) * 25; 
    }
    
    // Lunch spike (Starts ~1pm, peaks ~2:30pm)
    if (timeDecimal >= 13 && timeDecimal < 16.5) {
      const t = timeDecimal - 13;
      if (t < 1.5) baseValue += t * 40; 
      else baseValue += (3.5 - t) * 20;
    }

    // Dinner spike (Starts ~7pm, peaks ~8:30pm)
    if (timeDecimal >= 19 && timeDecimal < 23) {
      const t = timeDecimal - 19;
      if (t < 1.5) baseValue += t * 35; 
      else baseValue += (4 - t) * 15;
    }

    // 3. Random Variability & Noise (Simulate stress, activity, measurement error)
    // Add small random fluctuations
    const noise = (Math.random() - 0.5) * 12;
    
    let calculatedValue = baseValue + noise;

    // 4. Safety Clamping
    // Ensure realistic biological limits for this simulation (mostly 70-250)
    // While extremes exist, we want the chart to look like a "typical day"
    calculatedValue = Math.max(65, Math.min(280, calculatedValue));

    // Round to nearest integer
    const finalValue = Math.round(calculatedValue);

    // Determine Trend based on rate of change
    let trend: GlucoseReading['trend'] = 'stable';
    if (data.length > 0) {
      const prevValue = data[data.length - 1].value;
      const diff = finalValue - prevValue;
      
      if (diff > 3) trend = 'rising';
      if (diff > 6) trend = 'rapid-rise';
      if (diff < -3) trend = 'falling';
      if (diff < -6) trend = 'rapid-fall';
    }

    data.push({
      timestamp: time.toISOString(),
      value: finalValue,
      trend
    });
  }
  
  return data;
};

export const MOCK_INSULIN_LOGS: InsulinLog[] = [
  { id: '1', timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(), units: 6, type: InsulinType.Rapid, notes: 'Lunch bolus' },
  { id: '2', timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(), units: 14, type: InsulinType.Long, notes: 'Bedtime basal' },
];

export const MOCK_MEAL_LOGS: MealLog[] = [
  { id: '1', timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(), name: 'Grilled Chicken & Quinoa', carbs: 35 },
  { id: '2', timestamp: new Date(Date.now() - 18 * 60 * 60 * 1000).toISOString(), name: 'Greek Yogurt & Berries', carbs: 15 },
];