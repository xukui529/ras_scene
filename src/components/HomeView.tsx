import React from 'react';
import { 
  Map as MapIcon, 
  TrendingUp, 
  TrendingDown, 
  Activity, 
  Droplets, 
  Layers, 
  Database, 
  BarChart2, 
  ChevronRight,
  MapPin,
  AlertTriangle,
  ExternalLink,
  Calendar,
  Target
} from 'lucide-react';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer,
  AreaChart,
  Area,
  ComposedChart,
  Bar,
  ReferenceLine
} from 'recharts';
import { motion } from 'motion/react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Mock Data for Charts
const COMPREHENSIVE_CURVE_DATA = Array.from({ length: 132 }, (_, i) => {
  const year = 2011 + Math.floor((i + 9) / 12);
  const month = ((i + 9) % 12) + 1;
  const date = `${month === 1 ? 'Jan' : month === 2 ? 'Feb' : month === 3 ? 'Mar' : month === 4 ? 'Apr' : month === 5 ? 'May' : month === 6 ? 'Jun' : month === 7 ? 'Jul' : month === 8 ? 'Aug' : month === 9 ? 'Sep' : month === 10 ? 'Oct' : month === 11 ? 'Nov' : 'Dec'}/${year.toString().slice(2)}`;
  
  // Simulated data trends matching the image
  let dailyLiquid = 15000 + i * 100 + Math.random() * 5000 - 2500;
  let dailyOil = 10000 + i * 50 + Math.random() * 3000 - 1500;
  let waterCut = (i / 132) * 40 + Math.random() * 5;
  let dailyWaterInject = null;

  // Simulate the sharp drop around Apr/15 (which is roughly i = 42)
  if (i > 40 && i < 44) {
    dailyLiquid = 1500;
    dailyOil = 500;
    waterCut = 20;
  }

  // Simulate the sharp drop around Aug/17 (which is roughly i = 70)
  if (i > 68 && i < 72) {
    dailyLiquid = 18000;
    dailyOil = 9000;
    waterCut = 50;
  }

  // Water injection starts around Aug/17 (i = 70)
  if (i >= 70) {
    dailyWaterInject = 2000 + Math.random() * 2000;
  }
  
  return {
    date,
    dailyLiquid,
    dailyOil,
    waterCut,
    dailyWaterInject
  };
});

const DECLINE_RATE_DATA = Array.from({ length: 60 }, (_, i) => {
  const year = 2021 + Math.floor(i / 12);
  const month = (i % 12) + 1;
  const date = `${year}-${month.toString().padStart(2, '0')}`;
  
  return {
    date,
    naturalDecline: 12 + Math.sin(i / 5) * 2 + Math.random(),
    comprehensiveDecline: 10 + Math.sin(i / 5) * 1.5 + Math.random()
  };
});

const WATER_CUT_DATA = Array.from({ length: 60 }, (_, i) => {
  const year = 2021 + Math.floor(i / 12);
  const month = (i % 12) + 1;
  const date = `${year}-${month.toString().padStart(2, '0')}`;
  
  return {
    date,
    waterCut: 60 + i * 0.3 + Math.random(),
    waterCutRiseRate: 2 + Math.cos(i / 4) * 0.5 + Math.random() * 0.2
  };
});

const INDICATORS = [
  { label: '总井数', value: '1,245', unit: '口', change: 2.1, color: 'text-slate-700' },
  { label: '开井数', value: '1,102', unit: '口', change: 1.5, color: 'text-slate-700' },
  { label: '日产油水平', value: '3,450', unit: 't/d', change: -0.8, color: 'text-green-500' },
  { label: '含水率', value: '78.5', unit: '%', change: 1.2, color: 'text-blue-500' },
  { label: '压力保持水平', value: '92.4', unit: '%', change: -0.5, color: 'text-purple-500' },
  { label: '油层动用程度', value: '65.2', unit: '%', change: 0.3, color: 'text-orange-500' },
  { label: '水驱控制程度', value: '82.1', unit: '%', change: 0.8, color: 'text-cyan-500' },
  { label: '采出程度', value: '35.6', unit: '%', change: 0.1, color: 'text-rose-500' },
  { label: '剩余油可采储量采油速度', value: '1.2', unit: '%', change: -0.1, color: 'text-indigo-500' },
];

