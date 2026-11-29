import {
  ApplianceItem,
  BATTERY_TIERS,
  BatteryTypeId,
  PANEL_TIERS,
  PanelTierId,
} from '../data/solarAtlasData';

export interface SimulationInput {
  appliances: ApplianceItem[];
  peakSunHours: number;
  gridTariffInr: number;
  panelTierId: PanelTierId;
  batteryTypeId: BatteryTypeId;
  offsetTargetPct: number;
}

export interface YearlyCostPoint {
  year: number;
  cumulativeGridOnlyInr: number;
  cumulativeSolarSystemInr: number;
  cumulativeOperationalSavingsInr: number;
  cumulativeCapitalInvestedInr: number;
  netCumulativePositionInr: number;
  batteryReplacementEvent: boolean;
}

export interface SimulationResult {
  // Energy audit totals
  totalDailyLoadKwh: number;
  criticalDailyLoadKwh: number;
  nonCriticalDailyLoadKwh: number;
  activeApplianceCount: number;

  // Solar PV sizing
  effectiveOffsetPct: number;
  dailySolarGenKwh: number;
  dailyResidualGridKwh: number;
  requiredPvKwp: number;
  panelCount: number;
  installedPvKwp: number;
  estimatedRoofSqFt: number;

  // Battery & Inverter sizing
  batteryUsable4HrKwh: number;
  batteryNominalKwh: number;
  inverterKw: number;

  // Financials (INR)
  panelCapexInr: number;
  batteryCapexInr: number;
  inverterBosInr: number;
  totalCapexInr: number;
  annualSavingsInr: number;
  simplePaybackYears: number | null;

  // 10-Year Lifecycle Comparison
  batteryReplacements10Yr: number;
  batteryReplacementCost10YrInr: number;
  tenYearGridOnlyCostInr: number;
  tenYearResidualGridCostInr: number;
  tenYearSolarTotalCostInr: number;
  tenYearNetSavingsInr: number;
  yearlyCashflow: YearlyCostPoint[];

  // Sustainability (CEA India grid factor: 0.82 kg CO2 / kWh)
  annualSolarKwh: number;
  totalAnnualGridCo2Tonnes: number;
  annualCo2SavedTonnes: number;
  tenYearCo2SavedTonnes: number;
  equivalentTrees: number;
}

/**
 * Standard renewable engineering constants for commercial rooftop PV in India.
 */
export const SYSTEM_EFFICIENCY_PR = 0.8; // 80% performance ratio (inverter, thermal, cabling, soiling)
export const OPERATING_DAYS_PER_YEAR = 350; // Effective annual solar operating days
export const BACKUP_AUTONOMY_HOURS = 4; // 4-hour critical café outage backup
export const INVERTER_SAFETY_MARGIN = 1.2; // +20% safety headroom over array peak kW
export const INVERTER_BOS_FLAT_COST_INR = 100000; // Flat commercial inverter & Balance-of-System cost (₹1,00,000)
export const INDIA_GRID_CO2_KG_PER_KWH = 0.82; // CEA India baseline grid emission factor
export const CO2_KG_PER_MATURE_TREE_YEAR = 21; // Annual CO2 sequestration per mature tree

/**
 * Computes daily consumption (kWh) for a single appliance row:
 * Daily kWh = Rated Power (kW) × Quantity × Daily Hours × (Duty Cycle % / 100)
 */
export function calculateApplianceDailyKwh(item: ApplianceItem): number {
  if (!item.enabled) return 0;
  const kw = Math.max(0, Number.isFinite(item.ratedKw) ? item.ratedKw : 0);
  const qty = Math.max(0, Number.isFinite(item.quantity) ? item.quantity : 0);
  const hrs = Math.min(24, Math.max(0, Number.isFinite(item.dailyHours) ? item.dailyHours : 0));
  const duty = Math.min(100, Math.max(0, Number.isFinite(item.dutyCyclePct) ? item.dutyCyclePct : 0)) / 100;
  return kw * qty * hrs * duty;
}

/**
 * Core deterministic engineering & financial calculation engine.
 * Handles edge cases (0 PSH, 0 load, 0 tariff, no battery) safely without NaN or Infinity.
 */
