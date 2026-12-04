import { NoiseSensor } from './models/NoiseSensor.js';
import { NoiseMeasurement } from './models/NoiseMeasurement.js';
import { MobileNoiseSensor } from './models/MobileNoiseSensor.js';
import { MonitoringSystem } from './services/MonitoringSystem.js';

const sensorsData = [
  { id: 'NS-01', district: 'Галицький', location: 'просп. Свободи', noiseLevel: 58 },
  { id: 'NS-02', district: 'Франківський', location: 'вул. Наукова', noiseLevel: 74 },
  { id: 'NS-03', district: 'Шевченківський', location: 'просп. Чорновола', noiseLevel: 83 }
];

const ALL_DISTRICTS = 'all';

const system = new MonitoringSystem();
for (const data of sensorsData) {
  system.addSensor(NoiseSensor.fromObject(data));
}

const el = (tag, className, text) => {
  const node = document.createElement(tag);
  if (className) {
    node.className = className;
  }
  if (text !== undefined) {
    node.textContent = text;
  }
  return node;
};

const formatAverage = value =>
  value === null ? 'немає даних' : `${value.toFixed(2).replace('.', ',')} dB`;

function renderSensorCard(sensor) {
  const status = sensor.getStatus();
  const card = el('article', `sensor-card ${status}`);
  card.append(el('h3', 'sensor-card__title', sensor.id));

  const list = el('dl', 'sensor-card__list');
  const rows = [
    ['Район', sensor.district],
    ['Адреса', sensor.location],
    ['Рівень шуму', `${sensor.noiseLevel} dB`],
    ['Статус', status]
  ];
  for (const [term, value] of rows) {
    list.append(el('dt', null, term), el('dd', null, value));
  }
  card.append(list);
  card.append(el('p', 'sensor-card__meta', `Вимірювань: ${sensor.measurements.length}`));
  return card;
}

function buildPanel() {
  const section = el('section', 'section sensors');
  section.id = 'sensors';
  section.innerHTML = `
    <h2>Датчики шуму</h2>
    <p class="sensors__summary" id="sensors-summary"></p>
    <div class="sensors__controls">
      <label>Район
        <select id="district-filter"></select>
      </label>
      <form class="sensors__form" id="measurement-form">
        <label>Датчик
          <select id="sensor-select"></select>
        </label>
        <label>Новий рівень, dB
          <input id="level-input" type="number" step="1" min="0" max="200" required>
        </label>
        <button class="sensors__button" type="submit">Додати вимірювання</button>
      </form>
    </div>
    <p class="sensors__message" id="sensors-message" role="status"></p>
    <div class="sensors__grid" id="sensors-grid"></div>
  `;
  return section;
}

function fillOptions(select, options) {
  select.replaceChildren(
    ...options.map(([value, label]) => {
      const option = el('option', null, label);
      option.value = value;
      return option;
    })
  );
}

function init() {
  const panel = buildPanel();
  (document.querySelector('main') ?? document.body).append(panel);

  const summary = panel.querySelector('#sensors-summary');
  const grid = panel.querySelector('#sensors-grid');
  const message = panel.querySelector('#sensors-message');
  const districtFilter = panel.querySelector('#district-filter');
  const sensorSelect = panel.querySelector('#sensor-select');
  const form = panel.querySelector('#measurement-form');
  const levelInput = panel.querySelector('#level-input');

  const districts = [...new Set(system.sensors.map(sensor => sensor.district))];
  fillOptions(districtFilter, [
    [ALL_DISTRICTS, 'Усі райони'],
    ...districts.map(district => [district, district])
  ]);
  fillOptions(sensorSelect, system.sensors.map(sensor => [sensor.id, sensor.id]));

  function render() {
    const district = districtFilter.value;
    const visible =
      district === ALL_DISTRICTS ? system.sensors : system.getSensorsByDistrict(district);
    grid.replaceChildren(...visible.map(renderSensorCard));
    summary.textContent =
      `Датчиків: ${system.sensors.length}. ` +
      `Критичних: ${system.getCriticalSensors().length}. ` +
      `Середній рівень: ${formatAverage(system.getAverageNoiseLevel())}.`;
  }

  districtFilter.addEventListener('change', render);

  form.addEventListener('submit', event => {
    event.preventDefault();
    try {
      const sensor = system.findSensorById(sensorSelect.value);
      if (sensor === null) {
        throw new Error('Датчик не знайдено');
      }
      sensor.addMeasurement(new NoiseMeasurement(Number(levelInput.value)));
      message.textContent = `${sensor.id}: ${sensor.noiseLevel} dB, статус ${sensor.getStatus()}.`;
      levelInput.value = '';
      render();
    } catch (error) {
      message.textContent = error.message;
    }
  });

  render();
}

init();

Object.assign(window, { system, NoiseSensor, NoiseMeasurement, MobileNoiseSensor });
