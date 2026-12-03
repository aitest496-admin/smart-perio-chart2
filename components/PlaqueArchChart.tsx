import React, { useMemo } from 'react';
import { Plaque, ToothData } from '../types';

interface PlaqueArchChartProps {
  data: { UL: ToothData[]; UR: ToothData[]; LL: ToothData[]; LR: ToothData[] };
}

type Jaw = 'upper' | 'lower';
type Dentition = 'permanent' | 'primary';
type Side = 'right' | 'left';

interface ChartPosition { x: number; y: number; id: number; side: Side }
interface PositionedTooth extends ChartPosition {
  key: string;
  tooth?: ToothData;
  jaw: Jaw;
  rotation: number;
  radius: number;
  dentition: Dentition;
}

const emptyPlaque: Plaque = { buccal: false, lingual: false, mesial: false, distal: false, occlusal: false };

const upperPermanent: ChartPosition[] = [
  { side: 'right', id: 8, x: 58, y: 226 }, { side: 'right', id: 7, x: 72, y: 188 },
  { side: 'right', id: 6, x: 88, y: 154 }, { side: 'right', id: 5, x: 108, y: 124 },
  { side: 'right', id: 4, x: 132, y: 98 }, { side: 'right', id: 3, x: 157, y: 78 },
  { side: 'right', id: 2, x: 183, y: 65 }, { side: 'right', id: 1, x: 207, y: 59 },
  { side: 'left', id: 1, x: 233, y: 59 }, { side: 'left', id: 2, x: 257, y: 65 },
  { side: 'left', id: 3, x: 283, y: 78 }, { side: 'left', id: 4, x: 308, y: 98 },
  { side: 'left', id: 5, x: 332, y: 124 }, { side: 'left', id: 6, x: 352, y: 154 },
  { side: 'left', id: 7, x: 368, y: 188 }, { side: 'left', id: 8, x: 382, y: 226 },
];

const upperPrimary: ChartPosition[] = [
  { side: 'right', id: 5, x: 141, y: 244 }, { side: 'right', id: 4, x: 149, y: 216 },
  { side: 'right', id: 3, x: 160, y: 190 }, { side: 'right', id: 2, x: 176, y: 167 },
  { side: 'right', id: 1, x: 199, y: 153 }, { side: 'left', id: 1, x: 241, y: 153 },
  { side: 'left', id: 2, x: 264, y: 167 }, { side: 'left', id: 3, x: 280, y: 190 },
  { side: 'left', id: 4, x: 291, y: 216 }, { side: 'left', id: 5, x: 299, y: 244 },
];

const lowerPrimary: ChartPosition[] = [
  { side: 'right', id: 5, x: 141, y: 334 }, { side: 'right', id: 4, x: 149, y: 362 },
  { side: 'right', id: 3, x: 160, y: 388 }, { side: 'right', id: 2, x: 176, y: 411 },
  { side: 'right', id: 1, x: 199, y: 425 }, { side: 'left', id: 1, x: 241, y: 425 },
  { side: 'left', id: 2, x: 264, y: 411 }, { side: 'left', id: 3, x: 280, y: 388 },
  { side: 'left', id: 4, x: 291, y: 362 }, { side: 'left', id: 5, x: 299, y: 334 },
];

const lowerPermanent: ChartPosition[] = [
  { side: 'right', id: 8, x: 58, y: 352 }, { side: 'right', id: 7, x: 72, y: 390 },
  { side: 'right', id: 6, x: 88, y: 424 }, { side: 'right', id: 5, x: 108, y: 454 },
  { side: 'right', id: 4, x: 132, y: 480 }, { side: 'right', id: 3, x: 157, y: 500 },
  { side: 'right', id: 2, x: 183, y: 513 }, { side: 'right', id: 1, x: 207, y: 519 },
  { side: 'left', id: 1, x: 233, y: 519 }, { side: 'left', id: 2, x: 257, y: 513 },
  { side: 'left', id: 3, x: 283, y: 500 }, { side: 'left', id: 4, x: 308, y: 480 },
  { side: 'left', id: 5, x: 332, y: 454 }, { side: 'left', id: 6, x: 352, y: 424 },
  { side: 'left', id: 7, x: 368, y: 390 }, { side: 'left', id: 8, x: 382, y: 352 },
];

