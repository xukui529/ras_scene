import React, { useState, useEffect } from 'react';
import { 
  Activity, 
  AlertCircle, 
  ChevronRight, 
  ChevronDown, 
  Search, 
  Settings, 
  FileText, 
  Layers, 
  AlertTriangle,
  Save,
  CheckCircle2,
  TrendingUp,
  ArrowLeft,
  Target,
  X,
  Lightbulb,
  Zap
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Well } from '../types';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface MeasureSuggestionViewProps {
  well: Well | undefined;
  onBack: () => void;
  onNext: () => void;
  conclusion: {
    primaryCause: string[];
    secondaryCause: string[];
    description: string;
  };
}

const MOCK_TABLE_DATA = [
  { id: 'SZ36-1-B7', area: '', sand: '', type: '酸化', preLiq: '101.20', preOil: '6.90', preWater: '93', planDate: '2025-03-25', planIncOil: '16.00', planCumOil: '0.1000', actDate: '2025-03-25', actLiq: '619.63', actOil: '23.30', actWater: '96', actIncLiq: '16.40', actIncOil: '16.40', liqMulti: '', oilMulti: '', waterDrop: '', actCumOil: '0.0965', validDays: '', remark: '' },
  { id: 'SZ36-1-B14', area: '', sand: '', type: '酸化', preLiq: '15.00', preOil: '15.00', preWater: '0', planDate: '2025-01-01', planIncOil: '9.00', planCumOil: '0.2372', actDate: '2025-01-01', actLiq: '199.14', actOil: '14.63', actWater: '93', actIncLiq: '0.00', actIncOil: '0.00', liqMulti: '', oilMulti: '', waterDrop: '', actCumOil: '0.2318', validDays: '', remark: '' },
  { id: 'SZ36-1-K3S1', area: '', sand: '', type: '酸化', preLiq: '21.83', preOil: '4.37', preWater: '80', planDate: '2025-01-08', planIncOil: '0.00', planCumOil: '0.0889', actDate: '2025-01-08', actLiq: '21.54', actOil: '2.87', actWater: '87', actIncLiq: '0.00', actIncOil: '0.00', liqMulti: '', oilMulti: '', waterDrop: '', actCumOil: '0.0889', validDays: '', remark: '' },
  { id: 'SZ36-1-K13', area: '', sand: '', type: '防控砂作业', preLiq: '169.00', preOil: '17.00', preWater: '90', planDate: '2025-03-25', planIncOil: '0.00', planCumOil: '0.0051', actDate: '2025-03-25', actLiq: '130.41', actOil: '20.06', actWater: '85', actIncLiq: '3.06', actIncOil: '3.06', liqMulti: '', oilMulti: '', waterDrop: '', actCumOil: '0.0070', validDays: '', remark: '' },
  { id: 'SZ36-1-C29H1', area: '', sand: '', type: '换大泵', preLiq: '253.00', preOil: '18.00', preWater: '93', planDate: '2025-01-21', planIncOil: '3.00', planCumOil: '0.2470', actDate: '2025-01-21', actLiq: '379.15', actOil: '22.07', actWater: '94', actIncLiq: '4.07', actIncOil: '4.07', liqMulti: '', oilMulti: '', waterDrop: '', actCumOil: '0.2477', validDays: '', remark: '' },
  { id: 'SZ36-1-C47H', area: '', sand: '', type: '上返补孔', preLiq: '0.00', preOil: '0.00', preWater: '0', planDate: '2025-01-07', planIncOil: '25.00', planCumOil: '0.8803', actDate: '2025-01-07', actLiq: '587.08', actOil: '31.14', actWater: '95', actIncLiq: '31.14', actIncOil: '31.14', liqMulti: '', oilMulti: '', waterDrop: '', actCumOil: '0.8841', validDays: '', remark: '' },
  { id: 'SZ36-1-D20', area: '', sand: '', type: '换大泵', preLiq: '135.00', preOil: '19.00', preWater: '86', planDate: '2025-03-20', planIncOil: '3.00', planCumOil: '0.0018', actDate: '2025-03-20', actLiq: '85.18', actOil: '8.75', actWater: '90', actIncLiq: '0.00', actIncOil: '0.00', liqMulti: '', oilMulti: '', waterDrop: '', actCumOil: '0.0000', validDays: '', remark: '' },
  { id: 'SZ36-1-E18', area: '', sand: '', type: '换大泵', preLiq: '312.00', preOil: '17.00', preWater: '95', planDate: '2025-04-02', planIncOil: '0.00', planCumOil: '0.2120', actDate: '2025-04-02', actLiq: '254.52', actOil: '10.90', actWater: '96', actIncLiq: '0.00', actIncOil: '0.00', liqMulti: '', oilMulti: '', waterDrop: '', actCumOil: '0.2120', validDays: '', remark: '' },
  { id: 'SZ36-1-E38H', area: '', sand: '', type: '更换管柱', preLiq: '471.40', preOil: '23.40', preWater: '95', planDate: '2025-10-27', planIncOil: '5.00', planCumOil: '0.0038', actDate: '2025-10-27', actLiq: '434.48', actOil: '8.04', actWater: '98', actIncLiq: '0.00', actIncOil: '0.00', liqMulti: '', oilMulti: '', waterDrop: '', actCumOil: '0.0000', validDays: '', remark: '' },
  { id: 'SZ36-1-G1S2', area: '', sand: '', type: '大修', preLiq: '0.00', preOil: '0.00', preWater: '0', planDate: '2025-03-12', planIncOil: '13.00', planCumOil: '0.3010', actDate: '2025-03-12', actLiq: '319.89', actOil: '13.58', actWater: '96', actIncLiq: '13.58', actIncOil: '13.58', liqMulti: '', oilMulti: '', waterDrop: '', actCumOil: '0.3016', validDays: '', remark: '' },
  { id: 'SZ36-1-H9S1', area: '', sand: '', type: '开关层', preLiq: '0.00', preOil: '0.00', preWater: '0', planDate: '2025-05-11', planIncOil: '5.00', planCumOil: '0.1452', actDate: '2025-05-11', actLiq: '130.70', actOil: '8.73', actWater: '93', actIncLiq: '8.73', actIncOil: '8.73', liqMulti: '', oilMulti: '', waterDrop: '', actCumOil: '0.1476', validDays: '', remark: '' },
  { id: 'SZ36-1-N16H', area: '', sand: '', type: '上返补孔', preLiq: '14.00', preOil: '1.00', preWater: '93', planDate: '2025-03-08', planIncOil: '11.00', planCumOil: '0.2719', actDate: '2025-03-08', actLiq: '252.86', actOil: '11.01', actWater: '96', actIncLiq: '10.01', actIncOil: '10.01', liqMulti: '', oilMulti: '', waterDrop: '', actCumOil: '0.2713', validDays: '', remark: '' },
  { id: 'SZ36-1-N24H', area: '', sand: '', type: '上返补孔', preLiq: '344.00', preOil: '24.00', preWater: '93', planDate: '2025-05-29', planIncOil: '13.00', planCumOil: '0.1957', actDate: '2025-05-29', actLiq: '446.72', actOil: '33.55', actWater: '92', actIncLiq: '9.55', actIncOil: '9.55', liqMulti: '', oilMulti: '', waterDrop: '', actCumOil: '0.1936', validDays: '', remark: '' },
];

