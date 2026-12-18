"use strict";

const CHUNK_SIZE = 16;
const DEFAULTS = { x: 0, y: 64, z: 0 };

const elements = {
  form: document.getElementById("coordinate-form"),
  x: document.getElementById("x-coordinate"),
  y: document.getElementById("y-coordinate"),
  z: document.getElementById("z-coordinate"),
  error: document.getElementById("input-error"),
  reset: document.getElementById("reset-button"),

  chunkX: document.getElementById("chunk-x"),
  chunkZ: document.getElementById("chunk-z"),
  localX: document.getElementById("local-x"),
  localZ: document.getElementById("local-z"),
  chunkPosition: document.getElementById("chunk-position"),

  map: document.getElementById("chunk-map"),
  mapLabel: document.getElementById("map-chunk-label"),
  playerPosition: document.getElementById("player-position"),
  chunkOrigin: document.getElementById("chunk-origin"),
  chunkEnd: document.getElementById("chunk-end"),

  command: document.getElementById("fill-command"),
  copyCommand: document.getElementById("copy-command"),
  toast: document.getElementById("toast")
};

let currentResult = null;
let toastTimeout = null;

function floorDiv(value, divisor) {
  return Math.floor(value / divisor);
}

function positiveModulo(value, divisor) {
  return ((value % divisor) + divisor) % divisor;
}

function calculateChunk(x, y, z) {
  const chunkX = floorDiv(x, CHUNK_SIZE);
  const chunkZ = floorDiv(z, CHUNK_SIZE);

  const localX = positiveModulo(x, CHUNK_SIZE);
  const localZ = positiveModulo(z, CHUNK_SIZE);

  const originX = chunkX * CHUNK_SIZE;
  const originZ = chunkZ * CHUNK_SIZE;

  return {
    x,
    y,
    z,
    chunkX,
    chunkZ,
    localX,
    localZ,
    originX,
    originZ,
    endX: originX + CHUNK_SIZE - 1,
    endZ: originZ + CHUNK_SIZE - 1
  };
}

function readCoordinates() {
  const fields = [
    { element: elements.x, name: "X" },
    { element: elements.y, name: "Y" },
    { element: elements.z, name: "Z" }
  ];

  const values = {};

  for (const field of fields) {
    const raw = field.element.value.trim();

    if (raw === "") {
      throw new Error(`${field.name} coordinate is required.`);
    }

    const number = Number(raw);

    if (!Number.isSafeInteger(number)) {
      throw new Error(
        `${field.name} coordinate must be a valid whole number.`
      );
    }

    values[field.name.toLowerCase()] = number;
  }

  return values;
}

function renderMap(result) {
  elements.map.replaceChildren();

  for (let z = 0; z < CHUNK_SIZE; z++) {
    for (let x = 0; x < CHUNK_SIZE; x++) {
      const cell = document.createElement("div");

      cell.className = "chunk-cell";
      cell.setAttribute("aria-hidden", "true");

      if (x === 0 || x === 15 || z === 0 || z === 15) {
        cell.classList.add("reference");
      }

      if (x === result.localX && z === result.localZ) {
        cell.classList.add("player");
      }

      elements.map.appendChild(cell);
    }
  }
}

function createFillCommand(result) {
  return `/fill ${result.originX} ${result.y} ${result.originZ} ${result.endX} ${result.y} ${result.endZ} minecraft:emerald_block`;
}

function renderResults(result) {
  elements.chunkX.textContent = result.chunkX;
  elements.chunkZ.textContent = result.chunkZ;

  elements.localX.textContent = result.localX;
  elements.localZ.textContent = result.localZ;

  elements.chunkPosition.textContent =
    `${result.chunkX}, ${result.chunkZ}`;

  elements.mapLabel.textContent =
    `${result.chunkX}, ${result.chunkZ}`;

  elements.playerPosition.textContent =
    `${result.localX}, ${result.localZ}`;

  elements.chunkOrigin.textContent =
    `${result.originX}, ${result.originZ}`;

  elements.chunkEnd.textContent =
    `${result.endX}, ${result.endZ}`;

  elements.command.textContent = createFillCommand(result);

  renderMap(result);
}

function calculate() {
  try {
    const { x, y, z } = readCoordinates();
    const result = calculateChunk(x, y, z);

    currentResult = result;

    renderResults(result);

    elements.error.textContent = "";
    return true;
  } catch (error) {
    elements.error.textContent =
      error instanceof Error
        ? error.message
        : "Invalid coordinates.";

    return false;
  }
}

function showToast(message) {
  elements.toast.textContent = message;
  elements.toast.classList.add("visible");

  window.clearTimeout(toastTimeout);

  toastTimeout = window.setTimeout(() => {
    elements.toast.classList.remove("visible");
  }, 2000);
}

async function copyText(text, successMessage) {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
    } else {
      const temporary = document.createElement("textarea");

      temporary.value = text;
      temporary.style.position = "fixed";
      temporary.style.opacity = "0";

      document.body.appendChild(temporary);
      temporary.select();

      const successful = document.execCommand("copy");
      temporary.remove();

      if (!successful) {
        throw new Error("Clipboard copy failed.");
      }
    }

    showToast(successMessage);
  } catch {
    showToast("Unable to copy. Please copy manually.");
  }
}

elements.form.addEventListener("submit", event => {
  event.preventDefault();
  calculate();
});

elements.reset.addEventListener("click", () => {
  elements.x.value = DEFAULTS.x;
  elements.y.value = DEFAULTS.y;
  elements.z.value = DEFAULTS.z;

  calculate();
  showToast("Coordinates reset.");
});

document.querySelectorAll("[data-copy]").forEach(button => {
  button.addEventListener("click", () => {
    const id = button.dataset.copy;
    const target = document.getElementById(id);

    if (target) {
      copyText(target.textContent.trim(), "Copied to clipboard.");
    }
  });
});

elements.copyCommand.addEventListener("click", () => {
  if (!currentResult) return;

  copyText(
    createFillCommand(currentResult),
    "Highlight command copied."
  );
});

// Calculate automatically when an input changes.
[elements.x, elements.y, elements.z].forEach(input => {
  input.addEventListener("input", () => {
    if (input.value.trim() === "") {
      elements.error.textContent = "Enter a coordinate.";
      return;
    }

    calculate();
  });
});

// Initial state.
calculate();
