import React from 'react';
import { MeasurementPoint } from '../types';

interface PocketDepthChartProps {
  values: [number | null, number | null, number | null];
  onChange: (pointIndex: MeasurementPoint, value: number | null) => void;
  isInverted?: boolean; // If true, 0 is at the top (for Buccal/Bottom section)
  singlePoint?: boolean;
  displayPoints?: MeasurementPoint[];
}

const PocketDepthChart: React.FC<PocketDepthChartProps> = ({ values, onChange, isInverted = false, singlePoint = false, displayPoints }) => {
  // Determine points to render: use displayPoints if provided, else fallback to singlePoint logic
  const points: MeasurementPoint[] = displayPoints
    ? displayPoints
    : (singlePoint ? [1] : [0, 1, 2]);

  // Tap targets: 1 to 9mm. 10mm+ can be typed in the input directly.
  const depthLevels = Array.from({ length: 9 }, (_, i) => i + 1);

  const getInputColorClass = (value: number | null) => {
    if (value !== null && value >= 7) return 'bg-[#ff4d4d] text-slate-950';
    if (value !== null && value >= 4) return 'bg-[#ffff00] text-slate-950';
    return 'bg-white text-slate-950';
  };

  const handlePointerEnter = (e: React.PointerEvent, pointIndex: MeasurementPoint, level: number) => {
    // If the primary button (pen/touch/mouse) is pressed, update the value
    if (e.buttons === 1) {
      onChange(pointIndex, level);
    }
  };

  // Dynamic sizes based on method
  const isLarge = !singlePoint;
  const inputHeight = isLarge ? 'h-[42px]' : 'h-[39px]';
  const cellHeight = isLarge ? 'h-[22px]' : 'h-[19px]';
  const inputTextSize = isLarge ? 'text-[18px]' : 'text-[14px]';
  const cellTextSize = isLarge ? 'text-[14px]' : 'text-[10px]';

  return (
    <div className="flex justify-between px-[2px] w-full bg-white touch-none relative">
      {/* Separate the 9mm row from bleeding without reducing the input area. */}
      <div
        aria-hidden="true"
        className={`absolute inset-x-0 ${isInverted ? 'bottom-0' : 'top-0'} border-t-2 border-slate-500 pointer-events-none z-20`}
      />
      {points.map((pointIndex) => (
        <div
          key={pointIndex}
          className={`flex flex-1 mx-[1px] ${isInverted ? 'flex-col' : 'flex-col-reverse'}`}
        >
          {/* Input for manual entry (Placed closest to Tooth ID). 10mm+ can be typed here. */}
          <input
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            placeholder="-"
            title="数値を直接入力（10mm以上も可）"
            className={`
               ${inputHeight} border border-[#ccc] mb-[0.5px] w-full 
               text-center ${inputTextSize} font-bold ${getInputColorClass(values[pointIndex])} placeholder:text-slate-300
               focus:outline-none focus:border-blue-700 focus:ring-2 focus:ring-inset focus:ring-blue-600 rounded-none p-0
            `}
            value={values[pointIndex] ?? ''}
            onChange={(e) => {
              const val = e.target.value;
              if (val === '') {
                onChange(pointIndex, null);
              } else {
                const num = Number(val);
                if (!isNaN(num)) {
                  onChange(pointIndex, num);
                }
              }
            }}
            onClick={(e) => e.stopPropagation()}
            onPointerDown={(e) => e.stopPropagation()} // Enable interaction with input
          />

          {depthLevels.map((level) => {
            const isSelected = values[pointIndex] === level;
            return (
              <div
                key={level}
                onPointerDown={(e) => {
                  e.currentTarget.releasePointerCapture(e.pointerId); // Allow smooth dragging across elements
                  onChange(pointIndex, level);
                }}
                onPointerEnter={(e) => handlePointerEnter(e, pointIndex, level)}
                className={`
                  ${cellHeight} border border-[#ccc] mb-[0.5px]
                  flex items-center justify-center ${cellTextSize} cursor-pointer select-none
                  ${isSelected
                    ? 'bg-blue-600 text-white relative z-10 font-bold border-blue-800'
                    : `${level >= 7 ? 'bg-red-100' : level >= 4 ? 'bg-yellow-100' : 'bg-white'} text-slate-900`}
                `}
              >
                {level}
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
};

export default React.memo(PocketDepthChart);