const MOCK_SUMMARY_DATA = [
  { label: '小计', preLiq: '2559.93', preOil: '184.47', preWater: '93', planDate: '井次: 18', planIncOil: '169.00', planCumOil: '4.38', actDate: '井次: 18', actLiq: '6141.60', actOil: '309.28', actWater: '95', actIncLiq: '158.39', actIncOil: '158.39', actCumOil: '4.37' },
  { label: '合计', preLiq: '2559.93', preOil: '184.47', preWater: '93', planDate: '井次: 18', planIncOil: '169.00', planCumOil: '4.38', actDate: '井次: 18', actLiq: '6141.60', actOil: '309.28', actWater: '95', actIncLiq: '158.39', actIncOil: '158.39', actCumOil: '4.37' },
];

export const MeasureSuggestionView: React.FC<MeasureSuggestionViewProps> = ({ 
  well, 
  onBack, 
  onNext,
  conclusion 
}) => {
  const [measureText, setMeasureText] = useState('调注、调剖、分层堵水。');
  const [showAnalysisModal, setShowAnalysisModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editMeasureText, setEditMeasureText] = useState('');
  const [isAiRecommending, setIsAiRecommending] = useState(false);
  const [aiRecommendation, setAiRecommendation] = useState<string | null>(null);

  useEffect(() => {
    // Default measure based on primary cause if available
    if (conclusion.primaryCause.includes('通道问题')) {
      setMeasureText('调注、调剖、分层堵水。');
    } else if (conclusion.primaryCause.includes('水窜或突破')) {
      setMeasureText('封堵高水淹层，调整注采关系。');
    } else if (conclusion.primaryCause.includes('边底水/锥进')) {
      setMeasureText('控制产液速度，实施机械堵水。');
    }
  }, [conclusion]);

  const handleAiRecommend = () => {
    setIsAiRecommending(true);
    // Simulate AI recommendation
    setTimeout(() => {
      const recommendation = "智能推荐方案：\n1. 针对通道问题，建议采用复合堵水剂进行深部调剖，预计增油15t/d。\n2. 优化注采比至1.05，缓解水窜压力。\n3. 建议下步进行产液剖面测试，精确识别出水层位。";
      setAiRecommendation(recommendation);
      setIsAiRecommending(false);
    }, 1200);
  };

  const handleOpenEdit = () => {
    setEditMeasureText(measureText);
    setShowEditModal(true);
  };

  const handleSaveEdit = () => {
    setMeasureText(editMeasureText);
    setShowEditModal(false);
  };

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
            <div className="bg-white border-2 border-slate-200 rounded-xl px-4 py-2 text-sm font-bold text-slate-800 flex items-center gap-2 shadow-sm">
              {well.problemType}
              <AlertTriangle size={18} className="text-orange-500" />
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* Main Content Area */}
        <div className="flex-1 flex flex-col p-6 gap-6 overflow-y-auto">
          {/* Reason Conclusion Section */}
          <div className="grid grid-cols-3 gap-4">
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
              <div className="flex items-center gap-2 mb-3 text-brand-blue">
                <div className="w-6 h-6 rounded-full bg-blue-50 flex items-center justify-center text-[10px] font-bold">主</div>
                <span className="text-sm font-extrabold">主因</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {conclusion.primaryCause.map(c => (
                  <span key={c} className="px-4 py-1.5 bg-brand-blue text-white text-xs rounded-lg font-bold shadow-sm">{c}</span>
                ))}
                {conclusion.primaryCause.length === 0 && <span className="text-xs text-slate-400 italic font-medium">未设置</span>}
              </div>
            </div>
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
              <div className="flex items-center gap-2 mb-3 text-orange-500">
                <div className="w-6 h-6 rounded-full bg-orange-50 flex items-center justify-center text-[10px] font-bold">次</div>
                <span className="text-sm font-extrabold">次因</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {conclusion.secondaryCause.map(c => (
                  <span key={c} className="px-4 py-1.5 bg-brand-blue text-white text-xs rounded-lg font-bold shadow-sm">{c}</span>
                ))}
                {conclusion.secondaryCause.length === 0 && <span className="text-xs text-slate-400 italic font-medium">未设置</span>}
              </div>
            </div>
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
              <div className="flex items-center gap-2 mb-3 text-green-600">
                <div className="w-6 h-6 rounded-full bg-green-50 flex items-center justify-center text-[10px] font-bold">问</div>
                <span className="text-sm font-extrabold">问题描述</span>
              </div>
              <p className="text-sm text-slate-600 font-bold leading-relaxed">
                {conclusion.description || '暂无描述'}
              </p>
            </div>
          </div>

          {/* Measure Editor Section */}
          <div className="flex-1 flex flex-col min-h-0">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-6">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 bg-blue-100 rounded-xl text-brand-blue shadow-sm">
                    <FileText size={24} />
                  </div>
                  <h3 className="text-xl font-extrabold text-slate-900 tracking-tight">措施建议</h3>
                </div>
                <button 
                  onClick={handleAiRecommend}
                  disabled={isAiRecommending}
                  className={cn(
                    "flex items-center gap-3 px-6 py-2.5 rounded-xl text-sm font-extrabold transition-all shadow-md",
                    isAiRecommending 
                      ? "bg-slate-100 text-slate-400 cursor-not-allowed" 
                      : "bg-gradient-to-r from-brand-blue to-blue-600 text-white hover:shadow-lg active:scale-95"
                  )}
                >
                  <Zap size={18} className={isAiRecommending ? "animate-pulse" : ""} />
                  {isAiRecommending ? "智能推荐中..." : "智能推荐"}
                </button>
              </div>
              <button 
                onClick={handleOpenEdit}
                className="flex items-center gap-2 px-5 py-2.5 bg-white border-2 border-slate-200 text-slate-700 rounded-xl text-sm font-extrabold hover:bg-slate-50 hover:border-slate-300 transition-all shadow-sm active:scale-95"
              >
                <Settings size={18} /> 修改建议
              </button>
            </div>
            
            <div className="flex-1 flex flex-col gap-6 min-h-0">
              <div className="flex-1 bg-white border border-slate-200 rounded-2xl shadow-sm p-6 flex flex-col group hover:border-brand-blue/30 transition-colors">
                <textarea
                  value={measureText}
                  onChange={(e) => setMeasureText(e.target.value)}
                  className="flex-1 w-full resize-none text-base font-medium text-slate-700 focus:outline-none leading-loose bg-transparent"
                  placeholder="请输入措施建议..."
                />
              </div>

              {aiRecommendation && (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-blue-50 border border-blue-100 rounded-xl p-4 relative overflow-hidden"
                >
                  <div className="absolute top-0 right-0 p-2">
                    <button onClick={() => setAiRecommendation(null)} className="text-blue-400 hover:text-blue-600">
                      <X size={14} />
                    </button>
                  </div>
                  <div className="flex items-center gap-2 mb-2 text-brand-blue">
                    <Zap size={14} />
                    <span className="text-xs font-bold">智能推荐结果</span>
                  </div>
                  <pre className="text-[11px] text-slate-700 whitespace-pre-wrap font-sans leading-relaxed">
                    {aiRecommendation}
                  </pre>
                  <button 
                    onClick={() => {
                      setMeasureText(prev => prev + '\n' + aiRecommendation);
                      setAiRecommendation(null);
                    }}
                    className="mt-3 text-[10px] font-bold text-brand-blue hover:bg-white px-3 py-1 rounded-lg border border-blue-200 transition-all"
                  >
                    采用推荐内容
                  </button>
                </motion.div>
              )}
            </div>
          </div>

          {/* Bottom Buttons */}
          <div className="flex justify-end gap-4 mt-6">
            <button 
              onClick={onNext}
              className="px-8 py-2.5 bg-brand-blue text-white rounded-xl text-sm font-extrabold shadow-md hover:shadow-lg hover:bg-brand-blue/90 transition-all active:scale-95 flex items-center gap-2"
            >
              <TrendingUp size={18} /> 效果跟踪
            </button>
            <button className="px-8 py-2.5 bg-white border-2 border-slate-200 text-slate-600 rounded-xl text-sm font-extrabold hover:bg-slate-50 hover:border-slate-300 transition-all active:scale-95 shadow-sm flex items-center gap-2">
              <Save size={18} /> 保存
            </button>
          </div>
        </div>

        {/* Right Sidebar */}
        <div className="w-72 bg-white border-l border-slate-200 flex flex-col shrink-0">
          <div className="p-4 border-b border-slate-100 bg-slate-50/50">
            <div className="flex items-center gap-2 mb-4 text-brand-blue">
              <Lightbulb size={14} />
              <span className="text-sm font-black">相关推荐</span>
            </div>
            <div className="relative">
              <input 
                type="text" 
                placeholder="搜索分析功能..." 
                className="w-full bg-white border border-slate-200 rounded px-3 py-1.5 text-[10px] focus:outline-none"
              />
              <Search size={12} className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400" />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-4">
            <div>
              <div className="text-xs font-bold text-slate-800 mb-3 flex items-center gap-2">
                <Layers size={16} className="text-brand-blue" />
                同类井的措施效果
              </div>
              
              <div 
                onClick={() => setShowAnalysisModal(true)}
                className="group relative overflow-hidden rounded-xl border border-slate-200 bg-slate-50 hover:border-brand-blue/50 hover:shadow-md transition-all cursor-pointer"
              >
                <div className="p-4">
                  <div className="flex items-start justify-between mb-2">
                    <div className="w-8 h-8 rounded-lg bg-blue-100 text-brand-blue flex items-center justify-center">
                      <TrendingUp size={16} />
                    </div>
                    <ChevronRight size={16} className="text-slate-400 group-hover:text-brand-blue transition-colors" />
                  </div>
                  <h4 className="text-base font-black text-slate-800 mb-1">油井措施效果分析表</h4>
                  <p className="text-sm text-slate-500 leading-relaxed font-bold">查看历史相似井的措施执行情况及增产效果对比数据</p>
                </div>
                <div className="h-1 w-full bg-gradient-to-r from-brand-blue to-blue-400 opacity-0 group-hover:opacity-100 transition-opacity" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Edit Measure Modal */}
      <AnimatePresence>
        {showEditModal && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center p-8">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm"
              onClick={() => setShowEditModal(false)}
            />
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="relative bg-white rounded-2xl shadow-2xl w-full max-w-xl flex flex-col overflow-hidden"
            >
              <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
                <h3 className="font-bold text-slate-800 flex items-center gap-2">
                  <Settings size={18} className="text-brand-blue" />
                  修改措施建议
                </h3>
                <button onClick={() => setShowEditModal(false)} className="p-2 hover:bg-slate-200 rounded-full text-slate-500">
                  <X size={20} />
                </button>
              </div>
              <div className="p-6">
                <label className="text-xs font-bold text-slate-700 block mb-3">措施建议内容</label>
                <textarea 
                  value={editMeasureText}
                  onChange={(e) => setEditMeasureText(e.target.value)}
                  className="w-full h-48 border border-slate-200 rounded-xl p-4 text-xs focus:ring-2 focus:ring-brand-blue/20 outline-none resize-none leading-relaxed"
                  placeholder="请输入详细的措施建议..."
                />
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
                  保存修改
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Analysis Table Modal */}
      <AnimatePresence>
        {showAnalysisModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-8">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
              onClick={() => setShowAnalysisModal(false)}
            />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="relative bg-white rounded-2xl shadow-2xl w-full max-w-[95vw] h-[90vh] flex flex-col overflow-hidden"
            >
              <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
                <h3 className="font-bold text-slate-800">油井增产措施进展汇总对比</h3>
                <button onClick={() => setShowAnalysisModal(false)} className="p-2 hover:bg-slate-200 rounded-full text-slate-500">
                  <X size={20} />
                </button>
              </div>
              
              <div className="flex-1 overflow-auto p-6 bg-white">
                <div className="text-center mb-4">
                  <h2 className="text-xl font-bold text-slate-900 mb-2">油井增产措施进展汇总对比</h2>
                  <p className="text-sm text-slate-500">2025-01-01至2025-11-06</p>
                </div>
                
                <div className="overflow-x-auto border border-slate-200 rounded-lg">
                  <table className="w-full text-[11px] border-collapse min-w-max">
                    <thead className="bg-slate-50 text-slate-700 sticky top-0 z-10 shadow-sm">
                      <tr>
                        <th className="border border-slate-200 p-2 font-bold align-middle" rowSpan={2}>井号</th>
                        <th className="border border-slate-200 p-2 font-bold align-middle" rowSpan={2}>井区</th>
                        <th className="border border-slate-200 p-2 font-bold align-middle" rowSpan={2}>砂体</th>
                        <th className="border border-slate-200 p-2 font-bold align-middle" rowSpan={2}>措施类型</th>
                        <th className="border border-slate-200 p-2 font-bold text-center" colSpan={3}>措施前</th>
                        <th className="border border-slate-200 p-2 font-bold text-center" colSpan={3}>计划实施时间与预测效果</th>
                        <th className="border border-slate-200 p-2 font-bold text-center" colSpan={11}>实际实施时间与效果（“日产”为近3日平均值）</th>
                        <th className="border border-slate-200 p-2 font-bold align-middle" rowSpan={2}>备注</th>
                      </tr>
                      <tr>
                        <th className="border border-slate-200 p-1.5 font-medium text-center">日产液<br/><span className="text-[9px] text-slate-400">m³</span></th>
                        <th className="border border-slate-200 p-1.5 font-medium text-center">日产油<br/><span className="text-[9px] text-slate-400">m³</span></th>
                        <th className="border border-slate-200 p-1.5 font-medium text-center">含水<br/><span className="text-[9px] text-slate-400">%</span></th>
                        
                        <th className="border border-slate-200 p-1.5 font-medium text-center">实施时间</th>
                        <th className="border border-slate-200 p-1.5 font-medium text-center">日增油<br/><span className="text-[9px] text-slate-400">m³</span></th>
                        <th className="border border-slate-200 p-1.5 font-medium text-center">累增油<br/><span className="text-[9px] text-slate-400">10⁴m³</span></th>
                        
                        <th className="border border-slate-200 p-1.5 font-medium text-center">实施时间</th>
                        <th className="border border-slate-200 p-1.5 font-medium text-center">日产液<br/><span className="text-[9px] text-slate-400">m³</span></th>
                        <th className="border border-slate-200 p-1.5 font-medium text-center">日产油<br/><span className="text-[9px] text-slate-400">m³</span></th>
                        <th className="border border-slate-200 p-1.5 font-medium text-center">含水<br/><span className="text-[9px] text-slate-400">%</span></th>
                        <th className="border border-slate-200 p-1.5 font-medium text-center">日增液<br/><span className="text-[9px] text-slate-400">m³</span></th>
                        <th className="border border-slate-200 p-1.5 font-medium text-center">日增油<br/><span className="text-[9px] text-slate-400">m³</span></th>
                        <th className="border border-slate-200 p-1.5 font-medium text-center">增液倍<br/>数</th>
                        <th className="border border-slate-200 p-1.5 font-medium text-center">增油倍<br/>数</th>
                        <th className="border border-slate-200 p-1.5 font-medium text-center">日降水<br/><span className="text-[9px] text-slate-400">%</span></th>
                        <th className="border border-slate-200 p-1.5 font-medium text-center">累增油<br/><span className="text-[9px] text-slate-400">10⁴m³</span></th>
                        <th className="border border-slate-200 p-1.5 font-medium text-center">有效<br/><span className="text-[9px] text-slate-400">d</span></th>
                      </tr>
                    </thead>
                    <tbody className="bg-white">
                      {MOCK_TABLE_DATA.map((row, i) => (
                        <tr key={i} className="hover:bg-blue-50/50 transition-colors">
                          <td className="border border-slate-200 p-1.5 text-center text-slate-700">{row.id}</td>
                          <td className="border border-slate-200 p-1.5 text-center text-slate-700">{row.area}</td>
                          <td className="border border-slate-200 p-1.5 text-center text-slate-700">{row.sand}</td>
                          <td className="border border-slate-200 p-1.5 text-center text-slate-700">{row.type}</td>
                          <td className="border border-slate-200 p-1.5 text-right text-slate-700">{row.preLiq}</td>
                          <td className="border border-slate-200 p-1.5 text-right text-slate-700">{row.preOil}</td>
                          <td className="border border-slate-200 p-1.5 text-right text-slate-700">{row.preWater}</td>
                          <td className="border border-slate-200 p-1.5 text-center text-slate-700">{row.planDate}</td>
                          <td className="border border-slate-200 p-1.5 text-right text-slate-700">{row.planIncOil}</td>
                          <td className="border border-slate-200 p-1.5 text-right text-slate-700">{row.planCumOil}</td>
                          <td className="border border-slate-200 p-1.5 text-center text-slate-700">{row.actDate}</td>
                          <td className="border border-slate-200 p-1.5 text-right text-slate-700">{row.actLiq}</td>
                          <td className="border border-slate-200 p-1.5 text-right text-slate-700">{row.actOil}</td>
                          <td className="border border-slate-200 p-1.5 text-right text-slate-700">{row.actWater}</td>
                          <td className="border border-slate-200 p-1.5 text-right text-slate-700">{row.actIncLiq}</td>
                          <td className="border border-slate-200 p-1.5 text-right text-slate-700">{row.actIncOil}</td>
                          <td className="border border-slate-200 p-1.5 text-right text-slate-700">{row.liqMulti}</td>
                          <td className="border border-slate-200 p-1.5 text-right text-slate-700">{row.oilMulti}</td>
                          <td className="border border-slate-200 p-1.5 text-right text-slate-700">{row.waterDrop}</td>
                          <td className="border border-slate-200 p-1.5 text-right text-slate-700">{row.actCumOil}</td>
                          <td className="border border-slate-200 p-1.5 text-right text-slate-700">{row.validDays}</td>
                          <td className="border border-slate-200 p-1.5 text-center text-slate-700">{row.remark}</td>
                        </tr>
                      ))}
                      {MOCK_SUMMARY_DATA.map((row, i) => (
                        <tr key={`summary-${i}`} className="bg-slate-50 font-medium">
                          <td className="border border-slate-200 p-1.5 text-center text-slate-800" colSpan={4}>{row.label}</td>
                          <td className="border border-slate-200 p-1.5 text-right text-slate-800">{row.preLiq}</td>
                          <td className="border border-slate-200 p-1.5 text-right text-slate-800">{row.preOil}</td>
                          <td className="border border-slate-200 p-1.5 text-right text-slate-800">{row.preWater}</td>
                          <td className="border border-slate-200 p-1.5 text-center text-slate-800">{row.planDate}</td>
                          <td className="border border-slate-200 p-1.5 text-right text-slate-800">{row.planIncOil}</td>
                          <td className="border border-slate-200 p-1.5 text-right text-slate-800">{row.planCumOil}</td>
                          <td className="border border-slate-200 p-1.5 text-center text-slate-800">{row.actDate}</td>
                          <td className="border border-slate-200 p-1.5 text-right text-slate-800">{row.actLiq}</td>
                          <td className="border border-slate-200 p-1.5 text-right text-slate-800">{row.actOil}</td>
                          <td className="border border-slate-200 p-1.5 text-right text-slate-800">{row.actWater}</td>
                          <td className="border border-slate-200 p-1.5 text-right text-slate-800">{row.actIncLiq}</td>
                          <td className="border border-slate-200 p-1.5 text-right text-slate-800">{row.actIncOil}</td>
                          <td className="border border-slate-200 p-1.5 text-right text-slate-800"></td>
                          <td className="border border-slate-200 p-1.5 text-right text-slate-800"></td>
                          <td className="border border-slate-200 p-1.5 text-right text-slate-800"></td>
                          <td className="border border-slate-200 p-1.5 text-right text-slate-800">{row.actCumOil}</td>
                          <td className="border border-slate-200 p-1.5 text-right text-slate-800"></td>
                          <td className="border border-slate-200 p-1.5 text-center text-slate-800"></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
