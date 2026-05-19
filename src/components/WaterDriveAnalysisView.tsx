import React, { useState, useMemo } from 'react';
import { 
  ArrowLeft, 
  TrendingUp, 
  Activity, 
  LineChart as LineChartIcon, 
  Maximize2, 
  X, 
  Plus, 
  Layout, 
  Columns, 
  Layers,
  Search,
  ChevronRight,
  Lightbulb
} from 'lucide-react';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Legend,
  ScatterChart,
  Scatter,
  ReferenceLine,
  ComposedChart,
  Area
} from 'recharts';
import { motion, AnimatePresence } from 'motion/react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// --- Data Generation ---

// 1. Tong's Chart Data
const generateTongsData = () => {
  const erValues = [25, 30, 35, 40, 45, 50];
  const points = [];
  for (let x = 0; x <= 40; x += 1) {
    const row: any = { x };
    erValues.forEach(er => {
      // fw = 1 / (1 + a * exp(-b * x/er))
      // Simplified curve fitting for visualization
      const fw = 100 / (1 + 50 * Math.exp(-0.25 * (x / (er / 35)) * 10));
      row[`er${er}`] = fw;
    });
    points.push(row);
  }

  const actual = Array.from({ length: 80 }, (_, i) => {
    const x = i * 0.3 + Math.random() * 0.5;
    // Follows roughly er=30 to er=35
    const baseFw = 100 / (1 + 40 * Math.exp(-0.22 * (x / 0.9) * 10));
    return { x, y: baseFw + (Math.random() * 15 - 7.5) };
  });

  return { curves: points, actual };
};

// 2. Stage Water Storage Rate Data
const generateStorageRateData = () => {
  const rzValues = [0.6, 0.8, 1.0, 1.2, 1.4];
  const points = [];
  for (let x = 0; x <= 100; x += 2) {
    const row: any = { x };
    rzValues.forEach(rz => {
      // Rs = 1 - (fw / (1 - (1-1/rz)*fw)) - simplified
      const fw = x / 100;
      const rs = 1 - (fw / (1 - (1 - 1/rz) * fw)) * 1.2;
      row[`rz${rz.toFixed(1)}`] = rs;
    });
    points.push(row);
  }

  const actual = Array.from({ length: 100 }, (_, i) => {
    const x = 20 + i * 0.7 + Math.random() * 2;
    const fw = x / 100;
    const baseRs = 1 - (fw / (1 - (1 - 1/1.1) * fw)) * 1.2;
    return { x, y: baseRs + (Math.random() * 0.4 - 0.2) };
  });

  return { curves: points, actual };
};

// 3. Water Drive Index Data
const generateWaterDriveIndexData = () => {
  const rzValues = [0.6, 0.8, 1.0, 1.2, 1.4];
  const points = [];
  for (let x = 0; x <= 100; x += 2) {
    const row: any = { x };
    rzValues.forEach(rz => {
      const fw = x / 100;
      // Iwd = (1/rz) * (1/(1-fw)) - fw - simplified
      let iwd = (1/rz) * (1 / (1.05 - fw)) - fw;
      if (iwd > 10) iwd = 10;
      if (iwd < -10) iwd = -10;
      row[`rz${rz.toFixed(1)}`] = iwd;
    });
    points.push(row);
  }

  const actual = Array.from({ length: 120 }, (_, i) => {
    const x = 20 + i * 0.6 + Math.random() * 2;
    const fw = x / 100;
    const baseIwd = (1/1.1) * (1 / (1.05 - fw)) - fw;
    return { x, y: baseIwd + (Math.random() * 3 - 1.5) };
  });

  return { curves: points, actual };
};

const TONGS_DATA = generateTongsData();
const STORAGE_RATE_DATA = generateStorageRateData();
const INDEX_DATA = generateWaterDriveIndexData();

// --- Components ---

interface WaterDriveAnalysisViewProps {
  onBack: () => void;
}

