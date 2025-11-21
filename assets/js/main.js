document.addEventListener("DOMContentLoaded", () => {
  // Theme toggle
  const themeToggle = document.getElementById("themeToggle");
  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("iqueue-theme", theme);
    if (!themeToggle) return;
    const icon = themeToggle.querySelector(".chip-icon");
    const label = themeToggle.querySelector(".chip-label");
    if (theme === "light") {
      icon.textContent = "☀️";
      label.textContent = "Light";
    } else {
      icon.textContent = "🌙";
      label.textContent = "Dark";
    }
  }
  applyTheme(localStorage.getItem("iqueue-theme") || "dark");
  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const current = document.documentElement.getAttribute("data-theme") || "dark";
      applyTheme(current === "dark" ? "light" : "dark");
    });
  }

  // OPS PAGE
  const waitCanvas = document.getElementById("opsWaitChart");
  if (waitCanvas && window.Chart) {
    const ctx = waitCanvas.getContext("2d");
    const chart = new Chart(ctx, {
      type: "line",
      data: {
        labels: ["-25","-20","-15","-10","-5","Now"],
        datasets: [
          { label:"Avg wait (min)", data:[8,9,11,14,12,10], borderWidth:2, tension:0.35 },
          { label:"Throughput (pax/min)", data:[18,19,21,24,23,22], borderWidth:2, tension:0.35 }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { labels: { font: { size: 10 } } }
        },
        scales: {
          x: { ticks: { font: { size: 10 } } },
          y: { ticks: { font: { size: 10 } }, beginAtZero: true }
        }
      }
    });

    setInterval(() => {
      const d1 = chart.data.datasets[0].data;
      const d2 = chart.data.datasets[1].data;
      d1.shift(); d2.shift();
      const lastW = d1[d1.length-1] ?? 10;
      const lastT = d2[d2.length-1] ?? 22;
      const newW = Math.max(4, Math.min(18, lastW + (Math.random()*4 - 2)));
      const newT = Math.max(10, Math.min(30, lastT + (Math.random()*4 - 2)));
      d1.push(newW);
      d2.push(newT);
      chart.update("quiet");
    }, 6000);
  }

  // Sensor health list
  const sensorList = document.getElementById("sensorList");
  if (sensorList) {
    const sensors = [
      { id: "LiDAR S1 · North Concourse", status: "good" },
      { id: "LiDAR S2 · Security A", status: "good" },
      { id: "Radar R1 · Parking Deck A", status: "warn" },
      { id: "LiDAR S3 · Food Court", status: "good" },
      { id: "LiDAR S4 · Gate B12", status: "good" }
    ];
    function renderSensors() {
      sensorList.innerHTML = "";
      sensors.forEach(s => {
        const li = document.createElement("li");
        const left = document.createElement("span");
        const right = document.createElement("span");
        const dot = document.createElement("span");
        dot.className = "dot " + (s.status === "good" ? "dot-good" : s.status === "warn" ? "dot-warn" : "dot-danger");
        left.append(dot, s.id);
        right.textContent = s.status === "good" ? "Online" : s.status === "warn" ? "Intermittent" : "Offline";
        li.append(left, right);
        sensorList.appendChild(li);
      });
    }
    renderSensors();
    setInterval(() => {
      const idx = Math.floor(Math.random()*sensors.length);
      sensors[idx].status = Math.random() < 0.75 ? "good" : "warn";
      renderSensors();
    }, 15000);
  }

  // Capacity text
  const capacityValue = document.getElementById("capacityValue");
  if (capacityValue) {
    setInterval(() => {
      const value = 60 + Math.round(Math.random()*25);
      capacityValue.textContent = value + "%";
    }, 7000);
  }

  // Suggestions
  const suggestionList = document.getElementById("suggestionList");
  const suggestionCountdown = document.getElementById("suggestionCountdown");
  if (suggestionList && suggestionCountdown) {
    const templates = [
      "Open TSA lane 3 in {min} minutes to keep max wait under 12 minutes.",
      "Redirect 1 agent from Check-in South to Security North in {min} minutes.",
      "Enable overflow queue for bag drop for {min} minutes.",
      "Temporarily pause non-priority screening to clear main queue."
    ];
    let nextIn = 15;
    function newSuggestion() {
      suggestionList.innerHTML = "";
      const min = 3 + Math.floor(Math.random()*5);
      const li = document.createElement("li");
      li.textContent = "• " + templates[Math.floor(Math.random()*templates.length)].replace("{min}", String(min));
      suggestionList.appendChild(li);
      nextIn = 15;
    }
    newSuggestion();
    setInterval(() => {
      nextIn -= 1;
      if (nextIn <= 0) newSuggestion();
      suggestionCountdown.textContent = "Next update in " + String(nextIn).padStart(2,"0") + "s";
    }, 1000);
  }

  // Employee view
  const employeeCountdown = document.getElementById("employeeCountdown");
  const pressureFill = document.getElementById("pressureFill");
  const pressureLabel = document.getElementById("pressureLabel");
  if (employeeCountdown && pressureFill && pressureLabel) {
    let remaining = 7 * 60;
    setInterval(() => {
      remaining = Math.max(0, remaining - 1);
      const m = String(Math.floor(remaining / 60)).padStart(2,"0");
      const s = String(remaining % 60).padStart(2,"0");
      employeeCountdown.textContent = m + ":" + s;

      const pct = 50 + Math.sin(Date.now() / 30000) * 30;
      pressureFill.style.width = pct + "%";
      if (pct < 40) pressureLabel.textContent = "Zone C · Low pressure";
      else if (pct < 70) pressureLabel.textContent = "Zone C · Medium pressure";
      else pressureLabel.textContent = "Zone C · High pressure";
    }, 1000);
  }

  // Parking grid
  const parkingGrid = document.getElementById("parkingGrid");
  const lotFilter = document.getElementById("lotFilter");
  const nearestSpot = document.getElementById("nearestSpot");
  if (parkingGrid && lotFilter && nearestSpot) {
    const spots = [];
    const lots = ["A","B","C"];
    for (let i=0;i<24;i++){
      const lot = lots[Math.floor(i/8)];
      const num = (i%8)+1;
      spots.push({ id: lot + num, lot, free: Math.random()>0.3 });
    }
    function renderSpots(filter) {
      parkingGrid.innerHTML = "";
      const visible = spots.filter(s => filter==="all" || s.lot===filter);
      visible.forEach(s => {
        const div = document.createElement("div");
        div.className = "parking-spot " + (s.free ? "free" : "busy");
        const label = document.createElement("div");
        label.className = "parking-spot-label";
        label.textContent = s.id;
        div.appendChild(label);
        parkingGrid.appendChild(div);
      });
      const free = visible.find(s => s.free);
      if (free) {
        nearestSpot.textContent = `Lot ${free.lot} · Spot ${free.id} · 2 min walk to Terminal`;
      } else {
        nearestSpot.textContent = "No free spots in this lot. Try another lot.";
      }
    }
    renderSpots("all");
    lotFilter.addEventListener("change", () => renderSpots(lotFilter.value));
    setInterval(() => {
      const idx = Math.floor(Math.random()*spots.length);
      spots[idx].free = !spots[idx].free;
      renderSpots(lotFilter.value);
    }, 8000);
  }

  // Occupancy list
  const occupancyList = document.getElementById("occupancyList");
  if (occupancyList) {
    const venues = [
      { name: "Campus Gym", load: 78 },
      { name: "Main Library", load: 63 },
      { name: "Food Court", load: 88 },
      { name: "Co-working Hub", load: 41 }
    ];
    function renderOcc() {
      occupancyList.innerHTML = "";
      venues.forEach(v => {
        const li = document.createElement("li");
        const left = document.createElement("span");
        const right = document.createElement("span");
        left.textContent = v.name;
        right.textContent = `${v.load}% busy`;
        li.append(left, right);
        occupancyList.appendChild(li);
      });
    }
    renderOcc();
    setInterval(() => {
      venues.forEach(v => {
        v.load = Math.max(10, Math.min(100, v.load + (Math.random()*10 - 5)));
      });
      renderOcc();
    }, 9000);
  }
});
