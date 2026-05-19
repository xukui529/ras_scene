import React, { useState } from 'react';
import { 
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, 
  ResponsiveContainer, Cell, ReferenceLine, Legend 
} from 'recharts';
import { Search, X } from 'lucide-react';

const MOCK_DATA = [
  { date: '2022/12', waterCut: 5, monthlyOil: 15 },
  { date: '2023/2', waterCut: 10, monthlyOil: 12 },
  { date: '2023/3', waterCut: 15, monthlyOil: 10 },
  { date: '2023/4', waterCut: 25, monthlyOil: 8 },
  { date: '2023/6', waterCut: 30, monthlyOil: 6 },
  { date: '2023/7', waterCut: 35, monthlyOil: 5 },
  { date: '2023/8', waterCut: 37, monthlyOil: 3.5 },
  { date: '2023/10', waterCut: 47, monthlyOil: 3.4 },
  { date: '2023/11', waterCut: 48, monthlyOil: 3.48 },
  { date: '2023/12', waterCut: 54, monthlyOil: 3.45 },
  { date: '2024/2', waterCut: 61, monthlyOil: 3.46 },
  { date: '2024/3', waterCut: 65, monthlyOil: 3.47 },
  { date: '2024/4', waterCut: 70, monthlyOil: 3.43 },
  { date: '2024/6', waterCut: 70, monthlyOil: 3.41 },
  { date: '2024/7', waterCut: 65, monthlyOil: 3.43 },
  { date: '2024/8', waterCut: 65, monthlyOil: 3.45 },
  { date: '2024/9', waterCut: 67, monthlyOil: 3.47 },
  { date: '2024/11', waterCut: 67, monthlyOil: 3.49 },
  { date: '2024/12', waterCut: 70, monthlyOil: 3.51 },
  { date: '2025/1', waterCut: 72, monthlyOil: 3.53 },
  { date: '2025/3', waterCut: 76, monthlyOil: 3.55 },
  { date: '2025/4', waterCut: 80, monthlyOil: 3.57 },
  { date: '2025/5', waterCut: 82, monthlyOil: 3.59 },
  { date: '2025/6', waterCut: 84, monthlyOil: 3.61 },
  { date: '2025/7', waterCut: 85, monthlyOil: 3.63 },
  { date: '2025/8', waterCut: 86, monthlyOil: 3.65 },
  { date: '2025/9', waterCut: 86.5, monthlyOil: 3.67 },
  { date: '2025/10', waterCut: 87, monthlyOil: 3.69 },
  { date: '2025/11', waterCut: 87, monthlyOil: 3.71 },
];

const STAGE_DATA = [
  { stage: '0<含水<25', value: 45, range: '2023/01-2023/04' },
  { stage: '25<含水<60', value: 28.42, range: '2023/05-2023/11' },
  { stage: '60<含水<80', value: 37, range: '2023/12-2024/10' },
  { stage: '80<含水<90', value: 22.46, range: '2024/11-2025/05' },
];