const primaryLabel = (id: number) => ['A', 'B', 'C', 'D', 'E'][id - 1] ?? '';
const toothRadius = (id: number, dentition: Dentition) => dentition === 'primary'
  ? (id >= 4 ? 13 : id === 3 ? 11 : 10)
  : (id >= 6 ? 21 : id >= 4 ? 17 : id === 1 ? 12 : 14);

const getTooth = (data: PlaqueArchChartProps['data'], jaw: Jaw, side: Side, id: number) => {
  const quadrant = jaw === 'upper'
    ? (side === 'right' ? data.UR : data.UL)
    : (side === 'right' ? data.LR : data.LL);
  return quadrant.find(tooth => tooth.id === id);
};

const makePositionedTeeth = (data: PlaqueArchChartProps['data'], positions: ChartPosition[], jaw: Jaw, dentition: Dentition) =>
  positions.map(position => {
    const source = getTooth(data, jaw, position.side, position.id);
    const tooth = dentition === 'primary' ? (source?.isPrimary ? source : undefined) : (!source?.isPrimary ? source : undefined);
    const originY = jaw === 'upper' ? 286 : 292;
    const outwardAngle = Math.atan2(position.y - originY, position.x - 220) * 180 / Math.PI;
    return { ...position, key: `${jaw}-${dentition}-${position.side}-${position.id}`, tooth, jaw, dentition, radius: toothRadius(position.id, dentition), rotation: outwardAngle + 90 };
  });

const SurfaceSegment: React.FC<{ d: string; active: boolean }> = ({ d, active }) => (
  <path d={d} fill={active ? '#ef4444' : '#ffffff'} stroke="#64748b" strokeWidth="1.15" />
);

const ToothGlyph: React.FC<{ item: PositionedTooth }> = ({ item }) => {
  const missing = Boolean(item.tooth?.isMissing);
  const plaque = missing ? emptyPlaque : (item.tooth?.plaque ?? emptyPlaque);
  const r = item.radius;
  const inner = r * 0.42;
  const dimmed = missing;
  // Rotating the lower arch by roughly 180° reverses the local left/right
  // sectors. Keep mesial directed toward the center line in both jaws.
  const mesialOnRight = item.jaw === 'upper'
    ? item.side === 'right'
    : item.side === 'left';
  const leftActive = mesialOnRight ? plaque.distal : plaque.mesial;
  const rightActive = mesialOnRight ? plaque.mesial : plaque.distal;
  const point = (radius: number, degrees: number) => {
    const radians = degrees * Math.PI / 180;
    return { x: Math.cos(radians) * radius, y: Math.sin(radians) * radius };
  };
  const segment = (start: number, end: number) => {
    const outerStart = point(r, start);
    const outerEnd = point(r, end);
    const innerEnd = point(inner, end);
    const innerStart = point(inner, start);
    return `M ${outerStart.x} ${outerStart.y} A ${r} ${r} 0 0 1 ${outerEnd.x} ${outerEnd.y} L ${innerEnd.x} ${innerEnd.y} A ${inner} ${inner} 0 0 0 ${innerStart.x} ${innerStart.y} Z`;
  };
  const top = segment(-135, -45);
  const right = segment(-45, 45);
  const bottom = segment(45, 135);
  const left = segment(135, 225);

  return (
    <g transform={`translate(${item.x} ${item.y}) rotate(${item.rotation})`} opacity={dimmed ? 0.38 : 1}>
      <SurfaceSegment d={top} active={plaque.buccal} />
      <SurfaceSegment d={right} active={rightActive} />
      <SurfaceSegment d={bottom} active={plaque.lingual} />
      <SurfaceSegment d={left} active={leftActive} />
      <circle cx="0" cy="0" r={inner} fill="white" stroke="#64748b" strokeWidth="1.15" />
      {missing && <path d={`M ${-r * 0.62} ${-r * 0.62} L ${r * 0.62} ${r * 0.62} M ${r * 0.62} ${-r * 0.62} L ${-r * 0.62} ${r * 0.62}`} stroke="#64748b" strokeWidth="1.7" />}
    </g>
  );
};

