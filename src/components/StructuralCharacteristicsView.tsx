import React, { useState } from 'react';
import { ChevronLeft, Maximize2, X, Filter, Check, ChevronDown, Download } from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface StructuralCharacteristicsViewProps {
  onBack: () => void;
}

const MAP_NAMES = ['T1顶面构造图', 'T2底面构造图', '断层分布图', '微构造分布图'];
const TIMES = ['2022-12', '2023-12', '2024-12', '2025-12'];

// SVG Component for Contour Map
const ContourMap = ({ variant }: { variant: 'A' | 'B' }) => {
  // Variant B has slightly shifted contours to simulate a time-lapse update (e.g., new seismic interpretation)
  const shift = variant === 'B' ? 15 : 0;
  
  return (
    <svg viewBox="0 0 800 600" className="w-full h-full bg-[#f8f9fa]" style={{ fontFamily: 'Arial, sans-serif' }}>
      <defs>
        {/* Depth Color Ramp Gradient */}
        <linearGradient id="depthGradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#d73027" /> {/* Shallow - Red */}
          <stop offset="30%" stopColor="#fc8d59" />
          <stop offset="50%" stopColor="#fee090" />
          <stop offset="70%" stopColor="#e0f3f8" />
          <stop offset="100%" stopColor="#4575b4" /> {/* Deep - Blue */}
        </linearGradient>
        
        {/* Grid Pattern */}
        <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
          <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#e2e8f0" strokeWidth="0.5" />
        </pattern>
      </defs>

      {/* Background */}
      <rect width="800" height="600" fill="url(#depthGradient)" opacity="0.15" />
      <rect width="800" height="600" fill="url(#grid)" />

      {/* Map Frame */}
      <rect width="760" height="560" x="20" y="20" fill="none" stroke="#000" strokeWidth="2" />
      
      {/* Coordinates (Ticks) */}
      <path d="M 20 100 L 25 100 M 20 200 L 25 200 M 20 300 L 25 300 M 20 400 L 25 400 M 20 500 L 25 500" stroke="#000" strokeWidth="1" />
      <path d="M 100 580 L 100 575 M 200 580 L 200 575 M 300 580 L 300 575 M 400 580 L 400 575 M 500 580 L 500 575 M 600 580 L 600 575 M 700 580 L 700 575" stroke="#000" strokeWidth="1" />
      
      {/* Contour Lines */}
      <g fill="none" stroke="#333" strokeWidth="1">
        {/* -1200m (Major) */}
        <path d={`M 20 ${150 + shift} Q 200 ${100 + shift} 400 ${200 + shift} T 780 ${150 + shift}`} strokeWidth="2" />
        <text x="380" y={195 + shift} fill="#000" fontSize="12" fontWeight="bold" transform={`rotate(15, 380, ${195 + shift})`}>-1200</text>
        
        {/* -1210m (Minor) */}
        <path d={`M 20 ${200 + shift} Q 200 ${150 + shift} 400 ${250 + shift} T 780 ${200 + shift}`} strokeDasharray="5,5" />
        
        {/* -1220m (Minor) */}
        <path d={`M 20 ${250 + shift} Q 200 ${200 + shift} 400 ${300 + shift} T 780 ${250 + shift}`} strokeDasharray="5,5" />
        
        {/* -1230m (Major) */}
        <path d={`M 20 ${300 + shift} Q 200 ${250 + shift} 400 ${350 + shift} T 780 ${300 + shift}`} strokeWidth="2" />
        <text x="380" y={345 + shift} fill="#000" fontSize="12" fontWeight="bold" transform={`rotate(15, 380, ${345 + shift})`}>-1230</text>

        {/* -1240m (Minor) */}
        <path d={`M 20 ${350 + shift} Q 200 ${300 + shift} 400 ${400 + shift} T 780 ${350 + shift}`} strokeDasharray="5,5" />

        {/* -1250m (Major) */}
        <path d={`M 20 ${400 + shift} Q 200 ${350 + shift} 400 ${450 + shift} T 780 ${400 + shift}`} strokeWidth="2" />
        <text x="380" y={445 + shift} fill="#000" fontSize="12" fontWeight="bold" transform={`rotate(15, 380, ${445 + shift})`}>-1250</text>
        
        {/* -1260m (Minor) */}
        <path d={`M 20 ${450 + shift} Q 200 ${400 + shift} 400 ${500 + shift} T 780 ${450 + shift}`} strokeDasharray="5,5" />
        
        {/* -1270m (Major) */}
        <path d={`M 20 ${500 + shift} Q 200 ${450 + shift} 400 ${550 + shift} T 780 ${500 + shift}`} strokeWidth="2" />
        <text x="380" y={545 + shift} fill="#000" fontSize="12" fontWeight="bold" transform={`rotate(15, 380, ${545 + shift})`}>-1270</text>
      </g>

      {/* Fault Lines (Standard Red, Thick, with tick marks for downthrown side) */}
      <g stroke="#e11d48" fill="none">
        <path d={`M 250 ${100 + shift * 0.5} Q 300 ${300 + shift * 0.5} 200 ${550 + shift * 0.5}`} strokeWidth="3" />
        {/* Fault Ticks */}
        <path d={`M 260 ${150 + shift * 0.5} L 275 ${145 + shift * 0.5}`} strokeWidth="1.5" />
        <path d={`M 275 ${250 + shift * 0.5} L 290 ${245 + shift * 0.5}`} strokeWidth="1.5" />
        <path d={`M 265 ${350 + shift * 0.5} L 280 ${345 + shift * 0.5}`} strokeWidth="1.5" />
        <path d={`M 235 ${450 + shift * 0.5} L 250 ${445 + shift * 0.5}`} strokeWidth="1.5" />
        <text x="280" y={100 + shift * 0.5} fill="#e11d48" fontSize="14" fontWeight="bold" stroke="none">F1</text>
        
        <path d={`M 550 ${50 + shift * 0.2} Q 600 ${250 + shift * 0.2} 500 ${450 + shift * 0.2}`} strokeWidth="3" />
        <path d={`M 560 ${100 + shift * 0.2} L 575 ${95 + shift * 0.2}`} strokeWidth="1.5" />
        <path d={`M 575 ${200 + shift * 0.2} L 590 ${195 + shift * 0.2}`} strokeWidth="1.5" />
        <path d={`M 565 ${300 + shift * 0.2} L 580 ${295 + shift * 0.2}`} strokeWidth="1.5" />
        <text x="580" y={60 + shift * 0.2} fill="#e11d48" fontSize="14" fontWeight="bold" stroke="none">F2</text>
      </g>

      {/* Well Symbols */}
      <g>
        {/* Oil Well (Filled Circle) */}
        <circle cx="350" cy={250 + shift} r="4" fill="#000" />
        <text x="358" y={254 + shift} fill="#000" fontSize="12" fontWeight="bold">W-1</text>
        
        {/* Oil Well */}
        <circle cx="450" cy={320 + shift} r="4" fill="#000" />
        <text x="458" y={324 + shift} fill="#000" fontSize="12" fontWeight="bold">W-2</text>

        {/* Injection Well (Circle with Triangle/Arrow or just open circle with cross) */}
        <circle cx="600" cy={380 + shift} r="4" fill="#fff" stroke="#000" strokeWidth="1.5" />
        <path d={`M 596 ${380 + shift} L 604 ${380 + shift} M 600 ${376 + shift} L 600 ${384 + shift}`} stroke="#000" strokeWidth="1" />
        <text x="608" y={384 + shift} fill="#000" fontSize="12" fontWeight="bold">I-1</text>

        {/* Dry Hole (Circle with cross) */}
        <circle cx="150" cy={420 + shift} r="4" fill="#fff" stroke="#000" strokeWidth="1" />
        <path d={`M 146 ${416 + shift} L 154 ${424 + shift} M 146 ${424 + shift} L 154 ${416 + shift}`} stroke="#000" strokeWidth="1" />
        <text x="158" y={424 + shift} fill="#000" fontSize="12" fontWeight="bold">D-1</text>
      </g>

      {/* Legend */}
      <g transform="translate(40, 480)">
        <rect width="120" height="80" fill="#fff" stroke="#000" strokeWidth="1" opacity="0.9" />
        <text x="10" y="20" fontSize="10" fontWeight="bold">图例 (Legend)</text>
        
        <path d="M 10 35 L 30 35" stroke="#000" strokeWidth="2" />
        <text x="35" y="38" fontSize="10">主等值线</text>
        
        <path d="M 10 50 L 30 50" stroke="#e11d48" strokeWidth="2" />
        <text x="35" y="53" fontSize="10">断层</text>
        
        <circle cx="20" cy="65" r="3" fill="#000" />
        <text x="35" y="68" fontSize="10">采油井</text>
      </g>
      
      {/* Scale Bar */}
      <g transform="translate(600, 540)">
        <path d="M 0 0 L 0 5 L 100 5 L 100 0" fill="none" stroke="#000" strokeWidth="1.5" />
        <path d="M 50 5 L 50 0" fill="none" stroke="#000" strokeWidth="1.5" />
        <rect x="0" y="5" width="50" height="4" fill="#000" />
        <rect x="50" y="5" width="50" height="4" fill="#fff" stroke="#000" strokeWidth="1" />
        <text x="-5" y="-5" fontSize="10">0</text>
        <text x="45" y="-5" fontSize="10">0.5</text>
        <text x="90" y="-5" fontSize="10">1 km</text>
      </g>
    </svg>
  );
};

