// ── CHART GLOBAL DEFAULTS ──
Chart.defaults.color = "#555b72";
Chart.defaults.font.family = "'DM Mono', monospace";
Chart.defaults.font.size = 10;

const labels    = cycleData.map(d => `D${d.day}`);
const gridColor = "rgba(37,41,54,0.8)";

// ── STATE ──
let selectedDay = 14;

// ─────────────────────────────────────────────
// PHASE STRIP
// ─────────────────────────────────────────────
function buildPhaseStrip() {
  const strip = document.getElementById("phaseStrip");
  cycleData.forEach(d => {
    const ph  = getPhase(d.day);
    const seg = document.createElement("div");
    seg.className = "phase-seg";
    seg.style.cssText = `flex:1; background:${ph.color}22; border-right:1px solid #0d0f1440; color:${ph.color};`;
    seg.title = `Day ${d.day} — ${ph.name}`;
    if ([1, 6, 14, 17].includes(d.day)) seg.textContent = ph.short;
    strip.appendChild(seg);
  });
}

// ─────────────────────────────────────────────
// DETAIL BAR
// ─────────────────────────────────────────────
function updateDetailBar(day) {
  const d  = cycleData[day - 1];
  const ph = getPhase(day);

  document.getElementById("selectedDayLabel").textContent = `Day ${day} — ${ph.name}`;

  document.getElementById("detailBar").innerHTML = `
    <div class="detail-card">
      <div class="detail-card-label">Day</div>
      <div class="detail-card-value">${day}<span class="detail-card-unit"> / 28</span></div>
      <div class="detail-card-bar">
        <div class="detail-card-fill" style="width:${(day / 28) * 100}%; background:${ph.color}"></div>
      </div>
    </div>
    <div class="detail-card">
      <div class="detail-card-label">Phase</div>
      <div class="detail-card-value" style="font-size:13px; padding-top:4px; color:${ph.color}">${ph.name}</div>
    </div>
    <div class="detail-card">
      <div class="detail-card-label">BBT</div>
      <div class="detail-card-value">${d.bbt.toFixed(1)}<span class="detail-card-unit"> °C</span></div>
      <div class="detail-card-bar">
        <div class="detail-card-fill" style="width:${((d.bbt - 36.1) / 1.2) * 100}%; background:#9b7fe8"></div>
      </div>
    </div>
    <div class="detail-card">
      <div class="detail-card-label">Pain</div>
      <div class="detail-card-value" style="color:${painColor(d.pain)}">${d.pain}<span class="detail-card-unit"> /10</span></div>
      <div class="detail-card-bar">
        <div class="detail-card-fill" style="width:${d.pain * 10}%; background:${painColor(d.pain)}"></div>
      </div>
    </div>
    <div class="detail-card">
      <div class="detail-card-label">Bleeding</div>
      <div class="detail-card-value" style="font-size:13px; padding-top:4px; color:${bleedColor(d.bleeding)}">${d.bleeding}</div>
    </div>
    <div class="detail-card">
      <div class="detail-card-label">LH Test</div>
      <div class="detail-card-value" style="font-size:12px; padding-top:4px">
        <span class="lh-tag ${lhClass(d.lh)}">${d.lh}</span>
      </div>
    </div>
  `;
}

// ─────────────────────────────────────────────
// SHARED CHART.JS PLUGIN — phase background bands
// ─────────────────────────────────────────────
const phaseBandsPlugin = {
  id: "phaseBands",
  beforeDraw(chart) {
    const { ctx, chartArea: { left, right, top, bottom }, scales: { x } } = chart;
    if (!x) return;
    const phases = [
      { start: 0,  end: 4,  color: "rgba(232,97,122,0.07)"  },  // Menstrual
      { start: 5,  end: 12, color: "rgba(240,160,80,0.05)"  },  // Follicular
      { start: 13, end: 15, color: "rgba(78,205,196,0.10)"  },  // Ovulation
      { start: 16, end: 27, color: "rgba(155,127,232,0.05)" },  // Luteal
    ];
    ctx.save();
    phases.forEach(p => {
      const x1 = x.getPixelForValue(p.start);
      const x2 = x.getPixelForValue(p.end);
      ctx.fillStyle = p.color;
      ctx.fillRect(x1, top, x2 - x1, bottom - top);
    });
    ctx.restore();
  },
};

// Shared tooltip defaults
const tooltipDefaults = {
  backgroundColor: "#13161e",
  borderColor:     "#252936",
  borderWidth:     1,
  titleColor:      "#8b90a4",
  bodyColor:       "#e8eaf0",
};

