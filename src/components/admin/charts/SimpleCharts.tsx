import React, { useState } from 'react';

interface DataPoint {
  label: string;
  value: number;
  secondaryValue?: number;
}

export const MiniAreaChart: React.FC<{
  data: DataPoint[];
  color?: string;
  height?: number;
  showPoints?: boolean;
}> = ({ data, color = '#00f5ff', height = 180, showPoints = true }) => {
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);

  if (!data || data.length === 0) return null;

  const maxValue = Math.max(...data.map(d => d.value), 10);
  const width = 500;
  const paddingX = 30;
  const paddingY = 20;
  const graphWidth = width - paddingX * 2;
  const graphHeight = height - paddingY * 2;

  const points = data.map((d, i) => {
    const x = paddingX + (i / (data.length - 1)) * graphWidth;
    const y = height - paddingY - (d.value / maxValue) * graphHeight;
    return { x, y, ...d };
  });

  const pathD = points.reduce((acc, p, i) => {
    return i === 0 ? `M ${p.x} ${p.y}` : `${acc} L ${p.x} ${p.y}`;
  }, '');

  const areaD = `${pathD} L ${points[points.length - 1].x} ${height - paddingY} L ${points[0].x} ${height - paddingY} Z`;

  return (
    <div className="w-full relative select-none">
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto overflow-visible">
        <defs>
          <linearGradient id={`areaGrad-${color.replace('#', '')}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0.45" />
            <stop offset="100%" stopColor={color} stopOpacity="0.0" />
          </linearGradient>
        </defs>

        {/* Horizontal subtle guide lines */}
        {[0, 0.5, 1].map((pct, idx) => (
          <line
            key={idx}
            x1={paddingX}
            y1={paddingY + graphHeight * pct}
            x2={width - paddingX}
            y2={paddingY + graphHeight * pct}
            stroke="rgba(255,255,255,0.07)"
            strokeDasharray="4 4"
          />
        ))}

        {/* Shaded Area */}
        <path d={areaD} fill={`url(#areaGrad-${color.replace('#', '')})`} />

        {/* Gradient Stroke Line */}
        <path d={pathD} fill="none" stroke={color} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />

        {/* Points & Interactive Hover */}
        {points.map((p, idx) => (
          <g key={idx} className="cursor-pointer" onMouseEnter={() => setHoverIndex(idx)} onMouseLeave={() => setHoverIndex(null)}>
            <circle
              cx={p.x}
              cy={p.y}
              r={hoverIndex === idx ? 6 : 4}
              fill="#030712"
              stroke={color}
              strokeWidth={hoverIndex === idx ? 3 : 2}
              className="transition-all"
            />
            {/* Label below */}
            <text
              x={p.x}
              y={height - 4}
              textAnchor="middle"
              className="text-[10px] fill-slate-400 font-mono"
            >
              {p.label}
            </text>
          </g>
        ))}
      </svg>

      {/* Floating Tooltip */}
      {hoverIndex !== null && points[hoverIndex] && (
        <div
          className="absolute -top-3 p-1.5 px-2.5 rounded-lg bg-slate-900 border border-cyan-400/50 shadow-glow-cyan text-xs font-mono text-cyan-300 transform -translate-x-1/2 pointer-events-none transition-all"
          style={{
            left: `${(points[hoverIndex].x / width) * 100}%`
          }}
        >
          {points[hoverIndex].label}: <strong className="text-white">{points[hoverIndex].value.toLocaleString()}</strong>
        </div>
      )}
    </div>
  );
};

export const MiniBarChart: React.FC<{
  data: { label: string; value: number; color?: string }[];
  height?: number;
}> = ({ data, height = 160 }) => {
  const maxValue = Math.max(...data.map(d => d.value), 1);

  return (
    <div className="w-full flex items-end justify-between gap-2 pt-6 pb-2" style={{ height }}>
      {data.map((item, idx) => {
        const pct = (item.value / maxValue) * 100;
        const barColor = item.color || '#3b82f6';
        return (
          <div key={idx} className="flex-1 flex flex-col items-center h-full justify-end group">
            {/* Tooltip value on hover */}
            <span className="text-[10px] font-mono font-bold text-cyan-300 opacity-0 group-hover:opacity-100 transition-opacity mb-1">
              {item.value}
            </span>

            {/* Bar */}
            <div className="w-full max-w-[28px] bg-slate-800/80 rounded-t-lg overflow-hidden flex flex-col justify-end h-full">
              <div
                className="w-full rounded-t-lg transition-all duration-500 group-hover:brightness-125"
                style={{
                  height: `${pct}%`,
                  background: `linear-gradient(to top, ${barColor}, #00f5ff)`
                }}
              />
            </div>

            {/* Label */}
            <span className="text-[10px] text-slate-400 font-mono mt-1.5 truncate max-w-[42px] text-center">
              {item.label}
            </span>
          </div>
        );
      })}
    </div>
  );
};

export const DonutGaugeChart: React.FC<{
  slices: { label: string; count: number; color: string }[];
  size?: number;
}> = ({ slices, size = 160 }) => {
  const total = slices.reduce((acc, s) => acc + s.count, 0) || 1;
  let accumulatedPct = 0;

  const strokeWidth = 18;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  return (
    <div className="flex flex-col sm:flex-row items-center gap-6 justify-center">
      <div className="relative" style={{ width: size, height: size }}>
        <svg viewBox={`0 0 ${size} ${size}`} className="w-full h-full -rotate-90">
          {slices.map((slice, idx) => {
            const strokeDasharray = `${(slice.count / total) * circumference} ${circumference}`;
            const strokeDashoffset = -(accumulatedPct * circumference);
            accumulatedPct += slice.count / total;

            return (
              <circle
                key={idx}
                cx={size / 2}
                cy={size / 2}
                r={radius}
                fill="none"
                stroke={slice.color}
                strokeWidth={strokeWidth}
                strokeDasharray={strokeDasharray}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
                className="transition-all duration-700 hover:opacity-80"
              />
            );
          })}
        </svg>

        {/* Center Total Count */}
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="text-xl font-black text-white">{total.toLocaleString()}</span>
          <span className="text-[10px] uppercase font-bold text-slate-400">Total</span>
        </div>
      </div>

      {/* Legend */}
      <div className="space-y-2">
        {slices.map((s, idx) => (
          <div key={idx} className="flex items-center gap-2 text-xs">
            <span className="w-3 h-3 rounded-full flex-shrink-0" style={{ backgroundColor: s.color }} />
            <span className="text-slate-300 font-medium">{s.label}:</span>
            <span className="font-bold text-white font-mono">{s.count}</span>
            <span className="text-slate-500 text-[10px]">({Math.round((s.count / total) * 100)}%)</span>
          </div>
        ))}
      </div>
    </div>
  );
};
