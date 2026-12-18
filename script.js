const form = document.getElementById("chunkForm");

const fields = {
  x: document.getElementById("xCoord"),
  y: document.getElementById("yCoord"),
  z: document.getElementById("zCoord")
};

const error = document.getElementById("error");
const results = document.getElementById("results");
const grid = document.getElementById("chunkGrid");

let latest = null;

function calculate(event) {
  if (event) event.preventDefault();

  error.textContent = "";

  const values = {
    x: fields.x.value.trim(),
    y: fields.y.value.trim(),
    z: fields.z.value.trim()
  };

  // Validate whole numbers, including negative coordinates.
  for (const [axis, value] of Object.entries(values)) {
    if (!/^-?\d+$/.test(value) || !Number.isSafeInteger(Number(value))) {
      error.textContent =
        `Enter a valid whole-number ${axis.toUpperCase()} coordinate.`;

      fields[axis].focus();
      return;
    }
  }

  const x = Number(values.x);
  const y = Number(values.y);
  const z = Number(values.z);

  // Floor-based chunk calculation handles negative coordinates.
  const chunkX = Math.floor(x / 16);
  const chunkZ = Math.floor(z / 16);

  const startX = chunkX * 16;
  const startZ = chunkZ * 16;

  const endX = startX + 15;
  const endZ = startZ + 15;

  const data = {
    x,
    y,
    z,
    chunkX,
    chunkZ,
    startX,
    startZ,
    endX,
    endZ,
    centerX: startX + 8,
    centerZ: startZ + 8,
    localX: x - startX,
    localZ: z - startZ
  };

  latest = data;

  // Update summary statistics.
  document.getElementById("chunkX").textContent = chunkX;
  document.getElementById("chunkZ").textContent = chunkZ;

  document.getElementById("localPos").textContent =
    `${data.localX}, ${data.localZ}`;

  // Generate reference coordinates.
  const rows = [
    ["North", startX, startZ],
    ["South", startX, endZ],
    ["West", startX, startZ],
    ["East", endX, startZ],
    ["Center", data.centerX, data.centerZ]
  ];

  document.getElementById("coordinateRows").innerHTML =
    rows.map(row => `
      <tr>
        <td>${row[0]}</td>
        <td>${row[1]}</td>
        <td>${row[2]}</td>
      </tr>
    `).join("");

  // Generate Bedrock highlighting command.
  document.getElementById("command").textContent =
    `/fill ${startX} ${y} ${startZ} ${endX} ${y} ${endZ} minecraft:emerald_block`;

  // Draw the 16 x 16 chunk.
  grid.innerHTML = "";

  for (let row = 0; row < 16; row++) {
    for (let col = 0; col < 16; col++) {
      const cell = document.createElement("span");

      cell.className = "cell";

      const playerRow = 15 - data.localZ;
      const playerCol = data.localX;

      if (row === playerRow && col === playerCol) {
        cell.classList.add("player-cell");
        cell.setAttribute("aria-label", "Player position");
      }

      grid.appendChild(cell);
    }
  }

  results.hidden = false;

  results.scrollIntoView({
    behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ? "auto"
      : "smooth",
    block: "start"
  });
}

// Form submission.
form.addEventListener("submit", calculate);

// Clear form and results.
form.addEventListener("reset", () => {
  error.textContent = "";
  results.hidden = true;
  latest = null;

  grid.innerHTML = `
    <span class="grid-placeholder">
      Calculate to preview<br>your chunk
    </span>
  `;

  document.getElementById("copyStatus").textContent = "";
});

// Example coordinates.
document.getElementById("example").addEventListener("click", () => {
  fields.x.value = "-1";
  fields.y.value = "64";
  fields.z.value = "-17";

  calculate();
});

// Clipboard helper with fallback.
async function copyText(text) {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch (error) {
    // Use fallback below.
  }

  const temporary = document.createElement("textarea");

  temporary.value = text;
  temporary.style.position = "fixed";
  temporary.style.opacity = "0";

  document.body.appendChild(temporary);

  temporary.select();

  let success = false;

  try {
    success = document.execCommand("copy");
  } catch (error) {
    success = false;
  }

  temporary.remove();

  return success;
}

// Copy command.
document.getElementById("copyCommand").addEventListener("click", async () => {
  if (!latest) return;

  const command = document.getElementById("command").textContent;
  const success = await copyText(command);

  document.getElementById("copyStatus").textContent = success
    ? "Command copied."
    : "Copy failed — select the command manually.";
});

// Copy coordinate table.
document.getElementById("copyTable").addEventListener("click", async () => {
  if (!latest) return;

  const d = latest;

  const text = [
    "Border\tX Coordinate\tZ Coordinate",
    `North\t${d.startX}\t${d.startZ}`,
    `South\t${d.startX}\t${d.endZ}`,
    `West\t${d.startX}\t${d.startZ}`,
    `East\t${d.endX}\t${d.startZ}`,
    `Center\t${d.centerX}\t${d.centerZ}`
  ].join("\n");

  const success = await copyText(text);

  document.getElementById("copyStatus").textContent = success
    ? "Coordinates copied."
    : "Copy failed.";
});
