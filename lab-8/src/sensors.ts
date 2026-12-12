interface Sensor {
  id: string;
  name: string;
  district: string;
  noiseLevel: number;
  status: "active" | "inactive";
}

const API_URL =
  "https://6b1669b54dc1db2e1e17619b.mockapi.io/api/v1/sensors";

function showMessage(container: HTMLDivElement, text: string): void {
  const message = document.createElement("p");
  message.classList.add("sensors__message");
  message.textContent = text;
  container.replaceChildren(message);
}

function createLine(text: string): HTMLParagraphElement {
  const line = document.createElement("p");
  line.textContent = text;
  return line;
}

function renderSensors(sensors: Sensor[]): void {
  const container = document.querySelector<HTMLDivElement>("#sensors");

  if (!container) {
    console.error("Контейнер #sensors не знайдено.");
    return;
  }

  container.replaceChildren();

  if (sensors.length === 0) {
    showMessage(container, "Сенсорів поки немає.");
    return;
  }

  sensors.forEach((sensor) => {
    const card = document.createElement("article");
    card.classList.add("sensor-card", `sensor-card--${sensor.status}`);

    const title = document.createElement("h3");
    title.textContent = sensor.name;

    card.append(
      title,
      createLine(`Район: ${sensor.district}`),
      createLine(`Рівень шуму: ${sensor.noiseLevel} дБ`),
      createLine(`Статус: ${sensor.status}`)
    );

    container.append(card);
  });
}

async function loadSensors(): Promise<void> {
  const container = document.querySelector<HTMLDivElement>("#sensors");

  if (!container) {
    console.error("Контейнер #sensors не знайдено.");
    return;
  }

  showMessage(container, "Завантаження даних...");

  try {
    const response = await fetch(API_URL);

    if (!response.ok) {
      throw new Error(`HTTP error: ${response.status}`);
    }

    const sensors: Sensor[] = await response.json();

    if (!Array.isArray(sensors)) {
      throw new Error("API повернув не масив");
    }

    renderSensors(sensors);
  } catch (error) {
    console.error("Не вдалося завантажити сенсори:", error);
    showMessage(container, "Не вдалося завантажити дані.");
  }
}

loadSensors();
