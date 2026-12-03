import React, { useMemo } from 'react';
import { Plaque, ToothData } from '../types';

interface PlaqueArchChartProps {
  data: {
    UL: ToothData[];
    UR: ToothData[];
    LL: ToothData[];
    LR: ToothData[];
  };
}

type Jaw = 'upper' | 'lower';
type Dentition = 'permanent' | 'primary';

interface PositionedTooth {
  key: string;
  tooth?: ToothData;
  id: number;
  x: number;
  y: number;
  rotation: number;
  radius: number;
  side: 'right' | 'left';
  jaw: Jaw;
  dentition: Dentition;
}

const emptyPlaque: Plaque = {
  buccal: false,
  lingual: false,
  mesial: false,
  distal: false,
  occlusal: false,
};

const primaryLabel = (id: number) => ['A', 'B', 'C', 'D', 'E'][id - 1] ?? '';

const toothRadius = (id: number, dentition: Dentition) => {
  if (dentition === 'primary') return id >= 4 ? 14 : id === 3 ? 12 : 10.5;
  if (id >= 6) return 18;
  if (id >= 4) return 15;
  return id === 1 ? 11 : 12.5;
};

const pointOnArch = (
  index: number,
  count: number,
  jaw: Jaw,
  dentition: Dentition,
) => {
  const t = count === 1 ? 0.5 : index / (count - 1);
  const theta = (160 - (140 * t)) * Math.PI / 180;
  const primary = dentition === 'primary';
  const rx = primary ? 122 : 235;
  const ry = primary ? 72 : 112;
  const centerY = jaw === 'upper' ? (primary ? 190 : 206) : (primary ? 410 : 394);
  const x = 300 + rx * Math.cos(theta);
  const y = jaw === 'upper'
    ? centerY - ry * Math.sin(theta)
    : centerY + ry * Math.sin(theta);
  const originY = jaw === 'upper' ? centerY + 20 : centerY - 20;
  const outwardAngle = Math.atan2(y - originY, x - 300) * 180 / Math.PI;

  return { x, y, rotation: outwardAngle + 90 };
};

const getTooth = (
  data: PlaqueArchChartProps['data'],
  jaw: Jaw,
  side: 'right' | 'left',
  id: number,
) => {
  const quadrant = jaw === 'upper'
    ? (side === 'right' ? data.UR : data.UL)
    : (side === 'right' ? data.LR : data.LL);
  return quadrant.find(tooth => tooth.id === id);
};

const buildArch = (
  data: PlaqueArchChartProps['data'],
  jaw: Jaw,
  dentition: Dentition,
): PositionedTooth[] => {
  const maxId = dentition === 'primary' ? 5 : 8;
  const sequence = [
    ...Array.from({ length: maxId }, (_, index) => ({ side: 'right' as const, id: maxId - index })),
    ...Array.from({ length: maxId }, (_, index) => ({ side: 'left' as const, id: index + 1 })),
  ];

  return sequence.map((item, index) => {
    const point = pointOnArch(index, sequence.length, jaw, dentition);
    const source = getTooth(data, jaw, item.side, item.id);
    const tooth = dentition === 'primary'
      ? (source?.isPrimary ? source : undefined)
      : (!source?.isPrimary ? source : undefined);

    return {
      key: `${jaw}-${dentition}-${item.side}-${item.id}`,
      tooth,
      id: item.id,
      side: item.side,
      jaw,
      dentition,
      radius: toothRadius(item.id, dentition),
      ...point,
    };
  });
};

