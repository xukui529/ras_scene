import React, { useState, useMemo } from 'react';
import { 
  LayoutDashboard, 
  Search, 
  ChevronRight, 
  ChevronLeft,
  Filter, 
  Settings, 
  Calendar,
  AlertCircle,
  TrendingDown,
  Activity,
  Droplets,
  Wind,
  Layers,
  FileText,
  Map as MapIcon,
  MousePointer2,
  ChevronDown,
  PieChart as PieChartIcon,
  Maximize2,
  X,
  Target,
  MapPin,
  BarChart2,
  Info,
  AlertTriangle
} from 'lucide-react';
import { 
  PieChart, 
  Pie, 
  Cell, 
  ResponsiveContainer, 
  Tooltip as RechartsTooltip,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Legend
} from 'recharts';
import { motion, AnimatePresence } from 'motion/react';
import { Well, WarningLevel, ProblemTypeDistribution, ProductionData } from './types';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { AnalysisView } from './components/AnalysisView';
import { MeasureSuggestionView } from './components/MeasureSuggestionView';
import { EffectTrackingView } from './components/EffectTrackingView';
import { HomeView } from './components/HomeView';
import { GroupAnalysisView } from './components/GroupAnalysisView';
import { PressureCurveView } from './components/PressureCurveView';
import { WaterDriveAnalysisView } from './components/WaterDriveAnalysisView';
import { StructuralCharacteristicsView } from './components/StructuralCharacteristicsView';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Mock Data
const MOCK_WELLS: Well[] = [
  { id: 'X-101', name: 'X-101', x: 100, y: 100, warningLevel: 'severe', problemType: '突降型', dailyOil: 12.5, fluctuation: -51, wellCategory: '油井', wellType: '水平井' },
  { id: 'X-102', name: 'X-102', x: 150, y: 50, warningLevel: 'normal', problemType: '正常生产', dailyOil: 25.2, fluctuation: 2, wellCategory: '油井', wellType: '直井' },
  { id: 'X-103', name: 'X-103', x: 180, y: 120, warningLevel: 'normal', problemType: '正常生产', dailyOil: 22.1, fluctuation: -1, wellCategory: '油井', wellType: '水平井' },
  { id: 'X-104', name: 'X-104', x: 250, y: 180, warningLevel: 'normal', problemType: '正常生产', dailyOil: 28.4, fluctuation: 0, wellCategory: '油井', wellType: '直井' },
  { id: 'X-105', name: 'X-105', x: 380, y: 80, warningLevel: 'normal', problemType: '正常生产', dailyOil: 24.5, fluctuation: 1, wellCategory: '油井', wellType: '水平井' },
  { id: 'X-106', name: 'X-106', x: 450, y: 120, warningLevel: 'relatively-severe', problemType: '缓降型', dailyOil: 15.3, fluctuation: -5, wellCategory: '油井', wellType: '直井' },
  { id: 'X-107', name: 'X-107', x: 480, y: 190, warningLevel: 'relatively-severe', problemType: '高含水型', dailyOil: 13.8, fluctuation: -7, wellCategory: '油井', wellType: '水平井' },
  { id: 'X-108', name: 'X-108', x: 410, y: 250, warningLevel: 'stopped', problemType: '停产', dailyOil: 0, fluctuation: 0, wellCategory: '油井', wellType: '直井' },
  { id: 'X-109', name: 'X-109', x: 550, y: 110, warningLevel: 'general', problemType: '高GOR型', dailyOil: 10.4, fluctuation: -5, wellCategory: '油井', wellType: '水平井' },
];

const PROBLEM_DISTRIBUTION: ProblemTypeDistribution[] = [
  { name: '突降型', value: 1, color: '#ef4444' },
  { name: '缓降型', value: 1, color: '#f97316' },
  { name: '波动型', value: 1, color: '#eab308' },
  { name: '高含水型', value: 1, color: '#3b82f6' },
  { name: '高GOR型', value: 1, color: '#8b5cf6' },
  { name: '低供液型', value: 0, color: '#10b981' },
  { name: '出砂/受限', value: 0, color: '#6366f1' },
  { name: '受限生产', value: 0, color: '#ec4899' },
];

const MOCK_PRODUCTION_CURVE: ProductionData[] = Array.from({ length: 90 }, (_, i) => ({
  date: `2026-0${Math.floor(i/30)+1}-${(i%30)+1}`,
  production: 20 + Math.random() * 10 - (i > 60 ? 10 : 0),
  waterCut: 40 + Math.random() * 20 + (i > 60 ? 15 : 0),
}));

