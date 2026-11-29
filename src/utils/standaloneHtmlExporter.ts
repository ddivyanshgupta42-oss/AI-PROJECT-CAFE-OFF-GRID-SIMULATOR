import {
  ApplianceItem,
  BatteryTypeId,
  INDIAN_STATE_PROFILES,
  PanelTierId,
} from '../data/solarAtlasData';

export interface StandaloneExportState {
  stateCode: string;
  cityName: string;
  latitude: number;
  longitude: number;
  peakSunHours: number;
  gridTariffInr: number;
  panelTierId: PanelTierId;
  batteryTypeId: BatteryTypeId;
  offsetTargetPct: number;
  appliances: ApplianceItem[];
}

/**
 * Generates ONE complete, self-contained single-file scroll-down HTML application:
 * - Section 1: 100vh Hero Header with Start Simulation smooth scroll
 * - Section 2: Location & Environment (1s Fetch Solar Data spinner + Global Solar Atlas link)
 * - Section 3: Energy Audit Equipment Cards Grid + massive running kWh total
 * - Section 4: Hardware Comparison Board (clickable Solar & Battery cards + Offset slider)
 * - Section 5: Investor Dashboard & 10-Year Model (4 massive KPI cards + Chart.js area line chart
 *   with ₹1,00,000 flat inverter cost, Year 6 Lead-Acid dip, Y=0 zero line, and .destroy() cleanup)
 */
