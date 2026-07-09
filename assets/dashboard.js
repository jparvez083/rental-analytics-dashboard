async function loadData() {
  const res = await fetch("data/sample_rentals.json");
  return res.json();
}

function formatMoney(n) {
  return "$" + n.toLocaleString();
}

function renderKpis(rows) {
  const latest = rows[rows.length - 1];
  const prior = rows[rows.length - 2];
  const occDelta = latest.occupancy - prior.occupancy;
  const revDelta = latest.revenue - prior.revenue;
  const cards = [
    { label: "Occupancy", value: latest.occupancy + "%", hint: (occDelta >= 0 ? "+" : "") + occDelta + " pts" },
    { label: "Monthly Revenue", value: formatMoney(latest.revenue), hint: formatMoney(revDelta) + " vs prior" },
    { label: "Average Rent", value: formatMoney(latest.avg_rent), hint: "6-property portfolio" },
  ];
  document.getElementById("kpis").innerHTML = cards
    .map(
      (c) =>
        `<div class="card"><div class="label">${c.label}</div><div class="value">${c.value}</div><div class="label">${c.hint}</div></div>`
    )
    .join("");
}

function renderTable(rows) {
  document.getElementById("table-body").innerHTML = rows
    .map(
      (r) =>
        `<tr><td>${r.month}</td><td>${r.occupancy}%</td><td>${formatMoney(r.revenue)}</td><td>${formatMoney(r.avg_rent)}</td></tr>`
    )
    .join("");
}

function drawChart(rows) {
  const canvas = document.getElementById("chart");
  const ctx = canvas.getContext("2d");
  const w = canvas.width;
  const h = canvas.height;
  const pad = 40;
  ctx.clearRect(0, 0, w, h);

  const maxOcc = 100;
  const maxRev = Math.max(...rows.map((r) => r.revenue));
  const barW = (w - pad * 2) / rows.length / 2 - 6;

  rows.forEach((r, i) => {
    const x = pad + i * ((w - pad * 2) / rows.length);
    const occH = ((h - pad * 2) * r.occupancy) / maxOcc;
    const revH = ((h - pad * 2) * r.revenue) / maxRev;

    ctx.fillStyle = "#34d399";
    ctx.fillRect(x, h - pad - occH, barW, occH);
    ctx.fillStyle = "#38bdf8";
    ctx.fillRect(x + barW + 4, h - pad - revH, barW, revH);

    ctx.fillStyle = "#94a3b8";
    ctx.font = "12px Segoe UI";
    ctx.fillText(r.month, x, h - 12);
  });

  ctx.fillStyle = "#cbd5e1";
  ctx.fillText("Green = occupancy %  |  Blue = revenue", pad, 20);
}

async function init() {
  const rows = await loadData();
  renderKpis(rows);
  renderTable(rows);
  drawChart(rows);
}

init();