const WELLS = [
  { id: 'X-101', name: 'X-101', type: 'production', x: '45%', y: '40%' },
  { id: 'X-102', name: 'X-102', type: 'production', x: '52%', y: '42%' },
  { id: 'X-103', name: 'X-103', type: 'injection', x: '48%', y: '38%' },
  { id: 'X-104', name: 'X-104', type: 'production', x: '55%', y: '35%' },
  { id: 'X-105', name: 'X-105', type: 'injection', x: '58%', y: '45%' },
  { id: 'X-106', name: 'X-106', type: 'production', x: '62%', y: '42%' },
  { id: 'X-107', name: 'X-107', type: 'production', x: '42%', y: '48%' },
  { id: 'X-108', name: 'X-108', type: 'injection', x: '40%', y: '42%' },
  { id: 'X-109', name: 'X-109', type: 'production', x: '38%', y: '38%' },
  { id: 'X-110', name: 'X-110', type: 'production', x: '65%', y: '38%' },
];

const WARNING_ISSUES = [
  { id: 4, time: '2026-03-17 11:20', target: '油田', type: '油田', level: 'general', desc: '与上月相比，产量递减率高于预测曲线2%，需重新评估潜力', link: 'decline' },
  { id: 1, time: '2026-03-17 08:30', target: 'X101井组', type: '井组', level: 'severe', desc: '与去年同期对比，综合含水上升率异常，超过计划指标3.5%', link: 'waterDrive' },
  { id: 2, time: '2026-03-17 09:15', target: 'X101井组', type: '井组', level: 'relatively-severe', desc: '近三个月注采平衡失调，地层压力下降速度加快', link: 'groupAnalysis' },
  { id: 3, time: '2026-03-17 10:05', target: 'X-107', type: '单井', level: 'severe', desc: '较上周日产油量突降，含水率从85%升至94%', link: 'discovery' },
];

interface HomeViewProps {
  onNavigateToDiscovery: (wellId?: string) => void;
  onNavigateToGroupAnalysis: () => void;
  onNavigateToSpecialResearch: (type: string) => void;
  onNavigateToPressureCurve: () => void;
}

