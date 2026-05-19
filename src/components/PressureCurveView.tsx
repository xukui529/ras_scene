import React, { useState } from 'react';
import { 
  ChevronLeft, 
  Calendar, 
  Search, 
  Lightbulb, 
  User, 
  TrendingUp, 
  TrendingDown,
  Activity,
  Target,
  Droplets,
  Zap,
  BarChart2, 
  ScatterChart as ScatterIcon,
  LineChart as LineIcon,
  Plus,
  Save,
  Maximize2,
  Filter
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
  ComposedChart,
  Area,
  Scatter,
  ScatterChart
} from 'recharts';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface PressureCurveViewProps {
  onBack: () => void;
}

const MOCK_PRESSURE_DATA = [
  { month: 'Sep-11', pressure: 17.5 },
  { month: 'Jan-12', pressure: 16.8 },
  { month: 'May-12', pressure: 16.2 },
  { month: 'Sep-12', pressure: 15.6 },
  { month: 'Jan-13', pressure: 15.1 },
  { month: 'May-13', pressure: 14.9 },
  { month: 'Sep-13', pressure: 14.5 },
  { month: 'Jan-14', pressure: 14.4 },
  { month: 'May-14', pressure: 14.2 },
  { month: 'Sep-14', pressure: 14.4 },
  { month: 'Jan-15', pressure: 14.5 },
  { month: 'May-15', pressure: 14.3 },
  { month: 'Sep-15', pressure: 14.3 },
  { month: 'Jan-16', pressure: 14.2 },
  { month: 'May-16', pressure: 14.2 },
  { month: 'Sep-16', pressure: 14.3 },
  { month: 'Jan-17', pressure: 14.1 },
  { month: 'May-17', pressure: 14.3 },
  { month: 'Sep-17', pressure: 14.2 },
  { month: 'Jan-18', pressure: 14.2 },
  { month: 'May-18', pressure: 14.3 },
  { month: 'Sep-18', pressure: 14.2 },
  { month: 'Jan-19', pressure: 14.1 },
];

const RECOMMENDATIONS = [
  { id: 'scatter', title: '油田压力散点', icon: <ScatterIcon size={14} />, category: '压力分析' },
  { id: 'baseline', title: '历年基准面压力图', icon: <BarChart2 size={14} />, category: '压力分析' },
  { id: 'combined', title: '注采比、采液速度和地层压力曲线', icon: <TrendingUp size={14} />, category: '综合分析' },
];

