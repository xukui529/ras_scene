import React, { useState } from 'react';
import { 
  ChevronLeft, 
  ChevronRight, 
  Activity, 
  Droplets, 
  TrendingUp, 
  TrendingDown,
  AlertTriangle,
  CheckCircle2,
  BarChart2,
  Layers,
  Search,
  Filter,
  ArrowRight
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
  Bar,
  ScatterChart,
  Scatter,
  ZAxis
} from 'recharts';
import { motion, AnimatePresence } from 'motion/react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Mock Data for Group Analysis
const GROUP_INJECTION_PRODUCTION_DATA = Array.from({ length: 24 }, (_, i) => ({
  month: `2024-${(i % 12 + 1).toString().padStart(2, '0')}`,
  injection: 5000 + Math.random() * 2000,
  production: 4800 + Math.random() * 1500,
  voidageReplacement: 0.9 + Math.random() * 0.3,
}));

const HALL_PLOT_DATA = Array.from({ length: 50 }, (_, i) => ({
  cumulativeInjection: i * 1000,
  slope: i * 50 + (i > 30 ? i * 20 : 0) + Math.random() * 100,
}));

interface GroupAnalysisViewProps {
  currentStep: Step;
  onStepChange: (step: Step) => void;
  onBack: () => void;
}

type Step = 'discovery' | 'analysis' | 'suggestion' | 'tracking';