export default function App() {
  const [selectedDate, setSelectedDate] = useState('2026-03-17');
  const [selectedWellId, setSelectedWellId] = useState<string | null>(null);
  const [filterType, setFilterType] = useState('所有问题');
  const [filterLevel, setFilterLevel] = useState('全部级别');
  const [wellCategory, setWellCategory] = useState('全部');
  const [wellType, setWellType] = useState('全部');
  const [showSettings, setShowSettings] = useState(false);
  const [activeOverviewTab, setActiveOverviewTab] = useState<string | null>(null);
  const [isChartMaximized, setIsChartMaximized] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isRightSidebarOpen, setIsRightSidebarOpen] = useState(false);
  const [currentView, setCurrentView] = useState<'home' | 'discovery' | 'analysis' | 'suggestion' | 'tracking' | 'groupAnalysis' | 'pressure-curve' | 'water-drive-analysis'>('home');
  const [isFunctionMenuOpen, setIsFunctionMenuOpen] = useState(false);
  const [groupStep, setGroupStep] = useState<'discovery' | 'analysis' | 'suggestion' | 'tracking'>('discovery');
  const [analysisConclusion, setAnalysisConclusion] = useState({
    primaryCause: [] as string[],
    secondaryCause: [] as string[],
    description: ''
  });

  const filteredWells = useMemo(() => {
    return MOCK_WELLS.filter(well => {
      // If a specific well is selected, only show that well
      if (selectedWellId && well.id !== selectedWellId) return false;

      const matchesCategory = wellCategory === '全部' || well.wellCategory === wellCategory;
      const matchesType = wellType === '全部' || well.wellType === wellType;
      
      // Problem Type Filter (Dropdown or Pie Chart)
      const matchesProblem = filterType === '全部' || filterType === '所有问题' || well.problemType === filterType;
      
      // Warning Level Filter
      const matchesLevel = filterLevel === '全部' || filterLevel === '全部级别' ||
        (filterLevel === '严重' && well.warningLevel === 'severe') ||
        (filterLevel === '较重' && well.warningLevel === 'relatively-severe') ||
        (filterLevel === '一般' && well.warningLevel === 'general');
      
      // Overview Tab Filter
      const matchesOverview = !activeOverviewTab || 
        (activeOverviewTab === 'severe' && well.warningLevel === 'severe') ||
        (activeOverviewTab === 'new' && well.id === 'X-101') || 
        (activeOverviewTab === 'observe' && well.id === 'X-106');
        
      return matchesCategory && matchesType && matchesProblem && matchesLevel && matchesOverview;
    });
  }, [wellCategory, wellType, filterType, filterLevel, activeOverviewTab, selectedWellId]);

  // Derive distribution from filtered wells for linkage
  const currentDistribution = useMemo(() => {
    const dist = PROBLEM_DISTRIBUTION.map(p => ({ ...p, value: 0 }));
    filteredWells.forEach(well => {
      const item = dist.find(d => d.name === well.problemType);
      if (item) item.value += 1;
    });
    return dist.filter(d => d.value > 0);
  }, [filteredWells]);

  const selectedWell = useMemo(() => 
    MOCK_WELLS.find(w => w.id === selectedWellId), [selectedWellId]
  );

  const getWarningColor = (level: WarningLevel) => {
    switch (level) {
      case 'severe': return 'text-severe';
      case 'relatively-severe': return 'text-relatively-severe';
      case 'general': return 'text-general';
      case 'normal': return 'text-normal';
      case 'stopped': return 'text-stopped';
      default: return 'text-slate-500';
    }
  };

  const getWarningBg = (level: WarningLevel) => {
    switch (level) {
      case 'severe': return 'bg-severe';
      case 'relatively-severe': return 'bg-relatively-severe';
      case 'general': return 'bg-general';
      case 'normal': return 'bg-normal';
      case 'stopped': return 'bg-stopped';
      default: return 'bg-slate-500';
    }
  };

  return (
    <div className="flex flex-col h-screen bg-bg-gray overflow-hidden">
      {/* Header */}
      <header className="h-14 bg-gradient-to-r from-brand-blue to-blue-700 flex items-center justify-between px-6 text-white shrink-0 shadow-md z-50">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center backdrop-blur-sm">
            <Droplets size={20} className="text-blue-50" />
          </div>
          <h1 className="text-lg font-bold tracking-tight">JuraOFM 油藏智能分析与决策</h1>
        </div>
        
        <nav className="flex items-center gap-8 h-full">
          {/* Intelligent Warning Analysis with Dropdown */}
          <div className="relative h-full group">
            <button className={cn(
              "h-full px-2 text-sm font-medium border-b-2 flex items-center gap-1 transition-colors",
              (currentView === 'home' || currentView === 'discovery' || currentView === 'groupAnalysis') ? "border-white text-white" : "border-transparent text-white/70 hover:text-white"
            )}>
              智能预警分析 <ChevronDown size={14} className="group-hover:rotate-180 transition-transform" />
            </button>
            
            <div className="absolute top-full left-0 w-48 bg-white shadow-xl rounded-b-lg py-2 hidden group-hover:block animate-in fade-in slide-in-from-top-1 z-[60]">
              <button 
                onClick={() => setCurrentView('home')}
                className={cn(
                  "w-full text-left px-4 py-2 text-sm transition-colors",
                  currentView === 'home' ? "bg-blue-50 text-brand-blue font-bold" : "text-slate-600 hover:bg-slate-50"
                )}
              >
                油田指标预警
              </button>
              <button 
                onClick={() => setCurrentView('groupAnalysis')}
                className={cn(
                  "w-full text-left px-4 py-2 text-sm transition-colors",
                  currentView === 'groupAnalysis' ? "bg-blue-50 text-brand-blue font-bold" : "text-slate-600 hover:bg-slate-50"
                )}
              >
                注采效果诊断
              </button>
              <button 
                onClick={() => setCurrentView('discovery')}
                className={cn(
                  "w-full text-left px-4 py-2 text-sm transition-colors",
                  currentView === 'discovery' ? "bg-blue-50 text-brand-blue font-bold" : "text-slate-600 hover:bg-slate-50"
                )}
              >
                单井产量波动诊断
              </button>
            </div>
          </div>

          {/* Reservoir Geological Understanding with Dropdown */}
          <div className="relative h-full group">
            <button className="h-full px-2 text-sm font-medium border-b-2 border-transparent text-white/70 hover:text-white flex items-center gap-1 transition-colors">
              油藏地质认识 <ChevronDown size={14} className="group-hover:rotate-180 transition-transform" />
            </button>
            
            <div className="absolute top-full left-0 w-48 bg-white shadow-xl rounded-b-lg py-2 hidden group-hover:block animate-in fade-in slide-in-from-top-1 z-[60]">
              {[
                '地理、构造位置',
                '构造特征',
                '地层特征',
                '沉积特征',
                '储层特征',
                '夹层特征',
                '流体特征',
                '温压特征',
                '渗流特征',
                '储量特征',
                '三维模型'
              ].map((item) => (
                <button 
                  key={item}
                  onClick={() => {
                    if (item === '构造特征') {
                      setCurrentView('structural-characteristics');
                    }
                  }}
                  className={cn(
                    "w-full text-left px-4 py-2 text-sm transition-colors",
                    currentView === 'structural-characteristics' && item === '构造特征' ? "bg-blue-50 text-brand-blue font-bold" : "text-slate-600 hover:bg-slate-50"
                  )}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>
          
          <button 
            className="h-full px-2 text-sm font-medium border-b-2 border-transparent text-white/70 hover:text-white transition-colors"
          >
            单井生产动态
          </button>

          <button 
            className="h-full px-2 text-sm font-medium border-b-2 border-transparent text-white/70 hover:text-white transition-colors"
          >
            井组注采分析
          </button>

          <button 
            className="h-full px-2 text-sm font-medium border-b-2 border-transparent text-white/70 hover:text-white transition-colors"
          >
            油藏动态分析
          </button>

          {/* Special Research with Dropdown */}
          <div className="relative h-full group">
            <button className="h-full px-2 text-sm font-medium border-b-2 border-transparent text-white/70 hover:text-white flex items-center gap-1 transition-colors">
              专题研究 <ChevronDown size={14} className="group-hover:rotate-180 transition-transform" />
            </button>
            
            <div className="absolute top-full left-0 w-48 bg-white shadow-xl rounded-b-lg py-2 hidden group-hover:block animate-in fade-in slide-in-from-top-1 z-[60]">
              <button 
                onClick={() => setCurrentView('water-drive-analysis')}
                className={cn(
                  "w-full text-left px-4 py-2 text-sm transition-colors",
                  currentView === 'water-drive-analysis' ? "bg-blue-50 text-brand-blue font-bold" : "text-slate-600 hover:bg-slate-50"
                )}
              >
                水驱效果分析
              </button>
              <button className="w-full text-left px-4 py-2 text-sm text-slate-600 hover:bg-slate-50 transition-colors">
                产量递减分析及预测
              </button>
            </div>
          </div>
        </nav>

        <div className="flex items-center gap-4">
          <div className="relative">
            <input 
              type="text" 
              placeholder="快速搜索..." 
              className="bg-white/10 border border-white/20 rounded-full px-4 py-1 text-xs w-48 focus:outline-none focus:bg-white/20 placeholder:text-white/50"
            />
            <Search size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/50" />
          </div>
          <button className="flex items-center gap-2 bg-yellow-500 text-slate-900 px-3 py-1 rounded-full text-xs font-bold">
            <Wind size={14} /> AI 助手
          </button>
          <div className="w-8 h-8 bg-slate-200 rounded-full flex items-center justify-center text-slate-600 font-bold text-xs">
            JD
          </div>
        </div>
      </header>

      {/* Sub Header / Process Steps */}
      {currentView !== 'home' && currentView !== 'pressure-curve' && currentView !== 'water-drive-analysis' && currentView !== 'structural-characteristics' && (
        <div className="h-14 bg-white border-b border-slate-200/80 flex items-center shrink-0 shadow-sm z-40 px-6 relative">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setCurrentView('home')}
              className="p-2 hover:bg-slate-100 rounded-full transition-colors text-slate-500"
            >
              <ChevronLeft size={20} />
            </button>
            <h2 className="text-sm font-bold text-slate-800">
              {currentView === 'groupAnalysis' ? '井组注采效果诊断' : '单井产量波动诊断'}
            </h2>
          </div>

          <div className="flex-1 flex items-center justify-center">
            <div className="flex items-center gap-2">
              {[
                { id: 1, name: '发现问题', active: currentView === 'discovery' || (currentView === 'groupAnalysis' && groupStep === 'discovery'), view: 'discovery' as const, gStep: 'discovery' as const },
                { id: 2, name: '寻找原因', active: currentView === 'analysis' || (currentView === 'groupAnalysis' && groupStep === 'analysis'), view: 'analysis' as const, gStep: 'analysis' as const },
                { id: 3, name: '措施建议', active: currentView === 'suggestion' || (currentView === 'groupAnalysis' && groupStep === 'suggestion'), view: 'suggestion' as const, gStep: 'suggestion' as const },
                { id: 4, name: '效果跟踪', active: currentView === 'tracking' || (currentView === 'groupAnalysis' && groupStep === 'tracking'), view: 'tracking' as const, gStep: 'tracking' as const },
              ].map((step, idx) => (
                <React.Fragment key={step.id}>
                  <button 
                    onClick={() => {
                      if (currentView === 'groupAnalysis') {
                        setGroupStep(step.gStep);
                      } else {
                        setCurrentView(step.view);
                      }
                    }}
                    className={cn(
                      "flex items-center gap-2 px-4 py-1 rounded-full text-xs font-bold transition-all",
                      step.active ? "bg-brand-blue text-white shadow-sm" : "text-slate-400 hover:text-slate-600"
                    )}
                  >
                    <span className={cn(
                      "w-5 h-5 rounded-full flex items-center justify-center text-[10px] border",
                      step.active ? "bg-white text-brand-blue border-white" : "bg-slate-50 text-slate-400 border-slate-200"
                    )}>{step.id}</span>
                    {step.name}
                  </button>
                  {idx < 3 && <div className="w-12 h-px bg-slate-200" />}
                </React.Fragment>
              ))}
            </div>
          </div>
          <div className="w-24" /> {/* Spacer */}
        </div>
      )}

      <div className="flex flex-1 overflow-hidden relative">
        {/* Left Sidebar - Sticky */}
        <aside className={cn(
          "bg-white border-r border-slate-200 flex flex-col shrink-0 sticky top-0 h-full z-20 transition-all duration-300",
          isSidebarCollapsed ? "w-12" : "w-64"
        )}>
          {!isSidebarCollapsed ? (
            <>
              <div className="p-4 border-b border-slate-100 relative">
                <div className="text-[10px] text-slate-400 uppercase font-bold mb-2">目标层级导航</div>
                <button 
                  onClick={() => setIsSidebarCollapsed(true)}
                  className="absolute right-2 top-3 p-1 hover:bg-slate-100 rounded text-slate-400"
                >
                  <ChevronLeft size={16} />
                </button>
                <div className="relative mb-4">
                  <input 
                    type="text" 
                    placeholder="搜索井号、区块..." 
                    className="w-full bg-slate-50 border border-slate-200 rounded px-3 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-brand-blue"
                  />
                  <Search size={12} className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400" />
                </div>
                
                <div className="space-y-1 text-xs">
                  <div className="flex items-center gap-2 text-slate-600 p-1 hover:bg-slate-50 rounded cursor-pointer">
                    <ChevronDown size={14} className="text-slate-400" />
                    <Layers size={14} className="text-brand-blue" />
                    X油田
                  </div>
                  <div className="ml-4 space-y-1">
                    <div className="flex items-center gap-2 text-slate-600 p-1 hover:bg-slate-50 rounded cursor-pointer">
                      <ChevronDown size={14} className="text-slate-400" />
                      <MapPin size={14} className="text-brand-blue/70" />
                      X油田区块
                    </div>
                    <div className="ml-4 space-y-1">
                      <div className="flex items-center gap-2 bg-blue-50 text-brand-blue p-1.5 rounded cursor-pointer font-medium">
                        <ChevronRight size={14} className="text-brand-blue/50" />
                        <Target size={14} className="text-brand-blue" />
                        X101井组
                      </div>
                      <div className="ml-6 space-y-1 text-slate-500">
                        <div 
                          onClick={() => {
                            setSelectedWellId('X-101');
                            setCurrentView('discovery');
                          }}
                          className={cn(
                            "p-1.5 hover:text-brand-blue hover:bg-blue-50/50 rounded cursor-pointer flex items-center gap-2 transition-colors",
                            selectedWellId === 'X-101' && "text-brand-blue bg-blue-50 font-bold"
                          )}
                        >
                          <div className={cn("w-1.5 h-1.5 rounded-full", selectedWellId === 'X-101' ? "bg-brand-blue" : "bg-slate-300")} /> X-101
                        </div>
                        <div 
                          onClick={() => {
                            setSelectedWellId('X-102');
                            setCurrentView('discovery');
                          }}
                          className={cn(
                            "p-1.5 hover:text-brand-blue hover:bg-blue-50/50 rounded cursor-pointer flex items-center gap-2 transition-colors",
                            selectedWellId === 'X-102' && "text-brand-blue bg-blue-50 font-bold"
                          )}
                        >
                          <div className={cn("w-1.5 h-1.5 rounded-full", selectedWellId === 'X-102' ? "bg-brand-blue" : "bg-slate-300")} /> X-102
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-4 border-b border-slate-100">
                <div className="text-[10px] text-slate-400 uppercase font-bold mb-3">智能过滤</div>
                <div className="space-y-3">
                  <div>
                    <label className="text-[11px] text-slate-500 block mb-1">井别类型：</label>
                    <select 
                      value={wellCategory}
                      onChange={(e) => setWellCategory(e.target.value)}
                      className="w-full bg-white border border-slate-200 rounded px-2 py-1 text-xs focus:outline-none"
                    >
                      <option>全部</option>
                      <option>油井</option>
                      <option>水井</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-[11px] text-slate-500 block mb-1">井型类型：</label>
                    <select 
                      value={wellType}
                      onChange={(e) => setWellType(e.target.value)}
                      className="w-full bg-white border border-slate-200 rounded px-2 py-1 text-xs focus:outline-none"
                    >
                      <option>全部</option>
                      <option>直井</option>
                      <option>水平井</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="p-4 flex-1 overflow-y-auto">
                <div className="flex items-center justify-between mb-3">
                  <div className="text-[10px] text-slate-400 uppercase font-bold">常用分析单元</div>
                  <Settings size={12} className="text-slate-400 cursor-pointer hover:text-brand-blue" />
                </div>
                <div className="space-y-2 text-xs text-slate-600">
                  <div className="flex items-center gap-2 p-1 hover:bg-slate-50 rounded cursor-pointer">
                    <FileText size={14} className="text-slate-400" />
                    单井集合 (12)
                  </div>
                  <div className="flex items-center gap-2 p-1 hover:bg-slate-50 rounded cursor-pointer">
                    <Layers size={14} className="text-slate-400" />
                    层位集合 (4)
                  </div>
                </div>
              </div>
            </>
          ) : (
            <div className="flex flex-col items-center py-4 gap-4">
              <button 
                onClick={() => setIsSidebarCollapsed(false)}
                className="p-1 hover:bg-slate-100 rounded text-slate-400"
              >
                <ChevronRight size={16} />
              </button>
              <div className="flex flex-col gap-4 text-slate-400">
                <Layers size={18} />
                <MapPin size={18} />
                <Target size={18} />
                <Filter size={18} />
              </div>
            </div>
          )}
        </aside>

        {currentView === 'home' ? (
          <HomeView 
            onNavigateToDiscovery={(wellId) => {
              if (wellId) setSelectedWellId(wellId);
              setCurrentView('discovery');
            }} 
            onNavigateToGroupAnalysis={() => {
              setGroupStep('discovery');
              setCurrentView('groupAnalysis');
            }}
            onNavigateToSpecialResearch={(type) => {
              if (type === 'waterDrive') setCurrentView('water-drive-analysis');
              else console.log(`Navigating to special research: ${type}`);
            }}
            onNavigateToPressureCurve={() => setCurrentView('pressure-curve')}
          />
        ) : currentView === 'water-drive-analysis' ? (
          <WaterDriveAnalysisView onBack={() => setCurrentView('home')} />
        ) : currentView === 'structural-characteristics' ? (
          <StructuralCharacteristicsView onBack={() => setCurrentView('home')} />
        ) : currentView === 'groupAnalysis' ? (
          <GroupAnalysisView 
            currentStep={groupStep}
            onStepChange={setGroupStep}
            onBack={() => setCurrentView('home')} 
          />
        ) : currentView === 'discovery' ? (
          <div className="flex-1 flex overflow-y-auto bg-slate-50/30">
            {/* Main Content */}
            <main className="flex-1 flex flex-col p-4 gap-4 min-w-0">
              {/* Top Controls */}
              <div className="flex items-center justify-between shrink-0">
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2 bg-white border border-slate-200 rounded px-3 py-1.5 shadow-sm">
                    <span className="text-xs text-slate-500">日期：</span>
                    <input 
                      type="date" 
                      value={selectedDate}
                      onChange={(e) => setSelectedDate(e.target.value)}
                      className="text-xs font-medium focus:outline-none"
                    />
                    <Calendar size={14} className="text-slate-400" />
                  </div>
                </div>
              </div>

              {/* GIS View */}
              <div className="h-[500px] bg-white rounded-xl shadow-[0_2px_10px_rgba(0,0,0,0.04)] border border-slate-200/60 relative overflow-hidden flex flex-col shrink-0">
                <div className="p-3 border-b border-slate-100/80 flex items-center justify-between shrink-0 bg-slate-50/50">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-brand-blue animate-pulse" />
                      <MapIcon size={16} className="text-brand-blue" />
                      <span className="text-sm font-bold text-brand-blue">GIS 全域视图</span>
                    </div>
                    <div className="flex items-center gap-4 text-[10px] text-slate-500">
                      <div className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-green-500" /> 正常生产</div>
                      <div className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-yellow-500" /> 一般异常</div>
                      <div className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-orange-500" /> 较重异常</div>
                      <div className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-red-500" /> 严重异常</div>
                      <div className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-slate-400" /> 停产</div>
                    </div>
                  </div>
                  
                  <div 
                    className="flex-1 bg-slate-50 relative cursor-crosshair"
                    onClick={() => {
                      setSelectedWellId(null);
                      setFilterType('所有问题');
                      setFilterLevel('全部级别');
                      setActiveOverviewTab(null);
                    }}
                  >
                    {/* Map Background */}
                    <img 
                      src="https://images.unsplash.com/photo-1526778548025-fa2f459cd5c1?q=80&w=2066&auto=format&fit=crop" 
                      alt="Realistic Map" 
                      className="absolute inset-0 w-full h-full object-cover opacity-20 grayscale"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute inset-0 bg-gradient-to-b from-white/40 via-transparent to-white/40" />
                    
                    {MOCK_WELLS.map((well) => {
                      const isVisible = filteredWells.some(fw => fw.id === well.id);
                      return (
                        <motion.div
                          key={well.id}
                          initial={{ scale: 0 }}
                          animate={{ 
                            scale: isVisible ? 1 : 0.6,
                            opacity: isVisible ? 1 : 0.2
                          }}
                          whileHover={{ scale: isVisible ? 1.2 : 0.6 }}
                          className={cn(
                            "absolute cursor-pointer group",
                            !isVisible && "pointer-events-none"
                          )}
                          style={{ left: well.x, top: well.y }}
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedWellId(well.id);
                          }}
                        >
                        <div className={cn(
                          "w-4 h-4 rounded-full border-2 border-white shadow-md transition-all",
                          getWarningBg(well.warningLevel),
                          selectedWellId === well.id ? "ring-4 ring-brand-blue/30 scale-125" : ""
                        )} />
                        <div className="absolute top-5 left-1/2 -translate-x-1/2 whitespace-nowrap text-[10px] font-bold text-slate-600 bg-white/80 px-1 rounded opacity-0 group-hover:opacity-100 transition-opacity">
                          {well.name}
                        </div>
                      </motion.div>
                    );
                  })}

                    {selectedWellId && (
                      <div className="absolute bottom-4 left-4 bg-white/90 backdrop-blur-sm border border-brand-blue/30 p-2 rounded shadow-lg text-[10px] animate-in fade-in slide-in-from-bottom-2">
                        <div className="font-bold text-brand-blue mb-1">当前选中：{selectedWellId}</div>
                        <div className="text-slate-500">问题类型：{selectedWell?.problemType}</div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Problem List */}
                <div className="h-[500px] bg-white rounded-xl shadow-[0_2px_10px_rgba(0,0,0,0.04)] border border-slate-200/60 flex flex-col shrink-0">
                  <div className="p-3 border-b border-slate-100/80 flex items-center justify-between shrink-0 bg-slate-50/50">
                    <div className="flex items-center gap-2">
                      <AlertTriangle size={16} className="text-brand-blue" />
                      <span className="text-sm font-bold">快速筛选问题井</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="relative">
                        <input 
                          type="text" 
                          placeholder="搜索井号..." 
                          className="bg-slate-50 border border-slate-200 rounded px-3 py-1 text-xs w-40 focus:outline-none"
                        />
                        <Search size={12} className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400" />
                      </div>
                      <select 
                        value={filterType}
                        onChange={(e) => setFilterType(e.target.value)}
                        className="bg-slate-50 border border-slate-200 rounded px-2 py-1 text-xs focus:outline-none"
                      >
                        <option>所有问题</option>
                        {PROBLEM_DISTRIBUTION.map(p => <option key={p.name}>{p.name}</option>)}
                      </select>
                      <select 
                        value={filterLevel}
                        onChange={(e) => setFilterLevel(e.target.value)}
                        className="bg-slate-50 border border-slate-200 rounded px-2 py-1 text-xs focus:outline-none"
                      >
                        <option>全部级别</option>
                        <option>一般</option>
                        <option>较重</option>
                        <option>严重</option>
                      </select>
                      <button 
                        onClick={() => setShowSettings(true)}
                        className="bg-brand-blue text-white px-3 py-1 rounded text-xs font-medium hover:bg-brand-blue/90 transition-colors flex items-center gap-1"
                      >
                        <Settings size={12} /> 预警规则设置
                      </button>
                    </div>
                  </div>
                  
                  <div className="flex-1 overflow-y-auto">
                    <table className="w-full text-xs text-left">
                      <thead className="bg-slate-50 text-slate-500 sticky top-0 z-10">
                        <tr>
                          <th className="px-4 py-2 font-medium border-b border-slate-100">井号</th>
                          <th className="px-4 py-2 font-medium border-b border-slate-100">预警级别</th>
                          <th className="px-4 py-2 font-medium border-b border-slate-100">问题类型</th>
                          <th className="px-4 py-2 font-medium border-b border-slate-100">日产油 (t)</th>
                          <th className="px-4 py-2 font-medium border-b border-slate-100">产量波动</th>
                          <th className="px-4 py-2 font-medium border-b border-slate-100 text-center">操作</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-50">
                        {filteredWells.map((well) => (
                          <tr 
                            key={well.id} 
                            className={cn(
                              "hover:bg-slate-50 transition-colors cursor-pointer",
                              selectedWellId === well.id ? "bg-blue-50/50" : ""
                            )}
                            onClick={() => setSelectedWellId(well.id)}
                          >
                            <td className="px-4 py-2.5 font-medium">{well.name}</td>
                            <td className={cn("px-4 py-2.5 font-bold", getWarningColor(well.warningLevel))}>
                              {well.warningLevel === 'severe' ? '严重' : 
                               well.warningLevel === 'relatively-severe' ? '较重' : 
                               well.warningLevel === 'general' ? '一般' : '正常'}
                            </td>
                            <td className="px-4 py-2.5 text-slate-600">{well.problemType}</td>
                            <td className="px-4 py-2.5 font-mono">{well.dailyOil}</td>
                            <td className={cn("px-4 py-2.5 font-mono font-bold", getWarningColor(well.warningLevel))}>
                              {well.fluctuation > 0 ? '+' : ''}{well.fluctuation}%
                            </td>
                            <td className="px-4 py-2.5 text-center">
                              <button className="text-brand-blue hover:underline">
                                <ChevronRight size={16} />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </main>

            {/* Right Sidebar */}
            <aside className="w-[480px] bg-slate-50/50 p-4 flex flex-col gap-4 shrink-0 border-l border-slate-200/80">
              {/* Today's Overview */}
              <section className={cn("bg-white rounded-xl shadow-[0_2px_10px_rgba(0,0,0,0.04)] border border-slate-200/60 p-4 transition-opacity shrink-0", selectedWellId && "opacity-50 pointer-events-none")}>
                <div className="flex items-center gap-2 mb-4">
                  <BarChart2 size={16} className="text-brand-blue" />
                  <h3 className="text-sm font-bold">今日概况</h3>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { label: '在产井总数', value: 50, icon: <Activity size={14} />, color: 'blue', id: 'total' },
                    { label: '严重异常井数', value: 1, icon: <AlertCircle size={14} />, color: 'red', id: 'severe' },
                    { label: '新发现问题井数', value: 2, icon: <TrendingDown size={14} />, color: 'orange', id: 'new' },
                    { label: '待观察问题井数', value: 1, icon: <MousePointer2 size={14} />, color: 'yellow', id: 'observe' },
                  ].map((stat) => (
                    <button 
                      key={stat.id}
                      onClick={() => setActiveOverviewTab(activeOverviewTab === stat.id ? null : stat.id)}
                      className={cn(
                        "p-3 rounded-lg border text-center transition-all hover:shadow-md",
                        activeOverviewTab === stat.id ? "border-brand-blue bg-blue-50 ring-1 ring-brand-blue" : "border-slate-100 bg-slate-50/50"
                      )}
                    >
                      <div className="text-[10px] text-slate-500 mb-1">{stat.label}</div>
                      <div className="flex items-center justify-center gap-1">
                        <span className={cn("text-xs", `text-${stat.color}-500`)}>{stat.icon}</span>
                        <span className="text-xl font-bold tracking-tight">{stat.value}</span>
                      </div>
                    </button>
                  ))}
                </div>
              </section>

              {/* Problem Distribution */}
              <section className="bg-white rounded-xl shadow-[0_2px_10px_rgba(0,0,0,0.04)] border border-slate-200/60 p-4 flex flex-col">
                <div className="flex items-center gap-2 mb-2">
                  <PieChartIcon size={16} className="text-brand-blue" />
                  <h3 className="text-sm font-bold">问题类型分布</h3>
                </div>
                <div className="h-48 shrink-0">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={currentDistribution.length > 0 ? currentDistribution : [{ name: '无数据', value: 1, color: '#e2e8f0' }]}
                        innerRadius={40}
                        outerRadius={60}
                        paddingAngle={5}
                        dataKey="value"
                        onClick={(data) => {
                          if (data.name !== '无数据') {
                            setFilterType(data.name);
                            setSelectedWellId(null);
                          }
                        }}
                      >
                        {(currentDistribution.length > 0 ? currentDistribution : [{ color: '#e2e8f0' }]).map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <RechartsTooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="grid grid-cols-2 gap-x-4 gap-y-1">
                  {(currentDistribution.length > 0 ? currentDistribution : []).map((item) => (
                    <div 
                      key={item.name} 
                      className={cn(
                        "flex items-center justify-between text-[10px] cursor-pointer hover:bg-slate-50 p-0.5 rounded",
                        filterType === item.name && "bg-blue-50 text-brand-blue"
                      )}
                      onClick={() => {
                        setFilterType(item.name);
                        setSelectedWellId(null);
                      }}
                    >
                      <div className="flex items-center gap-1.5">
                        <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: item.color }} />
                        <span className="text-slate-600">{item.name}</span>
                      </div>
                      <span className="font-bold">{item.value}</span>
                    </div>
                  ))}
                </div>
              </section>

              {/* Well Detail / Production Curve */}
              <section className="bg-white rounded-xl shadow-[0_2px_10px_rgba(0,0,0,0.04)] border border-slate-200/60 h-[500px] flex flex-col overflow-hidden shrink-0">
                <div className="p-3 border-b border-slate-100/80 flex items-center justify-between shrink-0 bg-slate-50/50">
                    <div className="flex items-center gap-2">
                      <Activity size={16} className="text-brand-blue" />
                      <h3 className="text-sm font-bold">单井生产简况</h3>
                    </div>
                    <div className="flex items-center gap-2">
                      {selectedWellId && (
                        <>
                          <button 
                            onClick={() => setIsChartMaximized(true)}
                            className="p-1 hover:bg-slate-100 rounded text-slate-400 hover:text-brand-blue transition-colors"
                            title="放大查看"
                          >
                            <Maximize2 size={14} />
                          </button>
                          <div className={cn("px-2 py-0.5 rounded text-[10px] font-bold", getWarningBg(selectedWell?.warningLevel || 'normal'), "text-white")}>
                            {selectedWell?.warningLevel === 'severe' ? '严重' : '异常'}
                          </div>
                        </>
                      )}
                    </div>
                </div>
                
                <div className="flex-1 p-4 flex flex-col min-h-0">
                  {selectedWellId ? (
                    <>
                      <div className="mb-2 flex items-center justify-between">
                        <div>
                          <div className="text-lg font-bold text-slate-800">{selectedWellId}</div>
                          <div className="text-[10px] text-slate-500">最近3个月生产动态</div>
                        </div>
                        <div className="flex gap-2">
                          <div className="flex items-center gap-1"><div className="w-2 h-0.5 bg-red-800" /><span className="text-[9px]">产液</span></div>
                          <div className="flex items-center gap-1"><div className="w-2 h-0.5 bg-green-500" /><span className="text-[9px]">产油</span></div>
                          <div className="flex items-center gap-1"><div className="w-2 h-0.5 bg-blue-500" /><span className="text-[9px]">含水</span></div>
                        </div>
                      </div>
                      
                      <div className="flex-1 min-h-0">
                        <ResponsiveContainer width="100%" height="100%">
                          <LineChart data={MOCK_PRODUCTION_CURVE}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                            <XAxis 
                              dataKey="date" 
                              fontSize={8} 
                              tickFormatter={(val) => {
                                const parts = val.split('-');
                                return `${parts[1]}/${parts[2]}`;
                              }}
                              interval={14}
                            />
                            <YAxis yAxisId="left" orientation="left" stroke="#991b1b" fontSize={9} />
                            <YAxis yAxisId="right" orientation="right" stroke="#3b82f6" fontSize={9} />
                            <RechartsTooltip contentStyle={{ fontSize: '10px' }} />
                            <Line yAxisId="left" type="monotone" dataKey={(d) => d.production * 1.5} stroke="#991b1b" strokeWidth={1} strokeDasharray="5 5" dot={false} name="日产液" />
                            <Line yAxisId="left" type="monotone" dataKey="production" stroke="#22c55e" strokeWidth={1.5} dot={false} name="日产油" />
                            <Line yAxisId="right" type="monotone" dataKey="waterCut" stroke="#3b82f6" strokeWidth={1.5} dot={false} name="含水率" />
                          </LineChart>
                        </ResponsiveContainer>
                      </div>

                      <div className="mt-4 flex gap-2">
                        <button 
                          onClick={() => setCurrentView('analysis')}
                          className="flex-1 bg-brand-blue text-white py-2 rounded text-xs font-bold hover:bg-brand-blue/90 transition-all shadow-sm"
                        >
                          问题分析
                        </button>
                        <button className="flex-1 bg-white border border-slate-200 text-slate-600 py-2 rounded text-xs font-bold hover:bg-slate-50 transition-all">
                          留观
                        </button>
                      </div>
                    </>
                  ) : (
                    <div className="flex-1 flex flex-col items-center justify-center text-slate-400 gap-2">
                      <MousePointer2 size={32} strokeWidth={1} />
                      <p className="text-xs">请在左侧列表或GIS图中点击井号查看详情</p>
                    </div>
                  )}
                </div>
              </section>
            </aside>

            {/* Function Menu Collapsible Panel */}
            {currentView !== 'discovery' && (
              <div className={cn(
                "fixed right-0 top-16 bottom-0 bg-white border-l border-slate-200 shadow-2xl transition-transform duration-300 z-50 flex",
                isFunctionMenuOpen ? "translate-x-0" : "translate-x-full"
              )}>
                {/* Toggle Button */}
                <button 
                  onClick={() => setIsFunctionMenuOpen(!isFunctionMenuOpen)}
                  className="absolute -left-8 top-1/2 -translate-y-1/2 w-8 h-16 bg-white border border-r-0 border-slate-200 rounded-l-lg flex items-center justify-center shadow-[-4px_0_10px_rgba(0,0,0,0.05)] text-slate-500 hover:text-brand-blue"
                >
                  {isFunctionMenuOpen ? <ChevronRight size={20} /> : <ChevronLeft size={20} />}
                </button>
                
                {/* Panel Content */}
                <div className="w-64 p-4 flex flex-col h-full">
                  <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
                    <Layers size={16} className="text-brand-blue" />
                    功能菜单
                  </h3>
                  <div className="flex-1 overflow-y-auto space-y-2">
                    {['单井生产动态分析', '井组生产动态分析', '水驱效果分析', '产量递减及预测'].map(item => (
                      <div key={item} className="p-3 bg-slate-50 hover:bg-blue-50 hover:text-brand-blue rounded-lg text-sm cursor-pointer transition-colors border border-transparent hover:border-blue-100">
                        {item}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        ) : currentView === 'analysis' ? (
          <AnalysisView 
            well={selectedWell} 
            onBack={() => setCurrentView('discovery')}
            onNext={() => setCurrentView('suggestion')}
            onUpdateConclusion={setAnalysisConclusion}
          />
        ) : currentView === 'suggestion' ? (
          <MeasureSuggestionView 
            well={selectedWell}
            conclusion={analysisConclusion}
            onBack={() => setCurrentView('analysis')}
            onNext={() => setCurrentView('tracking')}
          />
        ) : currentView === 'tracking' ? (
          <EffectTrackingView 
            well={selectedWell}
            conclusion={analysisConclusion}
            onBack={() => setCurrentView('suggestion')}
          />
        ) : (
          <PressureCurveView onBack={() => setCurrentView('home')} />
        )}

        {/* Right Collapsible Sidebar */}
        <aside className={cn(
          "bg-white border-l border-slate-200 flex flex-col shrink-0 sticky top-0 h-full z-30 transition-all duration-300 shadow-[-4px_0_15px_rgba(0,0,0,0.05)]",
          isRightSidebarOpen ? "w-64" : "w-12"
        )}>
          <div className="flex flex-col h-full">
            <button 
              onClick={() => setIsRightSidebarOpen(!isRightSidebarOpen)}
              className="h-12 flex items-center justify-center hover:bg-slate-50 text-slate-400 hover:text-brand-blue transition-colors border-b border-slate-100"
            >
              {isRightSidebarOpen ? <ChevronRight size={20} /> : <ChevronLeft size={20} />}
            </button>
            
            <div className="flex-1 flex flex-col items-center py-4 gap-6">
              <div className="flex flex-col items-center gap-2 group cursor-pointer" onClick={() => setShowSettings(true)}>
                <div className={cn(
                  "p-2 rounded-xl transition-all",
                  isRightSidebarOpen ? "bg-blue-50 text-brand-blue" : "hover:bg-slate-100 text-slate-400"
                )}>
                  <Settings size={20} />
                </div>
                {isRightSidebarOpen && <span className="text-[10px] font-bold text-slate-600">系统设置</span>}
                {!isRightSidebarOpen && (
                  <div className="absolute right-14 bg-slate-800 text-white text-[10px] px-2 py-1 rounded opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity whitespace-nowrap">
                    系统设置
                  </div>
                )}
              </div>

              <div className="flex flex-col items-center gap-2 group cursor-pointer">
                <div className={cn(
                  "p-2 rounded-xl transition-all",
                  isRightSidebarOpen ? "bg-blue-50 text-brand-blue" : "hover:bg-slate-100 text-slate-400"
                )}>
                  <BarChart2 size={20} />
                </div>
                {isRightSidebarOpen && <span className="text-[10px] font-bold text-slate-600">我的分析</span>}
                {!isRightSidebarOpen && (
                  <div className="absolute right-14 bg-slate-800 text-white text-[10px] px-2 py-1 rounded opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity whitespace-nowrap">
                    我的分析
                  </div>
                )}
              </div>

              <div className="flex flex-col items-center gap-2 group cursor-pointer">
                <div className={cn(
                  "p-2 rounded-xl transition-all",
                  isRightSidebarOpen ? "bg-blue-50 text-brand-blue" : "hover:bg-slate-100 text-slate-400"
                )}>
                  <FileText size={20} />
                </div>
                {isRightSidebarOpen && <span className="text-[10px] font-bold text-slate-600">常用功能</span>}
                {!isRightSidebarOpen && (
                  <div className="absolute right-14 bg-slate-800 text-white text-[10px] px-2 py-1 rounded opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity whitespace-nowrap">
                    常用功能
                  </div>
                )}
              </div>
            </div>

            {isRightSidebarOpen && (
              <div className="p-4 border-t border-slate-100 bg-slate-50/50">
                <div className="text-[10px] text-slate-400 font-bold uppercase mb-2">最近使用</div>
                <div className="space-y-2">
                  <div className="text-[11px] text-slate-600 hover:text-brand-blue cursor-pointer truncate">产量递减分析...</div>
                  <div className="text-[11px] text-slate-600 hover:text-brand-blue cursor-pointer truncate">水驱效果评价...</div>
                </div>
              </div>
            )}
          </div>
        </aside>
      </div>

      {/* Modals */}
      <AnimatePresence>
        {isChartMaximized && selectedWellId && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-8">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
              onClick={() => setIsChartMaximized(false)}
            />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="relative bg-white rounded-2xl shadow-2xl w-full max-w-5xl h-[80vh] flex flex-col overflow-hidden"
            >
              <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                <div>
                  <h3 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                    <Activity className="text-brand-blue" />
                    {selectedWellId} 生产简况详情
                  </h3>
                  <p className="text-sm text-slate-500 mt-1">最近90天生产动态分析</p>
                </div>
                <button 
                  onClick={() => setIsChartMaximized(false)}
                  className="p-2 hover:bg-slate-200 rounded-full text-slate-400 hover:text-slate-600 transition-all"
                >
                  <X size={24} />
                </button>
              </div>
              
              <div className="flex-1 p-8 min-h-0">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={MOCK_PRODUCTION_CURVE} margin={{ top: 20, right: 30, left: 20, bottom: 40 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis 
                      dataKey="date" 
                      fontSize={12} 
                      tick={{ fill: '#64748b' }}
                      tickFormatter={(val) => {
                        const parts = val.split('-');
                        return `${parts[1]}/${parts[2]}`;
                      }}
                      label={{ value: '日期 (月/日)', position: 'insideBottom', offset: -20, fontSize: 12 }}
                    />
                    <YAxis 
                      yAxisId="left" 
                      orientation="left" 
                      stroke="#22c55e" 
                      fontSize={12}
                      label={{ value: '日产油/液 (t)', angle: -90, position: 'insideLeft', fontSize: 12 }}
                    />
                    <YAxis 
                      yAxisId="right" 
                      orientation="right" 
                      stroke="#3b82f6" 
                      fontSize={12}
                      label={{ value: '含水率 (%)', angle: 90, position: 'insideRight', fontSize: 12 }}
                    />
                    <RechartsTooltip 
                      contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }} 
                    />
                    <Legend verticalAlign="top" height={36} iconType="circle" />
                    <Line yAxisId="left" type="monotone" dataKey={(d) => d.production * 1.5} stroke="#991b1b" strokeWidth={2} strokeDasharray="5 5" dot={false} name="日产液" />
                    <Line yAxisId="left" type="monotone" dataKey="production" stroke="#22c55e" strokeWidth={3} dot={{ r: 2 }} activeDot={{ r: 6 }} name="日产油" />
                    <Line yAxisId="right" type="monotone" dataKey="waterCut" stroke="#3b82f6" strokeWidth={3} dot={{ r: 2 }} activeDot={{ r: 6 }} name="含水率" />
                  </LineChart>
                </ResponsiveContainer>
              </div>

              <div className="p-6 bg-slate-50 border-t border-slate-100 flex justify-end gap-4">
                <div className="flex items-center gap-6 mr-auto">
                  <div className="flex flex-col">
                    <span className="text-[10px] text-slate-400 uppercase font-bold">当前产量</span>
                    <span className="text-lg font-bold text-slate-700">{MOCK_PRODUCTION_CURVE[MOCK_PRODUCTION_CURVE.length-1].production.toFixed(1)} t</span>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[10px] text-slate-400 uppercase font-bold">当前含水</span>
                    <span className="text-lg font-bold text-slate-700">{MOCK_PRODUCTION_CURVE[MOCK_PRODUCTION_CURVE.length-1].waterCut.toFixed(1)} %</span>
                  </div>
                </div>
                <button 
                  onClick={() => {
                    setIsChartMaximized(false);
                    setCurrentView('analysis');
                  }}
                  className="px-8 py-2.5 bg-brand-blue text-white rounded-xl font-bold shadow-lg hover:shadow-xl hover:bg-brand-blue/90 transition-all flex items-center gap-2"
                >
                  <Activity size={18} /> 进入深度分析
                </button>
              </div>
            </motion.div>
          </div>
        )}

        {showSettings && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
              onClick={() => setShowSettings(false)}
            />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="relative bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden flex flex-col"
            >
              <div className="bg-brand-blue p-4 text-white flex items-center justify-between">
                <h3 className="font-bold flex items-center gap-2">
                  <Settings size={18} /> 预警规则设置
                </h3>
                <button onClick={() => setShowSettings(false)} className="hover:bg-white/20 p-1 rounded">
                  <ChevronRight size={20} className="rotate-90" />
                </button>
              </div>
              
              <div className="flex-1 overflow-y-auto p-6">
                <div className="flex gap-2 border-b border-slate-100 mb-6 overflow-x-auto pb-1 no-scrollbar">
                  {['突降型', '缓降型', '波动型', '高含水', '高GOR', '低供液', '出砂', '受限'].map((tab, i) => (
                    <button 
                      key={tab} 
                      className={cn(
                        "px-3 py-1.5 text-xs font-bold whitespace-nowrap rounded-t-lg transition-all",
                        i === 0 ? "bg-slate-100 text-brand-blue border-b-2 border-brand-blue" : "text-slate-400 hover:text-slate-600"
                      )}
                    >
                      {tab}
                    </button>
                  ))}
                </div>

                <div className="space-y-6">
                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-3">判定周期：</label>
                    <div className="flex items-center gap-2">
                      <input type="number" defaultValue={3} className="w-20 border border-slate-200 rounded px-3 py-2 text-sm focus:ring-1 focus:ring-brand-blue outline-none" />
                      <span className="text-sm text-slate-500">天</span>
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-3">级别判定：</label>
                    <div className="space-y-3">
                      {[
                        { label: '一般异常', level: '下降 ≥', value: 20, color: 'text-general' },
                        { label: '较重异常', level: '下降 ≥', value: 30, color: 'text-relatively-severe' },
                        { label: '严重异常', level: '下降 ≥', value: 50, color: 'text-severe' },
                      ].map((rule) => (
                        <div key={rule.label} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg border border-slate-100">
                          <span className={cn("text-xs font-bold", rule.color)}>{rule.label}</span>
                          <div className="flex items-center gap-2">
                            <span className="text-xs text-slate-500">{rule.level}</span>
                            <input type="number" defaultValue={rule.value} className="w-16 border border-slate-200 rounded px-2 py-1 text-sm text-right" />
                            <span className="text-xs text-slate-500">%</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-4 bg-slate-50 border-t border-slate-100 flex justify-end gap-3">
                <button 
                  onClick={() => setShowSettings(false)}
                  className="px-4 py-2 text-xs font-bold text-slate-500 hover:bg-slate-200 rounded transition-all"
                >
                  取消
                </button>
                <button 
                  onClick={() => setShowSettings(false)}
                  className="px-6 py-2 text-xs font-bold bg-brand-blue text-white rounded shadow-md hover:bg-brand-blue/90 transition-all"
                >
                  保存设置
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
