import React, { useState, useMemo } from 'react';
import { 
  Activity, 
  AlertCircle, 
  AlertTriangle,
  Save,
  Search,
  ChevronRight,
  Lightbulb,
  ChevronLeft,
  TrendingUp,
  Calendar,
  FileText,
  BarChart3,
  CheckCircle2,
  Filter,
  ArrowLeft,
  Target,
  Zap,
  Layers,
  Table as TableIcon,
  LineChart as LineChartIcon
} from 'lucide-react';
import { Well } from '../types';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { FunctionMenu } from './FunctionMenu';
import {
  ComposedChart,
  Line,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ReferenceLine
} from 'recharts';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface EffectTrackingViewProps {
  well: Well | undefined;
  conclusion?: any;
  onBack?: () => void;
}

const MOCK_TABLE_DATA = [
  { id: 'SZ36-1-B7', area: '', sand: '', type: '酸化', preLiq: '101.20', preOil: '6.90', preWater: '93', planDate: '2025-03-25', planIncOil: '16.00', planCumOil: '0.1000', actDate: '2025-03-25', actLiq: '619.63', actOil: '23.30', actWater: '96', actIncLiq: '16.40', actIncOil: '16.40', liqMulti: '', oilMulti: '', waterDrop: '', actCumOil: '0.0965', validDays: '', remark: '' },
  { id: 'SZ36-1-B14', area: '', sand: '', type: '酸化', preLiq: '15.00', preOil: '15.00', preWater: '0', planDate: '2025-01-01', planIncOil: '9.00', planCumOil: '0.2372', actDate: '2025-01-01', actLiq: '199.14', actOil: '14.63', actWater: '93', actIncLiq: '0.00', actIncOil: '0.00', liqMulti: '', oilMulti: '', waterDrop: '', actCumOil: '0.2318', validDays: '', remark: '' },
  { id: 'SZ36-1-K3S1', area: '', sand: '', type: '酸化', preLiq: '21.83', preOil: '4.37', preWater: '80', planDate: '2025-01-08', planIncOil: '0.00', planCumOil: '0.0889', actDate: '2025-01-08', actLiq: '21.54', actOil: '2.87', actWater: '87', actIncLiq: '0.00', actIncOil: '0.00', liqMulti: '', oilMulti: '', waterDrop: '', actCumOil: '0.0889', validDays: '', remark: '' },
  { id: 'SZ36-1-K13', area: '', sand: '', type: '防控砂作业', preLiq: '169.00', preOil: '17.00', preWater: '90', planDate: '2025-03-25', planIncOil: '0.00', planCumOil: '0.0051', actDate: '2025-03-25', actLiq: '130.41', actOil: '20.06', actWater: '85', actIncLiq: '3.06', actIncOil: '3.06', liqMulti: '', oilMulti: '', waterDrop: '', actCumOil: '0.0070', validDays: '', remark: '' },
  { id: 'X-107', area: 'Block A', sand: 'Layer P2', type: '换大泵', preLiq: '253.00', preOil: '18.00', preWater: '93', planDate: '2025-01-21', planIncOil: '3.00', planCumOil: '0.2470', actDate: '2025-01-21', actLiq: '379.15', actOil: '22.07', actWater: '94', actIncLiq: '4.07', actIncOil: '4.07', liqMulti: '', oilMulti: '', waterDrop: '', actCumOil: '0.2477', validDays: '', remark: '' },
];

const MOCK_CHART_DATA = Array.from({ length: 60 }, (_, i) => {
  const date = new Date(2025, 0, i + 1);
  const dateStr = date.toISOString().split('T')[0];
  const isAfterMeasure = i >= 30;
  
  const predictedOil = 22 - i * 0.05; // Baseline decline
  const actualOil = isAfterMeasure 
    ? 35 - (i - 30) * 0.15 + Math.random() * 4 
    : 22 - i * 0.05 + Math.random() * 2;
    
  return {
    date: dateStr,
    actualOil: Number(actualOil.toFixed(2)),
    predictedOil: Number(predictedOil.toFixed(2)),
    actualCumOil: Number((actualOil * (i + 1) * 0.1).toFixed(2)),
    predictedCumOil: Number((predictedOil * (i + 1) * 0.1).toFixed(2)),
  };
});