export function WaterDriveAnalysisView({ onBack }: WaterDriveAnalysisViewProps) {
  const [viewMode, setViewMode] = useState<'tabs' | 'split'>('tabs');
  const [activeTab, setActiveTab] = useState(0);
  const [enlargedChart, setEnlargedChart] = useState<number | null>(null);
  const [analysisList, setAnalysisList] = useState([
    { id: 0, title: '双对数坐标图', type: 'double-log' },
    { id: 1, title: '标准童氏图版法', type: 'tongs' },
    { id: 2, title: '含水率与阶段存水率关系曲线', type: 'storage' },
    { id: 3, title: '含水率与水驱指数关系曲线', type: 'index' },
  ]);

  const recommendedFunctions = [
    { id: 'double-log', title: '双对数坐标图', desc: '利用对数坐标分析生产动态特征' },
    { id: 'curve-method', title: '水驱曲线法', desc: '利用产量与累产关系评估水驱效果' },
    { id: 'rise-rate', title: '含水与含水上升率', desc: '分析含水上升规律及预警' },
    { id: 'consumption-rate', title: '耗水率与采出程度关系曲线', desc: '评估单位产油量的耗水量变化' },
  ];

  const handleAddFunction = (func: any) => {
    if (!analysisList.find(f => f.id === func.id)) {
      setAnalysisList([...analysisList, { ...func, id: Date.now() }]);
    }
  };

  const renderChart = (type: string, isEnlarged = false) => {
    switch (type) {
      case 'double-log':
        return (
          <div className="w-full h-full flex flex-col items-center justify-center bg-white p-4">
            <img 
              src="/input_file_0.png" 
              alt="双对数坐标图" 
              className="max-w-full max-h-full object-contain shadow-lg rounded-lg"
              onError={(e) => {
                // Fallback UI if image is not found at /input_file_0.png
                const target = e.target as HTMLImageElement;
                target.src = "https://placehold.co/800x600/f8f9fa/333?text=Double+Log+Plot";
                target.onerror = null;
              }}
            />
          </div>
        );
      case 'tongs':
        return (
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={TONGS_DATA.curves} margin={{ top: 20, right: 30, left: 20, bottom: 20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis 
                dataKey="x" 
                type="number" 
                domain={[0, 40]} 
                label={{ value: '采出程度(%)', position: 'insideBottom', offset: -10, fontSize: 12, fontWeight: 'bold' }} 
                fontSize={10}
              />
              <YAxis 
                domain={[0, 100]} 
                label={{ value: '含水率(%)', angle: -90, position: 'insideLeft', fontSize: 12, fontWeight: 'bold' }} 
                fontSize={10}
              />
              <Tooltip />
              <Legend verticalAlign="top" align="right" layout="vertical" wrapperStyle={{ paddingLeft: 20, fontSize: 10 }} />
              <Line type="monotone" dataKey="er25" stroke="#d97706" dot={false} name="Er=25" strokeWidth={2} />
              <Line type="monotone" dataKey="er30" stroke="#2563eb" dot={false} name="Er=30" strokeWidth={2} />
              <Line type="monotone" dataKey="er35" stroke="#16a34a" dot={false} name="Er=35" strokeWidth={2} />
              <Line type="monotone" dataKey="er40" stroke="#0ea5e9" dot={false} name="Er=40" strokeWidth={2} />
              <Line type="monotone" dataKey="er45" stroke="#ea580c" dot={false} name="Er=45" strokeWidth={2} />
              <Line type="monotone" dataKey="er50" stroke="#94a3b8" dot={false} name="Er=50" strokeWidth={2} />
              <Scatter name="实际" data={TONGS_DATA.actual} fill="#0000ff" />
            </ComposedChart>
          </ResponsiveContainer>
        );
      case 'storage':
        return (
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={STORAGE_RATE_DATA.curves} margin={{ top: 20, right: 30, left: 20, bottom: 20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis 
                dataKey="x" 
                type="number" 
                domain={[0, 100]} 
                label={{ value: '含水率(%)', position: 'insideBottom', offset: -10, fontSize: 12, fontWeight: 'bold' }} 
                fontSize={10}
              />
              <YAxis 
                domain={[-1.5, 1.0]} 
                label={{ value: '阶段存水率', angle: -90, position: 'insideLeft', fontSize: 12, fontWeight: 'bold' }} 
                fontSize={10}
              />
              <Tooltip />
              <Legend verticalAlign="top" align="right" layout="vertical" wrapperStyle={{ paddingLeft: 20, fontSize: 10 }} />
              <Line type="monotone" dataKey="rz0.6" stroke="#2563eb" dot={false} name="Rz=0.6" strokeWidth={2} />
              <Line type="monotone" dataKey="rz0.8" stroke="#ea580c" dot={false} name="Rz=0.8" strokeWidth={2} />
              <Line type="monotone" dataKey="rz1.0" stroke="#000000" dot={false} name="Rz=1.0" strokeWidth={2} />
              <Line type="monotone" dataKey="rz1.2" stroke="#d97706" dot={false} name="Rz=1.2" strokeWidth={2} />
              <Line type="monotone" dataKey="rz1.4" stroke="#9333ea" dot={false} name="Rz=1.4" strokeWidth={2} />
              <Scatter name="实际" data={STORAGE_RATE_DATA.actual} fill="#ff0000" />
              <ReferenceLine y={0} stroke="#64748b" strokeDasharray="3 3" />
            </ComposedChart>
          </ResponsiveContainer>
        );
      case 'index':
        return (
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={INDEX_DATA.curves} margin={{ top: 20, right: 30, left: 20, bottom: 20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis 
                dataKey="x" 
                type="number" 
                domain={[0, 100]} 
                label={{ value: '含水率(%)', position: 'insideBottom', offset: -10, fontSize: 12, fontWeight: 'bold' }} 
                fontSize={10}
              />
              <YAxis 
                domain={[-10, 10]} 
                label={{ value: '水驱指数', angle: -90, position: 'insideLeft', fontSize: 12, fontWeight: 'bold' }} 
                fontSize={10}
              />
              <Tooltip />
              <Legend verticalAlign="top" align="right" layout="vertical" wrapperStyle={{ paddingLeft: 20, fontSize: 10 }} />
              <Line type="monotone" dataKey="rz0.6" stroke="#2563eb" dot={false} name="Rz=0.6" strokeWidth={2} />
              <Line type="monotone" dataKey="rz0.8" stroke="#ea580c" dot={false} name="Rz=0.8" strokeWidth={2} />
              <Line type="monotone" dataKey="rz1.0" stroke="#94a3b8" dot={false} name="Rz=1.0" strokeWidth={2} />
              <Line type="monotone" dataKey="rz1.2" stroke="#d97706" dot={false} name="Rz=1.2" strokeWidth={2} />
              <Line type="monotone" dataKey="rz1.4" stroke="#db2777" dot={false} name="Rz=1.4" strokeWidth={2} />
              <Scatter name="实际" data={INDEX_DATA.actual} fill="#ff0000" />
              <ReferenceLine y={1} stroke="#64748b" strokeDasharray="3 3" />
            </ComposedChart>
          </ResponsiveContainer>
        );
      default:
        return (
          <div className="flex flex-col items-center justify-center h-full text-slate-400">
            <Activity size={48} strokeWidth={1} className="mb-2" />
            <span className="text-sm">功能分析模块</span>
          </div>
        );
    }
  };

  return (
    <div className="flex-1 flex flex-col bg-slate-50 overflow-hidden">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 p-4 flex items-center justify-between shrink-0 z-10 shadow-sm">
        <div className="flex items-center gap-4">
          <button 
            onClick={onBack}
            className="p-2 hover:bg-slate-100 rounded-full text-slate-500 transition-colors"
          >
            <ArrowLeft size={20} />
          </button>
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-100 rounded-lg text-brand-blue shadow-sm">
              <TrendingUp size={20} />
            </div>
            <h1 className="text-xl font-extrabold text-slate-900 tracking-tight">专题研究 - 水驱效果分析</h1>
          </div>
        </div>

        <div className="flex items-center gap-2 bg-slate-100 p-1 rounded-xl">
          <button 
            onClick={() => setViewMode('tabs')}
            className={cn(
              "flex items-center gap-2 px-4 py-1.5 rounded-lg text-xs font-bold transition-all",
              viewMode === 'tabs' ? "bg-white text-brand-blue shadow-sm" : "text-slate-500 hover:text-slate-700"
            )}
          >
            <Layout size={14} /> Tab展示
          </button>
          <button 
            onClick={() => setViewMode('split')}
            className={cn(
              "flex items-center gap-2 px-4 py-1.5 rounded-lg text-xs font-bold transition-all",
              viewMode === 'split' ? "bg-white text-brand-blue shadow-sm" : "text-slate-500 hover:text-slate-700"
            )}
          >
            <Columns size={14} /> 分屏展示
          </button>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* Main Content Area */}
        <div className="flex-1 flex flex-col overflow-hidden p-4">
          {viewMode === 'tabs' ? (
            <div className="flex-1 flex flex-col bg-white rounded-2xl shadow-md border border-slate-200/60 overflow-hidden">
              <div className="flex border-b border-slate-100 bg-slate-50/50">
                {analysisList.map((item, idx) => (
                  <button
                    key={item.id}
                    onClick={() => setActiveTab(idx)}
                    className={cn(
                      "px-6 py-3 text-sm font-bold transition-all border-r border-slate-100 relative",
                      activeTab === idx ? "bg-white text-brand-blue" : "text-slate-500 hover:bg-white/50"
                    )}
                  >
                    {item.title}
                    {activeTab === idx && (
                      <motion.div layoutId="activeTab" className="absolute bottom-0 left-0 right-0 h-1 bg-brand-blue" />
                    )}
                  </button>
                ))}
                <button className="px-6 py-3 text-slate-400 hover:text-brand-blue transition-colors flex items-center gap-2 text-sm font-bold">
                  <Plus size={16} /> 添加分析
                </button>
              </div>
              <div className="flex-1 p-6 relative">
                <button 
                  onClick={() => setEnlargedChart(activeTab)}
                  className="absolute top-4 right-4 p-2 bg-slate-100 text-slate-500 rounded-lg hover:bg-brand-blue hover:text-white transition-all z-10"
                >
                  <Maximize2 size={16} />
                </button>
                {renderChart(analysisList[activeTab]?.type)}
              </div>
            </div>
          ) : (
            <div className="flex-1 grid grid-cols-2 gap-4 overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-slate-200">
              {analysisList.map((item, idx) => (
                <div key={item.id} className="bg-white rounded-2xl shadow-md border border-slate-200/60 flex flex-col h-[400px] group">
                  <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                    <span className="text-sm font-bold text-slate-800">{item.title}</span>
                    <button 
                      onClick={() => setEnlargedChart(idx)}
                      className="p-1.5 bg-white border border-slate-200 rounded-lg text-slate-400 opacity-0 group-hover:opacity-100 hover:text-brand-blue transition-all"
                    >
                      <Maximize2 size={14} />
                    </button>
                  </div>
                  <div className="flex-1 p-4">
                    {renderChart(item.type)}
                  </div>
                </div>
              ))}
              <div className="border-2 border-dashed border-slate-200 rounded-2xl flex flex-col items-center justify-center text-slate-400 hover:border-brand-blue hover:text-brand-blue transition-all cursor-pointer bg-white/50 h-[400px]">
                <Plus size={48} strokeWidth={1} className="mb-2" />
                <span className="text-sm font-bold">点击加入新功能</span>
              </div>
            </div>
          )}
        </div>

        {/* Right Sidebar - Recommended Functions */}
        <aside className="w-80 bg-white border-l border-slate-200 flex flex-col shrink-0">
          <div className="p-4 border-b border-slate-100 bg-slate-50/50">
            <div className="flex items-center gap-2 mb-4 text-brand-blue">
              <Lightbulb size={16} />
              <span className="text-sm font-extrabold">相关功能推荐</span>
            </div>
            <div className="relative">
              <input 
                type="text" 
                placeholder="搜索分析功能..." 
                className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2 text-xs focus:outline-none focus:border-brand-blue transition-all shadow-sm"
              />
              <Search size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-4">
            {recommendedFunctions.map(func => (
              <div 
                key={func.id}
                onClick={() => handleAddFunction({ ...func, type: func.id })}
                className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-white hover:border-brand-blue/50 hover:shadow-lg transition-all cursor-pointer"
              >
                <div className="p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div className="w-10 h-10 rounded-xl bg-blue-50 text-brand-blue flex items-center justify-center shadow-inner">
                      <LineChartIcon size={20} />
                    </div>
                    <div className="flex items-center gap-2">
                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          // Handle enlarge logic if needed for sidebar items
                        }}
                        className="p-1.5 bg-slate-50 rounded-lg text-slate-400 hover:text-brand-blue transition-colors"
                      >
                        <Maximize2 size={14} />
                      </button>
                      <ChevronRight size={18} className="text-slate-300 group-hover:text-brand-blue transition-all" />
                    </div>
                  </div>
                  <h4 className="text-sm font-extrabold text-slate-800 mb-1 group-hover:text-brand-blue transition-colors">{func.title}</h4>
                  <p className="text-xs text-slate-500 leading-relaxed line-clamp-2">{func.desc}</p>
                </div>
                <div className="h-1 w-full bg-gradient-to-r from-brand-blue to-blue-400 opacity-0 group-hover:opacity-100 transition-opacity" />
              </div>
            ))}

            <div className="mt-4 p-4 bg-slate-50 rounded-2xl border border-slate-200 border-dashed text-center">
              <p className="text-[10px] text-slate-400 font-medium">更多功能正在持续更新中...</p>
            </div>
          </div>
        </aside>
      </div>

      {/* Enlarged Chart Modal */}
      <AnimatePresence>
        {enlargedChart !== null && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-8">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
              onClick={() => setEnlargedChart(null)}
            />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="relative bg-white rounded-3xl shadow-2xl w-full max-w-6xl h-[80vh] flex flex-col overflow-hidden"
            >
              <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-blue-100 rounded-lg text-brand-blue">
                    <LineChartIcon size={20} />
                  </div>
                  <h3 className="text-lg font-extrabold text-slate-800">{analysisList[enlargedChart]?.title}</h3>
                </div>
                <button 
                  onClick={() => setEnlargedChart(null)}
                  className="p-2 hover:bg-slate-200 rounded-full text-slate-500 transition-colors"
                >
                  <X size={24} />
                </button>
              </div>
              <div className="flex-1 p-8">
                {renderChart(analysisList[enlargedChart]?.type, true)}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
