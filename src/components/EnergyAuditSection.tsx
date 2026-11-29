import { useState } from 'react';
import { Plus, RotateCcw, Trash2 } from 'lucide-react';
import { ApplianceItem, CAFE_PRESETS, CafePresetId } from '../data/solarAtlasData';
import { calculateApplianceDailyKwh } from '../utils/solarEngine';
import { RevealSection } from './RevealSection';

interface EnergyAuditSectionProps {
  appliances: ApplianceItem[];
  activePreset: CafePresetId;
  totalDailyLoadKwh: number;
  criticalDailyLoadKwh: number;
  onSelectPreset: (presetId: Exclude<CafePresetId, 'custom'>) => void;
  onUpdateAppliance: (id: string, patch: Partial<ApplianceItem>) => void;
  onAddAppliance: (item: Omit<ApplianceItem, 'id'>) => void;
  onRemoveAppliance: (id: string) => void;
}

export function EnergyAuditSection({
  appliances,
  activePreset,
  totalDailyLoadKwh,
  criticalDailyLoadKwh,
  onSelectPreset,
  onUpdateAppliance,
  onAddAppliance,
  onRemoveAppliance,
}: EnergyAuditSectionProps) {
  const [showAddForm, setShowAddForm] = useState(false);
  const [newName, setNewName] = useState('');
  const [newKw, setNewKw] = useState('1.0');
  const [newQty, setNewQty] = useState('1');
  const [newHours, setNewHours] = useState('8');
  const [newDuty, setNewDuty] = useState('100');
  const [newCritical, setNewCritical] = useState(false);
  const [formError, setFormError] = useState('');

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newName.trim();
    const kw = parseFloat(newKw);
    const qty = parseInt(newQty, 10);
    const hrs = parseFloat(newHours);
    const duty = parseFloat(newDuty);

    if (!trimmed) {
      setFormError('Enter an equipment name.');
      return;
    }
    if (!Number.isFinite(kw) || kw <= 0) {
      setFormError('Rated power must be greater than 0 kW.');
      return;
    }

    onAddAppliance({
      name: trimmed,
      ratedKw: kw,
      quantity: Number.isFinite(qty) && qty > 0 ? qty : 1,
      dailyHours: Number.isFinite(hrs) ? Math.min(24, Math.max(0, hrs)) : 8,
      dutyCyclePct: Number.isFinite(duty) ? Math.min(100, Math.max(0, duty)) : 100,
      isCritical: newCritical,
      enabled: true,
    });

    setNewName('');
    setNewKw('1.0');
    setNewQty('1');
    setNewHours('8');
    setNewDuty('100');
    setNewCritical(false);
    setFormError('');
    setShowAddForm(false);
  };

  return (
    <section
      id="energy-audit"
      className="no-print scroll-mt-16 border-b border-[#A7B9A5]/35 bg-[#F8F9FA] py-20 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <RevealSection>
          {/* Section Header + Presets */}
          <div className="mb-10 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold text-[#234638]">Step 02 · Interactive Load Builder</p>
              <h2 className="mt-2 text-balance text-3xl font-extrabold tracking-tight text-[#1A1A1A] sm:text-4xl">
                The Energy Audit
              </h2>
              <p className="mt-3 text-base leading-relaxed text-[#64748B]">
                Fine-tune each café appliance card below. Equipment flagged as critical automatically sizes your 4-hour outage battery bank.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div
                role="group"
                aria-label="Café size presets"
                className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-[#A7B9A5]/50 bg-[#FFFFFF] p-1"
              >
                {(['kiosk', 'boutique', 'roastery'] as const).map((presetKey) => {
                  const isSelected = activePreset === presetKey;
                  return (
                    <button
                      key={presetKey}
                      type="button"
                      onClick={() => onSelectPreset(presetKey)}
                      className={`cursor-pointer whitespace-nowrap rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors duration-200 ${
                        isSelected
                          ? 'bg-[#234638] text-[#FFFFFF]'
                          : 'text-[#64748B] hover:text-[#1A1A1A]'
                      }`}
                    >
                      {presetKey === 'kiosk'
                        ? 'Kiosk'
                        : presetKey === 'boutique'
                          ? 'Boutique Café'
                          : 'Roastery'}
                    </button>
                  );
                })}
              </div>

              {!showAddForm && (
                <button
                  type="button"
                  onClick={() => setShowAddForm(true)}
                  className="inline-flex h-9 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#234638] bg-[#FFFFFF] px-3.5 text-xs font-semibold text-[#234638] transition-colors duration-200 hover:bg-[#F7F5EF]"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Add Equipment</span>
                </button>
              )}
            </div>
          </div>

          {/* Add Custom Equipment Form */}
          {showAddForm && (
            <form
              onSubmit={handleAddSubmit}
              className="ae-card mb-6 rounded-2xl p-6"
            >
              <div className="mb-4 flex items-center justify-between">
                <span className="text-sm font-bold text-[#1A1A1A]">Add Custom Café Equipment</span>
                <button
                  type="button"
                  onClick={() => {
                    setShowAddForm(false);
                    setFormError('');
                  }}
                  className="cursor-pointer text-xs font-semibold text-[#64748B] hover:text-[#1A1A1A]"
                >
                  Cancel
                </button>
              </div>
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-6">
                <div className="col-span-2">
                  <label htmlFor="new-eq-name" className="mb-1.5 block text-xs font-semibold text-[#1A1A1A]">
                    Equipment Name
                  </label>
                  <input
                    id="new-eq-name"
                    type="text"
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder="e.g. Convection Oven"
                    className="h-10 w-full rounded-lg border border-[#A7B9A5]/75 bg-[#FFFFFF] px-3 text-sm text-[#1A1A1A] focus:border-[#234638] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="new-eq-qty" className="mb-1.5 block text-xs font-semibold text-[#1A1A1A]">
                    Qty
                  </label>
                  <input
                    id="new-eq-qty"
                    type="number"
                    min="1"
                    step="1"
                    value={newQty}
                    onChange={(e) => setNewQty(e.target.value)}
                    className="h-10 w-full rounded-lg border border-[#A7B9A5]/75 bg-[#FFFFFF] px-3 font-mono text-sm tabular-nums text-[#1A1A1A]"
                  />
                </div>
                <div>
                  <label htmlFor="new-eq-kw" className="mb-1.5 block text-xs font-semibold text-[#1A1A1A]">
                    Rated kW
                  </label>
                  <input
                    id="new-eq-kw"
                    type="number"
                    min="0.05"
                    step="0.05"
                    value={newKw}
                    onChange={(e) => setNewKw(e.target.value)}
                    className="h-10 w-full rounded-lg border border-[#A7B9A5]/75 bg-[#FFFFFF] px-3 font-mono text-sm tabular-nums text-[#1A1A1A]"
                  />
                </div>
                <div>
                  <label htmlFor="new-eq-hrs" className="mb-1.5 block text-xs font-semibold text-[#1A1A1A]">
                    Hrs / day
                  </label>
                  <input
                    id="new-eq-hrs"
                    type="number"
                    min="0"
                    max="24"
                    step="0.5"
                    value={newHours}
                    onChange={(e) => setNewHours(e.target.value)}
                    className="h-10 w-full rounded-lg border border-[#A7B9A5]/75 bg-[#FFFFFF] px-3 font-mono text-sm tabular-nums text-[#1A1A1A]"
                  />
                </div>
                <div>
                  <label htmlFor="new-eq-duty" className="mb-1.5 block text-xs font-semibold text-[#1A1A1A]">
                    Duty (%)
                  </label>
                  <input
                    id="new-eq-duty"
                    type="number"
                    min="5"
                    max="100"
                    step="5"
                    value={newDuty}
                    onChange={(e) => setNewDuty(e.target.value)}
                    className="h-10 w-full rounded-lg border border-[#A7B9A5]/75 bg-[#FFFFFF] px-3 font-mono text-sm tabular-nums text-[#1A1A1A]"
                  />
                </div>
              </div>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-[#1A1A1A]">
                  <input
                    type="checkbox"
                    checked={newCritical}
                    onChange={(e) => setNewCritical(e.target.checked)}
                    className="h-4 w-4 rounded border-[#A7B9A5] accent-[#234638]"
                  />
                  <span>Include in 4-hour critical battery backup</span>
                </label>
                <button
                  type="submit"
                  className="h-10 cursor-pointer whitespace-nowrap rounded-lg bg-[#234638] px-5 text-xs font-semibold text-[#FFFFFF] transition-colors duration-200 hover:bg-[#1B372C]"
                >
                  Add to Audit
                </button>
              </div>
              {formError && <p className="mt-2 text-xs font-semibold text-[#795A45]">{formError}</p>}
            </form>
          )}

          {/* Equipment Cards Grid */}
          {appliances.length === 0 ? (
            <div className="ae-card rounded-2xl border-dashed px-6 py-12 text-center">
              <p className="text-base font-bold text-[#1A1A1A]">No equipment in your energy audit</p>
              <p className="mt-1.5 text-sm text-[#64748B]">
                Restore the default Boutique Café machinery or add custom commercial equipment to size your solar system.
              </p>
              <div className="mt-5 flex justify-center gap-3">
                <button
                  type="button"
                  onClick={() => onSelectPreset('boutique')}
                  className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-lg bg-[#234638] px-4 text-xs font-semibold text-[#FFFFFF] hover:bg-[#1B372C]"
                >
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                  <span>Load Boutique Defaults</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowAddForm(true)}
                  className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-lg border border-[#A7B9A5] bg-[#FFFFFF] px-4 text-xs font-semibold text-[#1A1A1A] hover:bg-[#F7F5EF]"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  <span>Add Equipment</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {appliances.map((item) => {
                const dailyKwh = calculateApplianceDailyKwh(item);
                return (
                  <div
                    key={item.id}
                    className={`ae-card flex flex-col justify-between rounded-xl p-5 transition-all duration-200 ${
                      item.enabled
                        ? 'hover:border-[#234638]/55'
                        : 'opacity-55'
                    }`}
                  >
                    {/* Card Header */}
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex min-w-0 items-start gap-2.5">
                          <input
                            type="checkbox"
                            checked={item.enabled}
                            onChange={(e) =>
                              onUpdateAppliance(item.id, { enabled: e.target.checked })
                            }
                            aria-label={`Include ${item.name} in load calculation`}
                            className="mt-1 h-4 w-4 shrink-0 cursor-pointer rounded border-[#A7B9A5] accent-[#234638]"
                          />
                          <div className="min-w-0">
                            <h3 className="truncate text-sm font-bold text-[#1A1A1A]">
                              {item.name}
                            </h3>
                            <button
                              type="button"
                              onClick={() =>
                                onUpdateAppliance(item.id, { isCritical: !item.isCritical })
                              }
                              className={`mt-0.5 cursor-pointer text-left text-xs transition-colors duration-200 ${
                                item.isCritical
                                  ? 'font-semibold text-[#795A45] hover:text-[#1A1A1A]'
                                  : 'text-[#64748B] hover:text-[#234638]'
                              }`}
                            >
                              {item.isCritical ? 'Critical 4-hr backup' : 'Standard daytime load'}
                            </button>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => onRemoveAppliance(item.id)}
                          aria-label={`Remove ${item.name}`}
                          className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-[#94A3B8] transition-colors duration-200 hover:bg-[#F7F5EF] hover:text-[#795A45]"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>

                      {/* Numeric Inputs Grid */}
                      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                        <div>
                          <label
                            htmlFor={`qty-${item.id}`}
                            className="mb-1 block text-[11px] font-semibold text-[#64748B]"
                          >
                            Qty
                          </label>
                          <input
                            id={`qty-${item.id}`}
                            type="number"
                            min="0"
                            step="1"
                            value={item.quantity}
                            onChange={(e) => {
                              const v = parseInt(e.target.value, 10);
                              onUpdateAppliance(item.id, {
                                quantity: Number.isFinite(v) ? Math.max(0, v) : 0,
                              });
                            }}
                            className="h-9 w-full rounded-lg border border-[#A7B9A5]/70 bg-[#FFFFFF] px-2 text-right font-mono text-xs font-semibold tabular-nums text-[#1A1A1A] focus:border-[#234638] focus:outline-none focus:ring-2 focus:ring-[#234638]/20"
                          />
                        </div>

                        <div>
                          <label
                            htmlFor={`kw-${item.id}`}
                            className="mb-1 block text-[11px] font-semibold text-[#64748B]"
                          >
                            Rated kW
                          </label>
                          <input
                            id={`kw-${item.id}`}
                            type="number"
                            min="0"
                            step="0.05"
                            value={item.ratedKw}
                            onChange={(e) => {
                              const v = parseFloat(e.target.value);
                              onUpdateAppliance(item.id, {
                                ratedKw: Number.isFinite(v) ? Math.max(0, v) : 0,
                              });
                            }}
                            className="h-9 w-full rounded-lg border border-[#A7B9A5]/70 bg-[#FFFFFF] px-2 text-right font-mono text-xs font-semibold tabular-nums text-[#1A1A1A] focus:border-[#234638] focus:outline-none focus:ring-2 focus:ring-[#234638]/20"
                          />
                        </div>

                        <div>
                          <label
                            htmlFor={`hrs-${item.id}`}
                            className="mb-1 block text-[11px] font-semibold text-[#64748B]"
                          >
                            Hrs / day
                          </label>
                          <input
                            id={`hrs-${item.id}`}
                            type="number"
                            min="0"
                            max="24"
                            step="0.5"
                            value={item.dailyHours}
                            onChange={(e) => {
                              const v = parseFloat(e.target.value);
                              onUpdateAppliance(item.id, {
                                dailyHours: Number.isFinite(v) ? Math.min(24, Math.max(0, v)) : 0,
                              });
                            }}
                            className="h-9 w-full rounded-lg border border-[#A7B9A5]/70 bg-[#FFFFFF] px-2 text-right font-mono text-xs font-semibold tabular-nums text-[#1A1A1A] focus:border-[#234638] focus:outline-none focus:ring-2 focus:ring-[#234638]/20"
                          />
                        </div>

                        <div>
                          <label
                            htmlFor={`duty-${item.id}`}
                            className="mb-1 block text-[11px] font-semibold text-[#64748B]"
                          >
                            Duty %
                          </label>
                          <input
                            id={`duty-${item.id}`}
                            type="number"
                            min="0"
                            max="100"
                            step="5"
                            value={item.dutyCyclePct}
                            onChange={(e) => {
                              const v = parseFloat(e.target.value);
                              onUpdateAppliance(item.id, {
                                dutyCyclePct: Number.isFinite(v) ? Math.min(100, Math.max(0, v)) : 0,
                              });
                            }}
                            className="h-9 w-full rounded-lg border border-[#A7B9A5]/70 bg-[#FFFFFF] px-2 text-right font-mono text-xs font-semibold tabular-nums text-[#1A1A1A] focus:border-[#234638] focus:outline-none focus:ring-2 focus:ring-[#234638]/20"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Card Daily Consumption Footer */}
                    <div className="mt-4 flex items-baseline justify-between border-t border-[#A7B9A5]/30 pt-3">
                      <span className="text-xs font-medium text-[#64748B]">Daily Consumption</span>
                      <span className="font-mono text-base font-extrabold tabular-nums text-[#234638]">
                        {dailyKwh.toFixed(2)}
                        <span className="ml-1 text-xs font-medium text-[#64748B]">kWh</span>
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Massive Running Total Banner */}
          <div className="ae-card mt-6 flex flex-col justify-between gap-4 rounded-2xl px-6 py-6 sm:flex-row sm:items-center sm:px-8">
            <div>
              <div className="text-xs font-semibold text-[#64748B]">
                Active Profile ·{' '}
                <span className="text-[#1A1A1A]">
                  {activePreset === 'custom' ? 'Custom Equipment Audit' : CAFE_PRESETS[activePreset].label}
                </span>
              </div>
              <div className="mt-1 text-lg font-bold text-[#1A1A1A]">
                Total Daily Energy Demand
              </div>
              <div className="mt-0.5 text-xs text-[#64748B]">
                Critical 4-hr backup share:{' '}
                <span className="font-mono font-semibold tabular-nums text-[#795A45]">
                  {criticalDailyLoadKwh.toFixed(2)} kWh/day
                </span>
              </div>
            </div>

            <div className="text-left sm:text-right">
              <div className="font-mono text-4xl font-extrabold tracking-tight tabular-nums text-[#234638] sm:text-5xl">
                {totalDailyLoadKwh.toFixed(2)}
                <span className="ml-2 font-sans text-lg font-semibold text-[#64748B]">kWh / day</span>
              </div>
            </div>
          </div>
        </RevealSection>
      </div>
    </section>
  );
}