export function PressureCurveView({ onBack }: PressureCurveViewProps) {
  const [selectedYear, setSelectedYear] = useState('2026');
  const [selectedMonth, setSelectedMonth] = useState('03');
  const [rightTab, setRightTab] = useState<'recommend' | 'analysis'>('recommend');
  const [searchQuery, setSearchQuery] = useState('');

  return (
    <div className="flex-1 flex flex-col bg-slate-50 overflow-hidden">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between shrink-0 z-10 shadow-sm">
        <div className="flex items-center gap-6">
          <button 
            onClick={onBack}
            className="p-2.5 hover:bg-slate-100 rounded-full text-slate-500 transition-all active:scale-90"
          >
            <ChevronLeft size={24} />
          </button>
          <div className="h-8 w-px bg-slate-200" />
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-100 rounded-lg text-brand-blue shadow-sm">
              <TrendingUp size={24} />
            </div>
            <h1 className="text-xl font-extrabold text-slate-900 tracking-tight">油田压力曲线分析</h1>
          </div>
        </div>
        
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5">
            <Calendar size={14} className="text-slate-400" />
            <select 
              value={selectedYear}
              onChange={(e) => setSelectedYear(e.target.value)}
              className="text-xs font-bold bg-transparent focus:outline-none"
            >
              <option value="2024">2024年</option>
              <option value="2025">2025年</option>
              <option value="2026">2026年</option>
            </select>
            <select 
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="text-xs font-bold bg-transparent focus:outline-none"
            >
              {Array.from({ length: 12 }, (_, i) => (
                <option key={i + 1} value={String(i + 1).padStart(2, '0')}>
                  {i + 1}月
                </option>
              ))}
            </select>
          </div>
          <button className="bg-brand-blue text-white px-4 py-1.5 rounded-lg text-xs font-bold shadow-sm hover:bg-brand-blue/90 transition-all flex items-center gap-2">
            <Filter size={14} /> 执行筛选
          </button>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* Main Chart Area */}
        <main className="flex-1 overflow-y-auto p-6 flex flex-col gap-6">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-md p-10 flex flex-col min-h-[650px] group hover:shadow-lg transition-all">
            <div className="flex items-center justify-between mb-10">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-red-100 rounded-xl text-red-600 shadow-sm">
                  <LineIcon size={24} />
                </div>
                <div>
                  <h2 className="text-xl font-black text-slate-900 tracking-tight">地层压力变化趋势图</h2>
                  <p className="text-sm font-medium text-slate-500 mt-1">数据统计周期：2011-09 至 2021-08</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <button className="p-2.5 hover:bg-slate-100 rounded-xl text-slate-400 transition-all active:scale-90">
                  <Maximize2 size={20} />
                </button>
                <button className="p-2.5 hover:bg-slate-100 rounded-xl text-slate-400 transition-all active:scale-90">
                  <Save size={20} />
                </button>
              </div>
            </div>

            <div className="flex-1">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={MOCK_PRESSURE_DATA} margin={{ top: 20, right: 30, left: 20, bottom: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                  <XAxis 
                    dataKey="month" 
                    fontSize={12} 
                    tick={{ fill: '#475569' }}
                    axisLine={{ stroke: '#94a3b8' }}
                    tickLine={{ stroke: '#94a3b8' }}
                    interval={2}
                  />
                  <YAxis 
                    fontSize={12} 
                    tick={{ fill: '#475569' }}
                    axisLine={{ stroke: '#94a3b8' }}
                    tickLine={{ stroke: '#94a3b8' }}
                    domain={[0, 20]}
                    ticks={[0, 5, 10, 15]}
                    label={{ value: '地层压力（MPa）', angle: -90, position: 'insideLeft', fontSize: 14, fill: '#1e293b', offset: -10 }}
                  />
                  <Tooltip 
                    contentStyle={{ borderRadius: '8px', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="pressure" 
                    stroke="#b91c1c" 
                    strokeWidth={3}
                    dot={{ r: 5, fill: '#b91c1c', strokeWidth: 0 }}
                    activeDot={{ r: 7, fill: '#991b1b' }}
                    name="地层压力" 
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>

            <div className="mt-10 grid grid-cols-4 gap-6">
              {[
                { label: '当前平均压力', value: '14.1', unit: 'MPa', trend: -0.2, icon: <Activity size={18} /> },
                { label: '压力保持率', value: '94.2', unit: '%', trend: -0.1, icon: <Target size={18} /> },
                { label: '平均注采比', value: '1.02', unit: '', trend: 0.02, icon: <Droplets size={18} /> },
                { label: '采液速度', value: '158.4', unit: 'm³/d', trend: 1.5, icon: <Zap size={18} /> },
              ].map((stat, i) => (
                <div key={i} className="bg-slate-50 rounded-2xl p-6 border border-slate-100 shadow-sm hover:shadow-md transition-all">
                  <div className="flex items-center gap-2 text-slate-500 mb-2">
                    {stat.icon}
                    <div className="text-xs font-extrabold uppercase tracking-wider">{stat.label}</div>
                  </div>
                  <div className="flex items-baseline gap-2">
                    <span className="text-2xl font-black text-slate-900">{stat.value}</span>
                    <span className="text-xs font-bold text-slate-400">{stat.unit}</span>
                  </div>
                  <div className={cn(
                    "text-xs font-black mt-2 flex items-center gap-1",
                    stat.trend > 0 ? 'text-emerald-600' : 'text-red-600'
                  )}>
                    {stat.trend > 0 ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
                    {Math.abs(stat.trend)}% {stat.trend > 0 ? '上升' : '下降'}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </main>

        {/* Right Sidebar */}
        <aside className="w-72 bg-white border-l border-slate-200 flex flex-col shrink-0">
          <div className="p-4 border-b border-slate-100 bg-slate-50/50">
            <div className="flex gap-2 p-1 bg-slate-200/50 rounded-lg mb-4">
              <div className="flex-1 py-1.5 text-[10px] font-bold rounded-md bg-white text-brand-blue shadow-sm flex items-center justify-center gap-1">
                <Lightbulb size={12} /> 相关推荐
              </div>
            </div>
            <div className="relative">
              <input 
                type="text" 
                placeholder="搜索分析功能..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-white border border-slate-200 rounded-lg px-3 py-1.5 text-[10px] focus:outline-none focus:ring-1 focus:ring-brand-blue"
              />
              <Search size={12} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-4">
            <div className="space-y-6">
              {Object.entries(
                RECOMMENDATIONS
                  .filter(r => r.title.includes(searchQuery))
                  .reduce((acc, curr) => {
                    if (!acc[curr.category]) acc[curr.category] = [];
                    acc[curr.category].push(curr);
                    return acc;
                  }, {} as Record<string, typeof RECOMMENDATIONS>)
              ).map(([category, items]) => (
                <div key={category}>
                  <div className="text-[10px] font-bold text-slate-400 uppercase mb-3 tracking-wider">{category}</div>
                  <div className="space-y-2">
                    {items.map((item) => (
                      <div 
                        key={item.id}
                        className="p-3 border border-slate-100 rounded-xl text-[11px] text-slate-600 hover:border-brand-blue hover:text-brand-blue hover:bg-blue-50 transition-all cursor-pointer group flex items-center gap-3"
                      >
                        <div className="w-8 h-8 rounded-lg bg-slate-50 text-slate-400 flex items-center justify-center group-hover:bg-brand-blue group-hover:text-white transition-colors">
                          {item.icon}
                        </div>
                        <span className="font-medium leading-tight flex-1">{item.title}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
