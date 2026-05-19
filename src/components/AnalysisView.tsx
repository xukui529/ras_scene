import React, { useState, useMemo, useRef, useCallback } from 'react';
import { 
  ChevronRight, 
  ChevronDown,
  ArrowLeft,
  TrendingUp,
  Settings,
  Search,
  Activity,
  AlertCircle,
  TrendingDown,
  Droplets,
  FileText,
  Layers,
  Maximize2,
  Plus,
  X,
  Save,
  CheckCircle2,
  AlertTriangle,
  GripVertical,
  Target,
  Zap,
  MessageSquare,
  BarChart3,
  Compass,
  Map as MapIcon,
  Workflow,
  LineChart as LineChartIcon,
  Table as TableIcon,
  Lightbulb,
  Star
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
  AreaChart,
  Area,
  ScatterChart,
  Scatter,
  ZAxis,
  ComposedChart,
  Bar,
  Cell
} from 'recharts';
import { 
  DndContext, 
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  rectSortingStrategy,
  useSortable
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

import { Well, WarningLevel } from '../types';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { WaterStageAnalysis } from './WaterStageAnalysis';
import { WellGroupFenceDiagram } from './WellGroupFenceDiagram';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface AnalysisViewProps {
  well: Well | undefined;
  onBack: () => void;
  onNext: () => void;
  onUpdateConclusion: (conclusion: { primaryCause: string[], secondaryCause: string[], description: string }) => void;
}

const PROBLEM_TYPES = [
  '突降型', '缓降型', '波动型', '高含水型', '高GOR型', '低供液型', '出砂/受限', '受限生产'
];

const RECOMMENDED_FUNCTIONS = {
  '高含水型': [
    { id: 'double-log', name: '双对数坐标图', category: '水驱分析', special: true, type: 'special', component: 'double-log' },
    { id: 'water-stage', name: '不同含水阶段累产分析', category: '单井生产动态分析', special: true, type: 'special', component: 'water-stage' },
    { id: 'water-recovery', name: '含水与采出程度关系曲线', category: '单井生产动态分析' },
    { id: 'water-index', name: '视吸水指数分析', category: '单井生产动态分析' },
    { id: 'water-thickness', name: '吸水厚度比例统计', category: '基础信息' },
    { id: 'well-history', name: '井史描述', category: '基础信息' },
  ]
};

const MOCK_DETAILED_PRODUCTION_DATA = Array.from({ length: 30 }, (_, i) => {
  const date = new Date(2023, 0, i + 1).toISOString().split('T')[0];
  const oil = 15 + Math.random() * 5;
  const gas = 500 + Math.random() * 200;
  const liquid = 50 + Math.random() * 10;
  const waterCut = 60 + Math.random() * 10;
  return {
    date,
    wellName: 'A38H',
    prodTime: 24,
    area: 'CFD11-1',
    sandBody: 'Nm-1-1',
    wellTemp: 45 + Math.random() * 5,
    choke: 12,
    oilPress: 2.5 + Math.random() * 0.5,
    flowPress: 1.8 + Math.random() * 0.4,
    backPress: 0.8 + Math.random() * 0.2,
    casingPress: 1.2 + Math.random() * 0.3,
    flowTemp: 38 + Math.random() * 4,
    pumpFreq: 45,
    pumpCurrent: 18 + Math.random() * 2,
    pumpOutletPress: 3.2 + Math.random() * 0.5,
    dailyOil_m3: oil * 1.2,
    dailyOil_t: oil,
    dailyGas: gas,
    dailyLiquid: liquid,
    cumOil: 1000 + i * 15,
    cumGas: 50000 + i * 500,
    cumLiquid: 3000 + i * 50,
    cumWater: 2000 + i * 35,
    pressDiff: 0.7 + Math.random() * 0.2,
    waterCut,
    gor: gas / oil,
    gwr: gas / (liquid - oil),
    wellReserve: 12000,
    prodThickness: 8.5,
    specificIndex: 1.2,
    liquidIntensity: 0.8,
    liquidSpeed: 0.5,
    recoveryDegree: 12.5 + i * 0.1,
    chloride: 2500 + Math.random() * 500,
    formationWater: 800,
    injectionWater: 4500,
  };
});

const MOCK_CUM_OIL_WATER_DATA = Array.from({ length: 40 }, (_, i) => ({
  cumOil: i * 0.8 + Math.random() * 0.2,
  waterCut: 20 + Math.pow(i, 1.1) * 1.8 + Math.random() * 5,
}));

const TAB_COMPONENTS = {
  'problem': [
    { id: 'production-curve', name: '生产曲线', type: 'chart', chartType: 'production-multi' },
    { id: 'dynamic-detail-table', name: '油气井动态分析详表', type: 'table', tableType: 'dynamic-detail' },
    { id: 'cum-oil-water-curve', name: '累产油与含水关系曲线', type: 'chart', chartType: 'cum-oil-water' },
    { id: 'chloride-content-curve', name: '产出水氯根含量变化曲线图', type: 'chart', chartType: 'chloride-detail' },
  ],
  'group': [
    { id: 'fence-diagram', name: '井组栅状图', type: 'special', component: 'fence-diagram' },
    { id: 'group-production', name: '井组产量曲线', type: 'chart', chartType: 'production' },
    { id: 'group-injection', name: '井组注水井曲线', type: 'chart', chartType: 'injection' },
    { id: 'injection-production-ratio', name: '注采比分析', type: 'chart', chartType: 'ratio' },
    { id: 'group-map', name: '井组平面图', type: 'chart', chartType: 'scatter' },
  ],
  'neighbor': [
    { id: 'neighbor-compare', name: '邻井生产对比', type: 'chart', chartType: 'compare' },
    { id: 'well-compare-image', name: '连井对比图', type: 'chart', chartType: 'well-compare' },
    { id: 'neighbor-water-cut', name: '邻井含水对比', type: 'chart', chartType: 'compare' },
  ]
};

const MOCK_PRODUCTION_DATA = Array.from({ length: 24 }, (_, i) => ({
  date: `2024-${String((i % 12) + 1).padStart(2, '0')}-01`,
  oil: 20 + Math.random() * 10 - (i > 18 ? 5 : 0),
  water: 60 + Math.random() * 20 + (i > 18 ? 10 : 0),
  liquid: 80 + Math.random() * 15,
  chloride: 2000 + Math.random() * 1000 + (i > 18 ? 1500 : 0),
  injection: 100 + Math.random() * 20,
  ratio: 1.1 + Math.random() * 0.2,
}));

const MOCK_SCATTER_DATA = Array.from({ length: 50 }, (_, i) => ({
  x: i * 10,
  y: 20 + Math.pow(i, 1.2) * 1.5 + Math.random() * 10,
}));

interface SortableItemProps {
  id: string;
  children: React.ReactNode;
  onRemove: () => void;
  onMaximize?: () => void;
  name: string;
  key?: any;
}

const SortableItem: React.FC<SortableItemProps> = ({ id, children, onRemove, onMaximize, name }) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging
  } = useSortable({ id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 50 : 'auto',
    opacity: isDragging ? 0.5 : 1,
  };

  const getIcon = (name: string) => {
    if (name.includes('图')) return <LineChartIcon size={14} />;
    if (name.includes('表')) return <TableIcon size={14} />;
    if (name.includes('分析')) return <Activity size={14} />;
    return <FileText size={14} />;
  };

  return (
    <div 
      ref={setNodeRef} 
      style={style} 
      className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden group relative"
    >
      <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/80">
        <div className="flex items-center gap-3">
          <div {...attributes} {...listeners} className="cursor-grab active:cursor-grabbing p-1.5 hover:bg-slate-200 rounded-lg text-slate-400 transition-colors">
            <GripVertical size={16} />
          </div>
          <div className="p-1.5 bg-white rounded-lg shadow-sm text-brand-blue">
            {getIcon(name)}
          </div>
          <span className="text-sm font-extrabold text-slate-800 tracking-tight">{name}</span>
        </div>
        <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
          {onMaximize && (
            <button 
              onClick={(e) => {
                e.stopPropagation();
                onMaximize();
              }}
              className="p-1 hover:bg-slate-200 rounded text-slate-400 hover:text-brand-blue"
            >
              <Maximize2 size={12} />
            </button>
          )}
          <button 
            onClick={(e) => {
              e.stopPropagation();
              onRemove();
            }}
            className="p-1 hover:bg-red-100 rounded text-red-400"
          >
            <X size={12} />
          </button>
        </div>
      </div>
      <div className="p-4 min-h-[400px]">
        {children}
      </div>
    </div>
  );
};

