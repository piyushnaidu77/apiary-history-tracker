const MARGIN = { top: 30, right: 60, bottom: 40, left: 60 };
let hiveMetrics = [];

const COLORS = {
  primary: "#000000",
  secondary: "#cc6600"
};

const hiveSelect = document.getElementById("hive");
const singleMetricSelect = document.getElementById("singleMetric");

const compareHiveSelect = document.getElementById("compareHive");
const metricASelect = document.getElementById("metricA");
const metricBSelect = document.getElementById("metricB");

async function loadHives() {
  try {
    hiveMetrics = await fetch("/api/hives").then(r => r.json());

    // Populate hive dropdowns
    [hiveSelect, compareHiveSelect].forEach(sel => {
      sel.innerHTML = "";
      hiveMetrics.forEach(h => {
        const opt = document.createElement("option");
        opt.value = h._id;
        opt.textContent = h._id;
        sel.appendChild(opt);
      });
    });

    // Update metrics dropdowns when hive changes
    hiveSelect.onchange = updateSingleMetrics;
    compareHiveSelect.onchange = updateCompareMetrics;

    // Initial population
    updateSingleMetrics();
    updateCompareMetrics();
  } catch (err) {
    console.error("Failed to load hives:", err);
  }
}

function updateSingleMetrics() {
  const hive = hiveSelect.value;
  const metrics = hiveMetrics.find(h => h._id === hive)?.metrics || [];

  singleMetricSelect.innerHTML = "";
  metrics.forEach(m => {
    const opt = document.createElement("option");
    opt.value = m;
    opt.textContent = m;
    singleMetricSelect.appendChild(opt);
  });
}

function updateCompareMetrics() {
  const hive = compareHiveSelect.value;
  const metrics = hiveMetrics.find(h => h._id === hive)?.metrics || [];

  [metricASelect, metricBSelect].forEach(sel => {
    sel.innerHTML = "";
    metrics.forEach(m => {
      const opt = document.createElement("option");
      opt.value = m;
      opt.textContent = m;
      sel.appendChild(opt);
    });
  });
}

/* ---------- SINGLE METRIC ---------- */
async function loadSingle() {
  const params = new URLSearchParams({
    hive: hiveSelect.value,
    metrics: singleMetricSelect.value,
    start: document.getElementById("start").value,
    end: document.getElementById("end").value
  });

  const rows = await fetch(`/api/timeseries?${params}`).then(r => r.json());
  drawSingle("#singleChart", rows, singleMetricSelect.value);
}

function drawSingle(selector, rows, metric) {
  const svg = d3.select(selector);
  svg.selectAll("*").remove();

  const w = +svg.attr("width") - MARGIN.left - MARGIN.right;
  const h = +svg.attr("height") - MARGIN.top - MARGIN.bottom;

  const g = svg.append("g")
    .attr("transform", `translate(${MARGIN.left},${MARGIN.top})`);

  const data = rows.filter(d => d[metric] != null).map(d => ({
    x: new Date(d.timestamp),
    y: d[metric]
  }));

  if (!data.length) return;

  const x = d3.scaleTime().domain(d3.extent(data, d => d.x)).range([0, w]);
  const y = d3.scaleLinear().domain(d3.extent(data, d => d.y)).nice().range([h, 0]);

  g.append("g").attr("transform", `translate(0,${h})`).attr("class", "axis").call(d3.axisBottom(x));
  g.append("g").attr("class", "axis").call(d3.axisLeft(y));

  g.append("path")
    .datum(data)
    .attr("class", "line")
    .attr("stroke", COLORS.primary)
    .attr("d", d3.line().x(d => x(d.x)).y(d => y(d.y)));
}

/* ---------- COMPARISON ---------- */
async function loadCompare() {
  if (metricASelect.value === metricBSelect.value) {
    alert("Choose two different metrics");
    return;
  }

  const params = new URLSearchParams({
    hive: compareHiveSelect.value,
    metrics: `${metricASelect.value},${metricBSelect.value}`,
    start: document.getElementById("start").value,
    end: document.getElementById("end").value
  });

  const rows = await fetch(`/api/timeseries?${params}`).then(r => r.json());
  drawCompare("#compareChart", rows, metricASelect.value, metricBSelect.value);
}

function drawCompare(selector, rows, m1, m2) {
  const svg = d3.select(selector);
  svg.selectAll("*").remove();

  const w = +svg.attr("width") - MARGIN.left - MARGIN.right;
  const h = +svg.attr("height") - MARGIN.top - MARGIN.bottom;

  const g = svg.append("g")
    .attr("transform", `translate(${MARGIN.left},${MARGIN.top})`);

  const d1 = rows.filter(d => d[m1] != null).map(d => ({ x: new Date(d.timestamp), y: d[m1] }));
  const d2 = rows.filter(d => d[m2] != null).map(d => ({ x: new Date(d.timestamp), y: d[m2] }));

  if (!d1.length && !d2.length) return;

  const x = d3.scaleTime().domain(d3.extent([...d1, ...d2], d => d.x)).range([0, w]);
  const y1 = d3.scaleLinear().domain(d3.extent(d1, d => d.y)).nice().range([h, 0]);
  const y2 = d3.scaleLinear().domain(d3.extent(d2, d => d.y)).nice().range([h, 0]);

  g.append("g").attr("transform", `translate(0,${h})`).attr("class", "axis").call(d3.axisBottom(x));
  g.append("g").attr("class", "axis").call(d3.axisLeft(y1));
  g.append("g").attr("transform", `translate(${w},0)`).attr("class", "axis").call(d3.axisRight(y2));

  g.append("path").datum(d1).attr("class", "line").attr("stroke", COLORS.primary)
    .attr("d", d3.line().x(d => x(d.x)).y(d => y1(d.y)));

  g.append("path").datum(d2).attr("class", "line").attr("stroke", COLORS.secondary)
    .attr("d", d3.line().x(d => x(d.x)).y(d => y2(d.y)));
}

// Initialize dropdowns on page load
loadHives();
