import React from 'react';

interface WellPoint {
  id: string;
  x: number;
  y: number;
  layers: { type: 'oil' | 'gas' | 'water'; top: number; bottom: number }[];
}

const WELLS: WellPoint[] = [
  { id: 'G4', x: 50, y: 150, layers: [{ type: 'oil', top: 50, bottom: 80 }, { type: 'water', top: 100, bottom: 130 }] },
  { id: 'G17', x: 150, y: 80, layers: [{ type: 'oil', top: 40, bottom: 70 }, { type: 'gas', top: 90, bottom: 110 }] },
  { id: 'G14', x: 350, y: 50, layers: [{ type: 'gas', top: 30, bottom: 60 }, { type: 'oil', top: 80, bottom: 100 }] },
  { id: 'G11', x: 300, y: 150, layers: [{ type: 'oil', top: 60, bottom: 90 }] },
  { id: 'G6', x: 250, y: 250, layers: [{ type: 'oil', top: 50, bottom: 80 }, { type: 'water', top: 100, bottom: 140 }] },
  { id: 'G10', x: 450, y: 180, layers: [{ type: 'oil', top: 70, bottom: 100 }, { type: 'water', top: 120, bottom: 150 }] },
];

const CONNECTIONS = [
  { from: 'G4', to: 'G17', type: 'oil', label: '砂体连通 3层/7层 厚度连通系数 56%' },
  { from: 'G17', to: 'G14', type: 'gas' },
  { from: 'G14', to: 'G11', type: 'oil' },
  { from: 'G11', to: 'G10', type: 'oil' },
  { from: 'G6', to: 'G4', type: 'water', label: '砂体连通 6层/12层 厚度连通系数 42%' },
  { from: 'G6', to: 'G17', type: 'oil' },
  { from: 'G6', to: 'G11', type: 'oil', label: '砂体连通 3层/6层 厚度连通系数 38%' },
  { from: 'G6', to: 'G10', type: 'water', label: '砂体连通 2层/6层 厚度连通系数 100%' },
];

export const WellGroupFenceDiagram: React.FC = () => {
  return (
    <div className="w-full h-full bg-white p-4 relative overflow-hidden">
      <svg viewBox="0 0 500 350" className="w-full h-full">
        {/* Connections */}
        {CONNECTIONS.map((conn, i) => {
          const fromWell = WELLS.find(w => w.id === conn.from)!;
          const toWell = WELLS.find(w => w.id === conn.to)!;
          const color = conn.type === 'oil' ? '#22c55e' : conn.type === 'gas' ? '#ef4444' : '#3b82f6';
          
          return (
            <g key={i}>
              <line 
                x1={fromWell.x} y1={fromWell.y + 70} 
                x2={toWell.x} y2={toWell.y + 70} 
                stroke={color} strokeWidth={2} opacity={0.6}
              />
              {/* Multi-line connections for "fence" effect */}
              <line x1={fromWell.x} y1={fromWell.y + 60} x2={toWell.x} y2={toWell.y + 60} stroke={color} strokeWidth={1} opacity={0.3} />
              <line x1={fromWell.x} y1={fromWell.y + 80} x2={toWell.x} y2={toWell.y + 80} stroke={color} strokeWidth={1} opacity={0.3} />
              
              {/* Labels */}
              {conn.label && (
                <foreignObject x={(fromWell.x + toWell.x) / 2 - 40} y={(fromWell.y + toWell.y) / 2 + 60} width="80" height="40">
                  <div className="bg-orange-400 text-white text-[6px] p-1 rounded shadow-sm leading-tight">
                    {conn.label}
                  </div>
                </foreignObject>
              )}
            </g>
          );
        })}

        {/* Wells */}
        {WELLS.map(well => (
          <g key={well.id}>
            {/* Well Column */}
            <rect x={well.x - 2} y={well.y} width="4" height="150" fill="#f1f5f9" stroke="#cbd5e1" strokeWidth={0.5} />
            {/* Layers */}
            {well.layers.map((layer, li) => (
              <rect 
                key={li}
                x={well.x - 3} y={well.y + layer.top} 
                width="6" height={layer.bottom - layer.top} 
                fill={layer.type === 'oil' ? '#22c55e' : layer.type === 'gas' ? '#ef4444' : '#3b82f6'} 
              />
            ))}
            {/* Well Label */}
            <text x={well.x} y={well.y - 10} textAnchor="middle" fontSize="12" fontWeight="bold" fill="#334155">{well.id}</text>
            <text x={well.x} y={well.y - 2} textAnchor="middle" fontSize="6" fill="#94a3b8">GOUMER1-{well.id}</text>
          </g>
        ))}

        {/* Legend */}
        <g transform="translate(380, 300)">
          <rect x="0" y="0" width="100" height="40" fill="white" stroke="#e2e8f0" strokeWidth={0.5} />
          <g transform="translate(10, 15)">
            <rect width="15" height="10" fill="#22c55e" />
            <text x="20" y="8" fontSize="8" fill="#64748b">油层</text>
          </g>
          <g transform="translate(40, 15)">
            <rect width="15" height="10" fill="#ef4444" />
            <text x="20" y="8" fontSize="8" fill="#64748b">气层</text>
          </g>
          <g transform="translate(70, 15)">
            <rect width="15" height="10" fill="#3b82f6" />
            <text x="20" y="8" fontSize="8" fill="#64748b">水层</text>
          </g>
        </g>
      </svg>
    </div>
  );
};