export const EffectTrackingView: React.FC<EffectTrackingViewProps> = ({ well, conclusion, onBack }) => {
  const [startDate, setStartDate] = useState('2025-01-01');
  const [endDate, setEndDate] = useState('2025-03-01');

  const wellData = useMemo(() => {
    if (!well) return [];
    const data = MOCK_TABLE_DATA.filter(d => d.id === well.id);
    return data.length > 0 ? data : [MOCK_TABLE_DATA[4]]; // Fallback to X-107 mock data
  }, [well]);

  if (!well) return null;

  return (
    <div className="flex-1 flex flex-col bg-slate-50 overflow-hidden relative">
      {/* Top Well Info */}
      <div className="bg-white border-b border-slate-200 p-5 flex items-center justify-between shrink-0 z-10 shadow-sm">
        <div className="flex items-center gap-8">
          <button 
            onClick={onBack}
            className="p-2 hover:bg-slate-100 rounded-full text-slate-500 transition-colors"
          >
            <ArrowLeft size={20} />
          </button>
          
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center text-brand-blue shadow-inner">
              <Activity size={28} />
            </div>
            <div>
              <div className="text-xl font-extrabold text-slate-900 flex items-center gap-3">
                井号: {well.id}
                <span className={cn(
                  "px-3 py-1 rounded-full text-xs font-bold text-white shadow-sm",
                  well.warningLevel === 'severe' ? 'bg-red-500' : 'bg-orange-500'
                )}>
                  <AlertCircle size={12} className="inline mr-1.5" />
                  {well.warningLevel === 'severe' ? '严重' : '较重'}
                </span>
              </div>
              <div className="text-xs text-slate-500 flex gap-4 mt-1 font-medium">
                <span className="flex items-center gap-1"><Layers size={12} /> 区块: Block A</span>
                <span className="flex items-center gap-1"><Target size={12} /> 井组: Group 3</span>
                <span className="flex items-center gap-1"><Zap size={12} /> 层位: Layer P2</span>
                <span className="flex items-center gap-1"><TrendingUp size={12} /> 举升: ESP</span>
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-6">
          <div className="flex items-center gap-3">
            <span className="text-sm font-bold text-slate-700">问题类型:</span>
            <div className="border border-slate-200 rounded-lg px-4 py-2 text-sm bg-slate-50 flex items-center gap-3 font-bold text-slate-800 shadow-sm">
              {well.problemType}
              <AlertTriangle size={16} className="text-orange-500" />
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* Main Analysis Area */}
        <div className="flex-1 flex flex-col overflow-y-auto p-6 space-y-8">
          {/* Table Section */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-md overflow-hidden flex flex-col transition-all hover:shadow-lg">
            <div className="p-5 border-b border-slate-100 bg-slate-50/80 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <TableIcon size={20} className="text-brand-blue" />
                <h3 className="font-extrabold text-slate-800 text-lg">油井增产措施进展汇总对比</h3>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-400 font-medium italic">数据更新: 2025-03-26</span>
              </div>
            </div>
            <div className="p-5 overflow-x-auto">
              <table className="w-full text-xs border-collapse min-w-max">
                <thead className="bg-slate-50 text-slate-700">
                  <tr>
                    <th className="border border-slate-200 p-3 font-extrabold align-middle bg-slate-100/50" rowSpan={2}>井号</th>
                    <th className="border border-slate-200 p-3 font-extrabold align-middle bg-slate-100/50" rowSpan={2}>井区</th>
                    <th className="border border-slate-200 p-3 font-extrabold align-middle bg-slate-100/50" rowSpan={2}>砂体</th>
                    <th className="border border-slate-200 p-3 font-extrabold align-middle bg-slate-100/50" rowSpan={2}>措施类型</th>
                    <th className="border border-slate-200 p-3 font-extrabold text-center bg-blue-50/50 text-brand-blue" colSpan={3}>措施前</th>
                    <th className="border border-slate-200 p-3 font-extrabold text-center bg-emerald-50/50 text-emerald-700" colSpan={3}>计划实施时间与预测效果</th>
                    <th className="border border-slate-200 p-3 font-extrabold text-center bg-orange-50/50 text-orange-700" colSpan={11}>实际实施时间与效果（“日产”为近3日平均值）</th>
                    <th className="border border-slate-200 p-3 font-extrabold align-middle bg-slate-100/50" rowSpan={2}>备注</th>
                  </tr>
                  <tr>
                    <th className="border border-slate-200 p-2 font-bold text-center bg-blue-50/30">日产液<br/><span className="text-[10px] text-slate-400 font-normal">m³</span></th>
                    <th className="border border-slate-200 p-2 font-bold text-center bg-blue-50/30">日产油<br/><span className="text-[10px] text-slate-400 font-normal">m³</span></th>
                    <th className="border border-slate-200 p-2 font-bold text-center bg-blue-50/30">含水<br/><span className="text-[10px] text-slate-400 font-normal">%</span></th>
                    
                    <th className="border border-slate-200 p-2 font-bold text-center bg-emerald-50/30">实施时间</th>
                    <th className="border border-slate-200 p-2 font-bold text-center bg-emerald-50/30">日增油<br/><span className="text-[10px] text-slate-400 font-normal">m³</span></th>
                    <th className="border border-slate-200 p-2 font-bold text-center bg-emerald-50/30">累增油<br/><span className="text-[10px] text-slate-400 font-normal">10⁴m³</span></th>
                    
                    <th className="border border-slate-200 p-2 font-bold text-center bg-orange-50/30">实施时间</th>
                    <th className="border border-slate-200 p-2 font-bold text-center bg-orange-50/30">日产液<br/><span className="text-[10px] text-slate-400 font-normal">m³</span></th>
                    <th className="border border-slate-200 p-2 font-bold text-center bg-orange-50/30">日产油<br/><span className="text-[10px] text-slate-400 font-normal">m³</span></th>
                    <th className="border border-slate-200 p-2 font-bold text-center bg-orange-50/30">含水<br/><span className="text-[10px] text-slate-400 font-normal">%</span></th>
                    <th className="border border-slate-200 p-2 font-bold text-center bg-orange-50/30">日增液<br/><span className="text-[10px] text-slate-400 font-normal">m³</span></th>
                    <th className="border border-slate-200 p-2 font-bold text-center bg-orange-50/30">日增油<br/><span className="text-[10px] text-slate-400 font-normal">m³</span></th>
                    <th className="border border-slate-200 p-2 font-bold text-center bg-orange-50/30">增液倍<br/>数</th>
                    <th className="border border-slate-200 p-2 font-bold text-center bg-orange-50/30">增油倍<br/>数</th>
                    <th className="border border-slate-200 p-2 font-bold text-center bg-orange-50/30">日降水<br/><span className="text-[10px] text-slate-400 font-normal">%</span></th>
                    <th className="border border-slate-200 p-2 font-bold text-center bg-orange-50/30">累增油<br/><span className="text-[10px] text-slate-400 font-normal">10⁴m³</span></th>
                    <th className="border border-slate-200 p-2 font-bold text-center bg-orange-50/30">有效<br/><span className="text-[10px] text-slate-400 font-normal">d</span></th>
                  </tr>
                </thead>
                <tbody className="bg-white">
                  {wellData.map((row, i) => (
                    <tr key={i} className="hover:bg-blue-50/50 transition-colors group">
                      <td className="border border-slate-200 p-2.5 text-center text-slate-700 font-bold">{row.id}</td>
                      <td className="border border-slate-200 p-2.5 text-center text-slate-700">{row.area}</td>
                      <td className="border border-slate-200 p-2.5 text-center text-slate-700">{row.sand}</td>
                      <td className="border border-slate-200 p-2.5 text-center text-slate-700 font-medium text-brand-blue">{row.type}</td>
                      <td className="border border-slate-200 p-2.5 text-right text-slate-700">{row.preLiq}</td>
                      <td className="border border-slate-200 p-2.5 text-right text-slate-700">{row.preOil}</td>
                      <td className="border border-slate-200 p-2.5 text-right text-slate-700">{row.preWater}</td>
                      <td className="border border-slate-200 p-2.5 text-center text-slate-700">{row.planDate}</td>
                      <td className="border border-slate-200 p-2.5 text-right text-slate-700 font-bold text-emerald-600">{row.planIncOil}</td>
                      <td className="border border-slate-200 p-2.5 text-right text-slate-700">{row.planCumOil}</td>
                      <td className="border border-slate-200 p-2.5 text-center text-slate-700">{row.actDate}</td>
                      <td className="border border-slate-200 p-2.5 text-right text-slate-700">{row.actLiq}</td>
                      <td className="border border-slate-200 p-2.5 text-right text-slate-700 font-bold text-orange-600">{row.actOil}</td>
                      <td className="border border-slate-200 p-2.5 text-right text-slate-700">{row.actWater}</td>
                      <td className="border border-slate-200 p-2.5 text-right text-slate-700">{row.actIncLiq}</td>
                      <td className="border border-slate-200 p-2.5 text-right text-slate-700 font-bold text-orange-600">{row.actIncOil}</td>
                      <td className="border border-slate-200 p-2.5 text-right text-slate-700">{row.liqMulti}</td>
                      <td className="border border-slate-200 p-2.5 text-right text-slate-700">{row.oilMulti}</td>
                      <td className="border border-slate-200 p-2.5 text-right text-slate-700">{row.waterDrop}</td>
                      <td className="border border-slate-200 p-2.5 text-right text-slate-700 font-bold">{row.actCumOil}</td>
                      <td className="border border-slate-200 p-2.5 text-right text-slate-700">{row.validDays}</td>
                      <td className="border border-slate-200 p-2.5 text-center text-slate-700 italic text-slate-400">{row.remark || '-'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Chart Section */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-md p-8 transition-all hover:shadow-lg">
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-6">
                <div className="flex items-center gap-3">
                  <Filter size={18} className="text-slate-400" />
                  <span className="text-sm font-extrabold text-slate-700">时间范围</span>
                </div>
                <div className="flex items-center gap-3 bg-slate-50 p-1 rounded-lg border border-slate-200">
                  <input 
                    type="date" 
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="bg-transparent rounded px-3 py-1.5 text-xs font-bold text-slate-700 focus:outline-none"
                  />
                  <span className="text-slate-400 font-bold">至</span>
                  <input 
                    type="date" 
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="bg-transparent rounded px-3 py-1.5 text-xs font-bold text-slate-700 focus:outline-none"
                  />
                </div>
                <div className="flex items-center gap-3">
                  <button className="bg-white border-2 border-brand-blue text-brand-blue px-8 py-2 rounded-xl text-xs font-extrabold hover:bg-blue-50 transition-all active:scale-95 shadow-sm">
                    查询
                  </button>
                  <button className="bg-brand-blue text-white px-8 py-2 rounded-xl text-xs font-extrabold hover:bg-brand-blue/90 transition-all active:scale-95 shadow-md">
                    保存
                  </button>
                </div>
              </div>
              <div className="flex items-center gap-2 text-slate-400">
                <Calendar size={16} />
                <span className="text-xs font-medium">最后分析日: 2025-03-26</span>
              </div>
            </div>

            <div className="flex items-center gap-3 mb-8 justify-center">
              <BarChart3 size={24} className="text-brand-blue" />
              <h3 className="text-center font-extrabold text-slate-800 text-xl">{well.id}井措施增油量统计图</h3>
            </div>

            <div className="flex flex-col gap-8">
              <div className="h-[450px] w-full bg-slate-50/30 rounded-2xl p-4 border border-slate-100">
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart data={MOCK_CHART_DATA} margin={{ top: 20, right: 30, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                    <XAxis 
                      dataKey="date" 
                      fontSize={11} 
                      tick={{ fill: '#64748b', fontWeight: 600 }}
                      tickFormatter={(val) => {
                        const parts = val.split('-');
                        return `${parts[1]}/${parts[2]}`;
                      }}
                      axisLine={{ stroke: '#cbd5e1' }}
                    />
                    <YAxis 
                      yAxisId="left"
                      fontSize={11} 
                      tick={{ fill: '#64748b', fontWeight: 600 }} 
                      label={{ value: '日产油, m³', angle: -90, position: 'insideLeft', fontSize: 12, fontWeight: 700, fill: '#475569' }} 
                      axisLine={{ stroke: '#cbd5e1' }}
                    />
                    <YAxis 
                      yAxisId="right"
                      orientation="right"
                      fontSize={11} 
                      tick={{ fill: '#64748b', fontWeight: 600 }} 
                      label={{ value: '累产油, 10⁴m³', angle: 90, position: 'insideRight', fontSize: 12, fontWeight: 700, fill: '#475569' }} 
                      axisLine={{ stroke: '#cbd5e1' }}
                    />
                    <Tooltip 
                      contentStyle={{ fontSize: '12px', borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)' }} 
                      itemStyle={{ fontWeight: 600 }}
                    />
                    <Legend wrapperStyle={{ fontSize: '12px', fontWeight: 700, paddingTop: '20px' }} />
                    
                    <Area yAxisId="left" type="stepAfter" dataKey="actualOil" fill="url(#colorOil)" stroke="#2563eb" strokeWidth={2} name="实际日产油" />
                    <Line yAxisId="left" type="monotone" dataKey="predictedOil" stroke="#22c55e" strokeWidth={3} dot={false} name="预测日产油" />
                    
                    <defs>
                      <linearGradient id="colorOil" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                      </linearGradient>
                    </defs>

                    <ReferenceLine yAxisId="left" x={MOCK_CHART_DATA[30].date} stroke="#ef4444" strokeWidth={2} strokeDasharray="5 5">
                      <text x={MOCK_CHART_DATA[30].date} y={20} fill="#ef4444" fontSize={12} fontWeight={800} textAnchor="middle" dy={-15}>
                        措施结束时间
                      </text>
                      <text x={MOCK_CHART_DATA[30].date} y={20} fill="#ef4444" fontSize={11} fontWeight={600} textAnchor="middle" dy={5}>
                        酸化作业
                      </text>
                    </ReferenceLine>
                  </ComposedChart>
                </ResponsiveContainer>
              </div>

              {/* Data Table under chart */}
              <div className="overflow-hidden border border-slate-200 rounded-2xl shadow-sm">
                <table className="w-full text-xs border-collapse text-center">
                  <thead className="bg-slate-50 text-slate-700">
                    <tr>
                      <th className="border-b border-r border-slate-200 p-3 font-extrabold bg-slate-100/50">时间</th>
                      <th className="border-b border-r border-slate-200 p-3 font-extrabold text-brand-blue">实际日产油</th>
                      <th className="border-b border-r border-slate-200 p-3 font-extrabold text-brand-blue">实际累产油</th>
                      <th className="border-b border-r border-slate-200 p-3 font-extrabold text-emerald-700">措施前日产油预测</th>
                      <th className="border-b border-r border-slate-200 p-3 font-extrabold text-emerald-700">措施前累产油预测</th>
                      <th className="border-b border-r border-slate-200 p-3 font-extrabold text-orange-700">措施后预测日产油</th>
                      <th className="border-b border-slate-200 p-3 font-extrabold text-orange-700">措施后预测累产油</th>
                    </tr>
                    <tr className="text-slate-400 bg-slate-50/50">
                      <th className="border-b border-r border-slate-200 p-2 font-medium">YYYY/MM/DD</th>
                      <th className="border-b border-r border-slate-200 p-2 font-medium">m³</th>
                      <th className="border-b border-r border-slate-200 p-2 font-medium">10⁴m³</th>
                      <th className="border-b border-r border-slate-200 p-2 font-medium">m³</th>
                      <th className="border-b border-r border-slate-200 p-2 font-medium">10⁴m³</th>
                      <th className="border-b border-r border-slate-200 p-2 font-medium">m³</th>
                      <th className="border-b border-slate-200 p-2 font-medium">10⁴m³</th>
                    </tr>
                  </thead>
                  <tbody>
                    {MOCK_CHART_DATA.slice(28, 33).map((row, i) => (
                      <tr key={i} className="hover:bg-slate-50 transition-colors">
                        <td className="border-b border-r border-slate-200 p-3 font-bold text-slate-600">{row.date.replace(/-/g, '/')}</td>
                        <td className="border-b border-r border-slate-200 p-3 font-extrabold text-slate-800">{row.actualOil}</td>
                        <td className="border-b border-r border-slate-200 p-3 font-bold text-slate-800">{row.actualCumOil}</td>
                        <td className="border-b border-r border-slate-200 p-3 text-slate-600">{row.predictedOil}</td>
                        <td className="border-b border-r border-slate-200 p-3 text-slate-600">{row.predictedCumOil}</td>
                        <td className="border-b border-r border-slate-200 p-3 font-bold text-orange-600">{row.actualOil > row.predictedOil ? (row.actualOil - 1).toFixed(2) : '-'}</td>
                        <td className="border-b border-slate-200 p-3 font-bold text-orange-600">{row.actualOil > row.predictedOil ? (row.actualCumOil - 0.1).toFixed(2) : '-'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>

        {/* Right Sidebar - Parallel Level */}
        <div className="w-80 bg-white border-l border-slate-200 flex flex-col shrink-0 shadow-[-4px_0_15px_rgba(0,0,0,0.03)] z-10">
          <div className="p-6 border-b border-slate-100 bg-slate-50/50">
            <div className="flex items-center gap-3 mb-6 text-brand-blue">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Lightbulb size={20} />
              </div>
              <span className="text-base font-black tracking-tight">相关功能推荐</span>
            </div>
            <div className="relative group">
              <input 
                type="text" 
                placeholder="搜索分析功能..." 
                className="w-full bg-white border-2 border-slate-200 rounded-xl px-4 py-2.5 text-xs font-medium focus:outline-none focus:border-brand-blue transition-all shadow-sm"
              />
              <Search size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-brand-blue transition-colors" />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-6 space-y-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <CheckCircle2 size={16} className="text-emerald-500" />
                <div className="text-sm font-black text-slate-400 uppercase tracking-widest">效果评估工具</div>
              </div>
              <div className="space-y-3">
                {[
                  { id: '1', name: '措施前后产量对比表', icon: <TableIcon size={14} /> },
                  { id: '2', name: '增油量预测曲线', icon: <LineChartIcon size={14} /> },
                  { id: '3', name: '经济效益评价', icon: <TrendingUp size={14} /> },
                ].map((item) => (
                  <div 
                    key={item.id}
                    className="p-4 border border-slate-100 rounded-xl text-sm font-black text-slate-700 hover:border-brand-blue hover:text-brand-blue hover:bg-blue-50 transition-all cursor-pointer group flex items-center justify-between shadow-sm hover:shadow-md"
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-slate-400 group-hover:text-brand-blue transition-colors">{item.icon}</span>
                      <span>{item.name}</span>
                    </div>
                    <ChevronRight size={14} className="text-slate-300 group-hover:text-brand-blue transform group-hover:translate-x-1 transition-all" />
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100">
              <div className="flex items-center gap-2 mb-4">
                <FileText size={16} className="text-blue-500" />
                <div className="text-xs font-extrabold text-slate-400 uppercase tracking-widest">分析报告</div>
              </div>
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 italic text-xs text-slate-500 leading-relaxed">
                系统已根据当前数据自动生成初步评估结论，点击下方按钮查看详情。
              </div>
              <button className="w-full mt-4 py-3 bg-white border-2 border-slate-200 rounded-xl text-xs font-extrabold text-slate-600 hover:bg-slate-50 hover:border-slate-300 transition-all active:scale-95">
                查看自动报告
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
