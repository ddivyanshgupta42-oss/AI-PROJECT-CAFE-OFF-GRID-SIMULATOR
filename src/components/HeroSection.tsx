import { useState } from 'react';
import { ArrowDown } from 'lucide-react';
import { formatInrCompact } from '../utils/solarEngine';
import heroSolarCafeImg from '../assets/images/hero_solar_cafe_1795945476885.jpg';

interface HeroSectionProps {
  totalDailyLoadKwh: number;
  requiredPvKwp: number;
  annualSavingsInr: number;
  cityLabel: string;
  onStartSimulation: () => void;
}

const HERO_IMAGE_PATH = heroSolarCafeImg;

export function HeroSection({
  totalDailyLoadKwh,
  requiredPvKwp,
  annualSavingsInr,
  cityLabel,
  onStartSimulation,
}: HeroSectionProps) {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <section
      id="hero"
      className="no-print relative flex min-h-[calc(100vh-4rem)] w-full flex-col justify-between overflow-hidden bg-[#182B23]"
    >
      {/* Architectural Background Photography with Fallback */}
      {!imgFailed ? (
        <img
          src={HERO_IMAGE_PATH}
          alt="Minimalist architectural specialty café pavilion with integrated matte-black rooftop solar panels at golden hour"
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="absolute inset-0 h-full w-full object-cover object-center"
        />
      ) : (
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-br from-[#1B372C] via-[#234638] to-[#14241D]"
        />
      )}

      {/* Measured contrast scrim ensuring >7:1 text legibility */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-r from-[#111E18]/88 via-[#15261F]/68 to-[#15261F]/30"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-[#111E18]/80 via-transparent to-[#111E18]/25"
      />

      {/* Main Centered/Left-Aligned Editorial Hero Content */}
      <div className="relative z-10 mx-auto flex w-full max-w-[1440px] flex-1 flex-col justify-center px-4 py-16 sm:px-6 lg:px-10">
        <div className="max-w-3xl">
          <p className="text-sm font-medium tracking-normal text-[#D3DED1]">
            Architectural Renewable Engineering · Commercial Hospitality Feasibility
          </p>

          <h1
            className="mt-4 text-balance font-extrabold tracking-tight text-[#FFFFFF]"
            style={{ fontSize: 'clamp(2.5rem, 5.2vw, 4.35rem)', lineHeight: 1.06 }}
          >
            AE-1 | The Off-Grid Café
          </h1>

          <p className="mt-5 max-w-2xl text-base leading-relaxed text-[#E6ECE5] sm:text-xl">
            Simulate your café&apos;s renewable energy future. Real data. Real physics. Real financials.
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-5">
            <button
              type="button"
              onClick={onStartSimulation}
              className="inline-flex h-12 cursor-pointer items-center gap-2.5 whitespace-nowrap rounded-lg bg-[#F7F5EF] px-6 text-sm font-bold text-[#1A1A1A] shadow-sm transition-all duration-200 hover:bg-[#FFFFFF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F7F5EF]"
            >
              <span>Start Simulation</span>
              <ArrowDown className="h-4 w-4 text-[#234638]" aria-hidden="true" />
            </button>

            <a
              href="#investor-dashboard"
              className="whitespace-nowrap text-sm font-semibold text-[#E6ECE5] underline decoration-[#A7B9A5]/70 underline-offset-4 transition-colors duration-200 hover:text-[#FFFFFF] hover:decoration-[#FFFFFF]"
            >
              Jump to 10-Year Model
            </a>
          </div>
        </div>
      </div>

      {/* Quiet Live Baseline Summary Strip along Bottom of Hero */}
      <div className="relative z-10 border-t border-[#FFFFFF]/15 bg-[#111E18]/55 backdrop-blur-sm">
        <div className="mx-auto grid max-w-[1440px] grid-cols-2 gap-6 px-4 py-5 sm:px-6 lg:grid-cols-4 lg:px-10">
          <div>
            <div className="text-xs text-[#C7D4C5]">Active Site</div>
            <div className="mt-0.5 truncate text-sm font-semibold text-[#FFFFFF]">{cityLabel}</div>
          </div>
          <div>
            <div className="text-xs text-[#C7D4C5]">Daily Café Load</div>
            <div className="mt-0.5 font-mono text-sm font-bold tabular-nums text-[#FFFFFF]">
              {totalDailyLoadKwh.toFixed(1)} kWh/day
            </div>
          </div>
          <div>
            <div className="text-xs text-[#C7D4C5]">Sized Solar Array</div>
            <div className="mt-0.5 font-mono text-sm font-bold tabular-nums text-[#FFFFFF]">
              {requiredPvKwp.toFixed(2)} kWp
            </div>
          </div>
          <div>
            <div className="text-xs text-[#C7D4C5]">Projected Savings</div>
            <div className="mt-0.5 font-mono text-sm font-bold tabular-nums text-[#FFFFFF]">
              {formatInrCompact(annualSavingsInr)} / yr
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