export const AnalysisView: React.FC<AnalysisViewProps> = ({ well, onBack, onNext, onUpdateConclusion }) => {
  const [activeTab, setActiveTab] = useState<'problem' | 'group' | 'neighbor'>('problem');
  const [problemType, setProblemType] = useState(well?.problemType || '高含水型');
  const [components, setComponents] = useState<any[]>([]);
  const [primaryCause, setPrimaryCause] = useState<string[]>([]);
  const [secondaryCause, setSecondaryCause] = useState<string[]>([]);
  const [description, setDescription] = useState('');
  const [enlargedFunc, setEnlargedFunc] = useState<any | null>(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editData, setEditData] = useState({
    primaryCause: [] as string[],
    secondaryCause: [] as string[],
    description: ''
  });
  const [selectedAgent, setSelectedAgent] = useState('综合诊断智能体');
  const [isAiDiagnosing, setIsAiDiagnosing] = useState(false);

  const renderComponentContent = (comp: any, isModal = false) => {
    const heightClass = isModal ? "h-[60vh]" : (comp.chartType === 'production-multi' ? "h-[600px]" : "h-[350px]");
    
    return (
      <div className={cn("w-full overflow-auto scrollbar-thin scrollbar-thumb-slate-200", heightClass)}>
        {comp.type === 'special' ? (
          comp.component === 'double-log' ? (
            <div className="w-full h-full flex flex-col items-center justify-center bg-white p-4">
              <img 
                src="/input_file_0.png" 
                alt="双对数坐标图" 
                className="max-w-full max-h-full object-contain shadow-lg rounded-lg"
                onError={(e) => {
                  const target = e.target as HTMLImageElement;
                  target.src = "https://placehold.co/800x600/f8f9fa/333?text=Double+Log+Plot";
                  target.onerror = null;
                }}
              />
            </div>
          ) : comp.component === 'water-stage' ? (
            <WaterStageAnalysis isModal={isModal} />
          ) : comp.component === 'fence-diagram' ? (
            <WellGroupFenceDiagram />
          ) : null
        ) : comp.type === 'chart' ? (
          <ResponsiveContainer width="100%" height="100%" minWidth={isModal ? 800 : undefined}>
            {comp.chartType === 'cum-oil-water' ? (
              <LineChart data={MOCK_CUM_OIL_WATER_DATA} margin={{ top: 10, right: 30, left: 0, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis 
                  dataKey="cumOil" 
                  label={{ value: '累产油 (10⁴t)', position: 'insideBottom', offset: -10, fontSize: 10 }} 
                  fontSize={10}
                  tickFormatter={(val) => val.toFixed(2)}
                />
                <YAxis label={{ value: '含水 (%)', angle: -90, position: 'insideLeft', fontSize: 10 }} domain={[0, 100]} fontSize={10} />
                <Tooltip contentStyle={{ fontSize: '10px' }} />
                <Legend verticalAlign="top" height={36} iconType="circle" wrapperStyle={{ fontSize: '10px' }} />
                <Line type="monotone" dataKey="waterCut" stroke="#3b82f6" strokeWidth={2} dot={false} name="本井" />
              </LineChart>
            ) : comp.chartType === 'production-multi' ? (
              <div className="flex flex-col h-full space-y-4 min-h-[600px]">
                <div className="flex-1 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={MOCK_DETAILED_PRODUCTION_DATA} margin={{ top: 5, right: 30, left: 0, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                      <XAxis dataKey="date" hide />
                      <YAxis fontSize={10} tick={{ fill: '#94a3b8' }} label={{ value: '压力 (MPa)', angle: -90, position: 'insideLeft', fontSize: 10 }} />
                      <Tooltip contentStyle={{ fontSize: '10px', borderRadius: '8px' }} />
                      <Legend verticalAlign="top" height={24} iconType="circle" wrapperStyle={{ fontSize: '10px' }} />
                      <Line type="monotone" dataKey="oilPress" stroke="#f59e0b" strokeWidth={1.5} dot={false} name="油压" />
                      <Line type="monotone" dataKey="casingPress" stroke="#8b5cf6" strokeWidth={1.5} dot={false} name="套压" />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
                <div className="flex-1 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={MOCK_DETAILED_PRODUCTION_DATA} margin={{ top: 5, right: 30, left: 0, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                      <XAxis dataKey="date" hide />
                      <YAxis yAxisId="left" fontSize={10} tick={{ fill: '#94a3b8' }} label={{ value: '含水 (%)', angle: -90, position: 'insideLeft', fontSize: 10 }} />
                      <YAxis yAxisId="right" orientation="right" fontSize={10} tick={{ fill: '#94a3b8' }} label={{ value: 'GOR', angle: 90, position: 'insideRight', fontSize: 10 }} />
                      <Tooltip contentStyle={{ fontSize: '10px', borderRadius: '8px' }} />
                      <Legend verticalAlign="top" height={24} iconType="circle" wrapperStyle={{ fontSize: '10px' }} />
                      <Line yAxisId="left" type="monotone" dataKey="waterCut" stroke="#3b82f6" strokeWidth={2} dot={false} name="含水率" />
                      <Line yAxisId="right" type="monotone" dataKey="gor" stroke="#ef4444" strokeWidth={1.5} dot={false} name="生产气油比" />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
                <div className="flex-1 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={MOCK_DETAILED_PRODUCTION_DATA} margin={{ top: 5, right: 30, left: 0, bottom: 20 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                      <XAxis dataKey="date" fontSize={10} tick={{ fill: '#94a3b8' }} />
                      <YAxis fontSize={10} tick={{ fill: '#94a3b8' }} label={{ value: '产量 (t/m³)', angle: -90, position: 'insideLeft', fontSize: 10 }} />
                      <Tooltip contentStyle={{ fontSize: '10px', borderRadius: '8px' }} />
                      <Legend verticalAlign="top" height={24} iconType="circle" wrapperStyle={{ fontSize: '10px' }} />
                      <Line type="monotone" dataKey="dailyOil_t" stroke="#10b981" strokeWidth={2} dot={false} name="日产油" />
                      <Line type="monotone" dataKey="dailyLiquid" stroke="#92400e" strokeWidth={1.5} dot={false} name="日产液" />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
            ) : comp.chartType === 'chloride-detail' ? (
              <LineChart data={MOCK_DETAILED_PRODUCTION_DATA} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="date" fontSize={10} />
                <YAxis label={{ value: 'mg/L', angle: -90, position: 'insideLeft', fontSize: 10 }} fontSize={10} />
                <Tooltip contentStyle={{ fontSize: '10px' }} />
                <Legend verticalAlign="top" height={36} iconType="circle" wrapperStyle={{ fontSize: '10px' }} />
                <Line type="monotone" dataKey="chloride" stroke="#3b82f6" strokeWidth={2} name="X-107" />
                <Line type="monotone" dataKey="formationWater" stroke="#ef4444" strokeWidth={2} name="地层水" />
                <Line type="monotone" dataKey="injectionWater" stroke="#10b981" strokeWidth={2} name="注入水" />
              </LineChart>
            ) : comp.chartType === 'scatter' || comp.id === 'group-map' ? (
              <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis type="number" dataKey="x" name="X坐标" fontSize={10} tickFormatter={(val) => val.toFixed(2)} hide={comp.id === 'group-map'} />
                <YAxis type="number" dataKey="y" name="Y坐标" fontSize={10} hide={comp.id === 'group-map'} />
                <ZAxis type="number" range={[50, 400]} />
                <Tooltip cursor={{ strokeDasharray: '3 3' }} />
                <Legend wrapperStyle={{ fontSize: '10px' }} />
                <Scatter name="生产井" data={MOCK_SCATTER_DATA} fill="#3b82f6" shape="circle" />
                <Scatter name="注水井" data={MOCK_SCATTER_DATA.map(d => ({ ...d, x: d.x + 15, y: d.y + 15 }))} fill="#ef4444" shape="triangle" />
                {comp.id === 'group-map' && (
                  <Scatter 
                    name="注采关联" 
                    data={[
                      { x: 10, y: 20 }, { x: 25, y: 35 },
                      { x: 50, y: 60 }, { x: 65, y: 75 }
                    ]} 
                    line={{ stroke: '#94a3b8', strokeWidth: 1, strokeDasharray: '5 5' }} 
                    fill="transparent" 
                  />
                )}
              </ScatterChart>
            ) : comp.chartType === 'ratio' ? (
              <ComposedChart data={MOCK_PRODUCTION_DATA} margin={{ top: 20, right: 30, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="date" fontSize={10} tick={{ fill: '#94a3b8' }} />
                <YAxis yAxisId="left" fontSize={10} tick={{ fill: '#94a3b8' }} label={{ value: '注采比', angle: -90, position: 'insideLeft', fontSize: 10 }} />
                <YAxis yAxisId="right" orientation="right" fontSize={10} tick={{ fill: '#94a3b8' }} label={{ value: '注水量 (m³)', angle: 90, position: 'insideRight', fontSize: 10 }} />
                <Tooltip contentStyle={{ fontSize: '10px', borderRadius: '8px' }} />
                <Legend wrapperStyle={{ fontSize: '10px' }} />
                <Bar yAxisId="right" dataKey="liquid" fill="#8b5cf6" opacity={0.3} name="日注水" />
                <Line yAxisId="left" type="monotone" dataKey={(d: any) => (d.liquid / (d.oil + 1) * 0.5).toFixed(2)} stroke="#f59e0b" strokeWidth={2} name="注采比" />
                <Line yAxisId="left" type="monotone" dataKey={() => 1.0} stroke="#ef4444" strokeDasharray="5 5" name="平衡线" />
              </ComposedChart>
            ) : comp.chartType === 'well-compare' || comp.id === 'well-compare-image' ? (
              <ComposedChart data={[
                { name: 'X-107', sp: 40, gr: 60, res: 20, depth: 1500 },
                { name: 'A38H', sp: 35, gr: 70, res: 25, depth: 1520 },
                { name: 'B12', sp: 45, gr: 55, res: 18, depth: 1510 },
                { name: 'C05', sp: 30, gr: 80, res: 30, depth: 1530 }
              ]} layout="vertical" margin={{ top: 20, right: 30, left: 40, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis type="number" fontSize={10} />
                <YAxis dataKey="name" type="category" fontSize={10} />
                <Tooltip contentStyle={{ fontSize: '10px' }} />
                <Legend wrapperStyle={{ fontSize: '10px' }} />
                <Bar dataKey="sp" fill="#3b82f6" name="自然电位" barSize={10} />
                <Bar dataKey="gr" fill="#10b981" name="自然伽马" barSize={10} />
                <Bar dataKey="res" fill="#ef4444" name="电阻率" barSize={10} />
                <Line dataKey="depth" stroke="#f59e0b" name="对比层位" />
              </ComposedChart>
            ) : (
              <LineChart data={MOCK_PRODUCTION_DATA}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="date" fontSize={10} tick={{ fill: '#94a3b8' }} />
                <YAxis fontSize={10} tick={{ fill: '#94a3b8' }} />
                <Tooltip contentStyle={{ fontSize: '10px', borderRadius: '8px' }} />
                <Legend wrapperStyle={{ fontSize: '10px' }} />
                {comp.chartType === 'production' && (
                  <>
                    <Line type="monotone" dataKey="oil" stroke="#3b82f6" strokeWidth={2} dot={false} name="产油" />
                    <Line type="monotone" dataKey="water" stroke="#ef4444" strokeWidth={2} dot={false} name="含水" />
                    <Line type="monotone" dataKey="liquid" stroke="#10b981" strokeWidth={2} dot={false} name="产液" />
                  </>
                )}
                {comp.chartType === 'injection' && (
                  <Line type="stepAfter" dataKey="injection" stroke="#8b5cf6" strokeWidth={2} dot={false} name="日注水" />
                )}
                {comp.chartType === 'chloride' && (
                  <Line type="monotone" dataKey="chloride" stroke="#6366f1" strokeWidth={2} name="氯根" />
                )}
                {comp.chartType === 'compare' && (
                  <>
                    <Line type="monotone" dataKey="oil" stroke="#3b82f6" strokeWidth={2} name="本井" />
                    <Line type="monotone" dataKey={(d: any) => d.oil * 0.8} stroke="#94a3b8" strokeWidth={1} strokeDasharray="5 5" name="邻井A" />
                    <Line type="monotone" dataKey={(d: any) => d.oil * 1.2} stroke="#cbd5e1" strokeWidth={1} strokeDasharray="5 5" name="邻井B" />
                  </>
                )}
              </LineChart>
            )}
          </ResponsiveContainer>
        ) : comp.type === 'table' ? (
          <div className="overflow-x-auto overflow-y-auto h-full border rounded-lg scrollbar-thin scrollbar-thumb-slate-200">
            <table className="min-w-[2000px] w-full text-[10px] text-left border-collapse">
              <thead className="bg-slate-50 text-slate-500 sticky top-0 z-10">
                <tr>
                  <th className="px-2 py-2 border font-bold text-center bg-slate-50" rowSpan={2}>井名称</th>
                  <th className="px-2 py-2 border font-bold text-center bg-slate-50" rowSpan={2}>日期</th>
                  <th className="px-2 py-2 border font-bold text-center bg-slate-50" rowSpan={2}>生产时间(h)</th>
                  <th className="px-2 py-2 border font-bold text-center bg-slate-50" rowSpan={2}>井区</th>
                  <th className="px-2 py-2 border font-bold text-center bg-slate-50" rowSpan={2}>砂体</th>
                  <th className="px-2 py-2 border font-bold text-center bg-slate-50" colSpan={3}>压力(MPa)</th>
                  <th className="px-2 py-2 border font-bold text-center bg-slate-50" colSpan={3}>日产(m³/t/10⁴m³)</th>
                  <th className="px-2 py-2 border font-bold text-center bg-slate-50" colSpan={3}>累产(10⁴m³/10⁴t)</th>
                  <th className="px-2 py-2 border font-bold text-center bg-slate-50" rowSpan={2}>含水(%)</th>
                  <th className="px-2 py-2 border font-bold text-center bg-slate-50" rowSpan={2}>气油比</th>
                  <th className="px-2 py-2 border font-bold text-center bg-slate-50" rowSpan={2}>采出程度(%)</th>
                </tr>
                <tr>
                  <th className="px-2 py-1 border text-center bg-slate-50">油压</th>
                  <th className="px-2 py-1 border text-center bg-slate-50">流压</th>
                  <th className="px-2 py-1 border text-center bg-slate-50">回压</th>
                  <th className="px-2 py-1 border text-center bg-slate-50">日产油</th>
                  <th className="px-2 py-1 border text-center bg-slate-50">日产气</th>
                  <th className="px-2 py-1 border text-center bg-slate-50">日产液</th>
                  <th className="px-2 py-1 border text-center bg-slate-50">累产油</th>
                  <th className="px-2 py-1 border text-center bg-slate-50">累产气</th>
                  <th className="px-2 py-1 border text-center bg-slate-50">累产液</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {MOCK_DETAILED_PRODUCTION_DATA.map((d, i) => (
                  <tr key={i} className="hover:bg-slate-50 transition-colors">
                    <td className="px-2 py-1 border text-center">{d.wellName}</td>
                    <td className="px-2 py-1 border text-center">{d.date}</td>
                    <td className="px-2 py-1 border text-center">{d.prodTime}</td>
                    <td className="px-2 py-1 border text-center">{d.area}</td>
                    <td className="px-2 py-1 border text-center">{d.sandBody}</td>
                    <td className="px-2 py-1 border text-center">{d.oilPress.toFixed(2)}</td>
                    <td className="px-2 py-1 border text-center">{d.flowPress.toFixed(2)}</td>
                    <td className="px-2 py-1 border text-center">{d.backPress.toFixed(2)}</td>
                    <td className="px-2 py-1 border text-center">{d.dailyOil_t.toFixed(1)}</td>
                    <td className="px-2 py-1 border text-center">{d.dailyGas.toFixed(0)}</td>
                    <td className="px-2 py-1 border text-center">{d.dailyLiquid.toFixed(1)}</td>
                    <td className="px-2 py-1 border text-center">{(d.cumOil/10000).toFixed(2)}</td>
                    <td className="px-2 py-1 border text-center">{(d.cumGas/10000).toFixed(2)}</td>
                    <td className="px-2 py-1 border text-center">{(d.cumLiquid/10000).toFixed(2)}</td>
                    <td className="px-2 py-1 border text-center font-bold text-blue-600">{d.waterCut.toFixed(1)}</td>
                    <td className="px-2 py-1 border text-center">{d.gor.toFixed(1)}</td>
                    <td className="px-2 py-1 border text-center">{d.recoveryDegree.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="flex items-center justify-center h-full bg-slate-50 rounded border border-dashed border-slate-300 text-slate-400 text-xs overflow-hidden">
            <span>[ {comp.name} 示意图 ]</span>
          </div>
        )}
      </div>
    );
  };

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  // Update components when tab changes
  useMemo(() => {
    setComponents(TAB_COMPONENTS[activeTab]);
  }, [activeTab]);

  const [showToast, setShowToast] = useState<string | null>(null);

  const handleSaveTemplate = () => {
    setShowToast('分析模版已保存');
    setTimeout(() => setShowToast(null), 3000);
  };

  const handleSubmitMeasures = () => {
    onUpdateConclusion({
      primaryCause,
      secondaryCause,
      description
    });
    onNext();
  };

  const currentRecommended = useMemo(() => {
    return RECOMMENDED_FUNCTIONS[problemType as keyof typeof RECOMMENDED_FUNCTIONS] || RECOMMENDED_FUNCTIONS['高含水型'];
  }, [problemType]);

  const handleAddFunction = useCallback((func: any) => {
    if (!components.find(c => c.id === func.id)) {
      const newComp = { 
        ...func, 
        type: func.special ? 'special' : 'chart', 
        chartType: func.special ? undefined : 'production',
        component: func.id === 'water-stage' ? 'water-stage' : undefined
      };
      setComponents(prev => [...prev, newComp]);
    }
  }, [components]);

  const handleRemoveComponent = (id: string) => {
    setComponents(components.filter(c => c.id !== id));
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      setComponents((items) => {
        const oldIndex = items.findIndex((i) => i.id === active.id);
        const newIndex = items.findIndex((i) => i.id === over.id);
        return arrayMove(items, oldIndex, newIndex);
      });
    }
  };

  const handleAiDiagnose = () => {
    setIsAiDiagnosing(true);
    // Simulate AI diagnosis
    setTimeout(() => {
      setPrimaryCause(['通道问题']);
      setSecondaryCause(['水窜或突破']);
      setDescription('智能诊断结果：根据动态曲线及邻井对比，该井高含水主要由于Nm-1-1层位出现高渗透通道，导致注水突破。建议实施分层堵水。');
      setIsAiDiagnosing(false);
      setShowToast('智能诊断完成');
      setTimeout(() => setShowToast(null), 3000);
    }, 1500);
  };

  const openEditModal = () => {
    setEditData({
      primaryCause: [...primaryCause],
      secondaryCause: [...secondaryCause],
      description: description
    });
    setShowEditModal(true);
  };

  const handleSaveEdit = () => {
    setPrimaryCause(editData.primaryCause);
    setSecondaryCause(editData.secondaryCause);
    setDescription(editData.description);
    setShowEditModal(false);
    setShowToast('修改已保存');
    setTimeout(() => setShowToast(null), 3000);
  };

  const CAUSE_OPTIONS = ['水窜或突破', '边底水/锥进', '通道问题', '层间动用不均'];
  const CAUSE_DESCRIPTIONS: Record<string, string> = {
    '通道问题': '剖面显示高渗层主导来液，高含水层贡献快速增大。',
    '水窜或突破': '注水井对应关系明显，含水上升速度极快。',
    '边底水/锥进': '产液量稳定，含水呈指数级上升，符合底水锥进特征。',
    '层间动用不均': '多层合采，层间矛盾突出，高含水层段动用过度。'
  };

  const handleCauseChange = (cause: string, type: 'primary' | 'secondary') => {
    if (type === 'primary') {
      const newCauses = primaryCause.includes(cause) 
        ? primaryCause.filter(c => c !== cause)
        : [...primaryCause, cause];
      setPrimaryCause(newCauses);
      
      // Update description based on primary cause
      if (newCauses.length > 0) {
        const desc = newCauses.map(c => CAUSE_DESCRIPTIONS[c] || '').filter(Boolean).join(' ');
        setDescription(desc);
      }
    } else {
      setSecondaryCause(secondaryCause.includes(cause)
        ? secondaryCause.filter(c => c !== cause)
        : [...secondaryCause, cause]);
    }
  };

  if (!well) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center text-slate-400 bg-slate-50">
        <AlertTriangle size={48} strokeWidth={1} className="mb-4" />
        <p className="text-sm">未选择井或该井尚未进行分析流程</p>
        <button onClick={onBack} className="mt-4 text-brand-blue hover:underline text-sm">返回发现问题</button>
      </div>
    );
  }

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
            <div className="flex items-center gap-2">
              <select 
                value={problemType}
                onChange={(e) => setProblemType(e.target.value)}
                className="bg-white border-2 border-slate-200 rounded-xl px-4 py-2 text-sm font-bold text-slate-800 focus:outline-none focus:border-brand-blue transition-all shadow-sm"
              >
                {PROBLEM_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
              <AlertTriangle size={18} className="text-orange-500" />
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-1 overflow-y-auto">
        {/* Main Analysis Area */}
        <div className="flex-1 flex flex-col">
          {/* Tabs */}
          <div className="px-4 pt-4 bg-white border-b border-slate-200/80 flex items-center justify-between shadow-sm sticky top-0 z-20">
            <div className="flex gap-1">
              {[
                { id: 'problem', name: '问题井', icon: <AlertCircle size={14} /> },
                { id: 'group', name: '井组', icon: <Layers size={14} /> },
                { id: 'neighbor', name: '邻井', icon: <MapIcon size={14} /> },
              ].map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={cn(
                    "px-6 py-2 text-sm font-bold rounded-t-lg transition-all border-t border-x flex items-center gap-2",
                    activeTab === tab.id 
                      ? "bg-slate-50 border-slate-200/80 text-brand-blue shadow-[0_-2px_4px_rgba(0,0,0,0.02)]" 
                      : "bg-white border-transparent text-slate-400 hover:text-slate-600 hover:bg-slate-50/50"
                  )}
                >
                  {tab.icon}
                  {tab.name}
                </button>
              ))}
            </div>
            <button 
              onClick={handleSaveTemplate}
              className="flex items-center gap-1 text-xs text-brand-blue hover:underline mb-2"
            >
              <Save size={14} /> 保存分析模版
            </button>
          </div>

          {/* Scrollable Content */}
          <div className="p-4 space-y-4">
            <DndContext 
              sensors={sensors}
              collisionDetection={closestCenter}
              onDragEnd={handleDragEnd}
            >
              <SortableContext 
                items={components.map(c => c.id)}
                strategy={rectSortingStrategy}
              >
                <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
                  {components.map((comp) => (
                    <SortableItem 
                      key={comp.id} 
                      id={comp.id} 
                      name={comp.name}
                      onRemove={() => handleRemoveComponent(comp.id)}
                      onMaximize={() => setEnlargedFunc(comp)}
                    >
                      {renderComponentContent(comp)}
                    </SortableItem>
                  ))}
                </div>
              </SortableContext>
            </DndContext>

            {/* Add Function Placeholder */}
            <div className="border-2 border-dashed border-slate-200 rounded-xl p-8 flex flex-col items-center justify-center text-slate-400 hover:border-brand-blue hover:text-brand-blue transition-all cursor-pointer bg-white/50">
              <Plus size={32} strokeWidth={1} className="mb-2" />
              <span className="text-xs font-medium">点击或拖拽右侧功能加入分析模版</span>
            </div>
          </div>

          {/* Bottom Conclusion Area */}
          <div className="bg-white border-t border-slate-200/80 p-8 shadow-[0_-4px_25px_rgba(0,0,0,0.06)] mt-8">
            <div className="w-full">
              {/* AI Diagnosis Controls */}
              <div className="flex items-center gap-6 mb-6 pb-6 border-b border-slate-100">
                <button 
                  onClick={handleAiDiagnose}
                  disabled={isAiDiagnosing}
                  className={cn(
                    "flex items-center gap-3 px-6 py-3 rounded-xl text-sm font-extrabold transition-all shadow-md",
                    isAiDiagnosing 
                      ? "bg-slate-100 text-slate-400 cursor-not-allowed" 
                      : "bg-gradient-to-r from-brand-blue to-blue-600 text-white hover:shadow-lg active:scale-95"
                  )}
                >
                  <Zap size={18} className={isAiDiagnosing ? "animate-pulse" : ""} />
                  {isAiDiagnosing ? "智能诊断中..." : "开启智能诊断"}
                </button>
                <div className="flex items-center gap-3 text-slate-400">
                  <Compass size={18} />
                  <span className="text-xs font-medium italic">AI 正在实时监测该井生产动态，点击按钮获取深度分析结论</span>
                </div>
              </div>

              <div className="flex gap-8 items-stretch">
                <div className="flex-1 grid grid-cols-2 gap-6">
                  <div className="flex flex-col">
                    <label className="text-sm font-extrabold text-slate-800 flex items-center gap-2 mb-3">
                      <Target size={16} className="text-brand-blue" />
                      主因分析
                    </label>
                    <div className="flex flex-wrap gap-2.5 p-4 border border-slate-200 rounded-2xl bg-slate-50/50 flex-1 shadow-inner">
                      {CAUSE_OPTIONS.map(cause => (
                        <button
                          key={cause}
                          onClick={() => handleCauseChange(cause, 'primary')}
                          className={cn(
                            "px-4 py-2 rounded-xl text-xs font-bold transition-all border h-fit shadow-sm",
                            primaryCause.includes(cause)
                              ? "bg-brand-blue text-white border-brand-blue"
                              : "bg-white text-slate-500 border-slate-200 hover:border-brand-blue hover:shadow-md"
                          )}
                        >
                          {cause}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="flex flex-col">
                    <label className="text-sm font-extrabold text-slate-800 flex items-center gap-2 mb-3">
                      <Zap size={16} className="text-orange-500" />
                      次因分析
                    </label>
                    <div className="flex flex-wrap gap-2.5 p-4 border border-slate-200 rounded-2xl bg-slate-50/50 flex-1 shadow-inner">
                      {CAUSE_OPTIONS.map(cause => (
                        <button
                          key={cause}
                          onClick={() => handleCauseChange(cause, 'secondary')}
                          className={cn(
                            "px-4 py-2 rounded-xl text-xs font-bold transition-all border h-fit shadow-sm",
                            secondaryCause.includes(cause)
                              ? "bg-brand-blue text-white border-brand-blue"
                              : "bg-white text-slate-500 border-slate-200 hover:border-brand-blue hover:shadow-md"
                          )}
                        >
                          {cause}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
                <div className="flex-[1.5] flex flex-col">
                  <div className="flex items-center justify-between mb-3">
                    <label className="text-sm font-extrabold text-slate-800 flex items-center gap-2">
                      <MessageSquare size={16} className="text-emerald-500" />
                      诊断问题描述
                    </label>
                    <button 
                      onClick={openEditModal}
                      className="text-xs text-brand-blue font-bold hover:underline flex items-center gap-1.5 bg-blue-50 px-3 py-1.5 rounded-lg transition-colors"
                    >
                      <Settings size={14} /> 调整原因
                    </button>
                  </div>
                  <textarea 
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full flex-1 border border-slate-200 rounded-2xl p-4 text-sm font-medium focus:ring-4 focus:ring-brand-blue/10 focus:border-brand-blue outline-none resize-none bg-slate-50/50 shadow-inner leading-relaxed"
                    placeholder="描述分析结论及关键证据..."
                  />
                </div>
                <div className="flex flex-col gap-3 justify-center border-l border-slate-200/80 pl-8">
                  <button 
                    onClick={handleSubmitMeasures}
                    className="bg-brand-blue text-white px-6 py-2 rounded-xl text-sm font-extrabold hover:bg-brand-blue/90 transition-all shadow-md hover:shadow-lg active:scale-95 flex items-center justify-center gap-2"
                  >
                    <CheckCircle2 size={18} /> 措施建议
                  </button>
                  <button 
                    onClick={onBack}
                    className="bg-white border-2 border-slate-200 text-slate-600 px-6 py-2 rounded-xl text-xs font-extrabold hover:bg-slate-50 hover:border-slate-300 transition-all active:scale-95 shadow-sm flex items-center justify-center gap-2"
                  >
                    <Save size={16} /> 留观
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Recommended Functions */}
        <div className="w-64 bg-white border-l border-slate-200/80 flex flex-col shrink-0 shadow-[-4px_0_10px_rgba(0,0,0,0.02)] z-10">
          <div className="p-4 border-b border-slate-100/80 bg-slate-50/50">
            <div className="flex items-center gap-2 mb-4 text-brand-blue">
              <Lightbulb size={14} />
              <span className="text-sm font-black">相关推荐</span>
            </div>
            <div className="relative">
              <input 
                type="text" 
                placeholder="搜索分析功能..." 
                className="w-full bg-slate-50 border border-slate-200 rounded px-3 py-1.5 text-[10px] focus:outline-none"
              />
              <Search size={12} className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400" />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-6">
            {Object.entries(
              currentRecommended.reduce((acc: Record<string, any[]>, curr: any) => {
                if (!acc[curr.category]) acc[curr.category] = [];
                acc[curr.category].push(curr);
                return acc;
              }, {} as Record<string, any[]>)
            ).map(([category, items]: [string, any[]]) => (
              <div key={category}>
                <div className="text-xs font-black text-slate-400 uppercase mb-3">{category}</div>
                <div className="space-y-2">
                  {items.map((item: any) => (
                    <div 
                      key={item.id}
                      onClick={() => item.special ? setEnlargedFunc(item) : undefined}
                      onDoubleClick={() => handleAddFunction(item)}
                      className="p-3 border border-slate-100 rounded-lg text-sm font-bold text-slate-600 hover:border-brand-blue hover:text-brand-blue hover:bg-blue-50 transition-all cursor-pointer group flex items-center justify-between"
                    >
                      <span>{item.name}</span>
                      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100">
                        {item.special && <Maximize2 size={10} className="text-slate-400" />}
                        <Plus size={10} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Enlarged Function Modal */}
      {enlargedFunc && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-[100] flex items-center justify-center p-8">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-5xl max-h-full flex flex-col overflow-hidden">
            <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <span className="font-bold text-slate-800">{enlargedFunc.name}</span>
              <button onClick={() => setEnlargedFunc(null)} className="p-2 hover:bg-slate-200 rounded-full text-slate-500">
                <X size={20} />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-4">
              {renderComponentContent(enlargedFunc, true)}
            </div>
            <div className="p-4 border-t border-slate-100 bg-slate-50 flex justify-end gap-3">
              <button 
                onClick={() => setEnlargedFunc(null)}
                className="px-6 py-2 rounded-lg border border-slate-200 text-slate-600 text-sm font-bold hover:bg-slate-100"
              >
                关闭
              </button>
              {!components.find(c => c.id === enlargedFunc.id) && (
                <button 
                  onClick={() => {
                    handleAddFunction(enlargedFunc);
                    setEnlargedFunc(null);
                  }}
                  className="px-6 py-2 rounded-lg bg-brand-blue text-white text-sm font-bold hover:bg-brand-blue/90"
                >
                  加入模版
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Edit Conclusion Modal */}
      {showEditModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-[110] flex items-center justify-center p-8">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl flex flex-col overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <h3 className="font-bold text-slate-800 flex items-center gap-2">
                <Settings size={18} className="text-brand-blue" />
                调整分析原因
              </h3>
              <button onClick={() => setShowEditModal(false)} className="p-2 hover:bg-slate-200 rounded-full text-slate-500">
                <X size={20} />
              </button>
            </div>
            <div className="p-6 space-y-6">
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-3">主因选择</label>
                <div className="flex flex-wrap gap-2">
                  {CAUSE_OPTIONS.map(cause => (
                    <button
                      key={cause}
                      onClick={() => {
                        const newCauses = editData.primaryCause.includes(cause)
                          ? editData.primaryCause.filter(c => c !== cause)
                          : [...editData.primaryCause, cause];
                        setEditData({ ...editData, primaryCause: newCauses });
                      }}
                      className={cn(
                        "px-3 py-1.5 rounded-full text-[10px] font-medium transition-all border",
                        editData.primaryCause.includes(cause)
                          ? "bg-brand-blue text-white border-brand-blue"
                          : "bg-white text-slate-500 border-slate-200"
                      )}
                    >
                      {cause}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-3">次因选择</label>
                <div className="flex flex-wrap gap-2">
                  {CAUSE_OPTIONS.map(cause => (
                    <button
                      key={cause}
                      onClick={() => {
                        const newCauses = editData.secondaryCause.includes(cause)
                          ? editData.secondaryCause.filter(c => c !== cause)
                          : [...editData.secondaryCause, cause];
                        setEditData({ ...editData, secondaryCause: newCauses });
                      }}
                      className={cn(
                        "px-3 py-1.5 rounded-full text-[10px] font-medium transition-all border",
                        editData.secondaryCause.includes(cause)
                          ? "bg-brand-blue text-white border-brand-blue"
                          : "bg-white text-slate-500 border-slate-200"
                      )}
                    >
                      {cause}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-3">问题描述</label>
                <textarea 
                  value={editData.description}
                  onChange={(e) => setEditData({ ...editData, description: e.target.value })}
                  className="w-full h-32 border border-slate-200 rounded-xl p-4 text-xs focus:ring-2 focus:ring-brand-blue/20 outline-none resize-none"
                  placeholder="请输入详细的问题描述..."
                />
              </div>
            </div>
            <div className="p-4 border-t border-slate-100 bg-slate-50 flex justify-end gap-3">
              <button 
                onClick={() => setShowEditModal(false)}
                className="px-6 py-2 rounded-lg border border-slate-200 text-slate-600 text-sm font-bold hover:bg-slate-100"
              >
                取消
              </button>
              <button 
                onClick={handleSaveEdit}
                className="px-6 py-2 rounded-lg bg-brand-blue text-white text-sm font-bold hover:bg-brand-blue/90 shadow-md"
              >
                保存调整
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {showToast && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 bg-slate-800 text-white px-4 py-2 rounded-lg shadow-xl z-[100] flex items-center gap-2 animate-in fade-in slide-in-from-top-2">
          <CheckCircle2 size={16} className="text-green-400" />
          <span className="text-sm">{showToast}</span>
        </div>
      )}
    </div>
  );
};

