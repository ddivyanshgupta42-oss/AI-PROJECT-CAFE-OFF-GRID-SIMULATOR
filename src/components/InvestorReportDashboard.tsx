import { useState } from 'react';
import { Check, Copy, ExternalLink, MapPin } from 'lucide-react';
import {
  ApplianceItem,
  BATTERY_TIERS,
  BatteryTypeId,
  buildGlobalSolarAtlasDetailUrl,
  buildGlobalSolarAtlasMapUrl,
  computeOptimalTiltFromLatitude,
  PANEL_TIERS,
  PanelTierId,
  StateSolarProfile,
} from '../data/solarAtlasData';
import {
  calculateApplianceDailyKwh,
  formatInr,
  SimulationResult,
} from '../utils/solarEngine';
import { CostComparisonChart } from './CostComparisonChart';
import { SavingsVsInvestmentChart } from './SavingsVsInvestmentChart';
import { Co2Gauge } from './Co2Gauge';
import { RevealSection } from './RevealSection';

interface InvestorReportDashboardProps {
  selectedState: StateSolarProfile;
  cityName: string;
  latitude: number;
  longitude: number;
  peakSunHours: number;
  gridTariffInr: number;
  panelTierId: PanelTierId;
  batteryTypeId: BatteryTypeId;
  appliances: ApplianceItem[];
  result: SimulationResult;
}