export function GroupAnalysisView({ currentStep, onStepChange, onBack }: GroupAnalysisViewProps) {
  const steps = [
    { id: 'discovery', label: '发现问题', icon: <Search size={16} /> },
    { id: 'analysis', label: '寻找原因', icon: <Activity size={16} /> },
    { id: 'suggestion', label: '措施建议', icon: <Layers size={16} /> },
    { id: 'tracking', label: '效果跟踪', icon: <CheckCircle2 size={16} /> },
  ];

  return (
    <div className="flex-1 flex flex-col min-w-0 bg-slate-50">
      {/* Main Content Area */}
      <div className="flex-1 overflow-y-auto p-6">
        <AnimatePresence mode="wait">
          {currentStep === 'discovery' && (
            <motion.div 
              key="discovery"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-6"
            >
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Injection-Production Balance Chart */}
                <div className="bg-white rounded-2xl shadow-md border border-slate-200 overflow-hidden flex flex-col h-[450px] group hover:shadow-lg transition-all">
                  <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/80">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-blue-100 rounded-lg text-brand-blue shadow-sm">
                        <BarChart2 size={20} />
                      </div>
                      <span className="text-lg font-extrabold text-slate-800 tracking-tight">注采平衡分析 (I-P Balance)</span>
                    </div>
                  </div>
                  <div className="flex-1 p-6">
                    <ResponsiveContainer width="100%" height="100%">
                      <ComposedChart data={GROUP_INJECTION_PRODUCTION_DATA}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                        <XAxis dataKey="month" fontSize={10} />
                        <YAxis yAxisId="left" fontSize={10} label={{ value: '流量 (m³/d)', angle: -90, position: 'insideLeft' }} />
                        <YAxis yAxisId="right" orientation="right" fontSize={10} label={{ value: '注采比', angle: 90, position: 'insideRight' }} />
                        <Tooltip />
                        <Legend />
                        <Bar yAxisId="left" dataKey="injection" fill="#3b82f6" name="日注水量" radius={[4, 4, 0, 0]} />
                        <Bar yAxisId="left" dataKey="production" fill="#10b981" name="日产液量" radius={[4, 4, 0, 0]} />
                        <Line yAxisId="right" type="monotone" dataKey="voidageReplacement" stroke="#f59e0b" strokeWidth={2} name="地层亏空补偿比" />
                      </ComposedChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Hall Plot Chart */}
                <div className="bg-white rounded-2xl shadow-md border border-slate-200 overflow-hidden flex flex-col h-[450px] group hover:shadow-lg transition-all">
                  <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/80">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-emerald-100 rounded-lg text-emerald-600 shadow-sm">
                        <TrendingUp size={20} />
                      </div>
                      <span className="text-lg font-extrabold text-slate-800 tracking-tight">霍尔图分析 (Hall Plot)</span>
                    </div>
                  </div>
                  <div className="flex-1 p-6">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={HALL_PLOT_DATA}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                        <XAxis dataKey="cumulativeInjection" fontSize={10} label={{ value: '累积注水量 (10⁴m³)', position: 'insideBottom', offset: -5 }} />
                        <YAxis fontSize={10} label={{ value: 'Σ(P*Δt)', angle: -90, position: 'insideLeft' }} />
                        <Tooltip />
                        <Line type="monotone" dataKey="slope" stroke="#8b5cf6" strokeWidth={2} dot={false} name="霍尔曲线" />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>

              {/* Problem Summary Table */}
              <div className="bg-white rounded-2xl shadow-md border border-slate-200 overflow-hidden group hover:shadow-lg transition-all mt-8">
                <div className="p-5 border-b border-slate-100 bg-slate-50/80 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-orange-100 rounded-lg text-orange-500 shadow-sm">
                      <AlertTriangle size={20} />
                    </div>
                    <span className="text-lg font-extrabold text-slate-800 tracking-tight">异常井组预警 (Group Warnings)</span>
                  </div>
                </div>
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-slate-50 text-slate-500 text-left">
                      <th className="px-8 py-4 font-extrabold uppercase tracking-wider">井组名称</th>
                      <th className="px-8 py-4 font-extrabold uppercase tracking-wider">预警级别</th>
                      <th className="px-8 py-4 font-extrabold uppercase tracking-wider">异常类型</th>
                      <th className="px-8 py-4 font-extrabold uppercase tracking-wider">注采比</th>
                      <th className="px-8 py-4 font-extrabold uppercase tracking-wider">地层压力 (MPa)</th>
                      <th className="px-8 py-4 font-extrabold uppercase tracking-wider text-center">操作</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {[
                      { name: 'X101井组', level: 'severe', type: '注强采弱', ratio: '1.45', pressure: '28.5' },
                      { name: 'X205井组', level: 'relatively-severe', type: '注弱采强', ratio: '0.65', pressure: '22.1' },
                      { name: 'H302井组', level: 'general', type: '水窜预警', ratio: '1.10', pressure: '25.4' },
                    ].map((row, idx) => (
                      <tr key={idx} className="hover:bg-slate-50 transition-colors">
                        <td className="px-8 py-5 font-black text-slate-800 text-base tracking-tight">{row.name}</td>
                        <td className="px-8 py-5">
                          <span className={cn(
                            "px-3 py-1 rounded-full text-xs font-black text-white shadow-sm",
                            row.level === 'severe' ? 'bg-red-500' : row.level === 'relatively-severe' ? 'bg-orange-500' : 'bg-yellow-500'
                          )}>
                            {row.level === 'severe' ? '严重' : row.level === 'relatively-severe' ? '较重' : '一般'}
                          </span>
                        </td>
                        <td className="px-8 py-5 text-slate-700 font-bold">{row.type}</td>
                        <td className="px-8 py-5 text-slate-700 font-black font-mono">{row.ratio}</td>
                        <td className="px-8 py-5 text-slate-700 font-black font-mono">{row.pressure}</td>
                        <td className="px-8 py-5 text-center">
                          <button 
                            onClick={() => onStepChange('analysis')}
                            className="inline-flex items-center gap-2 px-5 py-2 bg-white border-2 border-slate-200 rounded-xl text-sm font-extrabold text-brand-blue hover:bg-brand-blue hover:text-white hover:border-brand-blue transition-all shadow-sm active:scale-95"
                          >
                            问题分析 <ArrowRight size={16} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </motion.div>
          )}

          {currentStep === 'analysis' && (
            <motion.div 
              key="analysis"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="bg-white rounded-xl shadow-sm border border-slate-200 p-8 flex flex-col items-center justify-center min-h-[500px]"
            >
              <Activity size={48} className="text-slate-300 mb-4 animate-pulse" />
              <h3 className="text-xl font-bold text-slate-800 mb-2">正在进行注采连通性分析...</h3>
              <p className="text-slate-500 text-center max-w-md">
                系统正在基于历史注采数据，利用流管模型和物质平衡方法，计算井组内各向连通系数及注水利用率。
              </p>
              <div className="mt-8 w-full max-w-lg bg-slate-100 h-2 rounded-full overflow-hidden">
                <motion.div 
                  className="h-full bg-brand-blue"
                  initial={{ width: 0 }}
                  animate={{ width: '100%' }}
                  transition={{ duration: 3 }}
                  onAnimationComplete={() => onStepChange('suggestion')}
                />
              </div>
            </motion.div>
          )}

          {currentStep === 'suggestion' && (
            <motion.div 
              key="suggestion"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="space-y-6"
            >
              <div className="bg-blue-50 border border-blue-100 rounded-xl p-6 flex items-start gap-4">
                <div className="w-12 h-12 rounded-full bg-blue-500 text-white flex items-center justify-center shrink-0 shadow-lg">
                  <Layers size={24} />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-blue-900 mb-1">智能分析结论与建议</h3>
                  <p className="text-blue-700 text-sm">
                    针对 X101 井组，分析显示主要原因为储层非均质性导致的水窜。建议实施调剖堵水措施，并优化注水强度。
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
                  <h4 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
                    <TrendingDown size={18} className="text-red-500" />
                    控水措施
                  </h4>
                  <ul className="space-y-3">
                    <li className="flex items-center gap-2 text-sm text-slate-600">
                      <div className="w-1.5 h-1.5 rounded-full bg-slate-300" />
                      对 X-107 井实施化学堵水，封堵高渗透条带
                    </li>
                    <li className="flex items-center gap-2 text-sm text-slate-600">
                      <div className="w-1.5 h-1.5 rounded-full bg-slate-300" />
                      调整 X-101 井组注水压力，降低注入强度 15%
                    </li>
                  </ul>
                </div>
                <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
                  <h4 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
                    <TrendingUp size={18} className="text-green-500" />
                    增产措施
                  </h4>
                  <ul className="space-y-3">
                    <li className="flex items-center gap-2 text-sm text-slate-600">
                      <div className="w-1.5 h-1.5 rounded-full bg-slate-300" />
                      对低压区 X-102 井实施补孔压裂
                    </li>
                    <li className="flex items-center gap-2 text-sm text-slate-600">
                      <div className="w-1.5 h-1.5 rounded-full bg-slate-300" />
                      优化注采系统，实现分层注水
                    </li>
                  </ul>
                </div>
              </div>

              <div className="flex justify-end">
                <button 
                  onClick={() => onStepChange('tracking')}
                  className="bg-brand-blue text-white px-8 py-2.5 rounded-lg font-bold shadow-lg hover:bg-blue-600 transition-all flex items-center gap-2"
                >
                  确认并提交措施 <CheckCircle2 size={18} />
                </button>
              </div>
            </motion.div>
          )}

          {currentStep === 'tracking' && (
            <motion.div 
              key="tracking"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="bg-white rounded-xl shadow-sm border border-slate-200 p-12 flex flex-col items-center justify-center text-center"
            >
              <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mb-6">
                <CheckCircle2 size={40} />
              </div>
              <h3 className="text-2xl font-bold text-slate-800 mb-2">措施已下发</h3>
              <p className="text-slate-500 max-w-md mb-8">
                井组注采优化措施已成功提交至生产调度系统。系统将持续跟踪措施后的产量变化，并于 15 天后生成效果评价报告。
              </p>
              <button 
                onClick={onBack}
                className="px-6 py-2 border border-slate-200 rounded-lg text-slate-600 font-bold hover:bg-slate-50 transition-all"
              >
                返回首页
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