export function buildStandaloneSimulatorHtml(state: StandaloneExportState): string {
  const serializedState = JSON.stringify(state).replace(/</g, '\\u003c');
  const serializedStates = JSON.stringify(INDIAN_STATE_PROFILES).replace(/</g, '\\u003c');

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>AE-1 | The Off-Grid Café Simulator</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;600;700&family=Manrope:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
  <script src="https://cdn.jsdelivr.net/npm/chart.js@4.4.3/dist/chart.umd.min.js"></script>
  <style>
    :root {
      --bg-ivory: #F7F5EF;
      --bg-stone: #F8F9FA;
      --accent-forest: #234638;
      --text-charcoal: #1A1A1A;
      --text-slate: #64748B;
      --border-sage: #A7B9A5;
      --accent-espresso: #795A45;
      --card-white: #FFFFFF;
    }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    html { scroll-behavior: smooth; }
    body {
      font-family: 'Manrope', -apple-system, BlinkMacSystemFont, sans-serif;
      background: var(--bg-ivory);
      color: var(--text-charcoal);
      line-height: 1.55;
    }
    .mono { font-family: 'IBM Plex Mono', monospace; font-variant-numeric: tabular-nums; }
    .wrap { max-width: 1120px; margin: 0 auto; padding: 0 24px; }

    /* Top Nav */
    header {
      position: sticky; top: 0; z-index: 40;
      background: rgba(255,255,255,0.94);
      backdrop-filter: blur(8px);
      border-bottom: 1px solid rgba(167,185,165,0.45);
    }
    .nav-inner {
      max-width: 1280px; margin: 0 auto; padding: 0 24px; height: 64px;
      display: flex; align-items: center; justify-content: space-between; gap: 24px;
    }
    .brand { font-weight: 800; font-size: 16px; color: var(--accent-forest); text-decoration: none; white-space: nowrap; }
    .nav-links { display: flex; gap: 24px; }
    .nav-links a { font-size: 13px; font-weight: 600; color: var(--text-slate); text-decoration: none; transition: color 0.2s ease; }
    .nav-links a:hover { color: var(--accent-forest); }
    @media (max-width: 760px) { .nav-links { display: none; } }

    /* Section 1: 100vh Hero */
    .hero {
      min-height: calc(100vh - 64px);
      background: linear-gradient(135deg, #162B22 0%, #234638 55%, #1D352B 100%);
      color: #FFFFFF;
      display: flex; flex-direction: column; justify-content: center;
      padding: 64px 24px;
    }
    .hero-kicker { font-size: 13px; font-weight: 600; color: #C9D8C7; margin-bottom: 16px; }
    .hero h1 { font-size: clamp(2.5rem, 5.2vw, 4.2rem); font-weight: 800; line-height: 1.08; letter-spacing: -0.025em; max-width: 780px; }
    .hero p { font-size: clamp(1rem, 1.8vw, 1.25rem); color: #E2EAE1; max-width: 640px; margin-top: 20px; }
    .hero-cta {
      display: inline-flex; align-items: center; gap: 10px;
      margin-top: 34px; padding: 14px 26px; border-radius: 10px;
      background: #F7F5EF; color: #1A1A1A; font-weight: 700; font-size: 14px;
      text-decoration: none; transition: background 0.2s ease;
    }
    .hero-cta:hover { background: #FFFFFF; }

    /* Alternating Scroll Sections */
    .band { padding: 84px 0; border-bottom: 1px solid rgba(167,185,165,0.35); }
    .band-ivory { background: var(--bg-ivory); }
    .band-stone { background: var(--bg-stone); }
    .step-kicker { font-size: 12px; font-weight: 700; color: var(--accent-forest); margin-bottom: 8px; }
    .band h2 { font-size: clamp(1.75rem, 3vw, 2.35rem); font-weight: 800; letter-spacing: -0.02em; }
    .band-sub { font-size: 15px; color: var(--text-slate); margin-top: 10px; max-width: 640px; margin-bottom: 36px; }

    .card {
      background: var(--card-white);
      border: 1px solid rgba(167,185,165,0.45);
      border-radius: 16px;
      padding: 28px;
      box-shadow: 0 4px 24px rgba(26,26,26,0.04);
    }

    /* Scroll reveal */
    .reveal { opacity: 0; transform: translateY(16px); transition: opacity 0.45s ease, transform 0.45s ease; }
    .reveal.visible { opacity: 1; transform: translateY(0); }

    .grid-2 { display: grid; grid-template-columns: repeat(2, 1fr); gap: 18px; }
    .grid-3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; }
    .grid-4 { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; }
    @media (max-width: 960px) { .grid-4 { grid-template-columns: repeat(2, 1fr); } .grid-3 { grid-template-columns: repeat(2, 1fr); } }
    @media (max-width: 640px) { .grid-2, .grid-3, .grid-4 { grid-template-columns: 1fr; } }

    label { display: block; font-size: 12px; font-weight: 600; color: var(--text-charcoal); margin-bottom: 6px; }
    input, select {
      width: 100%; height: 42px; padding: 0 12px;
      border: 1px solid rgba(167,185,165,0.75); border-radius: 8px;
      font-size: 14px; font-family: inherit; color: var(--text-charcoal); background: #FFFFFF;
      transition: border-color 0.2s ease;
    }
    input:focus, select:focus { outline: 2px solid rgba(35,70,56,0.2); border-color: var(--accent-forest); }

    .btn {
      display: inline-flex; align-items: center; justify-content: center; gap: 8px;
      height: 42px; padding: 0 18px; border-radius: 8px; border: none;
      background: var(--accent-forest); color: #FFFFFF; font-size: 13px; font-weight: 600;
      cursor: pointer; font-family: inherit; white-space: nowrap; transition: background 0.2s ease;
    }
    .btn:hover { background: #1B372C; }
    .btn:disabled { opacity: 0.7; cursor: wait; }

    /* Equipment Cards */
    .eq-card {
      background: #FFFFFF;
      border: 1px solid rgba(167,185,165,0.48);
      border-radius: 14px;
      padding: 20px;
      box-shadow: 0 4px 20px rgba(26,26,26,0.035);
      display: flex; flex-direction: column; justify-content: space-between;
      transition: border-color 0.2s ease;
    }
    .eq-card:hover { border-color: rgba(35,70,56,0.55); }
    .eq-inputs { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; margin-top: 14px; }
    .eq-inputs input { height: 36px; font-size: 13px; text-align: right; padding: 0 8px; }
    .eq-foot {
      margin-top: 14px; padding-top: 12px; border-top: 1px solid rgba(167,185,165,0.3);
      display: flex; justify-content: space-between; align-items: baseline;
    }

    .total-banner {
      margin-top: 24px; padding: 24px 28px;
      display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 16px;
    }
    .total-giant { font-size: clamp(2rem, 4vw, 3rem); font-weight: 800; color: var(--accent-forest); }

    /* Hardware Comparison Cards */
    .tier-card {
      display: flex; flex-direction: column; justify-content: space-between; text-align: left;
      background: #FFFFFF; border: 1px solid rgba(167,185,165,0.65); border-radius: 14px;
      padding: 22px; cursor: pointer; font-family: inherit; color: var(--text-charcoal);
      box-shadow: 0 4px 20px rgba(26,26,26,0.035);
      transition: border-color 0.2s ease, background-color 0.2s ease;
    }
    .tier-card:hover { border-color: rgba(35,70,56,0.55); }
    .tier-card.active { border: 2px solid var(--accent-forest); background: #F1F6F2; }
    .tier-kicker { font-size: 12px; font-weight: 600; color: var(--text-slate); }
    .tier-title { font-size: 17px; font-weight: 800; margin-top: 4px; }
    .tier-price { font-size: 22px; font-weight: 800; color: var(--accent-forest); margin-top: 12px; }
    .tier-price span { font-size: 12px; font-weight: 500; color: var(--text-slate); font-family: 'Manrope', sans-serif; }
    .tier-specs { font-size: 12px; color: #475569; margin-top: 8px; }
    .tier-note { margin-top: 14px; padding-top: 10px; border-top: 1px solid rgba(167,185,165,0.35); font-size: 12px; color: #475569; }
    .tier-note.warn { color: var(--accent-espresso); font-weight: 600; }

    /* KPI Cards & Chart */
    .kpi-card { padding: 24px; }
    .kpi-label { font-size: 12px; font-weight: 600; color: var(--text-slate); }
    .kpi-val { font-size: clamp(1.6rem, 2.6vw, 2.3rem); font-weight: 800; color: var(--accent-forest); margin-top: 8px; }
    .kpi-sub { font-size: 12px; color: var(--text-slate); margin-top: 6px; }
    .chart-box { position: relative; height: 360px; margin-top: 16px; }

    @media print {
      header, .hero, .no-print { display: none !important; }
      .band { padding: 20px 0; border: none; background: #FFFFFF !important; }
      .reveal { opacity: 1 !important; transform: none !important; }
      .card { box-shadow: none; }
    }
  </style>
</head>
<body>
  <header class="no-print">
    <div class="nav-inner">
      <a href="#hero" class="brand">AE-1 | The Off-Grid Café</a>
      <nav class="nav-links">
        <a href="#sec-location">Environment</a>
        <a href="#sec-audit">Energy Audit</a>
        <a href="#sec-hardware">Hardware</a>
        <a href="#sec-dashboard">10-Year Model</a>
      </nav>
      <button class="btn" type="button" onclick="window.print()">Print / Save PDF</button>
    </div>
  </header>

  <!-- Section 1: 100vh Hero Header -->
  <section id="hero" class="hero no-print">
    <div class="wrap">
      <div class="hero-kicker">Architectural Renewable Engineering · Commercial Hospitality Feasibility</div>
      <h1>AE-1 | The Off-Grid Café</h1>
      <p>Simulate your café's renewable energy future. Real data. Real physics. Real financials.</p>
      <a href="#sec-location" class="hero-cta">Start Simulation ↓</a>
    </div>
  </section>

  <!-- Section 2: Location & Environment -->
  <section id="sec-location" class="band band-ivory">
    <div class="wrap reveal">
      <div class="step-kicker">Step 01 · Site &amp; Irradiance</div>
      <h2>Location &amp; Environment</h2>
      <p class="band-sub">Configure your café's city, Indian state coordinates, Peak Sun Hours, and commercial grid tariff.</p>

      <div class="card">
        <div class="grid-3">
          <div>
            <label for="cityInput">Café Location (City)</label>
            <div style="display:flex; gap:8px;">
              <input id="cityInput" type="text" />
              <button class="btn" id="fetchBtn" type="button">Fetch Solar Data</button>
            </div>
          </div>
          <div>
            <label for="pshInput">Peak Sun Hours (PSH / day)</label>
            <input id="pshInput" type="number" step="0.1" min="0" max="10" class="mono" />
          </div>
          <div>
            <label for="tariffInput">Grid Electricity Tariff (₹/kWh)</label>
            <input id="tariffInput" type="number" step="0.1" min="0" class="mono" />
          </div>
        </div>

        <p id="lookupStatus" style="font-size:12px; color:#234638; font-weight:600; margin-top:12px;"></p>

        <div class="grid-3" style="margin-top:20px; padding-top:20px; border-top:1px solid rgba(167,185,165,0.35);">
          <div>
            <label for="stateSelect">Indian State / UT</label>
            <select id="stateSelect"></select>
          </div>
          <div>
            <label for="latInput">Roof Latitude (°N)</label>
            <input id="latInput" type="number" step="0.0001" class="mono" />
          </div>
          <div>
            <label for="lngInput">Roof Longitude (°E)</label>
            <input id="lngInput" type="number" step="0.0001" class="mono" />
          </div>
        </div>
        <div style="margin-top:14px; font-size:13px;">
          <a id="gsaMapLink" href="#" target="_blank" rel="noopener noreferrer" style="color:#234638; font-weight:700; text-decoration:underline;">
            Open Global Solar Atlas Map for Exact Roof Coordinates →
          </a>
        </div>
      </div>
    </div>
  </section>

  <!-- Section 3: The Energy Audit (Equipment Cards) -->
  <section id="sec-audit" class="band band-stone">
    <div class="wrap reveal">
      <div class="step-kicker">Step 02 · Interactive Load Builder</div>
      <h2>The Energy Audit</h2>
      <p class="band-sub">Adjust quantity, rated power, and daily operating hours on each equipment card.</p>

      <div id="equipmentGrid" class="grid-3"></div>

      <div class="card total-banner">
        <div>
          <div style="font-size:13px; color:#64748B; font-weight:600;">Active Café Load Profile</div>
          <div style="font-size:18px; font-weight:800; margin-top:2px;">Total Daily Energy Demand</div>
        </div>
        <div id="totalDemandBig" class="total-giant mono">0.00 kWh</div>
      </div>
    </div>
  </section>

  <!-- Section 4: The Hardware Comparison Board -->
  <section id="sec-hardware" class="band band-ivory">
    <div class="wrap reveal">
      <div class="step-kicker">Step 03 · System Architecture</div>
      <h2>The Hardware Comparison Board</h2>
      <p class="band-sub">Click a solar module tier and battery backup chemistry to inspect their 10-year financial impact.</p>

      <div style="font-size:14px; font-weight:700; margin-bottom:12px;">Solar Tier (Select 1)</div>
      <div class="grid-2" id="panelBoard" style="margin-bottom:28px;">
        <button type="button" class="tier-card" data-panel="standard_430">
          <div>
            <div class="tier-kicker">Standard Tier</div>
            <div class="tier-title">430W Standard Mono</div>
            <div class="tier-price mono">₹20,000 <span>/ kWp</span></div>
          </div>
          <div class="tier-note">Larger footprint, highly cost-effective.</div>
        </button>
        <button type="button" class="tier-card" data-panel="perc_550">
          <div>
            <div class="tier-kicker">Premium Tier</div>
            <div class="tier-title">550W Premium PERC</div>
            <div class="tier-price mono">₹25,000 <span>/ kWp</span></div>
          </div>
          <div class="tier-note">Space-saving, maximum yield per square meter.</div>
        </button>
      </div>

      <div style="font-size:14px; font-weight:700; margin-bottom:12px;">Battery Tier (Select 1)</div>
      <div class="grid-3" id="batteryBoard" style="margin-bottom:28px;">
        <button type="button" class="tier-card" data-battery="none">
          <div>
            <div class="tier-kicker">Grid-Tied Only</div>
            <div class="tier-title">No Battery</div>
            <div class="tier-price mono">₹0</div>
            <div class="tier-specs mono">0% DoD · 0-year life</div>
          </div>
          <div class="tier-note">Shuts down during grid outages. Maximizes ROI.</div>
        </button>
        <button type="button" class="tier-card" data-battery="lead_acid">
          <div>
            <div class="tier-kicker">Value Backup (Lead-Acid)</div>
            <div class="tier-title">Tubular Lead-Acid</div>
            <div class="tier-price mono">₹8,000 <span>/ kWh</span></div>
            <div class="tier-specs mono">50% DoD · 5-year life</div>
          </div>
          <div class="tier-note warn">Cheap upfront, requires replacement in Year 6.</div>
        </button>
        <button type="button" class="tier-card" data-battery="lifepo4">
          <div>
            <div class="tier-kicker">Premium Backup (LiFePO4)</div>
            <div class="tier-title">LiFePO4 Lithium</div>
            <div class="tier-price mono">₹22,000 <span>/ kWh</span></div>
            <div class="tier-specs mono">90% DoD · 10-year life</div>
          </div>
          <div class="tier-note">High upfront cost, zero maintenance, lasts a decade.</div>
        </button>
      </div>

      <div class="card">
        <div style="display:flex; justify-content:space-between; align-items:baseline; margin-bottom:10px;">
          <label for="offsetSlider" style="font-size:15px; font-weight:700; margin:0;">Target Grid Offset %</label>
          <span id="offsetLabel" class="mono" style="font-size:24px; font-weight:800; color:#234638;">50%</span>
        </div>
        <input id="offsetSlider" type="range" min="20" max="100" step="5" style="height:auto; padding:0; border:none;" />
      </div>
    </div>
  </section>

  <!-- Section 5: The Investor Dashboard & 10-Year Model -->
  <section id="sec-dashboard" class="band band-stone" style="border-bottom:none;">
    <div class="wrap reveal">
      <div class="step-kicker">Step 04 · Feasibility &amp; 10-Year Cash Flow</div>
      <h2>The Investor Dashboard &amp; 10-Year Model</h2>
      <p id="reportSiteLine" class="band-sub"></p>

      <div class="grid-4" style="margin-bottom:24px;">
        <div class="card kpi-card">
          <div class="kpi-label">Required PV</div>
          <div id="kpiPv" class="kpi-val mono">0.00 kWp</div>
          <div id="kpiPanels" class="kpi-sub">0 panels</div>
        </div>
        <div class="card kpi-card">
          <div class="kpi-label">Battery Size</div>
          <div id="kpiBat" class="kpi-val mono" style="color:#1A1A1A;">0.00 kWh</div>
          <div id="kpiBatSub" class="kpi-sub">4-hr critical backup</div>
        </div>
        <div class="card kpi-card">
          <div class="kpi-label">Grid Offset</div>
          <div id="kpiOffset" class="kpi-val mono">50%</div>
          <div id="kpiSolarGen" class="kpi-sub">0.0 kWh/day solar</div>
        </div>
        <div class="card kpi-card">
          <div class="kpi-label">Annual Savings</div>
          <div id="kpiSavings" class="kpi-val mono">₹0</div>
          <div id="kpiPayback" class="kpi-sub">Payback: —</div>
        </div>
      </div>

      <div class="card">
        <div style="display:flex; justify-content:space-between; flex-wrap:wrap; gap:12px; align-items:baseline;">
          <div>
            <div style="font-size:16px; font-weight:800;">10-Year Cumulative Net Cash Flow (₹)</div>
            <div id="chartCaption" style="font-size:13px; color:#64748B; margin-top:2px;"></div>
          </div>
          <div id="capexLine" class="mono" style="font-size:13px; font-weight:700; color:#1A1A1A;"></div>
        </div>
        <div class="chart-box">
          <canvas id="cashflowChart"></canvas>
        </div>
      </div>
    </div>
  </section>

  <script>
    // =========================================================================
    // AE-1 | THE OFF-GRID CAFÉ SIMULATOR — COMPLETE SINGLE-FILE ENGINE
    // =========================================================================
    const STATE_PROFILES = ${serializedStates};
    const INITIAL_STATE = ${serializedState};

    const PANELS = {
      standard_430: { label: '430W Standard Mono', watt: 430, costPerKwp: 20000 },
      perc_550: { label: '550W Premium PERC', watt: 550, costPerKwp: 25000 }
    };

    const BATTERIES = {
      none: { label: 'No Battery (Grid-Tied)', dod: 0, costPerKwh: 0 },
      lead_acid: { label: 'Lead-Acid (50% DoD)', dod: 0.5, costPerKwh: 8000 },
      lifepo4: { label: 'LiFePO4 (90% DoD)', dod: 0.9, costPerKwh: 22000 }
    };

    const SYSTEM_EFFICIENCY = 0.80;    // 80% PV system performance ratio
    const OPERATING_DAYS = 350;        // Effective annual solar days
    const FLAT_INVERTER_INR = 100000;  // Flat commercial inverter/BOS allowance (₹1,00,000)

    let appState = JSON.parse(JSON.stringify(INITIAL_STATE));
    let cashflowChartInstance = null;

    function formatINR(val) {
      if (!Number.isFinite(val)) return '₹0';
      const r = Math.round(val);
      return (r < 0 ? '-' : '') + '₹' + Math.abs(r).toLocaleString('en-IN');
    }

    function formatINRCompact(val) {
      if (!Number.isFinite(val)) return '₹0';
      const abs = Math.abs(val);
      const sign = val < 0 ? '-' : '';
      if (abs >= 10000000) return sign + '₹' + (abs / 10000000).toFixed(2) + ' Cr';
      if (abs >= 100000) return sign + '₹' + (abs / 100000).toFixed(1) + ' L';
      return formatINR(val);
    }

    function setupScrollReveal() {
      const els = document.querySelectorAll('.reveal');
      if (!('IntersectionObserver' in window)) {
        els.forEach((el) => el.classList.add('visible'));
        return;
      }
      const io = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            io.unobserve(entry.target);
          }
        });
      }, { threshold: 0.08 });
      els.forEach((el) => io.observe(el));
    }

    function syncHardwareCards() {
      document.querySelectorAll('#panelBoard .tier-card').forEach((btn) => {
        btn.classList.toggle('active', btn.dataset.panel === appState.panelTierId);
      });
      document.querySelectorAll('#batteryBoard .tier-card').forEach((btn) => {
        btn.classList.toggle('active', btn.dataset.battery === appState.batteryTypeId);
      });
    }

    function renderEquipmentCards() {
      const grid = document.getElementById('equipmentGrid');
      grid.innerHTML = '';
      appState.appliances.forEach((item, idx) => {
        const kwh = item.enabled ? item.ratedKw * item.quantity * item.dailyHours * ((item.dutyCyclePct ?? 100) / 100) : 0;
        const card = document.createElement('div');
        card.className = 'eq-card';
        card.innerHTML =
          '<div>' +
            '<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;">' +
              '<div><div style="font-size:14px;font-weight:700;">' + item.name + '</div>' +
              '<div style="font-size:11px;color:' + (item.isCritical ? '#795A45' : '#64748B') + ';font-weight:600;margin-top:2px;">' +
                (item.isCritical ? 'Critical 4-hr backup' : 'Standard daytime load') +
              '</div></div>' +
            '</div>' +
            '<div class="eq-inputs">' +
              '<div><label style="font-size:11px;color:#64748B;">Qty</label><input type="number" min="0" step="1" class="mono" value="' + item.quantity + '" data-i="' + idx + '" data-k="quantity" /></div>' +
              '<div><label style="font-size:11px;color:#64748B;">kW</label><input type="number" min="0" step="0.05" class="mono" value="' + item.ratedKw + '" data-i="' + idx + '" data-k="ratedKw" /></div>' +
              '<div><label style="font-size:11px;color:#64748B;">Hrs</label><input type="number" min="0" max="24" step="0.5" class="mono" value="' + item.dailyHours + '" data-i="' + idx + '" data-k="dailyHours" /></div>' +
            '</div>' +
          '</div>' +
          '<div class="eq-foot">' +
            '<span style="font-size:12px;color:#64748B;">Daily Consumption</span>' +
            '<strong id="cardKwh-' + idx + '" class="mono" style="font-size:15px;color:#234638;">' + kwh.toFixed(2) + ' kWh</strong>' +
          '</div>';
        grid.appendChild(card);
      });

      grid.querySelectorAll('input').forEach((inp) => {
        inp.addEventListener('input', (e) => {
          const i = parseInt(e.target.dataset.i, 10);
          const k = e.target.dataset.k;
          appState.appliances[i][k] = Math.max(0, parseFloat(e.target.value) || 0);
          recalculate();
        });
      });
    }

    function recalculate() {
      // 1. Total Daily Load & 4-Hr Critical Load
      let totalLoad = 0;
      let critical4HrUsable = 0;
      appState.appliances.forEach((item, idx) => {
        const duty = (item.dutyCyclePct ?? 100) / 100;
        const kwh = item.enabled ? item.ratedKw * item.quantity * item.dailyHours * duty : 0;
        totalLoad += kwh;
        const el = document.getElementById('cardKwh-' + idx);
        if (el) el.textContent = kwh.toFixed(2) + ' kWh';
        if (item.enabled && item.isCritical) {
          critical4HrUsable += item.ratedKw * item.quantity * duty * Math.min(4, item.dailyHours);
        }
      });

      const psh = Math.max(0, appState.peakSunHours);
      const tariff = Math.max(0, appState.gridTariffInr);
      const offset = appState.offsetTargetPct;
      const panel = PANELS[appState.panelTierId];
      const battery = BATTERIES[appState.batteryTypeId];

      // 2. Required PV (kWp) = (Total Load × Offset %) / (PSH × 0.80)
      const dailySolarGen = totalLoad * (offset / 100);
      const requiredPv = psh > 0 && totalLoad > 0 ? dailySolarGen / (psh * SYSTEM_EFFICIENCY) : 0;
      const panelCount = requiredPv > 0 ? Math.ceil((requiredPv * 1000) / panel.watt) : 0;

      // 3. Battery Sizing (4 hours backup / DoD)
      const batteryNominal = battery.dod > 0 && critical4HrUsable > 0 ? critical4HrUsable / battery.dod : 0;

      // 4. CAPEX (PV + Battery + Flat ₹1,00,000 Inverter) & Annual Savings
      const totalCapex =
        (requiredPv * panel.costPerKwp) +
        (batteryNominal * battery.costPerKwh) +
        (requiredPv > 0 || batteryNominal > 0 ? FLAT_INVERTER_INR : 0);
      const annualSavings = dailySolarGen * OPERATING_DAYS * tariff;
      const paybackYears = annualSavings > 0 ? totalCapex / annualSavings : null;

      // =======================================================================
      // 5. 10-YEAR CUMULATIVE CASH FLOW LOOP (YEAR 0 TO YEAR 10)
      // =======================================================================
      const labels = ['Year 0'];
      const cashFlowData = [Math.round(-totalCapex)];
      let cumulative = -totalCapex;
      let year6ReplacementCost = 0;

      for (let year = 1; year <= 10; year++) {
        cumulative += annualSavings;

        // Year 6 Battery Replacement Penalty (Lead-Acid only)
        if (appState.batteryTypeId === 'lead_acid' && year === 6 && batteryNominal > 0) {
          year6ReplacementCost = batteryNominal * BATTERIES.lead_acid.costPerKwh;
          cumulative -= year6ReplacementCost;
        }

        labels.push('Year ' + year);
        cashFlowData.push(Math.round(cumulative));
      }

      // Update UI Readouts
      document.getElementById('offsetLabel').textContent = offset + '%';
      document.getElementById('totalDemandBig').textContent = totalLoad.toFixed(2) + ' kWh / day';
      document.getElementById('kpiPv').textContent = requiredPv.toFixed(2) + ' kWp';
      document.getElementById('kpiPanels').textContent = panelCount + ' × ' + panel.label;
      document.getElementById('kpiBat').textContent = batteryNominal.toFixed(2) + ' kWh';
      document.getElementById('kpiBatSub').textContent = batteryNominal > 0 ? battery.label : 'Grid-tied · no storage';
      document.getElementById('kpiOffset').textContent = offset + '%';
      document.getElementById('kpiSolarGen').textContent = dailySolarGen.toFixed(1) + ' kWh/day solar yield';
      document.getElementById('kpiSavings').textContent = formatINR(annualSavings);
      document.getElementById('kpiPayback').textContent = 'Payback: ' + (paybackYears ? paybackYears.toFixed(1) + ' yrs' : '—');
      document.getElementById('capexLine').textContent = 'Initial CAPEX: ' + formatINR(totalCapex);

      const stProfile = STATE_PROFILES.find((s) => s.code === appState.stateCode) || STATE_PROFILES[0];
      const lat = Number(appState.latitude).toFixed(4);
      const lng = Number(appState.longitude).toFixed(4);
      document.getElementById('gsaMapLink').href =
        'https://globalsolaratlas.info/map?c=' + lat + ',' + lng + ',11&s=' + lat + ',' + lng + '&m=site';
      document.getElementById('reportSiteLine').textContent =
        (appState.cityName || stProfile.defaultCity) + ', ' + stProfile.name + ' · ' + psh.toFixed(1) + ' PSH · ₹' + tariff.toFixed(2) + '/kWh';
      document.getElementById('chartCaption').textContent =
        year6ReplacementCost > 0
          ? 'Includes Year 6 Lead-Acid replacement dip (-' + formatINR(year6ReplacementCost) + '). Bold ₹0 axis marks break-even.'
          : 'Zero battery replacement penalties across 10 years. Bold ₹0 axis marks break-even.';

      renderChart(labels, cashFlowData, year6ReplacementCost);
    }

    function renderChart(labels, dataPoints, year6ReplacementCost) {
      const ctx = document.getElementById('cashflowChart').getContext('2d');

      // Destroy previous Chart instance to avoid overlapping hover glitches
      if (cashflowChartInstance) {
        cashflowChartInstance.destroy();
        cashflowChartInstance = null;
      }

      cashflowChartInstance = new Chart(ctx, {
        type: 'line',
        data: {
          labels: labels,
          datasets: [{
            label: 'Cumulative Net Cash Flow (₹)',
            data: dataPoints,
            borderColor: '#234638',
            borderWidth: 2.5,
            tension: 0.4,
            fill: {
              target: 'origin',
              above: 'rgba(35, 70, 56, 0.14)',
              below: 'rgba(121, 90, 69, 0.14)'
            },
            pointRadius: dataPoints.map((_, idx) => (idx === 6 && year6ReplacementCost > 0 ? 6 : 3.5)),
            pointBackgroundColor: dataPoints.map((val, idx) =>
              idx === 6 && year6ReplacementCost > 0 ? '#795A45' : (val >= 0 ? '#234638' : '#795A45')
            ),
            pointBorderColor: '#FFFFFF',
            pointBorderWidth: 1.5
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          interaction: { mode: 'index', intersect: false },
          plugins: {
            legend: { display: false },
            tooltip: {
              backgroundColor: '#1A1A1A',
              padding: 10,
              callbacks: {
                label: (c) => 'Net Cash Flow: ' + formatINR(c.raw),
                afterLabel: (c) => (c.dataIndex === 6 && year6ReplacementCost > 0 ? 'Year 6 Lead-Acid Replacement: -' + formatINR(year6ReplacementCost) : '')
              }
            }
          },
          scales: {
            x: { grid: { display: false } },
            y: {
              grid: {
                color: (c) => (c.tick && c.tick.value === 0 ? '#1A1A1A' : 'rgba(167,185,165,0.28)'),
                lineWidth: (c) => (c.tick && c.tick.value === 0 ? 2 : 1)
              },
              ticks: { callback: (v) => formatINRCompact(v) }
            }
          }
        }
      });
    }

    function init() {
      const stateSelect = document.getElementById('stateSelect');
      STATE_PROFILES.forEach((st) => {
        const opt = document.createElement('option');
        opt.value = st.code;
        opt.textContent = st.name + ' (' + st.defaultCity + ')';
        stateSelect.appendChild(opt);
      });

      stateSelect.value = appState.stateCode;
      document.getElementById('cityInput').value = appState.cityName;
      document.getElementById('latInput').value = appState.latitude;
      document.getElementById('lngInput').value = appState.longitude;
      document.getElementById('pshInput').value = appState.peakSunHours;
      document.getElementById('tariffInput').value = appState.gridTariffInr;
      document.getElementById('offsetSlider').value = appState.offsetTargetPct;

      document.querySelectorAll('#panelBoard .tier-card').forEach((btn) => {
        btn.addEventListener('click', () => {
          appState.panelTierId = btn.dataset.panel;
          syncHardwareCards();
          recalculate();
        });
      });

      document.querySelectorAll('#batteryBoard .tier-card').forEach((btn) => {
        btn.addEventListener('click', () => {
          appState.batteryTypeId = btn.dataset.battery;
          syncHardwareCards();
          recalculate();
        });
      });

      stateSelect.addEventListener('change', (e) => {
        const found = STATE_PROFILES.find((s) => s.code === e.target.value);
        if (!found) return;
        appState.stateCode = found.code;
        appState.cityName = found.defaultCity;
        appState.latitude = found.latitude;
        appState.longitude = found.longitude;
        appState.peakSunHours = found.peakSunHours;
        document.getElementById('cityInput').value = found.defaultCity;
        document.getElementById('latInput').value = found.latitude;
        document.getElementById('lngInput').value = found.longitude;
        document.getElementById('pshInput').value = found.peakSunHours;
        recalculate();
      });

      document.getElementById('fetchBtn').addEventListener('click', () => {
        const btn = document.getElementById('fetchBtn');
        const status = document.getElementById('lookupStatus');
        const q = document.getElementById('cityInput').value.trim().toLowerCase();
        btn.disabled = true;
        btn.textContent = 'Fetching...';
        status.textContent = 'Fetching regional solar irradiance profile...';
        setTimeout(() => {
          btn.disabled = false;
          btn.textContent = 'Fetch Solar Data';
          const match = STATE_PROFILES.find((s) => s.defaultCity.toLowerCase() === q || s.name.toLowerCase().includes(q));
          if (match) {
            appState.stateCode = match.code;
            appState.cityName = match.defaultCity;
            appState.latitude = match.latitude;
            appState.longitude = match.longitude;
            appState.peakSunHours = match.peakSunHours;
            stateSelect.value = match.code;
            document.getElementById('latInput').value = match.latitude;
            document.getElementById('lngInput').value = match.longitude;
            document.getElementById('pshInput').value = match.peakSunHours;
            status.textContent = 'Loaded ' + match.name + ' irradiance (' + match.peakSunHours + ' PSH).';
          } else {
            status.textContent = 'City not in regional index — preserving manual PSH.';
          }
          recalculate();
        }, 1000);
      });

      ['cityInput', 'latInput', 'lngInput', 'pshInput', 'tariffInput', 'offsetSlider'].forEach((id) => {
        document.getElementById(id).addEventListener('input', () => {
          appState.cityName = document.getElementById('cityInput').value;
          appState.latitude = parseFloat(document.getElementById('latInput').value) || 0;
          appState.longitude = parseFloat(document.getElementById('lngInput').value) || 0;
          appState.peakSunHours = Math.max(0, parseFloat(document.getElementById('pshInput').value) || 0);
          appState.gridTariffInr = Math.max(0, parseFloat(document.getElementById('tariffInput').value) || 0);
          appState.offsetTargetPct = parseFloat(document.getElementById('offsetSlider').value) || 50;
          recalculate();
        });
      });

      setupScrollReveal();
      syncHardwareCards();
      renderEquipmentCards();
      recalculate();
    }

    window.addEventListener('DOMContentLoaded', init);
  </script>
</body>
</html>`;
}

export function triggerStandaloneHtmlDownload(state: StandaloneExportState): void {
  const html = buildStandaloneSimulatorHtml(state);
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  const safeCity = (state.cityName || 'cafe')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
  anchor.href = url;
  anchor.download = `AE-1-Cafe-Solar-Simulator-${safeCity || 'report'}.html`;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}