export function InvestorReportDashboard({
  selectedState,
  cityName,
  latitude,
  longitude,
  peakSunHours,
  gridTariffInr,
  panelTierId,
  batteryTypeId,
  appliances,
  result,
}: InvestorReportDashboardProps) {
  const [copiedAtlasUrl, setCopiedAtlasUrl] = useState(false);

  const panelTier = PANEL_TIERS[panelTierId];
  const batteryTier = BATTERY_TIERS[batteryTypeId];
  const gsaMapUrl = buildGlobalSolarAtlasMapUrl(latitude, longitude);
  const gsaDetailUrl = buildGlobalSolarAtlasDetailUrl(latitude, longitude);
  const optimalTilt = computeOptimalTiltFromLatitude(latitude);
  const formattedCoords = `${latitude.toFixed(4)}° N, ${longitude.toFixed(4)}° E`;
  const displayCity = cityName.trim() || selectedState.defaultCity;
  const year10NetCashFlow =
    result.yearlyCashflow[result.yearlyCashflow.length - 1]?.netCumulativePositionInr ?? 0;

  const handleCopyAtlasLink = async () => {
    try {
      await navigator.clipboard.writeText(gsaMapUrl);
      setCopiedAtlasUrl(true);
      setTimeout(() => setCopiedAtlasUrl(false), 1800);
    } catch {
      setCopiedAtlasUrl(false);
    }
  };

  return (
    <section
      id="investor-dashboard"
      aria-label="Investor Dashboard and 10-Year Model"
      className="print-report-container scroll-mt-16 bg-[#F8F9FA] py-20 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <RevealSection>
          {/* Section Header */}
          <div className="mb-10 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold text-[#234638]">
                Step 04 · Feasibility Dossier &amp; Financial Projection
              </p>
              <h2 className="mt-2 text-balance text-3xl font-extrabold tracking-tight text-[#1A1A1A] sm:text-4xl">
                Investor Dashboard &amp; 10-Year Model
              </h2>
              <div className="mt-2.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm text-[#64748B]">
                <span className="font-semibold text-[#1A1A1A]">
                  {displayCity}, {selectedState.name}
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">{peakSunHours.toFixed(1)} PSH</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">₹{gridTariffInr.toFixed(2)}/kWh</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">
                  {result.totalDailyLoadKwh.toFixed(1)} kWh/day demand
                </span>
              </div>
            </div>
          </div>

          {/* Top Row: 4 Massive KPI Cards */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="ae-card rounded-2xl p-6">
              <div className="text-xs font-semibold text-[#64748B]">Required PV Capacity</div>
              <div className="mt-2 font-mono text-3xl font-extrabold tracking-tight tabular-nums text-[#234638] sm:text-4xl">
                {result.requiredPvKwp.toFixed(2)}
                <span className="ml-1.5 font-sans text-sm font-semibold text-[#64748B]">kWp</span>
              </div>
              <div className="mt-2 text-xs text-[#64748B]">
                <span className="font-mono font-semibold tabular-nums text-[#1A1A1A]">
                  {result.panelCount}
                </span>{' '}
                panels · ~{result.estimatedRoofSqFt.toLocaleString('en-IN')} sq.ft
              </div>
            </div>

            <div className="ae-card rounded-2xl p-6">
              <div className="text-xs font-semibold text-[#64748B]">Battery Bank Size</div>
              <div className="mt-2 font-mono text-3xl font-extrabold tracking-tight tabular-nums text-[#1A1A1A] sm:text-4xl">
                {result.batteryNominalKwh.toFixed(2)}
                <span className="ml-1.5 font-sans text-sm font-semibold text-[#64748B]">kWh</span>
              </div>
              <div className="mt-2 text-xs text-[#64748B]">
                {result.batteryNominalKwh > 0
                  ? `${batteryTier.shortLabel} · ${result.batteryUsable4HrKwh.toFixed(2)} kWh usable`
                  : 'Grid-tied · no battery backup'}
              </div>
            </div>

            <div className="ae-card rounded-2xl p-6">
              <div className="text-xs font-semibold text-[#64748B]">Grid Offset</div>
              <div className="mt-2 font-mono text-3xl font-extrabold tracking-tight tabular-nums text-[#234638] sm:text-4xl">
                {result.effectiveOffsetPct}
                <span className="ml-1 font-sans text-lg font-bold text-[#64748B]">%</span>
              </div>
              <div className="mt-2 font-mono text-xs tabular-nums text-[#64748B]">
                {result.dailySolarGenKwh.toFixed(1)} kWh/day clean yield
              </div>
            </div>

            <div className="ae-card rounded-2xl p-6">
              <div className="text-xs font-semibold text-[#64748B]">Annual Savings</div>
              <div className="mt-2 font-mono text-3xl font-extrabold tracking-tight tabular-nums text-[#234638] sm:text-4xl">
                {formatInr(result.annualSavingsInr)}
              </div>
              <div className="mt-2 text-xs text-[#64748B]">
                Simple payback:{' '}
                <strong className="font-mono font-semibold tabular-nums text-[#1A1A1A]">
                  {result.simplePaybackYears !== null
                    ? `${result.simplePaybackYears.toFixed(1)} yrs`
                    : '—'}
                </strong>
              </div>
            </div>
          </div>

          {/* Primary Grand Finale Chart: Full-Width Chart.js 10-Year Cumulative Net Cash Flow */}
          <div className="ae-card mt-6 rounded-2xl p-6 sm:p-8">
            <CostComparisonChart
              tenYearGridOnlyCostInr={result.tenYearGridOnlyCostInr}
              tenYearSolarTotalCostInr={result.tenYearSolarTotalCostInr}
              totalCapexInr={result.totalCapexInr}
              tenYearResidualGridCostInr={result.tenYearResidualGridCostInr}
              batteryReplacementCost10YrInr={result.batteryReplacementCost10YrInr}
              yearlyCashflow={result.yearlyCashflow}
            />
          </div>

          {/* Detailed Investor Breakdown + Global Solar Atlas + Recharts Visuals */}
          <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Left Column: Financial Snapshot, Global Solar Atlas Report, System Architecture */}
            <div className="space-y-6 lg:col-span-6">
              <div className="ae-card print-break-avoid rounded-2xl p-6 sm:p-7">
                <h3 className="mb-4 text-base font-bold text-[#1A1A1A]">
                  Financial &amp; Lifecycle Breakdown
                </h3>

                <dl className="divide-y divide-[#A7B9A5]/30 text-sm">
                  <div className="flex items-baseline justify-between py-2.5">
                    <dt className="text-[#475569]">
                      Initial System CAPEX (Year 0)
                      <span className="block text-xs text-[#64748B]">
                        PV {formatInr(result.panelCapexInr)} · Storage {formatInr(result.batteryCapexInr)} · Inverter/BOS {formatInr(result.inverterBosInr)}
                      </span>
                    </dt>
                    <dd className="shrink-0 pl-4 font-mono text-base font-extrabold tabular-nums text-[#1A1A1A]">
                      {formatInr(result.totalCapexInr)}
                    </dd>
                  </div>

                  <div className="flex items-baseline justify-between py-2.5">
                    <dt className="text-[#475569]">Simple Payback Period</dt>
                    <dd className="shrink-0 pl-4 font-mono text-base font-extrabold tabular-nums text-[#234638]">
                      {result.simplePaybackYears !== null
                        ? `${result.simplePaybackYears.toFixed(1)} years`
                        : '—'}
                    </dd>
                  </div>

                  <div className="flex items-baseline justify-between py-2.5">
                    <dt className="text-[#475569]">
                      Year 6 Battery Replacement
                      <span className="block text-xs text-[#64748B]">
                        {result.batteryReplacements10Yr > 0
                          ? `1 bank replacement in Year 6 (Tubular Lead-Acid)`
                          : batteryTypeId === 'lifepo4'
                            ? 'Zero replacements · 10+ year LiFePO4 lifespan'
                            : 'No battery bank configured'}
                      </span>
                    </dt>
                    <dd
                      className={`shrink-0 pl-4 font-mono text-sm font-bold tabular-nums ${
                        result.batteryReplacementCost10YrInr > 0 ? 'text-[#795A45]' : 'text-[#1A1A1A]'
                      }`}
                    >
                      {formatInr(result.batteryReplacementCost10YrInr)}
                    </dd>
                  </div>

                  <div className="flex items-baseline justify-between py-3">
                    <dt className="font-bold text-[#1A1A1A]">Year 10 Cumulative Net Cash Flow</dt>
                    <dd
                      className={`shrink-0 pl-4 font-mono text-lg font-extrabold tabular-nums ${
                        year10NetCashFlow >= 0 ? 'text-[#234638]' : 'text-[#795A45]'
                      }`}
                    >
                      {year10NetCashFlow >= 0 ? '+' : ''}
                      {formatInr(year10NetCashFlow)}
                    </dd>
                  </div>
                </dl>

                {/* System Architecture Summary */}
                <div className="mt-5 border-t border-[#A7B9A5]/35 pt-5">
                  <h4 className="mb-2 text-xs font-bold text-[#1A1A1A]">
                    System Architecture Summary
                  </h4>
                  {result.totalDailyLoadKwh <= 0 || peakSunHours <= 0 ? (
                    <p className="text-xs leading-relaxed text-[#795A45]">
                      Add at least one active café appliance and a Peak Sun Hours value above 0 to size the PV array, inverter, and battery architecture.
                    </p>
                  ) : (
                    <p className="text-xs leading-relaxed text-[#475569]">
                      Deploys{' '}
                      <strong className="font-semibold text-[#1A1A1A]">
                        {result.panelCount} × {panelTier.shortLabel}
                      </strong>{' '}
                      modules ({result.installedPvKwp.toFixed(2)} kWp DC, ~
                      {result.estimatedRoofSqFt.toLocaleString('en-IN')} sq.ft) with a{' '}
                      <strong className="font-semibold text-[#1A1A1A]">
                        {result.inverterKw.toFixed(1)} kW {batteryTypeId === 'none' ? 'grid-tied' : 'hybrid'} inverter
                      </strong>{' '}
                      (+20% margin).{' '}
                      {result.batteryNominalKwh > 0 ? (
                        <>
                          Critical non-AC loads ({result.batteryUsable4HrKwh.toFixed(2)} kWh over 4 hrs) are backed by a{' '}
                          <strong className="font-semibold text-[#1A1A1A]">
                            {result.batteryNominalKwh.toFixed(2)} kWh nominal {batteryTier.shortLabel}
                          </strong>{' '}
                          bank ({Math.round(batteryTier.dod * 100)}% DoD).
                        </>
                      ) : (
                        <>Configured as net-metered grid-tied solar with no battery storage.</>
                      )}
                    </p>
                  )}
                </div>
              </div>

              {/* Global Solar Atlas Roof Coordinate Dossier */}
              <div className="ae-card print-break-avoid rounded-2xl p-6 sm:p-7">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-sm font-bold text-[#234638]">
                    <MapPin className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>Global Solar Atlas Roof Report · {selectedState.name}</span>
                  </div>
                  <button
                    type="button"
                    onClick={handleCopyAtlasLink}
                    className="no-print inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-[#64748B] transition-colors duration-200 hover:text-[#234638]"
                  >
                    {copiedAtlasUrl ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-[#234638]" aria-hidden="true" />
                        <span className="text-[#234638]">Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Copy Link</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-4 border-t border-[#A7B9A5]/35 pt-4 text-xs sm:grid-cols-4">
                  <div>
                    <div className="text-[#64748B]">Roof Pin</div>
                    <div className="mt-1 font-mono font-semibold tabular-nums text-[#1A1A1A]">
                      {latitude.toFixed(4)}, {longitude.toFixed(4)}
                    </div>
                  </div>
                  <div>
                    <div className="text-[#64748B]">Specific PVOUT</div>
                    <div className="mt-1 font-mono font-semibold tabular-nums text-[#1A1A1A]">
                      {selectedState.pvoutKwhKwpYr} kWh/kWp
                    </div>
                  </div>
                  <div>
                    <div className="text-[#64748B]">Daily GHI</div>
                    <div className="mt-1 font-mono font-semibold tabular-nums text-[#1A1A1A]">
                      {selectedState.ghiKwhM2Day.toFixed(2)} kWh/m²
                    </div>
                  </div>
                  <div>
                    <div className="text-[#64748B]">Optimal Tilt</div>
                    <div className="mt-1 font-mono font-semibold tabular-nums text-[#1A1A1A]">
                      {optimalTilt}° South
                    </div>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-5 text-xs">
                  <a
                    href={gsaMapUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 font-semibold text-[#234638] underline decoration-[#A7B9A5] underline-offset-4 transition-colors duration-200 hover:decoration-[#234638]"
                  >
                    <span>Open Interactive Map ({formattedCoords})</span>
                    <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  </a>
                  <a
                    href={gsaDetailUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="no-print inline-flex items-center gap-1 font-medium text-[#64748B] underline decoration-[#A7B9A5] underline-offset-4 transition-colors duration-200 hover:text-[#234638]"
                  >
                    <span>Site Detail Report</span>
                    <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  </a>
                </div>
                <p className="print-only mt-2 hidden break-all font-mono text-[10px] text-[#64748B]">
                  Global Solar Atlas URL: {gsaMapUrl}
                </p>
              </div>
            </div>

            {/* Right Column: Recharts CO2 Gauge + Recharts Cumulative Savings vs Investment */}
            <div className="space-y-6 lg:col-span-6">
              <div className="ae-card rounded-2xl p-6 sm:p-7">
                <Co2Gauge
                  effectiveOffsetPct={result.effectiveOffsetPct}
                  annualCo2SavedTonnes={result.annualCo2SavedTonnes}
                  totalAnnualGridCo2Tonnes={result.totalAnnualGridCo2Tonnes}
                  tenYearCo2SavedTonnes={result.tenYearCo2SavedTonnes}
                  equivalentTrees={result.equivalentTrees}
                />
              </div>

              <div className="ae-card rounded-2xl p-6 sm:p-7">
                <SavingsVsInvestmentChart
                  yearlyCashflow={result.yearlyCashflow}
                  simplePaybackYears={result.simplePaybackYears}
                />
              </div>
            </div>
          </div>

          {/* Print-Only Equipment Audit Summary Appendix */}
          <div className="print-only print-break-avoid mt-6 hidden rounded-xl border border-[#A7B9A5]/50 bg-[#FFFFFF] p-6">
            <h3 className="mb-3 text-sm font-bold text-[#1A1A1A]">
              Appendix: Café Energy Audit Breakdown
            </h3>
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[#A7B9A5]/60 text-[#64748B]">
                  <th className="py-1.5">Equipment</th>
                  <th className="py-1.5 text-right">Qty</th>
                  <th className="py-1.5 text-right">kW</th>
                  <th className="py-1.5 text-right">Hrs</th>
                  <th className="py-1.5 text-right">Duty</th>
                  <th className="py-1.5 text-right">Backup</th>
                  <th className="py-1.5 text-right">Daily kWh</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#A7B9A5]/25">
                {appliances
                  .filter((a) => a.enabled)
                  .map((a) => (
                    <tr key={a.id}>
                      <td className="py-1.5 font-medium text-[#1A1A1A]">{a.name}</td>
                      <td className="py-1.5 text-right font-mono tabular-nums">{a.quantity}</td>
                      <td className="py-1.5 text-right font-mono tabular-nums">{a.ratedKw.toFixed(2)}</td>
                      <td className="py-1.5 text-right font-mono tabular-nums">{a.dailyHours}</td>
                      <td className="py-1.5 text-right font-mono tabular-nums">{a.dutyCyclePct}%</td>
                      <td className="py-1.5 text-right">{a.isCritical ? 'Critical' : 'Standard'}</td>
                      <td className="py-1.5 text-right font-mono font-semibold tabular-nums">
                        {calculateApplianceDailyKwh(a).toFixed(2)}
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </RevealSection>
      </div>
    </section>
  );
}
