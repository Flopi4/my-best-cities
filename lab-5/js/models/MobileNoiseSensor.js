import { NoiseSensor } from './NoiseSensor.js';

export class MobileNoiseSensor extends NoiseSensor {
  static LOW_BATTERY_LEVEL = 20;

  constructor(id, district, location, noiseLevel, batteryLevel) {
    super(id, district, location, noiseLevel);
    if (!Number.isFinite(batteryLevel) || batteryLevel < 0 || batteryLevel > 100) {
      throw new RangeError(`Некоректний заряд батареї: ${batteryLevel}`);
    }
    this.batteryLevel = batteryLevel;
  }

  needsCharging() {
    return this.batteryLevel <= MobileNoiseSensor.LOW_BATTERY_LEVEL;
  }
}
