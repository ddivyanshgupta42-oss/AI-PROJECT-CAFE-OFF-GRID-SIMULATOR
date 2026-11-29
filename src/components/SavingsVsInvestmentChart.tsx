import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { formatInr, formatInrCompact, YearlyCostPoint } from '../utils/solarEngine';

interface SavingsVsInvestmentChartProps {
  yearlyCashflow: YearlyCostPoint[];
  simplePaybackYears: number | null;
}

interface CustomTooltipPayloadItem {
  dataKey?: string;
  name?: string;
  value?: number;
  color?: string;
  payload?: YearlyCostPoint;
}

interface CustomTooltipProps {
  active?: boolean;
  label?: string;
  payload?: CustomTooltipPayloadItem[];
}

function CustomTooltip({ active, label, payload }: CustomTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;

  const point = payload[0]?.payload;
  if (!point) return null;

  return (
    <div className="rounded-lg border border-[#A7B9A5]/70 bg-[#252925] px-3 py-2.5 text-xs text-[#F7F5EF] shadow-md">
      <div className="mb-1.5 font-semibold text-[#FFFFFF]">{label}</div>
      <div className="space-y-1 font-mono tabular-nums">
        <div className="flex items-center justify-between gap-4">
          <span className="text-[#A7B9A5]">Operational Savings</span>
          <span className="font-semibold text-[#FFFFFF]">
            {formatInr(point.cumulativeOperationalSavingsInr)}
          </span>
        </div>
        <div className="flex items-center justify-between gap-4">
          <span className="text-[#D8BFA9]">Capital Invested</span>
          <span className="font-semibold text-[#FFFFFF]">
            {formatInr(point.cumulativeCapitalInvestedInr)}
          </span>
        </div>
        <div className="mt-1 flex items-center justify-between gap-4 border-t border-[#FFFFFF]/15 pt-1">
          <span className="text-[#C7CFC6]">Net Position</span>
          <span
            className={`font-semibold ${
              point.netCumulativePositionInr >= 0 ? 'text-[#A7D3B8]' : 'text-[#E3BEA4]'
            }`}
          >
            {point.netCumulativePositionInr >= 0 ? '+' : ''}
            {formatInr(point.netCumulativePositionInr)}
          </span>
        </div>
      </div>
      {point.batteryReplacementEvent && (
        <div className="mt-1.5 border-t border-[#FFFFFF]/15 pt-1 text-[11px] text-[#E3BEA4]">
          Includes Lead-Acid battery bank replacement
        </div>
      )}
    </div>
  );
}

export function SavingsVsInvestmentChart({
  yearlyCashflow,
  simplePaybackYears,
}: SavingsVsInvestmentChartProps) {
  const chartData = yearlyCashflow.map((point) => ({
    ...point,
    yearLabel: point.year === 0 ? 'Yr 0' : `Yr ${point.year}`,
  }));

  const crossoverYearIndex =
    simplePaybackYears !== null && simplePaybackYears > 0 && simplePaybackYears <= 10
      ? Math.min(10, Math.max(1, Math.round(simplePaybackYears)))
      : null;

  return (
    <div className="print-break-avoid">
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <h3 className="text-sm font-bold text-[#252925]">
            Cumulative Savings vs Investment
          </h3>
          <p className="text-xs text-[#5C645C]">
            10-year projection of capital costs offset by operational solar savings
          </p>
        </div>
        {simplePaybackYears !== null && (
          <span className="font-mono text-xs font-semibold tabular-nums text-[#234638]">
            Break-even ~{simplePaybackYears.toFixed(1)} yrs
          </span>
        )}
      </div>

      <div className="h-60 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart
            data={chartData}
            margin={{ top: 10, right: 12, left: 4, bottom: 4 }}
          >
            <CartesianGrid
              stroke="rgba(167, 185, 165, 0.3)"
              strokeDasharray="3 3"
              vertical={false}
            />
            <XAxis
              dataKey="yearLabel"
              tick={{ fill: '#5C645C', fontSize: 11, fontFamily: 'IBM Plex Mono, monospace' }}
              axisLine={{ stroke: 'rgba(167, 185, 165, 0.5)' }}
              tickLine={false}
            />
            <YAxis
              tickFormatter={(val: number) => formatInrCompact(val)}
              tick={{ fill: '#5C645C', fontSize: 11, fontFamily: 'IBM Plex Mono, monospace' }}
              axisLine={false}
              tickLine={false}
              width={64}
            />
            <Tooltip content={<CustomTooltip />} />
            <Legend
              wrapperStyle={{
                fontSize: '11px',
                fontFamily: 'Manrope, sans-serif',
                paddingTop: '8px',
              }}
              iconType="plainline"
            />
            {crossoverYearIndex !== null && (
              <ReferenceLine
                x={`Yr ${crossoverYearIndex}`}
                stroke="#A7B9A5"
                strokeDasharray="4 4"
                label={{
                  value: 'Payback',
                  position: 'insideTopRight',
                  fill: '#234638',
                  fontSize: 10,
                  fontFamily: 'Manrope, sans-serif',
                  fontWeight: 600,
                }}
              />
            )}
            <Line
              type="monotone"
              dataKey="cumulativeOperationalSavingsInr"
              name="Cumulative Operational Savings"
              stroke="#234638"
              strokeWidth={2.5}
              dot={{ r: 3, fill: '#234638', strokeWidth: 0 }}
              activeDot={{ r: 5, fill: '#234638', stroke: '#FFFFFF', strokeWidth: 2 }}
              isAnimationActive={false}
            />
            <Line
              type="stepAfter"
              dataKey="cumulativeCapitalInvestedInr"
              name="Cumulative Capital Investment"
              stroke="#795A45"
              strokeWidth={2}
              strokeDasharray="6 4"
              dot={(dotProps) => {
                const { cx, cy, payload } = dotProps as {
                  cx?: number;
                  cy?: number;
                  payload?: YearlyCostPoint;
                };
                if (typeof cx !== 'number' || typeof cy !== 'number') {
                  return <g key="empty" />;
                }
                if (payload?.batteryReplacementEvent) {
                  return (
                    <circle
                      key={`repl-${payload.year}`}
                      cx={cx}
                      cy={cy}
                      r={4.5}
                      fill="#795A45"
                      stroke="#FFFFFF"
                      strokeWidth={1.5}
                    />
                  );
                }
                return (
                  <circle
                    key={`cap-${payload?.year ?? cx}`}
                    cx={cx}
                    cy={cy}
                    r={2.5}
                    fill="#795A45"
                  />
                );
              }}
              activeDot={{ r: 5, fill: '#795A45', stroke: '#FFFFFF', strokeWidth: 2 }}
              isAnimationActive={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