export function HomeView({ onNavigateToDiscovery, onNavigateToGroupAnalysis, onNavigateToSpecialResearch, onNavigateToPressureCurve }: HomeViewProps) {
  const [selectedYear, setSelectedYear] = React.useState('2026');
  const [selectedMonth, setSelectedMonth] = React.useState('03');
  const [openMenuId, setOpenMenuId] = React.useState<number | null>(null);

  const handleAnalysisClick = (issue: typeof WARNING_ISSUES[0]) => {
    if (issue.type === '油田') {
      // For Oilfield, we show the menu
      setOpenMenuId(openMenuId === issue.id ? null : issue.id);
    } else if (issue.type === '井组') {
      onNavigateToGroupAnalysis();
    } else if (issue.type === '单井') {
      onNavigateToDiscovery(issue.target === '油田' ? undefined : issue.target);
    }
  };

  return (
    <div className="flex-1 flex flex-col min-w-0 bg-slate-50 overflow-y-auto">
      {/* Main Content */}
      <main className="flex-1 flex flex-col p-4 gap-4">
        
        {/* Date Selector and Indicators Section */}
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-2 self-start bg-white border border-slate-200 rounded px-3 py-1.5 shadow-sm">
            <span className="text-xs text-slate-500">分析日期：</span>
            <select 
              value={selectedYear}
              onChange={(e) => setSelectedYear(e.target.value)}
              className="text-xs font-bold focus:outline-none bg-transparent"
            >
              <option value="2024">2024年</option>
              <option value="2025">2025年</option>
              <option value="2026">2026年</option>
            </select>
            <select 
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="text-xs font-bold focus:outline-none bg-transparent"
            >
              {Array.from({ length: 12 }, (_, i) => (
                <option key={i + 1} value={String(i + 1).padStart(2, '0')}>
                  {i + 1}月
                </option>
              ))}
            </select>
            <Calendar size={14} className="text-slate-400" />
          </div>

          <div className="grid grid-cols-3 md:grid-cols-5 lg:grid-cols-9 gap-3 shrink-0">
            {INDICATORS.map((indicator, idx) => (
              <div 
                key={idx} 
                className={cn(
                  "bg-white rounded-xl shadow-sm border border-slate-200/60 p-4 flex flex-col justify-between hover:shadow-md transition-all cursor-pointer group hover:-translate-y-1",
                  indicator.label === '压力保持水平' && "hover:border-brand-blue bg-blue-50/30"
                )}
                onClick={() => {
                  if (indicator.label === '压力保持水平') {
                    onNavigateToPressureCurve();
                  }
                }}
              >
                <div className="text-sm text-slate-500 font-extrabold mb-2 line-clamp-2 h-10 group-hover:text-brand-blue transition-colors uppercase tracking-tight">{indicator.label}</div>
                <div className="flex items-end justify-between">
                  <div className="flex items-baseline gap-1">
                    <span className={cn("text-xl font-black tracking-tighter", indicator.color)}>{indicator.value}</span>
                    <span className="text-[10px] text-slate-400 font-bold">{indicator.unit}</span>
                  </div>
                  <div className={cn(
                    "flex items-center text-[10px] font-black px-1.5 py-0.5 rounded-full bg-slate-50",
                    indicator.change > 0 ? "text-red-500" : indicator.change < 0 ? "text-green-500" : "text-slate-400"
                  )}>
                    {indicator.change > 0 ? <TrendingUp size={10} className="mr-0.5" /> : indicator.change < 0 ? <TrendingDown size={10} className="mr-0.5" /> : null}
                    {Math.abs(indicator.change)}%
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* GIS Map and Comprehensive Curve - Side by Side */}
        <div className="flex gap-4 h-[500px] shrink-0">
          {/* GIS Map Section */}
          <div className="flex-[1.2] bg-white rounded-2xl shadow-md border border-slate-200/60 relative overflow-hidden flex flex-col group hover:shadow-lg transition-all">
            <div className="p-4 border-b border-slate-100 flex items-center justify-between shrink-0 bg-slate-50/80">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-100 rounded-lg text-brand-blue shadow-sm">
                  <MapIcon size={20} />
                </div>
                <span className="text-lg font-extrabold text-slate-800 tracking-tight">智能导航 (全域视图)</span>
              </div>
              <div className="text-xs text-slate-500 flex gap-4 font-bold">
                <div className="flex items-center gap-1.5"><div className="w-2.5 h-2.5 rounded-full bg-green-500 shadow-sm" /> 采油井</div>
                <div className="flex items-center gap-1.5"><div className="w-2.5 h-2.5 rounded-full bg-blue-500 shadow-sm" /> 注水井</div>
              </div>
            </div>
            <div className="flex-1 relative overflow-hidden bg-[#f8fafc]">
              {/* Realistic Map Background - Light Theme */}
              <div className="absolute inset-0">
                <img 
                  src="https://images.unsplash.com/photo-1526778548025-fa2f459cd5c1?q=80&w=2066&auto=format&fit=crop" 
                  alt="Realistic Map" 
                  className="w-full h-full object-cover opacity-20 grayscale"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-b from-white/40 via-transparent to-white/40" />
                <svg viewBox="0 0 1000 800" className="absolute inset-0 w-full h-full">
                  {/* Geological Contours - Subtle Overlay */}
                  <path d="M100,200 Q300,150 500,250 T900,200" fill="none" stroke="#94a3b8" strokeWidth="0.5" strokeDasharray="5,5" />
                  <path d="M50,400 Q250,350 450,450 T850,400" fill="none" stroke="#94a3b8" strokeWidth="0.5" strokeDasharray="5,5" />
                  
                  {/* Reservoir Boundary - Highlighted on Map */}
                  <path 
                    d="M350,200 C450,150 650,150 750,250 C850,350 800,550 700,650 C600,750 400,750 300,650 C200,550 250,350 350,200" 
                    fill="#3b82f6" 
                    fillOpacity="0.08" 
                    stroke="#3b82f6" 
                    strokeWidth="1.5" 
                    strokeOpacity="0.3"
                  />
                </svg>
              </div>
              
              {WELLS.map(well => (
                <motion.div
                  key={well.id}
                  className="absolute cursor-pointer flex flex-col items-center group"
                  style={{ left: well.x, top: well.y }}
                  whileHover={{ scale: 1.2, zIndex: 10 }}
                  onClick={() => {
                    if (well.type === 'production') {
                      onNavigateToDiscovery(well.id);
                    } else {
                      onNavigateToGroupAnalysis();
                    }
                  }}
                >
                  <div className={cn(
                    "w-3 h-3 rounded-full transition-all shadow-md border border-white",
                    well.type === 'production' ? "bg-green-500 group-hover:bg-green-600" : "bg-blue-500 group-hover:bg-blue-600"
                  )} />
                  <div className="bg-white/90 backdrop-blur-sm px-1.5 py-0.5 rounded shadow-sm text-[9px] font-bold text-slate-800 border border-slate-200 opacity-0 group-hover:opacity-100 transition-opacity mt-1">
                    {well.name}
                  </div>
                  {/* Permanent label for some wells */}
                  {['X-101', 'X-103', 'X-105', 'X-107'].includes(well.name) && (
                    <div className="absolute top-4 bg-white/60 px-1 rounded text-[8px] font-medium text-slate-500 whitespace-nowrap">
                      {well.name}
                    </div>
                  )}
                </motion.div>
              ))}
            </div>
          </div>

          {/* Comprehensive Production Curve */}
          <div className="flex-1 bg-white rounded-2xl shadow-md border border-slate-200/60 flex flex-col group hover:shadow-lg transition-all">
            <div className="p-4 border-b border-slate-100 flex items-center justify-between shrink-0 bg-slate-50/80">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-100 rounded-lg text-brand-blue shadow-sm">
                  <Activity size={20} />
                </div>
                <span className="text-lg font-extrabold text-slate-800 tracking-tight">综合开采曲线图</span>
              </div>
            </div>
            <div className="flex-1 p-4 min-h-0 relative">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={COMPREHENSIVE_CURVE_DATA} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="date" fontSize={10} tick={{ fill: '#000' }} minTickGap={30} />
                  <YAxis yAxisId="left" orientation="left" stroke="#000" fontSize={10} label={{ value: '日产油  日产液  日注水', angle: -90, position: 'insideLeft', style: { fontSize: 12, fill: '#000', fontWeight: 'bold' } }} domain={[0, 35000]} />
                  <YAxis yAxisId="right" orientation="right" stroke="#000" fontSize={10} label={{ value: '含水率', angle: 90, position: 'insideRight', style: { fontSize: 12, fill: '#000', fontWeight: 'bold' } }} domain={[0, 100]} />
                  <Tooltip contentStyle={{ fontSize: '12px', borderRadius: '8px' }} />
                  <Legend wrapperStyle={{ fontSize: '12px', fontWeight: 'bold' }} verticalAlign="top" height={36} />
                  
                  <Line yAxisId="left" type="linear" dataKey="dailyOil" stroke="#008000" strokeWidth={2} dot={{ shape: 'diamond', fill: '#008000', r: 3 }} activeDot={{ r: 5 }} name="日产油水平（BBL/D）" />
                  <Line yAxisId="left" type="linear" dataKey="dailyLiquid" stroke="#8B0000" strokeWidth={2} dot={{ shape: 'diamond', fill: '#8B0000', r: 3 }} activeDot={{ r: 5 }} name="日产液水平（BBL/D）" />
                  <Line yAxisId="left" type="linear" dataKey="dailyWaterInject" stroke="#5bc0de" strokeWidth={2} dot={{ shape: 'cross', fill: '#5bc0de', r: 3 }} activeDot={{ r: 5 }} name="总日注水 (bbl)" connectNulls />
                  <Line yAxisId="right" type="linear" dataKey="waterCut" stroke="#0000FF" strokeWidth={2} dot={{ shape: 'diamond', fill: '#0000FF', r: 3 }} activeDot={{ r: 5 }} name="总含水 (%)" />
                  
                  <ReferenceLine 
                    x={COMPREHENSIVE_CURVE_DATA[COMPREHENSIVE_CURVE_DATA.length - 1].date} 
                    stroke="#94a3b8" 
                    strokeDasharray="3 3" 
                    yAxisId="left"
                    label={{ position: 'top', value: '中含水期', fill: '#3b82f6', fontSize: 12, fontWeight: 'bold' }} 
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Bottom Charts Row - Enlarged */}
        <div className="flex gap-4 h-[350px] shrink-0">
          {/* Decline Rate Chart */}
          <div className="flex-1 bg-white rounded-xl shadow-[0_2px_10px_rgba(0,0,0,0.04)] border border-slate-200/60 flex flex-col overflow-hidden">
            <div className="p-3 border-b border-slate-100/80 flex items-center justify-between shrink-0 bg-slate-50/50">
              <div className="flex items-center gap-2">
                <TrendingDown size={16} className="text-brand-blue" />
                <span className="text-lg font-extrabold text-slate-800 tracking-tight">递减率变化图</span>
              </div>
            </div>
            <div className="flex-1 p-4 min-h-0">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={DECLINE_RATE_DATA} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="date" fontSize={10} tick={{ fill: '#64748b' }} minTickGap={20} />
                  <YAxis stroke="#64748b" fontSize={10} />
                  <Tooltip contentStyle={{ fontSize: '12px', borderRadius: '8px' }} />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                  <Line type="monotone" dataKey="naturalDecline" stroke="#f59e0b" strokeWidth={2} dot={false} name="自然递减率 (%)" />
                  <Line type="monotone" dataKey="comprehensiveDecline" stroke="#10b981" strokeWidth={2} dot={false} name="综合递减率 (%)" />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Water Cut Chart */}
          <div className="flex-1 bg-white rounded-xl shadow-[0_2px_10px_rgba(0,0,0,0.04)] border border-slate-200/60 flex flex-col overflow-hidden">
            <div className="p-3 border-b border-slate-100/80 flex items-center justify-between shrink-0 bg-slate-50/50">
              <div className="flex items-center gap-2">
                <Droplets size={16} className="text-brand-blue" />
                <span className="text-lg font-extrabold text-slate-800 tracking-tight">含水率与含水上升率变化图</span>
              </div>
            </div>
            <div className="flex-1 p-4 min-h-0">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={WATER_CUT_DATA} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="date" fontSize={10} tick={{ fill: '#64748b' }} minTickGap={20} />
                  <YAxis yAxisId="left" orientation="left" stroke="#3b82f6" fontSize={10} />
                  <YAxis yAxisId="right" orientation="right" stroke="#ef4444" fontSize={10} />
                  <Tooltip contentStyle={{ fontSize: '12px', borderRadius: '8px' }} />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                  <Line yAxisId="left" type="monotone" dataKey="waterCut" stroke="#3b82f6" strokeWidth={2} dot={false} name="含水率 (%)" />
                  <Bar yAxisId="right" dataKey="waterCutRiseRate" fill="#ef4444" name="含水上升率 (%)" opacity={0.8} barSize={10} />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Warning Issues Section - Moved to Bottom as Table */}
        <div className="bg-white rounded-xl shadow-[0_2px_10px_rgba(0,0,0,0.04)] border border-slate-200/60 flex flex-col shrink-0">
          <div className="p-4 border-b border-slate-100 flex items-center justify-between shrink-0 bg-slate-50/80">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-orange-100 rounded-lg text-orange-500 shadow-sm">
                <AlertTriangle size={20} />
              </div>
              <span className="text-lg font-extrabold text-slate-800 tracking-tight">智能预警问题列表</span>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-xs font-bold text-slate-400 bg-white px-3 py-1 rounded-full border border-slate-200 shadow-sm">实时监测中...</span>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-slate-500">
                <tr>
                  <th className="px-4 py-4 font-bold">时间</th>
                  <th className="px-4 py-4 font-bold">对象</th>
                  <th className="px-4 py-4 font-bold">问题级别</th>
                  <th className="px-4 py-4 font-bold">问题描述</th>
                  <th className="px-4 py-4 font-bold text-center">操作</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {WARNING_ISSUES.map((issue) => (
                  <tr key={issue.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-4 py-4 text-slate-500 font-mono">{issue.time}</td>
                    <td className="px-4 py-4">
                      <div className="flex flex-col">
                        <span className="font-extrabold text-slate-800 text-base">{issue.target}</span>
                        <span className="text-xs text-slate-400 font-bold">{issue.type}</span>
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <span className={cn(
                        "px-3 py-1 rounded-lg text-xs font-black text-white shadow-sm",
                        issue.level === 'severe' ? 'bg-red-500' : issue.level === 'relatively-severe' ? 'bg-orange-500' : 'bg-yellow-500'
                      )}>
                        {issue.level === 'severe' ? '严重' : issue.level === 'relatively-severe' ? '较重' : '一般'}
                      </span>
                    </td>
                    <td className="px-4 py-4 text-slate-600 font-bold leading-relaxed">{issue.desc}</td>
                    <td className="px-4 py-4 text-center relative">
                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          setOpenMenuId(openMenuId === issue.id ? null : issue.id);
                        }}
                        className={cn(
                          "inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-black transition-all shadow-sm border-2",
                          openMenuId === issue.id 
                            ? "bg-brand-blue text-white border-brand-blue" 
                            : "bg-white border-slate-200 text-brand-blue hover:border-brand-blue hover:bg-blue-50"
                        )}
                      >
                        问题分析 <ChevronRight size={12} className={cn("transition-transform", openMenuId === issue.id && "rotate-180")} />
                      </button>

                      {/* Dropdown Menu - Positioned below the button to prevent horizontal overflow */}
                      {openMenuId === issue.id && (
                        <div className="absolute right-0 top-full mt-2 w-64 bg-white border border-slate-200 rounded-2xl shadow-2xl z-[100] py-3 animate-in fade-in slide-in-from-top-2">
                          <div className="px-4 py-2 border-b border-slate-50 mb-2">
                            <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">分析诊断建议</div>
                          </div>
                          {issue.type === '油田' && (
                            <div className="px-2 space-y-1">
                              <button 
                                onClick={() => {
                                  onNavigateToSpecialResearch('waterDrive');
                                  setOpenMenuId(null);
                                }}
                                className="w-full text-left px-3 py-3 text-xs font-bold text-slate-700 hover:bg-blue-50 hover:text-brand-blue rounded-xl transition-all flex items-center justify-between group"
                              >
                                <div className="flex items-center gap-3">
                                  <div className="w-8 h-8 rounded-lg bg-blue-50 text-brand-blue flex items-center justify-center group-hover:bg-brand-blue group-hover:text-white transition-colors">
                                    <Droplets size={16} />
                                  </div>
                                  <span>水驱效果分析</span>
                                </div>
                                <ChevronRight size={14} className="opacity-0 group-hover:opacity-100 -translate-x-2 group-hover:translate-x-0 transition-all" />
                              </button>
                              <button 
                                onClick={() => {
                                  onNavigateToSpecialResearch('decline');
                                  setOpenMenuId(null);
                                }}
                                className="w-full text-left px-3 py-3 text-xs font-bold text-slate-700 hover:bg-blue-50 hover:text-brand-blue rounded-xl transition-all flex items-center justify-between group"
                              >
                                <div className="flex items-center gap-3">
                                  <div className="w-8 h-8 rounded-lg bg-orange-50 text-orange-500 flex items-center justify-center group-hover:bg-orange-500 group-hover:text-white transition-colors">
                                    <TrendingDown size={16} />
                                  </div>
                                  <span>产量递减分析及预测</span>
                                </div>
                                <ChevronRight size={14} className="opacity-0 group-hover:opacity-100 -translate-x-2 group-hover:translate-x-0 transition-all" />
                              </button>
                              <button 
                                onClick={() => {
                                  console.log('Navigating to custom analysis');
                                  setOpenMenuId(null);
                                }}
                                className="w-full text-left px-3 py-3 text-xs font-bold text-slate-700 hover:bg-blue-50 hover:text-brand-blue rounded-xl transition-all flex items-center justify-between group"
                              >
                                <div className="flex items-center gap-3">
                                  <div className="w-8 h-8 rounded-lg bg-purple-50 text-purple-500 flex items-center justify-center group-hover:bg-purple-500 group-hover:text-white transition-colors">
                                    <Layers size={16} />
                                  </div>
                                  <span>自定义分析</span>
                                </div>
                                <ChevronRight size={14} className="opacity-0 group-hover:opacity-100 -translate-x-2 group-hover:translate-x-0 transition-all" />
                              </button>
                            </div>
                          )}
                          {issue.type === '井组' && (
                            <div className="px-2 space-y-1">
                              <button 
                                onClick={() => {
                                  onNavigateToGroupAnalysis();
                                  setOpenMenuId(null);
                                }}
                                className="w-full text-left px-3 py-3 text-xs font-bold text-slate-700 hover:bg-blue-50 hover:text-brand-blue rounded-xl transition-all flex items-center justify-between group"
                              >
                                <div className="flex items-center gap-3">
                                  <div className="w-8 h-8 rounded-lg bg-green-50 text-green-600 flex items-center justify-center group-hover:bg-green-600 group-hover:text-white transition-colors">
                                    <Target size={16} />
                                  </div>
                                  <span>注采效果诊断</span>
                                </div>
                                <ChevronRight size={14} className="opacity-0 group-hover:opacity-100 -translate-x-2 group-hover:translate-x-0 transition-all" />
                              </button>
                              <button 
                                onClick={() => {
                                  console.log('Navigating to custom analysis');
                                  setOpenMenuId(null);
                                }}
                                className="w-full text-left px-3 py-3 text-xs font-bold text-slate-700 hover:bg-blue-50 hover:text-brand-blue rounded-xl transition-all flex items-center justify-between group"
                              >
                                <div className="flex items-center gap-3">
                                  <div className="w-8 h-8 rounded-lg bg-purple-50 text-purple-500 flex items-center justify-center group-hover:bg-purple-500 group-hover:text-white transition-colors">
                                    <Layers size={16} />
                                  </div>
                                  <span>自定义分析</span>
                                </div>
                                <ChevronRight size={14} className="opacity-0 group-hover:opacity-100 -translate-x-2 group-hover:translate-x-0 transition-all" />
                              </button>
                            </div>
                          )}
                          {issue.type === '单井' && (
                            <div className="px-2 space-y-1">
                              <button 
                                onClick={() => {
                                  onNavigateToDiscovery(issue.target);
                                  setOpenMenuId(null);
                                }}
                                className="w-full text-left px-3 py-3 text-xs font-bold text-slate-700 hover:bg-blue-50 hover:text-brand-blue rounded-xl transition-all flex items-center justify-between group"
                              >
                                <div className="flex items-center gap-3">
                                  <div className="w-8 h-8 rounded-lg bg-blue-50 text-brand-blue flex items-center justify-center group-hover:bg-brand-blue group-hover:text-white transition-colors">
                                    <Activity size={16} />
                                  </div>
                                  <span>单井产量波动诊断</span>
                                </div>
                                <ChevronRight size={14} className="opacity-0 group-hover:opacity-100 -translate-x-2 group-hover:translate-x-0 transition-all" />
                              </button>
                              <button 
                                onClick={() => {
                                  console.log('Navigating to custom analysis');
                                  setOpenMenuId(null);
                                }}
                                className="w-full text-left px-3 py-3 text-xs font-bold text-slate-700 hover:bg-blue-50 hover:text-brand-blue rounded-xl transition-all flex items-center justify-between group"
                              >
                                <div className="flex items-center gap-3">
                                  <div className="w-8 h-8 rounded-lg bg-purple-50 text-purple-500 flex items-center justify-center group-hover:bg-purple-500 group-hover:text-white transition-colors">
                                    <Layers size={16} />
                                  </div>
                                  <span>自定义分析</span>
                                </div>
                                <ChevronRight size={14} className="opacity-0 group-hover:opacity-100 -translate-x-2 group-hover:translate-x-0 transition-all" />
                              </button>
                            </div>
                          )}
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
}

