import { Cell, Pie, PieChart, ResponsiveContainer } from 'recharts';

interface Co2GaugeProps {
  effectiveOffsetPct: number;
  annualCo2SavedTonnes: number;
  totalAnnualGridCo2Tonnes: number;
  tenYearCo2SavedTonnes: number;
  equivalentTrees: number;
}

export function Co2Gauge({
  effectiveOffsetPct,
  annualCo2SavedTonnes,
  totalAnnualGridCo2Tonnes,
  tenYearCo2SavedTonnes,
  equivalentTrees,
}: Co2GaugeProps) {
  const clampedPct = Math.min(100, Math.max(0, effectiveOffsetPct));
  const gaugeData = [
    { name: 'CO2 Offset', value: clampedPct },
    { name: 'Residual Grid CO2', value: Math.max(0, 100 - clampedPct) },
  ];

  const remainingCo2Tonnes = Math.max(0, totalAnnualGridCo2Tonnes - annualCo2SavedTonnes);

  return (
    <div className="print-break-avoid">
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="text-sm font-bold text-[#252925]">CO2 Decarbonization Gauge</h3>
        <span className="font-mono text-[11px] tabular-nums text-[#6E776E]">
          CEA India · 0.82 kg CO2/kWh
        </span>
      </div>

      <div className="grid grid-cols-1 items-center gap-4 sm:grid-cols-12">
        {/* Semi-circular Recharts Gauge */}
        <div className="relative mx-auto h-36 w-56 sm:col-span-6 sm:w-full">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={gaugeData}
                cx="50%"
                cy="82%"
                startAngle={180}
                endAngle={0}
                innerRadius="68%"
                outerRadius="96%"
                paddingAngle={0}
                dataKey="value"
                stroke="none"
                isAnimationActive={false}
              >
                <Cell fill="#234638" />
                <Cell fill="#E6E3DA" />
              </Pie>
            </PieChart>
          </ResponsiveContainer>

          <div className="pointer-events-none absolute inset-x-0 bottom-2 flex flex-col items-center text-center">
            <span className="font-mono text-2xl font-bold leading-none tabular-nums text-[#234638]">
              {annualCo2SavedTonnes.toFixed(2)}
              <span className="ml-1 text-xs font-medium text-[#5C645C]">t/yr</span>
            </span>
            <span className="mt-1 text-[11px] font-semibold text-[#4A524A]">
              {clampedPct}% café carbon offset
            </span>
          </div>

          <div className="pointer-events-none absolute inset-x-2 bottom-0 flex justify-between font-mono text-[10px] tabular-nums text-[#6E776E]">
            <span>0%</span>
            <span>100%</span>
          </div>
        </div>

        {/* Clean Tabular Carbon Breakdown */}
        <div className="space-y-2 border-t border-[#A7B9A5]/30 pt-3 text-xs sm:col-span-6 sm:border-t-0 sm:border-l sm:pt-0 sm:pl-4">
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-[#5C645C]">Baseline Footprint</span>
            <span className="font-mono font-semibold tabular-nums text-[#252925]">
              {totalAnnualGridCo2Tonnes.toFixed(2)} t/yr
            </span>
          </div>
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-[#5C645C]">Residual Grid CO2</span>
            <span className="font-mono font-semibold tabular-nums text-[#795A45]">
              {remainingCo2Tonnes.toFixed(2)} t/yr
            </span>
          </div>
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-[#5C645C]">10-Yr Avoided</span>
            <span className="font-mono font-bold tabular-nums text-[#234638]">
              {tenYearCo2SavedTonnes.toFixed(1)} t CO2
            </span>
          </div>
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-[#5C645C]">Tree Equivalent</span>
            <span className="font-mono font-semibold tabular-nums text-[#252925]">
              {equivalentTrees.toLocaleString('en-IN')} / yr
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
