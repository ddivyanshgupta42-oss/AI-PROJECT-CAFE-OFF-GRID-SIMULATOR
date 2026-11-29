import { useEffect, useRef, useState } from 'react';
import {
  BarController,
  BarElement,
  CategoryScale,
  Chart,
  Filler,
  Legend,
  LinearScale,
  LineController,
  LineElement,
  PointElement,
  Tooltip,
} from 'chart.js';
import { formatInr, formatInrCompact, YearlyCostPoint } from '../utils/solarEngine';

Chart.register(
  BarController,
  BarElement,
  LineController,
  LineElement,
  PointElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend,
  Filler
);

type ChartViewMode = 'net_cashflow' | 'total_cost';

interface CostComparisonChartProps {
  tenYearGridOnlyCostInr: number;
  tenYearSolarTotalCostInr: number;
  totalCapexInr: number;
  tenYearResidualGridCostInr: number;
  batteryReplacementCost10YrInr: number;
  yearlyCashflow: YearlyCostPoint[];
}

export function CostComparisonChart({
  tenYearGridOnlyCostInr,
  tenYearSolarTotalCostInr,
  totalCapexInr,
  tenYearResidualGridCostInr,
  batteryReplacementCost10YrInr,
  yearlyCashflow,
}: CostComparisonChartProps) {
  const [viewMode, setViewMode] = useState<ChartViewMode>('net_cashflow');
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const chartInstanceRef = useRef<Chart | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Always destroy previous Chart.js instance before recreating to eliminate hover glitches
    if (chartInstanceRef.current) {
      chartInstanceRef.current.destroy();
      chartInstanceRef.current = null;
    }

    if (viewMode === 'net_cashflow') {
      chartInstanceRef.current = new Chart(ctx, {
        type: 'line',
        data: {
          labels: yearlyCashflow.map((p) => `Year ${p.year}`),
          datasets: [
            {
              label: 'Cumulative Net Cash Flow (₹)',
              data: yearlyCashflow.map((p) => p.netCumulativePositionInr),
              borderColor: '#234638',
              borderWidth: 2.5,
              tension: 0.4,
              fill: {
                target: 'origin',
                above: 'rgba(35, 70, 56, 0.14)',
                below: 'rgba(121, 90, 69, 0.14)',
              },
              pointRadius: yearlyCashflow.map((p) => (p.batteryReplacementEvent ? 6 : 3.5)),
              pointBackgroundColor: yearlyCashflow.map((p) =>
                p.batteryReplacementEvent
                  ? '#795A45'
                  : p.netCumulativePositionInr >= 0
                    ? '#234638'
                    : '#795A45'
              ),
              pointBorderColor: '#FFFFFF',
              pointBorderWidth: 1.5,
              pointHoverRadius: 6.5,
            },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          animation: { duration: 220 },
          interaction: { mode: 'index', intersect: false },
          plugins: {
            legend: { display: false },
            tooltip: {
              backgroundColor: '#252925',
              titleFont: { family: 'Manrope, sans-serif', size: 12, weight: 600 },
              bodyFont: { family: 'IBM Plex Mono, monospace', size: 11 },
              padding: 10,
              callbacks: {
                label: (item) => {
                  const val = Number(item.raw) || 0;
                  const prefix = val > 0 ? '+' : '';
                  return `Net Cash Flow: ${prefix}${formatInr(val)}`;
                },
                afterLabel: (item) => {
                  const pt = yearlyCashflow[item.dataIndex];
                  if (!pt) return '';
                  if (pt.year === 0) {
                    return `Initial System CAPEX: -${formatInr(totalCapexInr)}`;
                  }
                  if (pt.batteryReplacementEvent) {
                    return `Year 6 Lead-Acid Replacement: -${formatInr(batteryReplacementCost10YrInr)}`;
                  }
                  return pt.netCumulativePositionInr >= 0
                    ? 'Positive net ROI zone (above break-even)'
                    : 'Recovering initial capital investment';
                },
              },
            },
          },
          scales: {
            x: {
              grid: { display: false },
              ticks: {
                color: '#5C645C',
                font: { family: 'IBM Plex Mono, monospace', size: 10 },
              },
            },
            y: {
              border: { display: false },
              grid: {
                // Bold Y = 0 Break-Even Line
                color: (context) =>
                  context.tick?.value === 0 ? '#252925' : 'rgba(167, 185, 165, 0.28)',
                lineWidth: (context) => (context.tick?.value === 0 ? 1.8 : 1),
              },
              ticks: {
                color: '#5C645C',
                font: { family: 'IBM Plex Mono, monospace', size: 11 },
                callback: (value) => formatInrCompact(Number(value)),
              },
            },
          },
        },
      });
    } else {
      chartInstanceRef.current = new Chart(ctx, {
        type: 'bar',
        data: {
          labels: ['Grid Only (10 Yrs)', 'Solar + Grid + CAPEX'],
          datasets: [
            {
              label: '10-Year Total Expenditure (₹)',
              data: [
                Math.round(tenYearGridOnlyCostInr),
                Math.round(tenYearSolarTotalCostInr),
              ],
              backgroundColor: ['#795A45', '#234638'],
              hoverBackgroundColor: ['#674C3A', '#1B372C'],
              borderRadius: 6,
              maxBarThickness: 64,
            },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          animation: { duration: 180 },
          plugins: {
            legend: { display: false },
            tooltip: {
              backgroundColor: '#252925',
              titleFont: { family: 'Manrope, sans-serif', size: 12, weight: 600 },
              bodyFont: { family: 'IBM Plex Mono, monospace', size: 12 },
              padding: 10,
              callbacks: {
                label: (item) => `Total: ${formatInr(Number(item.raw) || 0)}`,
                afterLabel: (item) => {
                  if (item.dataIndex === 1) {
                    const lines = [
                      `Initial CAPEX: ${formatInr(totalCapexInr)}`,
                      `10-Yr Residual Grid: ${formatInr(tenYearResidualGridCostInr)}`,
                    ];
                    if (batteryReplacementCost10YrInr > 0) {
                      lines.push(`Year 6 Battery Replacement: ${formatInr(batteryReplacementCost10YrInr)}`);
                    }
                    return lines;
                  }
                  return '100% utility electricity across 10 years';
                },
              },
            },
          },
          scales: {
            x: {
              grid: { display: false },
              ticks: {
                color: '#252925',
                font: { family: 'Manrope, sans-serif', size: 12, weight: 600 },
              },
            },
            y: {
              beginAtZero: true,
              border: { display: false },
              grid: { color: 'rgba(167, 185, 165, 0.25)' },
              ticks: {
                color: '#5C645C',
                font: { family: 'IBM Plex Mono, monospace', size: 11 },
                callback: (value) => formatInrCompact(Number(value)),
              },
            },
          },
        },
      });
    }

    return () => {
      if (chartInstanceRef.current) {
        chartInstanceRef.current.destroy();
        chartInstanceRef.current = null;
      }
    };
  }, [
    viewMode,
    tenYearGridOnlyCostInr,
    tenYearSolarTotalCostInr,
    totalCapexInr,
    tenYearResidualGridCostInr,
    batteryReplacementCost10YrInr,
    yearlyCashflow,
  ]);

  const hasYear6Dip = yearlyCashflow.some((p) => p.batteryReplacementEvent);

  return (
    <div className="print-break-avoid">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-bold text-[#252925]">
            {viewMode === 'net_cashflow'
              ? '10-Year Cumulative Net Cash Flow (Break-Even Curve)'
              : '10-Year Total Cost Comparison'}
          </h3>
          <p className="text-xs text-[#5C645C]">
            {viewMode === 'net_cashflow'
              ? hasYear6Dip
                ? 'Starts at -CAPEX · bold ₹0 break-even axis · Year 6 Lead-Acid replacement dip highlighted'
                : 'Starts at -CAPEX · crosses bold ₹0 break-even line into positive net return'
              : 'Total 10-year utility spend vs. Solar CAPEX, residual grid & battery replacement'}
          </p>
        </div>

        <div
          role="group"
          aria-label="Chart visualization mode"
          className="no-print inline-flex items-center gap-1 rounded-lg bg-[#F7F5EF] p-0.5"
        >
          <button
            type="button"
            onClick={() => setViewMode('net_cashflow')}
            className={`cursor-pointer whitespace-nowrap rounded-md px-2.5 py-1 text-xs font-semibold transition-colors duration-150 ${
              viewMode === 'net_cashflow'
                ? 'bg-[#FFFFFF] text-[#234638] shadow-xs'
                : 'text-[#5C645C] hover:text-[#252925]'
            }`}
          >
            Net Cash Flow
          </button>
          <button
            type="button"
            onClick={() => setViewMode('total_cost')}
            className={`cursor-pointer whitespace-nowrap rounded-md px-2.5 py-1 text-xs font-semibold transition-colors duration-150 ${
              viewMode === 'total_cost'
                ? 'bg-[#FFFFFF] text-[#234638] shadow-xs'
                : 'text-[#5C645C] hover:text-[#252925]'
            }`}
          >
            10-Yr Total
          </button>
        </div>
      </div>

      <div className="relative h-80 w-full sm:h-96">
        <canvas ref={canvasRef} aria-label="10-Year Cumulative Net Cash Flow Chart" />
      </div>
    </div>
  );
}