const ToothNumber: React.FC<{ item: PositionedTooth; jaw: Jaw }> = ({ item, jaw }) => {
  const originY = jaw === 'upper' ? 286 : 292;
  const dx = item.x - 220;
  const dy = item.y - originY;
  const length = Math.hypot(dx, dy) || 1;
  const offset = item.radius + (item.dentition === 'primary' ? 9 : 11);
  return (
    <text x={item.x + dx / length * offset} y={item.y + dy / length * offset} textAnchor="middle" dominantBaseline="middle" fontSize="10.5" fontWeight="700" fill="#475569">
      {item.dentition === 'primary' ? primaryLabel(item.id) : item.id}
    </text>
  );
};

const QuadrantLabel: React.FC<{ x: number; y: number; line1: string; line2: string }> = ({ x, y, line1, line2 }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x="-13" y="-22" width="26" height="44" rx="12" fill="white" stroke="#94a3b8" strokeWidth="1.2" />
    <text x="0" y="-6" textAnchor="middle" fontSize="10" fontWeight="700" fill="#475569">{line1}</text>
    <text x="0" y="10" textAnchor="middle" fontSize="10" fontWeight="700" fill="#475569">{line2}</text>
  </g>
);

const PlaqueArchChart: React.FC<PlaqueArchChartProps> = ({ data }) => {
  const teeth = useMemo(() => ({
    upperPermanent: makePositionedTeeth(data, upperPermanent, 'upper', 'permanent'),
    upperPrimary: makePositionedTeeth(data, upperPrimary, 'upper', 'primary'),
    lowerPrimary: makePositionedTeeth(data, lowerPrimary, 'lower', 'primary'),
    lowerPermanent: makePositionedTeeth(data, lowerPermanent, 'lower', 'permanent'),
  }), [data]);
  const allTeeth = [...teeth.upperPermanent, ...teeth.upperPrimary, ...teeth.lowerPrimary, ...teeth.lowerPermanent];

  return (
    <div className="w-full bg-white print:break-inside-avoid" aria-label="プラーク全顎歯列図">
      <svg viewBox="0 0 440 578" className="w-full h-auto max-h-[720px]" role="img" aria-label="見本形式の永久歯と乳歯のプラーク歯列図">
        <rect width="440" height="578" fill="white" />
        {allTeeth.map(item => <ToothGlyph key={item.key} item={item} />)}
        {teeth.upperPermanent.map(item => <ToothNumber key={`number-${item.key}`} item={item} jaw="upper" />)}
        {teeth.upperPrimary.map(item => <ToothNumber key={`number-${item.key}`} item={item} jaw="upper" />)}
        {teeth.lowerPrimary.map(item => <ToothNumber key={`number-${item.key}`} item={item} jaw="lower" />)}
        {teeth.lowerPermanent.map(item => <ToothNumber key={`number-${item.key}`} item={item} jaw="lower" />)}
        <text x="220" y="18" textAnchor="middle" fontSize="12" fontWeight="700" fill="#475569">上</text>
        <text x="220" y="566" textAnchor="middle" fontSize="12" fontWeight="700" fill="#475569">下</text>
        <text x="18" y="291" textAnchor="middle" fontSize="12" fontWeight="700" fill="#475569">右</text>
        <text x="422" y="291" textAnchor="middle" fontSize="12" fontWeight="700" fill="#475569">左</text>
        <text x="220" y="291" textAnchor="middle" fontSize="12" fontWeight="700" fill="#475569">（　　　）本</text>
        <QuadrantLabel x={38} y={78} line1="右" line2="上" />
        <QuadrantLabel x={402} y={78} line1="左" line2="上" />
        <QuadrantLabel x={38} y={500} line1="右" line2="下" />
        <QuadrantLabel x={402} y={500} line1="左" line2="下" />
      </svg>
    </div>
  );
};

export default React.memo(PlaqueArchChart);
