import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Sensor } from './sensor';

@Component({
  imports: [FormsModule],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  sensors: Sensor[] = [
    {
      id: 1,
      name: 'Центр',
      district: 'Галицький',
      noiseLevel: 72,
      status: 'active',
    },
    {
      id: 2,
      name: 'Сихів',
      district: 'Сихівський',
      noiseLevel: 58,
      status: 'active',
    },
    {
      id: 3,
      name: 'Левандівка',
      district: 'Залізничний',
      noiseLevel: 45,
      status: 'inactive',
    },
  ];

  sensorName = '';
  district = '';
  noiseLevel: number | null = null;
  formError = '';

  private nextId = 4;

  get activeSensorCount(): number {
    return this.sensors.filter((sensor) => sensor.status === 'active').length;
  }

  addSensor(): void {
    const name = this.sensorName.trim();
    const district = this.district.trim();
    const noiseLevel = this.noiseLevel;

    if (
      !name ||
      !district ||
      noiseLevel === null ||
      !Number.isFinite(noiseLevel) ||
      noiseLevel < 0
    ) {
      this.formError = 'Вкажіть назву, район і невід’ємний рівень шуму.';
      return;
    }

    this.sensors = [
      ...this.sensors,
      {
        id: this.nextId++,
        name,
        district,
        noiseLevel,
        status: 'active',
      },
    ];
    this.sensorName = '';
    this.district = '';
    this.noiseLevel = null;
    this.formError = '';
  }

  toggleSensorStatus(id: number): void {
    this.sensors = this.sensors.map((sensor) =>
      sensor.id === id
        ? {
            ...sensor,
            status: sensor.status === 'active' ? 'inactive' : 'active',
          }
        : sensor,
    );
  }

  removeSensor(id: number): void {
    this.sensors = this.sensors.filter((sensor) => sensor.id !== id);
  }
}
