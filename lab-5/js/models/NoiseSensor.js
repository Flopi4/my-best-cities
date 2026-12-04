import { NoiseMeasurement } from './NoiseMeasurement.js';

export const NOISE_LIMITS = Object.freeze({
  normalMax: 55,
  warningMax: 70
});

export const NOISE_STATUS = Object.freeze({
  NORMAL: 'normal',
  WARNING: 'warning',
  CRITICAL: 'critical'
});

export class NoiseSensor {
  constructor(id, district, location, noiseLevel) {
    if (!NoiseSensor.isValidNoiseLevel(noiseLevel)) {
      throw new RangeError(`Некоректний рівень шуму для ${id}: ${noiseLevel}`);
    }
    this.id = id;
    this.district = district;
    this.location = location;
    this.noiseLevel = noiseLevel;
    this.measurements = [];
  }

  static isValidNoiseLevel(value) {
    return Number.isFinite(value) && value >= 0 && value <= 200;
  }

  static fromObject(data) {
    const required = ['id', 'district', 'location', 'noiseLevel'];
    for (const field of required) {
      if (data === null || typeof data !== 'object' || !(field in data)) {
        throw new TypeError(`У даних датчика немає поля "${field}"`);
      }
    }
    return new NoiseSensor(data.id, data.district, data.location, data.noiseLevel);
  }

  getStatus() {
    if (this.noiseLevel <= NOISE_LIMITS.normalMax) {
      return NOISE_STATUS.NORMAL;
    }
    if (this.noiseLevel <= NOISE_LIMITS.warningMax) {
      return NOISE_STATUS.WARNING;
    }
    return NOISE_STATUS.CRITICAL;
  }

  updateNoiseLevel(value) {
    if (!NoiseSensor.isValidNoiseLevel(value)) {
      throw new RangeError(`Некоректний рівень шуму: ${value}`);
    }
    this.noiseLevel = value;
  }

  addMeasurement(measurement) {
    if (!(measurement instanceof NoiseMeasurement)) {
      throw new TypeError("Очікується об'єкт NoiseMeasurement");
    }
    if (!measurement.isValid() || !NoiseSensor.isValidNoiseLevel(measurement.value)) {
      throw new RangeError(`Некоректне вимірювання: ${measurement.value}`);
    }
    this.measurements.push(measurement);
    this.noiseLevel = measurement.value;
  }
}
