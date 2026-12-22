import { useState } from 'react';
import type { ChartPoint } from '../utils/stats';

interface AreaChartProps {
  data: ChartPoint[];
  height?: number;
  compact?: boolean;
}

function buildSmoothPath(pts: Array<{ x: number; y: number }>): string {
  if (pts.length === 0) return '';
  if (pts.length === 1) return `M ${pts[0].x} ${pts[0].y}`;
  let d = `M ${pts[0].x} ${pts[0].y}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[Math.min(pts.length - 1, i + 2)];
    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = p1.y + (p2.y - p0.y) / 6;
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = p2.y - (p3.y - p1.y) / 6;
    d += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
  }
  return d;
}

export function AreaChart({ data, height = 165, compact = false }: AreaChartProps) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const width = 460;
  const padLeft = 38;
  const padRight = 14;
  const padTop = 14;
  const padBottom = 26;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const points = data.map((d, i) => {
    const x =
      data.length === 1 ? padLeft + plotW / 2 : padLeft + (i / (data.length - 1)) * plotW;
    const clamped = Math.max(0, Math.min(100, d.value));
    const y = padTop + plotH - (clamped / 100) * plotH;
    return { x, y, item: d };
  });

  const linePath = buildSmoothPath(points);
  const baselineY = padTop + plotH;
  const areaPath =
    points.length > 0
      ? `${linePath} L ${points[points.length - 1].x.toFixed(1)} ${baselineY.toFixed(1)} L ${points[0].x.toFixed(1)} ${baselineY.toFixed(1)} Z`
      : '';

  const yTicks = [0, 50, 100];
  const activePoint = hoveredIdx !== null ? points[hoveredIdx] : null;
  const gradId = compact ? 'hfAreaGradCompact' : 'hfAreaGradFull';

  return (
    <div className="relative w-full select-none">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-auto overflow-visible"
        role="img"
        aria-label="Statistika diagrammasi"
        onMouseLeave={() => setHoveredIdx(null)}
      >
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#6D4CFF" stopOpacity="0.34" />
            <stop offset="100%" stopColor="#6D4CFF" stopOpacity="0.02" />
          </linearGradient>
          <linearGradient id={`${gradId}-stroke`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#5B3DF5" />
            <stop offset="55%" stopColor="#7C3AED" />
            <stop offset="100%" stopColor="#4E6EF2" />
          </linearGradient>
        </defs>

        {/* Horizontal gridlines & labels */}
        {yTicks.map((tick) => {
          const y = padTop + plotH - (tick / 100) * plotH;
          return (
            <g key={tick}>
              <line
                x1={padLeft}
                y1={y}
                x2={width - padRight}
                y2={y}
                stroke="currentColor"
                strokeOpacity={0.09}
                strokeDasharray="4 4"
                className="text-indigo-900 dark:text-indigo-100"
              />
              <text
                x={padLeft - 8}
                y={y + 4}
                textAnchor="end"
                fontSize="11"
                className="fill-slate-400 dark:fill-indigo-300/60 tabular-nums"
              >
                {tick}%
              </text>
            </g>
          );
        })}

        {/* Area fill */}
        {areaPath && <path d={areaPath} fill={`url(#${gradId})`} />}

        {/* Smooth line */}
        {linePath && (
          <path
            d={linePath}
            fill="none"
            stroke={`url(#${gradId}-stroke)`}
            strokeWidth={compact ? 2.8 : 3.2}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}

        {/* Active vertical guide */}
        {activePoint && (
          <line
            x1={activePoint.x}
            y1={padTop}
            x2={activePoint.x}
            y2={baselineY}
            stroke="#6D4CFF"
            strokeOpacity={0.35}
            strokeDasharray="3 3"
          />
        )}

        {/* Data dots & hit zones */}
        {points.map((pt, idx) => {
          const isHovered = hoveredIdx === idx;
          return (
            <g key={`${pt.item.label}-${idx}`}>
              <circle
                cx={pt.x}
                cy={pt.y}
                r={isHovered ? 6 : 4}
                fill={isHovered ? '#6D4CFF' : '#FFFFFF'}
                stroke="#6D4CFF"
                strokeWidth={isHovered ? 3 : 2.5}
                className="transition-all duration-150"
              />
              <text
                x={pt.x}
                y={height - 6}
                textAnchor="middle"
                fontSize={data.length > 8 ? '10' : '11'}
                className={`transition-colors ${
                  isHovered
                    ? 'fill-violet-600 dark:fill-violet-300 font-semibold'
                    : 'fill-slate-400 dark:fill-indigo-300/60'
                }`}
              >
                {pt.item.label}
              </text>
              <rect
                x={pt.x - (plotW / Math.max(1, data.length)) / 2}
                y={0}
                width={plotW / Math.max(1, data.length)}
                height={height}
                fill="transparent"
                className="cursor-pointer"
                onMouseEnter={() => setHoveredIdx(idx)}
                onClick={() => setHoveredIdx(idx)}
              />
            </g>
          );
        })}
      </svg>

      {/* Interactive tooltip */}
      {activePoint && (
        <div
          className="pointer-events-none absolute -top-1 z-10 px-2.5 py-1.5 rounded-xl bg-[#181433] dark:bg-violet-600 text-white text-[11.5px] font-medium shadow-lg whitespace-nowrap -translate-x-1/2 animate-fade-slide-up"
          style={{
            left: `${Math.min(86, Math.max(14, (activePoint.x / width) * 100))}%`,
          }}
        >
          <div className="font-semibold">{activePoint.item.label}</div>
          <div className="text-indigo-200 dark:text-violet-100 tabular-nums">
            {activePoint.item.detail}
          </div>
        </div>
      )}
    </div>
  );
}
