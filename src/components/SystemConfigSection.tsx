import { Check } from 'lucide-react';
import {
  BATTERY_TIERS,
  BatteryTypeId,
  PANEL_TIERS,
  PanelTierId,
} from '../data/solarAtlasData';
import { formatInr } from '../utils/solarEngine';
import { RevealSection } from './RevealSection';

interface SystemConfigSectionProps {
  panelTierId: PanelTierId;
  batteryTypeId: BatteryTypeId;
  offsetTargetPct: number;
  dailySolarGenKwh: number;
  dailyResidualGridKwh: number;
  onPanelTierChange: (id: PanelTierId) => void;
  onBatteryTypeChange: (id: BatteryTypeId) => void;
  onOffsetTargetChange: (pct: number) => void;
}

export function SystemConfigSection({
  panelTierId,
  batteryTypeId,
  offsetTargetPct,
  dailySolarGenKwh,
  dailyResidualGridKwh,
  onPanelTierChange,
  onBatteryTypeChange,
  onOffsetTargetChange,
}: SystemConfigSectionProps) {
  const sliderFillPct = ((offsetTargetPct - 20) / 80) * 100;

  return (
    <section
      id="hardware-board"
      className="no-print scroll-mt-16 border-b border-[#A7B9A5]/35 bg-[#F7F5EF] py-20 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <RevealSection>
          <div className="mb-10 max-w-2xl">
            <p className="text-xs font-semibold text-[#234638]">Step 03 · System Architecture</p>
            <h2 className="mt-2 text-balance text-3xl font-extrabold tracking-tight text-[#1A1A1A] sm:text-4xl">
              The Hardware Comparison Board
            </h2>
            <p className="mt-3 text-base leading-relaxed text-[#64748B]">
              Select your photovoltaic module tier and storage chemistry to compare upfront capital cost against 10-year lifecycle performance.
            </p>
          </div>

          <div className="space-y-8">
            {/* A. Solar Module Selection Cards (2 Columns) */}
            <div>
              <div className="mb-3 flex items-baseline justify-between gap-2">
                <h3 className="text-sm font-bold text-[#1A1A1A]">Solar Module Tier</h3>
                <span className="text-xs text-[#64748B]">Select 1 array specification</span>
              </div>

              <div
                role="radiogroup"
                aria-label="Solar module tier selection"
                className="grid grid-cols-1 gap-4 sm:grid-cols-2"
              >
                {Object.values(PANEL_TIERS).map((tier) => {
                  const isSelected = panelTierId === tier.id;
                  return (
                    <button
                      key={tier.id}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      onClick={() => onPanelTierChange(tier.id)}
                      className={`flex cursor-pointer flex-col justify-between rounded-2xl p-6 text-left transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#234638] ${
                        isSelected
                          ? 'border-2 border-[#234638] bg-[#F1F6F2] shadow-[0_6px_28px_rgba(35,70,56,0.08)]'
                          : 'ae-card hover:border-[#234638]/55 hover:bg-[#FFFFFF]'
                      }`}
                    >
                      <div>
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <div className="text-xs font-semibold text-[#64748B]">
                              {tier.tierName}
                            </div>
                            <div className="mt-1 text-lg font-extrabold text-[#1A1A1A]">
                              {tier.label}
                            </div>
                          </div>
                          <span
                            className={`mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition-colors duration-200 ${
                              isSelected
                                ? 'border-[#234638] bg-[#234638] text-[#FFFFFF]'
                                : 'border-[#A7B9A5] bg-[#FFFFFF] text-transparent'
                            }`}
                            aria-hidden="true"
                          >
                            <Check className="h-3.5 w-3.5 stroke-[2.75]" />
                          </span>
                        </div>

                        <div className="mt-4 font-mono text-2xl font-extrabold tabular-nums text-[#234638]">
                          {formatInr(tier.costPerKwpInr)}
                          <span className="ml-1.5 font-sans text-xs font-medium text-[#64748B]">
                            / kWp
                          </span>
                        </div>
                      </div>

                      <p className="mt-4 border-t border-[#A7B9A5]/35 pt-3 text-sm text-[#475569]">
                        {tier.efficiencyNote}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* B. Battery System Selection Cards (3 Columns) */}
            <div>
              <div className="mb-3 flex items-baseline justify-between gap-2">
                <h3 className="text-sm font-bold text-[#1A1A1A]">
                  Battery Storage Tier (4-Hour Critical Backup)
                </h3>
                <span className="text-xs text-[#64748B]">
                  Compare upfront CAPEX vs. Year 6 replacement
                </span>
              </div>

              <div
                role="radiogroup"
                aria-label="Battery storage tier selection"
                className="grid grid-cols-1 gap-4 md:grid-cols-3"
              >
                {Object.values(BATTERY_TIERS).map((tier) => {
                  const isSelected = batteryTypeId === tier.id;
                  const dodPct = Math.round(tier.dod * 100);
                  const isLeadAcid = tier.id === 'lead_acid';

                  return (
                    <button
                      key={tier.id}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      onClick={() => onBatteryTypeChange(tier.id)}
                      className={`flex cursor-pointer flex-col justify-between rounded-2xl p-6 text-left transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#234638] ${
                        isSelected
                          ? 'border-2 border-[#234638] bg-[#F1F6F2] shadow-[0_6px_28px_rgba(35,70,56,0.08)]'
                          : 'ae-card hover:border-[#234638]/55 hover:bg-[#FFFFFF]'
                      }`}
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <div className="text-xs font-semibold text-[#64748B]">
                              {tier.tierName}
                            </div>
                            <div className="mt-1 text-base font-extrabold text-[#1A1A1A]">
                              {tier.label}
                            </div>
                          </div>
                          <span
                            className={`mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition-colors duration-200 ${
                              isSelected
                                ? 'border-[#234638] bg-[#234638] text-[#FFFFFF]'
                                : 'border-[#A7B9A5] bg-[#FFFFFF] text-transparent'
                            }`}
                            aria-hidden="true"
                          >
                            <Check className="h-3.5 w-3.5 stroke-[2.75]" />
                          </span>
                        </div>

                        <div className="mt-4 font-mono text-2xl font-extrabold tabular-nums text-[#234638]">
                          {tier.costPerKwhInr === 0 ? '₹0' : formatInr(tier.costPerKwhInr)}
                          {tier.costPerKwhInr > 0 && (
                            <span className="ml-1.5 font-sans text-xs font-medium text-[#64748B]">
                              / kWh
                            </span>
                          )}
                        </div>

                        <div className="mt-2 font-mono text-xs tabular-nums text-[#475569]">
                          {dodPct}% {tier.dod > 0 ? 'Usable DoD' : 'DoD'} · {tier.lifespanLabel}
                        </div>
                      </div>

                      <p
                        className={`mt-4 border-t border-[#A7B9A5]/35 pt-3 text-xs leading-relaxed ${
                          isLeadAcid ? 'font-semibold text-[#795A45]' : 'text-[#475569]'
                        }`}
                      >
                        {tier.summaryNote}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* C. Target Grid Offset % Slider Card */}
            <div className="ae-card rounded-2xl p-6 sm:p-8">
              <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
                <div>
                  <label htmlFor="offset-slider" className="text-base font-bold text-[#1A1A1A]">
                    Target Grid Offset %
                  </label>
                  <p className="mt-0.5 text-xs text-[#64748B]">
                    Slide to adjust the percentage of daily café demand covered by rooftop solar generation.
                  </p>
                </div>
                <div className="flex items-baseline gap-2">
                  <span className="font-mono text-3xl font-extrabold tabular-nums text-[#234638]">
                    {offsetTargetPct}%
                  </span>
                </div>
              </div>

              <input
                id="offset-slider"
                type="range"
                min={20}
                max={100}
                step={5}
                value={offsetTargetPct}
                onChange={(e) => onOffsetTargetChange(parseInt(e.target.value, 10))}
                className="ae-slider mt-2"
                style={{
                  background: `linear-gradient(to right, #234638 0%, #234638 ${sliderFillPct}%, #E4E1D8 ${sliderFillPct}%, #E4E1D8 100%)`,
                }}
              />

              <div className="mt-2.5 flex items-center justify-between font-mono text-xs tabular-nums text-[#64748B]">
                <span>20% Partial</span>
                <span>50% Hybrid Balance</span>
                <span>80% High Solar</span>
                <span>100% Net-Zero</span>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-[#A7B9A5]/30 pt-4 text-xs text-[#64748B]">
                <span>
                  Target solar yield:{' '}
                  <strong className="font-mono font-semibold tabular-nums text-[#234638]">
                    {dailySolarGenKwh.toFixed(2)} kWh/day
                  </strong>
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  Residual utility import:{' '}
                  <strong className="font-mono font-semibold tabular-nums text-[#1A1A1A]">
                    {dailyResidualGridKwh.toFixed(2)} kWh/day
                  </strong>
                </span>
              </div>
            </div>
          </div>
        </RevealSection>
      </div>
    </section>
  );
}