// ─────────────────────────────────────────────
// BBT CHART
// ─────────────────────────────────────────────
function buildBBTChart() {
  new Chart(document.getElementById("bbtChart"), {
    type: "line",
    plugins: [phaseBandsPlugin],
    data: {
      labels,
      datasets: [
        {
          label: "BBT (°C)",
          data: cycleData.map(d => d.bbt),
          borderColor: "#9b7fe8",
          backgroundColor: "rgba(155,127,232,0.08)",
          borderWidth: 2,
          pointRadius:          cycleData.map(d => d.day === 14 ? 7 : d.day === 15 ? 5 : 3),
          pointBackgroundColor: cycleData.map(d => d.lh === "Peak" ? "#4ecdc4" : d.day === 15 ? "#9b7fe8" : "#9b7fe855"),
          pointBorderColor:     cycleData.map(d => d.lh === "Peak" ? "#4ecdc4" : "#9b7fe8"),
          pointBorderWidth:     cycleData.map(d => [14, 15].includes(d.day) ? 2 : 1),
          fill: true,
          tension: 0.35,
        },
        {
          label: "Coverline (36.7°C)",
          data: cycleData.map(() => 36.7),
          borderColor: "rgba(240,160,80,0.4)",
          borderWidth: 1,
          borderDash: [4, 4],
          pointRadius: 0,
          fill: false,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      interaction: { mode: "index", intersect: false },
      plugins: {
        legend: { labels: { color: "#555b72", boxWidth: 10, font: { size: 9 } } },
        tooltip: {
          ...tooltipDefaults,
          callbacks: {
            afterLabel: ctx => {
              const d = cycleData[ctx.dataIndex];
              return `Phase: ${getPhase(d.day).name} | LH: ${d.lh}`;
            },
          },
        },
      },
      scales: {
        x: { grid: { color: gridColor }, ticks: { maxRotation: 0, font: { size: 9 } } },
        y: {
          grid: { color: gridColor },
          min: 36.1, max: 37.2,
          ticks: { callback: v => v.toFixed(1) },
        },
      },
    },
  });
}

// ─────────────────────────────────────────────
// PAIN + BLEEDING CHART
// ─────────────────────────────────────────────
function buildPainChart() {
  new Chart(document.getElementById("painChart"), {
    type: "bar",
    plugins: [phaseBandsPlugin],
    data: {
      labels,
      datasets: [
        {
          label: "Pain (0–10)",
          data: cycleData.map(d => d.pain),
          backgroundColor: cycleData.map(d =>
            d.pain > 5 ? "rgba(232,97,122,0.85)" :
            d.pain > 2 ? "rgba(232,97,122,0.5)"  :
                         "rgba(232,97,122,0.2)"
          ),
          borderRadius: 3,
          yAxisID: "yPain",
        },
        {
          label: "Bleeding Intensity",
          data: cycleData.map(d => bleedingVal(d.bleeding)),
          type: "line",
          borderColor: "#e8a0a8",
          backgroundColor: "rgba(232,160,168,0.08)",
          borderWidth: 1.5,
          pointRadius: 2,
          fill: true,
          tension: 0.3,
          yAxisID: "yBleed",
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { labels: { color: "#555b72", boxWidth: 10, font: { size: 9 } } },
        tooltip: tooltipDefaults,
      },
      scales: {
        x:      { grid: { color: gridColor }, ticks: { maxRotation: 0, font: { size: 9 } } },
        yPain:  { position: "left",  min: 0, max: 10, grid: { color: gridColor }, ticks: { font: { size: 9 } } },
        yBleed: { position: "right", min: 0, max: 4,  grid: { display: false },
                  ticks: { callback: v => ["", "Light", "Med", "Heavy"][v] || "", font: { size: 9 } } },
      },
    },
  });
}

// ─────────────────────────────────────────────
// ENERGY CHART
// ─────────────────────────────────────────────
function buildEnergyChart() {
  new Chart(document.getElementById("energyChart"), {
    type: "line",
    plugins: [phaseBandsPlugin],
    data: {
      labels,
      datasets: [{
        label: "Energy (0–10)",
        data: cycleData.map(d => d.energy),
        borderColor: "#f0a050",
        backgroundColor: "rgba(240,160,80,0.1)",
        borderWidth: 2,
        pointRadius:          cycleData.map(d => d.day === 12 ? 6 : 2),
        pointBackgroundColor: cycleData.map(d => d.day === 12 ? "#f0a050" : "#f0a05055"),
        fill: true,
        tension: 0.4,
      }],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { labels: { color: "#555b72", boxWidth: 10, font: { size: 9 } } },
        tooltip: tooltipDefaults,
      },
      scales: {
        x: { grid: { color: gridColor }, ticks: { maxRotation: 0, font: { size: 9 } } },
        y: { min: 0, max: 10, grid: { color: gridColor }, ticks: { font: { size: 9 } } },
      },
    },
  });
}

// ─────────────────────────────────────────────
// LH SURGE CHART
// ─────────────────────────────────────────────
function buildLHChart() {
  new Chart(document.getElementById("lhChart"), {
    type: "bar",
    plugins: [phaseBandsPlugin],
    data: {
      labels,
      datasets: [{
        label: "LH Level",
        data: cycleData.map(d => lhVal(d.lh)),
        backgroundColor: cycleData.map(d => {
          if (d.lh === "Peak") return "rgba(78,205,196,0.9)";
          if (d.lh === "High") return "rgba(78,205,196,0.5)";
          if (d.lh === "Low")  return "rgba(240,160,80,0.5)";
          return "rgba(85,91,114,0.2)";
        }),
        borderRadius: 4,
      }],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { labels: { color: "#555b72", boxWidth: 10, font: { size: 9 } } },
        tooltip: {
          ...tooltipDefaults,
          callbacks: { label: ctx => `LH: ${cycleData[ctx.dataIndex].lh}` },
        },
      },
      scales: {
        x: { grid: { color: gridColor }, ticks: { maxRotation: 0, font: { size: 9 } } },
        y: {
          min: 0, max: 3.5,
          grid: { color: gridColor },
          ticks: { callback: v => ["", "Low", "High", "Peak"][v] || "", font: { size: 9 } },
        },
      },
    },
  });
}

// ─────────────────────────────────────────────
// COMPOSITE CHART
// ─────────────────────────────────────────────
function buildCompositeChart() {
  new Chart(document.getElementById("compositeChart"), {
    type: "line",
    plugins: [phaseBandsPlugin],
    data: {
      labels,
      datasets: [
        {
          label: "Pain",
          data: cycleData.map(d => d.pain),
          borderColor: "#e8617a",
          borderWidth: 1.5,
          pointRadius: 1.5,
          fill: false,
          tension: 0.4,
          yAxisID: "y",
        },
        {
          label: "Energy",
          data: cycleData.map(d => d.energy),
          borderColor: "#f0a050",
          borderWidth: 1.5,
          pointRadius: 1.5,
          fill: false,
          tension: 0.4,
          yAxisID: "y",
        },
        {
          label: "BBT (scaled)",
          data: cycleData.map(d => (d.bbt - 36.1) * 10),
          borderColor: "#9b7fe8",
          borderDash: [3, 3],
          borderWidth: 1.5,
          pointRadius: 0,
          fill: false,
          tension: 0.35,
          yAxisID: "y",
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { labels: { color: "#555b72", boxWidth: 10, font: { size: 9 } } },
        tooltip: tooltipDefaults,
      },
      scales: {
        x: { grid: { color: gridColor }, ticks: { maxRotation: 0, font: { size: 9 } } },
        y: { min: 0, max: 11, grid: { color: gridColor }, ticks: { font: { size: 9 } } },
      },
    },
  });
}

// ─────────────────────────────────────────────
// DATA TABLE
// ─────────────────────────────────────────────
function buildDataTable() {
  const tbody = document.getElementById("tableBody");

  cycleData.forEach(d => {
    const ph = getPhase(d.day);
    const pc = painColor(d.pain);
    const tr = document.createElement("tr");

    if (d.day === selectedDay) tr.classList.add("selected-row");

    tr.innerHTML = `
      <td>${d.day}</td>
      <td><span class="phase-tag" style="background:${ph.color}22; color:${ph.color}">${ph.name}</span></td>
      <td class="${d.bbt >= 36.7 ? "highlight" : ""}" style="${d.bbt >= 36.7 ? "color:#9b7fe8" : ""}">${d.bbt.toFixed(1)}</td>
      <td>
        <div class="pain-bar">
          <span style="color:${pc}; font-family:var(--font-mono)">${d.pain}</span>
          <div class="pain-track"><div class="pain-fill" style="width:${d.pain * 10}%; background:${pc}"></div></div>
        </div>
      </td>
      <td style="color:${bleedColor(d.bleeding)}">${d.bleeding}</td>
      <td><span class="lh-tag ${lhClass(d.lh)}">${d.lh}</span></td>
      <td>${d.energy}</td>
      <td style="font-size:10px; color:var(--text-muted)">${getClinicalNote(d)}</td>
    `;

    tr.addEventListener("click", () => {
      selectedDay = d.day;
      document.querySelectorAll("tbody tr").forEach(r => r.classList.remove("selected-row"));
      tr.classList.add("selected-row");
      updateDetailBar(d.day);
    });

    tbody.appendChild(tr);
  });
}

// ─────────────────────────────────────────────
// INIT — run everything on DOM ready
// ─────────────────────────────────────────────
document.addEventListener("DOMContentLoaded", () => {
  buildPhaseStrip();
  updateDetailBar(selectedDay);
  buildBBTChart();
  buildPainChart();
  buildEnergyChart();
  buildLHChart();
  buildCompositeChart();
  buildDataTable();
});
