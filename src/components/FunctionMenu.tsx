import React from 'react';
import { Database, Layers, Activity, Droplets, BarChart2, ChevronRight, Search } from 'lucide-react';

export function FunctionMenu() {
  return (
    <aside className="w-[280px] bg-slate-50/80 p-6 flex flex-col gap-6 shrink-0 border-l border-slate-200/80 shadow-inner">
      <div className="text-lg font-extrabold text-slate-800 mb-2 flex items-center gap-3">
        <div className="p-2 bg-blue-100 rounded-lg text-brand-blue shadow-sm">
          <Database size={20} />
        </div>
        功能菜单
      </div>
      
      <div className="relative group">
        <input 
          type="text" 
          placeholder="搜索分析功能..." 
          className="w-full bg-white border-2 border-slate-100 rounded-xl px-4 py-3 text-sm font-medium focus:outline-none focus:border-brand-blue/50 shadow-sm transition-all group-hover:border-slate-200"
        />
        <Search size={18} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-brand-blue transition-colors" />
      </div>
      
      <div className="space-y-4 flex-1 overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-slate-200">
        {[
          { title: '油藏地质认识', icon: <Layers size={22} />, desc: '地质模型与储层特征' },
          { title: '单井生产动态', icon: <Activity size={22} />, desc: '单井历史与实时生产数据' },
          { title: '井组注采', icon: <Droplets size={22} />, desc: '注采连通与水驱状况' },
          { title: '油藏动态分析', icon: <BarChart2 size={22} />, desc: '整体开发指标与动态评价' },
        ].map((menu, idx) => (
          <button 
            key={idx}
            className="w-full bg-white border border-slate-200 rounded-2xl p-5 flex flex-col items-start gap-3 hover:border-brand-blue hover:shadow-lg transition-all group text-left relative overflow-hidden active:scale-95"
          >
            <div className="absolute top-0 right-0 w-16 h-16 bg-blue-50 rounded-bl-full -mr-8 -mt-8 opacity-0 group-hover:opacity-100 transition-opacity"></div>
            <div className="w-12 h-12 rounded-xl bg-blue-50 text-brand-blue flex items-center justify-center group-hover:bg-brand-blue group-hover:text-white transition-all shadow-inner">
              {menu.icon}
            </div>
            <div className="relative z-10">
              <div className="font-extrabold text-slate-800 text-base mb-1 tracking-tight group-hover:text-brand-blue transition-colors">{menu.title}</div>
              <div className="text-xs text-slate-500 font-medium leading-relaxed">{menu.desc}</div>
            </div>
            <div className="w-full flex justify-end mt-2">
              <ChevronRight size={20} className="text-slate-300 group-hover:text-brand-blue group-hover:translate-x-1 transition-all" />
            </div>
          </button>
        ))}
      </div>
    </aside>
  );
}
