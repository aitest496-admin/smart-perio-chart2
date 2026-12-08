import React from 'react';

// Keep text centered in the preview and PNG; canvas capture can shift HTML baselines.
const PrintCellText: React.FC<{ children: React.ReactNode; size?: number }> = ({ children, size = 16 }) => (
  <svg width="100%" height="100%" className="absolute inset-0 block pointer-events-none" role="img" aria-label={String(children ?? '')}>
    <text x="50%" y="50%" textAnchor="middle" dominantBaseline="central" fill="currentColor" fontFamily="Arial, 'Yu Gothic', 'Meiryo', sans-serif" fontSize={size} fontWeight="700">{children}</text>
  </svg>
);

export default PrintCellText;