export function runSolarSimulation(input: SimulationInput): SimulationResult {
  const safePsh = Math.max(0, Number.isFinite(input.peakSunHours) ? input.peakSunHours : 0);
  const safeTariff = Math.max(0, Number.isFinite(input.gridTariffInr) ? input.gridTariffInr : 0);
  const safeOffsetPct = Math.min(100, Math.max(0, Number.isFinite(input.offsetTargetPct) ? input.offsetTargetPct : 0));

  const panelTier = PANEL_TIERS[input.panelTierId];
  const batteryTier = BATTERY_TIERS[input.batteryTypeId];

  // 1. Total Load & Critical Load Breakdown
  let totalDailyLoadKwh = 0;
  let criticalDailyLoadKwh = 0;
  let batteryUsable4HrKwh = 0;
  let activeApplianceCount = 0;

  for (const item of input.appliances) {
    const dailyKwh = calculateApplianceDailyKwh(item);
    if (item.enabled && dailyKwh > 0) {
      activeApplianceCount += 1;
      totalDailyLoadKwh += dailyKwh;

      if (item.isCritical) {
        criticalDailyLoadKwh += dailyKwh;
        // 4-hour critical outage energy: kW × Qty × Duty × min(4 hrs, Daily Operating Hours)
        const kw = Math.max(0, item.ratedKw);
        const qty = Math.max(0, item.quantity);
        const duty = Math.min(100, Math.max(0, item.dutyCyclePct)) / 100;
        const outageWindowHrs = Math.min(BACKUP_AUTONOMY_HOURS, Math.max(0, item.dailyHours));
        batteryUsable4HrKwh += kw * qty * duty * outageWindowHrs;
      }
    }
  }

  const nonCriticalDailyLoadKwh = Math.max(0, totalDailyLoadKwh - criticalDailyLoadKwh);

  // 2. Required PV (kWp) = (Total Load × Offset Target %) / (PSH × 0.80 System Efficiency)
  const effectiveOffsetPct = totalDailyLoadKwh > 0 && safePsh > 0 ? safeOffsetPct : 0;
  const dailySolarGenKwh = totalDailyLoadKwh * (effectiveOffsetPct / 100);
  const dailyResidualGridKwh = Math.max(0, totalDailyLoadKwh - dailySolarGenKwh);

  const requiredPvKwp =
    safePsh > 0 && totalDailyLoadKwh > 0
      ? dailySolarGenKwh / (safePsh * SYSTEM_EFFICIENCY_PR)
      : 0;

  // 3. Number of Panels = ceil((Required PV × 1000) / Selected Panel Wattage)
  const panelCount =
    requiredPvKwp > 0 ? Math.ceil((requiredPvKwp * 1000) / panelTier.wattage) : 0;
  const installedPvKwp = (panelCount * panelTier.wattage) / 1000;
  const estimatedRoofSqFt = Math.round(panelCount * panelTier.areaPerPanelSqFt * 1.15); // +15% service walkways

  // 4. Battery Sizing (4-Hour Critical Backup adjusted for usable DoD)
  const batteryNominalKwh =
    batteryTier.dod > 0 && batteryUsable4HrKwh > 0
      ? batteryUsable4HrKwh / batteryTier.dod
      : 0;

  // 5. Inverter Sizing = Peak kW of solar array + 20% safety margin
  const inverterKw = requiredPvKwp > 0 ? requiredPvKwp * INVERTER_SAFETY_MARGIN : 0;

  // 6. Financials & 10-Year Lifecycle Costing
  const panelCapexInr = requiredPvKwp * panelTier.costPerKwpInr;
  const batteryCapexInr = batteryNominalKwh * batteryTier.costPerKwhInr;
  const inverterBosInr = requiredPvKwp > 0 || batteryNominalKwh > 0 ? INVERTER_BOS_FLAT_COST_INR : 0;
  const totalCapexInr = panelCapexInr + batteryCapexInr + inverterBosInr;

  // Annual Savings = Daily Solar Generation × 350 days × Grid Tariff
  const annualSolarKwh = dailySolarGenKwh * OPERATING_DAYS_PER_YEAR;
  const annualSavingsInr = annualSolarKwh * safeTariff;

  // Simple Payback = CAPEX / Annual Savings
  const simplePaybackYears =
    annualSavingsInr > 0 && totalCapexInr > 0 ? totalCapexInr / annualSavingsInr : null;

  // 10-Year Cost Comparison (including battery lifecycle replacements)
  const annualGridOnlyCostInr = totalDailyLoadKwh * OPERATING_DAYS_PER_YEAR * safeTariff;
  const annualResidualGridCostInr = dailyResidualGridKwh * OPERATING_DAYS_PER_YEAR * safeTariff;

  const batteryReplacements10Yr =
    batteryNominalKwh > 0 ? batteryTier.replacementsIn10Years : 0;
  const batteryReplacementCost10YrInr = batteryReplacements10Yr * batteryCapexInr;

  const tenYearGridOnlyCostInr = annualGridOnlyCostInr * 10;
  const tenYearResidualGridCostInr = annualResidualGridCostInr * 10;
  const tenYearSolarTotalCostInr =
    totalCapexInr + tenYearResidualGridCostInr + batteryReplacementCost10YrInr;
  const tenYearNetSavingsInr = tenYearGridOnlyCostInr - tenYearSolarTotalCostInr;

  // =========================================================================
  // 10-YEAR LIFECYCLE CASH FLOW MODEL (YEAR 0 TO YEAR 10)
  // =========================================================================
  // Year 0 begins at -CAPEX (initial PV + Battery + Inverter/BOS investment).
  // Years 1..10 accumulate annual utility savings.
  // Year 6 triggers a one-time replacement dip ONLY when Lead-Acid is selected:
  //   Replacement Cost = Required_Nominal_Battery_kWh × LeadAcid_Cost_Per_kWh
  const yearlyCashflow: YearlyCostPoint[] = [];
  let cumulativeSolar = totalCapexInr;
  let cumulativeGrid = 0;
  let cumulativeCapitalInvested = totalCapexInr;
  let cumulativeOperationalSavings = 0;
  let runningNetCashFlow = -totalCapexInr;

  yearlyCashflow.push({
    year: 0,
    cumulativeGridOnlyInr: 0,
    cumulativeSolarSystemInr: Math.round(cumulativeSolar),
    cumulativeOperationalSavingsInr: 0,
    cumulativeCapitalInvestedInr: Math.round(cumulativeCapitalInvested),
    netCumulativePositionInr: Math.round(runningNetCashFlow),
    batteryReplacementEvent: false,
  });

  for (let yr = 1; yr <= 10; yr += 1) {
    cumulativeGrid += annualGridOnlyCostInr;
    cumulativeOperationalSavings += annualSavingsInr;
    runningNetCashFlow += annualSavingsInr;

    // Year 6 Battery Replacement Event: applies strictly to Tubular Lead-Acid
    const isReplacementYear =
      input.batteryTypeId === 'lead_acid' &&
      batteryNominalKwh > 0 &&
      batteryTier.replacementYears.includes(yr);
    const replacementCost = isReplacementYear ? batteryNominalKwh * batteryTier.costPerKwhInr : 0;

    if (isReplacementYear) {
      runningNetCashFlow -= replacementCost;
      cumulativeCapitalInvested += replacementCost;
    }

    cumulativeSolar += annualResidualGridCostInr + replacementCost;

    yearlyCashflow.push({
      year: yr,
      cumulativeGridOnlyInr: Math.round(cumulativeGrid),
      cumulativeSolarSystemInr: Math.round(cumulativeSolar),
      cumulativeOperationalSavingsInr: Math.round(cumulativeOperationalSavings),
      cumulativeCapitalInvestedInr: Math.round(cumulativeCapitalInvested),
      netCumulativePositionInr: Math.round(runningNetCashFlow),
      batteryReplacementEvent: isReplacementYear,
    });
  }

  // 7. Sustainability & Carbon Impact
  const totalAnnualGridKwh = totalDailyLoadKwh * OPERATING_DAYS_PER_YEAR;
  const totalAnnualGridCo2Tonnes = (totalAnnualGridKwh * INDIA_GRID_CO2_KG_PER_KWH) / 1000;
  const annualCo2SavedKg = annualSolarKwh * INDIA_GRID_CO2_KG_PER_KWH;
  const annualCo2SavedTonnes = annualCo2SavedKg / 1000;
  const tenYearCo2SavedTonnes = annualCo2SavedTonnes * 10;
  const equivalentTrees = Math.round(annualCo2SavedKg / CO2_KG_PER_MATURE_TREE_YEAR);

  return {
    totalDailyLoadKwh,
    criticalDailyLoadKwh,
    nonCriticalDailyLoadKwh,
    activeApplianceCount,
    effectiveOffsetPct,
    dailySolarGenKwh,
    dailyResidualGridKwh,
    requiredPvKwp,
    panelCount,
    installedPvKwp,
    estimatedRoofSqFt,
    batteryUsable4HrKwh,
    batteryNominalKwh,
    inverterKw,
    panelCapexInr,
    batteryCapexInr,
    inverterBosInr,
    totalCapexInr,
    annualSavingsInr,
    simplePaybackYears,
    batteryReplacements10Yr,
    batteryReplacementCost10YrInr,
    tenYearGridOnlyCostInr,
    tenYearResidualGridCostInr,
    tenYearSolarTotalCostInr,
    tenYearNetSavingsInr,
    yearlyCashflow,
    annualSolarKwh,
    totalAnnualGridCo2Tonnes,
    annualCo2SavedTonnes,
    tenYearCo2SavedTonnes,
    equivalentTrees,
  };
}

export function formatInr(amount: number): string {
  if (!Number.isFinite(amount)) return '₹0';
  const rounded = Math.round(amount);
  const sign = rounded < 0 ? '-' : '';
  return `${sign}₹${Math.abs(rounded).toLocaleString('en-IN')}`;
}

export function formatInrCompact(amount: number): string {
  if (!Number.isFinite(amount)) return '₹0';
  const abs = Math.abs(amount);
  const sign = amount < 0 ? '-' : '';
  if (abs >= 10000000) {
    return `${sign}₹${(abs / 10000000).toFixed(2)} Cr`;
  }
  if (abs >= 100000) {
    return `${sign}₹${(abs / 100000).toFixed(2)} L`;
  }
  return formatInr(amount);
}
