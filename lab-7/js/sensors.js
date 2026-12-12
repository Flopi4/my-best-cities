const API_URL = "https://6b1669b54dc1db2e1e17619b.mockapi.io/api/v1/sensors";

function showMessage(text) {
  const container = document.querySelector("#sensors-list");
  const message = document.createElement("p");
  message.classList.add("sensors__message");
  message.textContent = text;
  container.replaceChildren(message);
}

function createLine(text) {
  const line = document.createElement("p");
  line.textContent = text;
  return line;
}

function renderSensors(sensors) {
  const container = document.querySelector("#sensors-list");
  container.innerHTML = "";

  if (sensors.length === 0) {
    showMessage("Сенсорів поки немає.");
    return;
  }

  sensors.forEach((sensor) => {
    const card = document.createElement("article");
    card.classList.add("sensor-card");
    card.classList.add(`sensor-card--${sensor.status}`);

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

async function loadSensors() {
  showMessage("Завантаження даних...");

  try {
    if (API_URL.includes("YOUR_MOCKAPI_URL")) {
      throw new Error("Замініть API_URL на адресу свого MockAPI");
    }

    const response = await fetch(API_URL);

    if (!response.ok) {
      throw new Error(`HTTP error: ${response.status}`);
    }

    const sensors = await response.json();

    if (!Array.isArray(sensors)) {
      throw new Error("API повернув не масив");
    }

    renderSensors(sensors);
  } catch (error) {
    console.error("Не вдалося завантажити сенсори:", error);
    showMessage("Не вдалося завантажити дані.");
  }
}

loadSensors();
