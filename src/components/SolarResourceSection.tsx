import { useState } from 'react';
import { Check, Copy, ExternalLink, Loader2, MapPin, Search } from 'lucide-react';
import {
  buildGlobalSolarAtlasMapUrl,
  computeOptimalTiltFromLatitude,
  INDIAN_STATE_PROFILES,
  StateSolarProfile,
} from '../data/solarAtlasData';
import { RevealSection } from './RevealSection';

export type LookupStatus = 'idle' | 'loading' | 'matched' | 'fallback';

interface SolarResourceSectionProps {
  selectedState: StateSolarProfile;
  cityName: string;
  latitude: number;
  longitude: number;
  peakSunHours: number;
  gridTariffInr: number;
  lookupStatus: LookupStatus;
  lookupMessage: string;
  onSelectState: (stateCode: string) => void;
  onCityNameChange: (city: string) => void;
  onFetchSolarData: () => void;
  onLatitudeChange: (lat: number) => void;
  onLongitudeChange: (lng: number) => void;
  onPeakSunHoursChange: (psh: number) => void;
  onGridTariffChange: (tariff: number) => void;
}

export function SolarResourceSection({
  selectedState,
  cityName,
  latitude,
  longitude,
  peakSunHours,
  gridTariffInr,
  lookupStatus,
  lookupMessage,
  onSelectState,
  onCityNameChange,
  onFetchSolarData,
  onLatitudeChange,
  onLongitudeChange,
  onPeakSunHoursChange,
  onGridTariffChange,
}: SolarResourceSectionProps) {
  const [copiedCoords, setCopiedCoords] = useState(false);

  const gsaMapUrl = buildGlobalSolarAtlasMapUrl(latitude, longitude);
  const optimalTilt = computeOptimalTiltFromLatitude(latitude);
  const tariffDiffersFromState = Math.abs(gridTariffInr - selectedState.typicalTariffInr) > 0.05;

  const handleCopyCoordinates = async () => {
    const coordText = `${latitude.toFixed(6)}, ${longitude.toFixed(6)}`;
    try {
      await navigator.clipboard.writeText(coordText);
      setCopiedCoords(true);
      setTimeout(() => setCopiedCoords(false), 1800);
    } catch {
      setCopiedCoords(false);
    }
  };

  return (
    <section
      id="location-environment"
      className="no-print scroll-mt-16 border-b border-[#A7B9A5]/35 bg-[#F7F5EF] py-20 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <RevealSection>
          <div className="mb-10 max-w-2xl">
            <p className="text-xs font-semibold text-[#234638]">Step 01 · Site &amp; Irradiance</p>
            <h2 className="mt-2 text-balance text-3xl font-extrabold tracking-tight text-[#1A1A1A] sm:text-4xl">
              Location &amp; Environment
            </h2>
            <p className="mt-3 text-base leading-relaxed text-[#64748B]">
              Anchor your café to an Indian state, city irradiance profile, and exact rooftop GPS coordinates for live Global Solar Atlas validation.
            </p>
          </div>

          <div className="ae-card rounded-2xl p-6 sm:p-8">
            {/* Primary 3-Field Row: City Lookup, PSH, Grid Tariff */}
            <div className="grid grid-cols-1 gap-6 md:grid-cols-12">
              <div className="md:col-span-6">
                <label
                  htmlFor="city-input"
                  className="mb-2 block text-xs font-semibold text-[#1A1A1A]"
                >
                  Café Location (City)
                </label>
                <div className="flex gap-2.5">
                  <input
                    id="city-input"
                    type="text"
                    value={cityName}
                    onChange={(e) => onCityNameChange(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        onFetchSolarData();
                      }
                    }}
                    placeholder="e.g. Delhi, Mumbai, Bangalore, Jaipur"
                    className="h-11 min-w-0 flex-1 rounded-lg border border-[#A7B9A5]/75 bg-[#FFFFFF] px-3.5 text-sm text-[#1A1A1A] placeholder:text-[#94A3B8] transition-colors duration-200 focus:border-[#234638] focus:outline-none focus:ring-2 focus:ring-[#234638]/20"
                  />
                  <button
                    type="button"
                    onClick={onFetchSolarData}
                    disabled={lookupStatus === 'loading'}
                    className="inline-flex h-11 shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap rounded-lg bg-[#234638] px-4 text-xs font-semibold text-[#FFFFFF] transition-colors duration-200 hover:bg-[#1B372C] disabled:cursor-wait disabled:opacity-75 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#234638]"
                  >
                    {lookupStatus === 'loading' ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                        <span>Fetching...</span>
                      </>
                    ) : (
                      <>
                        <Search className="h-4 w-4" aria-hidden="true" />
                        <span>Fetch Solar Data</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              <div className="md:col-span-3">
                <label
                  htmlFor="psh-input"
                  className="mb-2 block text-xs font-semibold text-[#1A1A1A]"
                >
                  Peak Sun Hours (PSH / day)
                </label>
                <input
                  id="psh-input"
                  type="number"
                  step="0.1"
                  min="0"
                  max="10"
                  value={peakSunHours}
                  onChange={(e) => {
                    const val = parseFloat(e.target.value);
                    onPeakSunHoursChange(Number.isFinite(val) ? Math.max(0, Math.min(10, val)) : 0);
                  }}
                  className="h-11 w-full rounded-lg border border-[#A7B9A5]/75 bg-[#FFFFFF] px-3.5 font-mono text-sm font-semibold tabular-nums text-[#1A1A1A] transition-colors duration-200 focus:border-[#234638] focus:outline-none focus:ring-2 focus:ring-[#234638]/20"
                />
                {peakSunHours <= 0 ? (
                  <p className="mt-1.5 text-xs font-medium text-[#795A45]">
                    Enter PSH &gt; 0 to size PV array.
                  </p>
                ) : (
                  <p className="mt-1.5 text-xs text-[#64748B]">80% system PR applied</p>
                )}
              </div>

              <div className="md:col-span-3">
                <label
                  htmlFor="tariff-input"
                  className="mb-2 block text-xs font-semibold text-[#1A1A1A]"
                >
                  Grid Tariff (₹ / kWh)
                </label>
                <input
                  id="tariff-input"
                  type="number"
                  step="0.1"
                  min="0"
                  max="50"
                  value={gridTariffInr}
                  onChange={(e) => {
                    const val = parseFloat(e.target.value);
                    onGridTariffChange(Number.isFinite(val) ? Math.max(0, val) : 0);
                  }}
                  className="h-11 w-full rounded-lg border border-[#A7B9A5]/75 bg-[#FFFFFF] px-3.5 font-mono text-sm font-semibold tabular-nums text-[#1A1A1A] transition-colors duration-200 focus:border-[#234638] focus:outline-none focus:ring-2 focus:ring-[#234638]/20"
                />
                <div className="mt-1.5 flex items-center justify-between gap-2 text-xs text-[#64748B]">
                  <span>Commercial rate</span>
                  {tariffDiffersFromState && (
                    <button
                      type="button"
                      onClick={() => onGridTariffChange(selectedState.typicalTariffInr)}
                      className="cursor-pointer font-semibold text-[#234638] underline decoration-[#A7B9A5] underline-offset-2 hover:decoration-[#234638]"
                    >
                      Use ₹{selectedState.typicalTariffInr.toFixed(2)}
                    </button>
                  )}
                </div>
              </div>
            </div>

            {lookupMessage && (
              <p
                role="status"
                aria-live="polite"
                className={`mt-4 text-xs font-semibold ${
                  lookupStatus === 'fallback' ? 'text-[#795A45]' : 'text-[#234638]'
                }`}
              >
                {lookupMessage}
              </p>
            )}

            {/* State Selector + Exact Roof Coordinates for Global Solar Atlas */}
            <div className="mt-7 border-t border-[#A7B9A5]/35 pt-6">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-xs font-bold text-[#1A1A1A]">
                  <MapPin className="h-4 w-4 text-[#234638]" aria-hidden="true" />
                  <span>State Selection &amp; Exact Roof Coordinates (Global Solar Atlas)</span>
                </div>
                <div className="flex flex-wrap items-center gap-4 text-xs">
                  <button
                    type="button"
                    onClick={handleCopyCoordinates}
                    className="inline-flex cursor-pointer items-center gap-1 font-medium text-[#64748B] transition-colors duration-200 hover:text-[#234638]"
                  >
                    {copiedCoords ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-[#234638]" aria-hidden="true" />
                        <span className="text-[#234638]">Coordinates Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Copy Coordinates</span>
                      </>
                    )}
                  </button>
                  <a
                    href={gsaMapUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 font-semibold text-[#234638] underline decoration-[#A7B9A5] underline-offset-4 transition-colors duration-200 hover:decoration-[#234638]"
                  >
                    <span>Open Global Solar Atlas Map</span>
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
                <div>
                  <label
                    htmlFor="state-select"
                    className="mb-1.5 block text-xs font-medium text-[#64748B]"
                  >
                    Indian State / Union Territory
                  </label>
                  <select
                    id="state-select"
                    value={selectedState.code}
                    onChange={(e) => onSelectState(e.target.value)}
                    className="h-10 w-full rounded-lg border border-[#A7B9A5]/75 bg-[#FFFFFF] px-3 text-sm font-medium text-[#1A1A1A] transition-colors duration-200 focus:border-[#234638] focus:outline-none focus:ring-2 focus:ring-[#234638]/20"
                  >
                    {INDIAN_STATE_PROFILES.map((st) => (
                      <option key={st.code} value={st.code}>
                        {st.name} ({st.defaultCity})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="roof-lat"
                    className="mb-1.5 block text-xs font-medium text-[#64748B]"
                  >
                    Roof Latitude (°N)
                  </label>
                  <input
                    id="roof-lat"
                    type="number"
                    step="0.0001"
                    min="-90"
                    max="90"
                    value={Number.isFinite(latitude) ? latitude : 0}
                    onChange={(e) => {
                      const parsed = parseFloat(e.target.value);
                      onLatitudeChange(Number.isFinite(parsed) ? parsed : 0);
                    }}
                    className="h-10 w-full rounded-lg border border-[#A7B9A5]/75 bg-[#FFFFFF] px-3 font-mono text-sm tabular-nums text-[#1A1A1A] transition-colors duration-200 focus:border-[#234638] focus:outline-none focus:ring-2 focus:ring-[#234638]/20"
                  />
                </div>

                <div>
                  <label
                    htmlFor="roof-lng"
                    className="mb-1.5 block text-xs font-medium text-[#64748B]"
                  >
                    Roof Longitude (°E)
                  </label>
                  <input
                    id="roof-lng"
                    type="number"
                    step="0.0001"
                    min="-180"
                    max="180"
                    value={Number.isFinite(longitude) ? longitude : 0}
                    onChange={(e) => {
                      const parsed = parseFloat(e.target.value);
                      onLongitudeChange(Number.isFinite(parsed) ? parsed : 0);
                    }}
                    className="h-10 w-full rounded-lg border border-[#A7B9A5]/75 bg-[#FFFFFF] px-3 font-mono text-sm tabular-nums text-[#1A1A1A] transition-colors duration-200 focus:border-[#234638] focus:outline-none focus:ring-2 focus:ring-[#234638]/20"
                  />
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#64748B]">
                <span className="font-medium text-[#1A1A1A]">{selectedState.name} Solargis baseline</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">
                  GHI {selectedState.ghiKwhM2Day.toFixed(2)} kWh/m²/day
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">
                  PVOUT {selectedState.pvoutKwhKwpYr} kWh/kWp/yr
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">Optimal tilt {optimalTilt}° South</span>
              </div>
            </div>
          </div>
        </RevealSection>
      </div>
    </section>
  );
}