const ToothGlyph: React.FC<{ item: PositionedTooth }> = ({ item }) => {
  const plaque = item.tooth?.isMissing ? emptyPlaque : (item.tooth?.plaque ?? emptyPlaque);
  const r = item.radius;
  const active = '#ef4444';
  const inactive = '#ffffff';
  const outline = item.tooth?.isMissing ? '#94a3b8' : '#334155';
  const dimmed = !item.tooth || item.tooth.isMissing;
  const mesialOnRight = item.side === 'right';
  const leftSurface = mesialOnRight ? plaque.distal : plaque.mesial;
  const rightSurface = mesialOnRight ? plaque.mesial : plaque.distal;
  const label = item.dentition === 'primary' ? primaryLabel(item.id) : String(item.id);

  return (
    <g transform={`translate(${item.x} ${item.y}) rotate(${item.rotation})`} opacity={dimmed ? 0.45 : 1}>
      <path d={`M ${-r} 0 A ${r} ${r} 0 0 1 ${r} 0 L 0 0 Z`} fill={plaque.buccal ? active : inactive} stroke={outline} strokeWidth="1.25" />
      <path d={`M ${r} 0 A ${r} ${r} 0 0 1 ${-r} 0 L 0 0 Z`} fill={plaque.lingual ? active : inactive} stroke={outline} strokeWidth="1.25" />
      <path d={`M 0 ${r} A ${r} ${r} 0 0 1 0 ${-r} L 0 0 Z`} fill={leftSurface ? active : inactive} stroke={outline} strokeWidth="1.25" />
      <path d={`M 0 ${-r} A ${r} ${r} 0 0 1 0 ${r} L 0 0 Z`} fill={rightSurface ? active : inactive} stroke={outline} strokeWidth="1.25" />
      <circle cx="0" cy="0" r={Math.max(4.5, r * 0.34)} fill="white" stroke={outline} strokeWidth="1" />
      {item.tooth?.isMissing && <path d={`M ${-r * 0.6} ${-r * 0.6} L ${r * 0.6} ${r * 0.6} M ${r * 0.6} ${-r * 0.6} L ${-r * 0.6} ${r * 0.6}`} stroke="#64748b" strokeWidth="2" />}
      <text
        x="0"
        y="0.5"
        textAnchor="middle"
        dominantBaseline="middle"
        transform={`rotate(${-item.rotation})`}
        fontSize={item.dentition === 'primary' ? 7.5 : 8.5}
        fontWeight="700"
        fill="#334155"
      >
        {label}
      </text>
    </g>
  );
};

const PlaqueArchChart: React.FC<PlaqueArchChartProps> = ({ data }) => {
  const teeth = useMemo(() => [
    ...buildArch(data, 'upper', 'permanent'),
    ...buildArch(data, 'upper', 'primary'),
    ...buildArch(data, 'lower', 'permanent'),
    ...buildArch(data, 'lower', 'primary'),
  ], [data]);

  const stats = useMemo(() => {
    let active = 0;
    let available = 0;
    Object.values(data).flat().forEach(tooth => {
      if (tooth.isMissing) return;
      available += 4;
      active += Number(tooth.plaque.buccal);
      active += Number(tooth.plaque.lingual);
      active += Number(tooth.plaque.mesial);
      active += Number(tooth.plaque.distal);
    });
    return available ? ((active / available) * 100).toFixed(1) : '0.0';
  }, [data]);

  return (
    <section className="w-full bg-white border-2 border-slate-800 p-4 print:break-inside-avoid" aria-label="プラーク全顎歯列図">
      <div className="flex items-end justify-between border-b border-slate-300 pb-2 mb-2">
        <div>
          <h2 className="text-lg font-black text-slate-900">プラーク全顎歯列図</h2>
          <p className="text-[11px] font-bold text-slate-500">永久歯（外側）／乳歯（内側）・1歯4面</p>
        </div>
        <div className="text-sm font-black text-slate-800">PCR {stats}%</div>
      </div>
      <svg viewBox="0 0 600 600" className="w-full h-auto max-h-[600px]" role="img" aria-label="赤色でプラーク付着面を示した永久歯と乳歯の歯列図">
        <rect width="600" height="600" fill="white" />
        <text x="300" y="25" textAnchor="middle" fontSize="13" fontWeight="700" fill="#475569">上顎</text>
        <text x="300" y="582" textAnchor="middle" fontSize="13" fontWeight="700" fill="#475569">下顎</text>
        <text x="25" y="300" textAnchor="middle" fontSize="12" fontWeight="700" fill="#475569">右</text>
        <text x="575" y="300" textAnchor="middle" fontSize="12" fontWeight="700" fill="#475569">左</text>
        <line x1="300" y1="34" x2="300" y2="565" stroke="#cbd5e1" strokeWidth="1" strokeDasharray="4 5" />
        <line x1="52" y1="300" x2="548" y2="300" stroke="#e2e8f0" strokeWidth="1" />
        <text x="300" y="288" textAnchor="middle" fontSize="10" fontWeight="700" fill="#94a3b8">永久歯</text>
        <text x="300" y="313" textAnchor="middle" fontSize="10" fontWeight="700" fill="#94a3b8">乳歯</text>
        {teeth.map(item => <ToothGlyph key={item.key} item={item} />)}
      </svg>
      <div className="mt-2 flex items-center justify-center gap-5 text-[10px] font-bold text-slate-600">
        <span className="flex items-center gap-1"><span className="w-3 h-3 border border-slate-500 bg-red-500" />プラークあり</span>
        <span className="flex items-center gap-1"><span className="w-3 h-3 border border-slate-500 bg-white" />プラークなし</span>
        <span className="flex items-center gap-1"><span className="w-3 h-3 border border-slate-400 bg-slate-200" />欠損・対象外</span>
      </div>
    </section>
  );
};

export default React.memo(PlaqueArchChart);