export const WaterStageAnalysis: React.FC<{ isModal?: boolean }> = ({ isModal = false }) => {
  const [startDate, setStartDate] = useState('2010/01');
  const [endDate, setEndDate] = useState('2018/01');

  const STAGE_LINES = ['2023/4', '2023/12', '2024/9', '2025/11'];

  return (
    <div className={cn("flex flex-col bg-white", isModal ? "p-6" : "h-full")}>
      <div className="flex items-center gap-4 mb-4 shrink-0 px-4 pt-2">
        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-500">开始日期</span>
          <select value={startDate} onChange={e => setStartDate(e.target.value)} className="border rounded px-2 py-1 text-xs outline-none">
            <option>2010/01</option>
            <option>2011/01</option>
          </select>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-500">结束日期</span>
          <select value={endDate} onChange={e => setEndDate(e.target.value)} className="border rounded px-2 py-1 text-xs outline-none">
            <option>2018/01</option>
            <option>2019/01</option>
          </select>
        </div>
        <button className="bg-white text-brand-blue border border-brand-blue px-8 py-1 rounded text-xs font-medium hover:bg-blue-50 transition-all">
          查询
        </button>
      </div>

      <div className="flex-1 space-y-0 overflow-y-auto border border-slate-200 rounded-lg m-2">
        {/* Chart 1: Water Cut */}
        <div className="h-56 p-2 relative border-b border-slate-100">
          <div className="absolute top-2 left-1/2 -translate-x-1/2 text-[11px] font-bold text-slate-700">含水率与生产日期关系</div>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={MOCK_DATA} margin={{ top: 30, right: 30, left: 10, bottom: 10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="date" fontSize={9} tick={{ fill: '#64748b' }} interval={1} />
              <YAxis 
                fontSize={9} 
                tick={{ fill: '#64748b' }} 
                domain={[0, 100]} 
                ticks={[0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100]}
                label={{ value: '含水率, %', angle: -90, position: 'insideLeft', fontSize: 9, offset: 10 }} 
              />
              <Tooltip contentStyle={{ fontSize: '10px' }} />
              {STAGE_LINES.map(line => (
                <ReferenceLine key={line} x={line} stroke="red" strokeWidth={1} />
              ))}
              <Line 
                type="monotone" 
                dataKey="waterCut" 
                stroke="#3b82f6" 
                strokeWidth={1.5} 
                dot={{ r: 3, fill: '#3b82f6', strokeWidth: 0 }} 
                label={{ position: 'top', fontSize: 8, fill: '#64748b' }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Chart 2: Monthly Oil */}
        <div className="h-56 p-2 relative border-b border-slate-100">
          <div className="absolute top-2 left-1/2 -translate-x-1/2 text-[11px] font-bold text-slate-700">月产油统计</div>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={MOCK_DATA} margin={{ top: 30, right: 30, left: 10, bottom: 10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="date" fontSize={9} tick={{ fill: '#64748b' }} interval={1} />
              <YAxis 
                fontSize={9} 
                tick={{ fill: '#64748b' }} 
                label={{ value: '年产油, 104吨', angle: -90, position: 'insideLeft', fontSize: 9, offset: 10 }} 
              />
              <Tooltip contentStyle={{ fontSize: '10px' }} />
              {STAGE_LINES.map(line => (
                <ReferenceLine key={line} x={line} stroke="red" strokeWidth={1} />
              ))}
              <Bar dataKey="monthlyOil" fill="#ef4444" barSize={12} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Chart 3: Cumulative Oil by Stage */}
        <div className="h-64 p-2 relative">
          <div className="absolute top-2 left-1/2 -translate-x-1/2 text-[11px] font-bold text-slate-700">不同含水阶段累产油统计</div>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={STAGE_DATA} margin={{ top: 30, right: 30, left: 10, bottom: 40 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="range" fontSize={9} tick={{ fill: '#64748b' }} />
              <YAxis 
                fontSize={9} 
                tick={{ fill: '#64748b' }} 
                label={{ value: '累产油, 104吨', angle: -90, position: 'insideLeft', fontSize: 9, offset: 10 }} 
              />
              <Tooltip contentStyle={{ fontSize: '10px' }} />
              <Bar dataKey="value" fill="#3b82f6" barSize={60} label={{ position: 'top', fontSize: 10, fill: '#1e293b', fontWeight: 'bold' }} />
            </BarChart>
          </ResponsiveContainer>
          <div className="flex justify-center gap-12 absolute bottom-4 left-0 right-0">
            {STAGE_DATA.map(s => (
              <div key={s.stage} className="flex items-center gap-2 border border-slate-300 px-3 py-0.5 bg-white">
                <span className="text-[10px] text-slate-700 font-medium">{s.stage}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

function cn(...inputs: any[]) {
  return inputs.filter(Boolean).join(' ');
}