export function StructuralCharacteristicsView({ onBack }: StructuralCharacteristicsViewProps) {
  const [selectedMap, setSelectedMap] = useState(MAP_NAMES[0]);
  const [selectedTimes, setSelectedTimes] = useState<string[]>([TIMES[1], TIMES[2]]);
  const [isTimeDropdownOpen, setIsTimeDropdownOpen] = useState(false);
  const [zoomedMap, setZoomedMap] = useState<{ time: string, variant: 'A' | 'B' } | null>(null);

  const toggleTimeSelection = (time: string) => {
    setSelectedTimes(prev => {
      if (prev.includes(time)) {
        // Prevent deselecting if it's the last one
        if (prev.length === 1) return prev;
        return prev.filter(t => t !== time);
      }
      // Limit to max 4 for layout reasons, though 2 is typical for comparison
      if (prev.length >= 4) return prev;
      return [...prev, time].sort();
    });
  };

  return (
    <div className="flex-1 flex flex-col bg-slate-50 overflow-hidden">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between shrink-0 z-20 shadow-sm">
        <div className="flex items-center gap-6">
          <button 
            onClick={onBack}
            className="p-2.5 hover:bg-slate-100 rounded-full text-slate-500 transition-all active:scale-90"
          >
            <ChevronLeft size={24} />
          </button>
          <div className="h-8 w-px bg-slate-200" />
          <h1 className="text-xl font-extrabold text-slate-900 tracking-tight">构造特征分析</h1>
        </div>
        
        <div className="flex items-center gap-4">
          {/* Map Name Single Select */}
          <div className="flex items-center gap-2">
            <span className="text-sm font-bold text-slate-600">图件名称:</span>
            <select 
              value={selectedMap}
              onChange={(e) => setSelectedMap(e.target.value)}
              className="bg-white border border-slate-200 rounded-lg px-3 py-2 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-brand-blue/20 focus:border-brand-blue shadow-sm"
            >
              {MAP_NAMES.map(name => (
                <option key={name} value={name}>{name}</option>
              ))}
            </select>
          </div>

          {/* Time Multi Select */}
          <div className="flex items-center gap-2 relative">
            <span className="text-sm font-bold text-slate-600">时间:</span>
            <button 
              onClick={() => setIsTimeDropdownOpen(!isTimeDropdownOpen)}
              className="bg-white border border-slate-200 rounded-lg px-3 py-2 text-sm font-medium flex items-center gap-2 min-w-[160px] justify-between shadow-sm hover:bg-slate-50 transition-colors"
            >
              <span className="truncate">
                {selectedTimes.length === 0 ? '请选择时间' : `已选 ${selectedTimes.length} 个时间`}
              </span>
              <ChevronDown size={16} className={cn("text-slate-400 transition-transform", isTimeDropdownOpen && "rotate-180")} />
            </button>

            {isTimeDropdownOpen && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setIsTimeDropdownOpen(false)} />
                <div className="absolute top-full right-0 mt-2 w-48 bg-white border border-slate-200 rounded-xl shadow-xl z-50 py-2 animate-in fade-in slide-in-from-top-2">
                  {TIMES.map(time => (
                    <label 
                      key={time}
                      className="flex items-center gap-3 px-4 py-2 hover:bg-slate-50 cursor-pointer transition-colors"
                    >
                      <div className={cn(
                        "w-4 h-4 rounded border flex items-center justify-center transition-colors",
                        selectedTimes.includes(time) ? "bg-brand-blue border-brand-blue" : "border-slate-300 bg-white"
                      )}>
                        {selectedTimes.includes(time) && <Check size={12} className="text-white" />}
                      </div>
                      <span className="text-sm text-slate-700 font-medium">{time}</span>
                    </label>
                  ))}
                </div>
              </>
            )}
          </div>

          <button className="bg-brand-blue text-white px-4 py-2 rounded-lg text-sm font-bold shadow-sm hover:bg-brand-blue/90 transition-all flex items-center gap-2 ml-2">
            <Filter size={16} /> 分析对比
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto p-6">
        <div className={cn(
          "grid gap-6 h-full",
          selectedTimes.length === 1 ? "grid-cols-1" : 
          selectedTimes.length === 2 ? "grid-cols-2" : 
          "grid-cols-2 grid-rows-2"
        )}>
          {selectedTimes.map((time, index) => {
            // Alternate variants to show slight differences
            const variant = index % 2 === 0 ? 'A' : 'B';
            
            return (
              <div key={time} className="bg-white rounded-2xl border border-slate-200 shadow-sm flex flex-col overflow-hidden group">
                <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                  <div className="flex items-center gap-3">
                    <div className="px-3 py-1 bg-blue-100 text-brand-blue rounded-md text-sm font-bold">
                      {time}
                    </div>
                    <h3 className="font-bold text-slate-800">{selectedMap}</h3>
                  </div>
                  <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button className="p-1.5 hover:bg-slate-200 rounded-md text-slate-500 transition-colors" title="下载图件">
                      <Download size={16} />
                    </button>
                    <button 
                      onClick={() => setZoomedMap({ time, variant })}
                      className="p-1.5 hover:bg-slate-200 rounded-md text-slate-500 transition-colors" 
                      title="放大查看"
                    >
                      <Maximize2 size={16} />
                    </button>
                  </div>
                </div>
                <div className="flex-1 relative bg-[#f8f9fa] p-4 flex items-center justify-center cursor-zoom-in" onClick={() => setZoomedMap({ time, variant })}>
                  <div className="w-full h-full max-h-[600px] border border-slate-200 shadow-inner bg-white">
                    <ContourMap variant={variant} />
                  </div>
                </div>
              </div>
            );
          })}
          
          {selectedTimes.length === 0 && (
            <div className="col-span-full flex flex-col items-center justify-center text-slate-400 h-full">
              <Filter size={48} className="mb-4 opacity-20" />
              <p className="text-lg font-medium">请在上方选择时间进行对比分析</p>
            </div>
          )}
        </div>
      </main>

      {/* Zoom Modal */}
      {zoomedMap && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-8">
          <div 
            className="absolute inset-0 bg-slate-900/80 backdrop-blur-sm"
            onClick={() => setZoomedMap(null)}
          />
          <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-6xl h-[90vh] flex flex-col overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <div className="flex items-center gap-3">
                <div className="px-3 py-1 bg-brand-blue text-white rounded-md text-sm font-bold shadow-sm">
                  {zoomedMap.time}
                </div>
                <h3 className="text-lg font-black text-slate-800">{selectedMap}</h3>
              </div>
              <button 
                onClick={() => setZoomedMap(null)}
                className="p-2 hover:bg-slate-200 rounded-full text-slate-500 transition-colors"
              >
                <X size={24} />
              </button>
            </div>
            <div className="flex-1 bg-[#f8f9fa] p-8 overflow-auto flex items-center justify-center">
              <div className="w-full max-w-5xl aspect-[4/3] border border-slate-300 shadow-lg bg-white">
                <ContourMap variant={zoomedMap.variant} />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
