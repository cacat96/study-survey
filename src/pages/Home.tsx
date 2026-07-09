import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ClipboardList, BarChart3, GraduationCap, Users, BookOpen, Sparkles, Cloud, Database } from 'lucide-react';
import { getAllSurveys, useLocalStorage } from '@/utils/storage';
import { StudentSurvey } from '@/types';

export default function Home() {
  const navigate = useNavigate();
  const [surveys, setSurveys] = useState<StudentSurvey[]>([]);
  const [loading, setLoading] = useState(true);
  const isLocal = useLocalStorage();
  
  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const data = await getAllSurveys();
        if (mounted) setSurveys(data);
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => { mounted = false; };
  }, []);
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 relative overflow-hidden">
      {/* 背景装饰 */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl" />
        <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-violet-500/5 rounded-full blur-3xl" />
      </div>
      
      <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 py-12 sm:py-20">
        {/* 标题区域 */}
        <div className="text-center mb-12 sm:mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-white/10 backdrop-blur-sm rounded-full border border-white/10 mb-6">
            <Sparkles className="w-4 h-4 text-amber-400" />
            <span className="text-sm text-white/80">高二升高三 · 知识点掌握情况调研</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-bold text-white mb-4 leading-tight">
            学情诊断系统
          </h1>
          <p className="text-base sm:text-lg text-white/60 max-w-2xl mx-auto leading-relaxed">
            全面了解学生各学科知识点掌握情况，精准定位薄弱环节，为高三复习提供科学指导
          </p>
          
          <div className="mt-4 inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs">
            {isLocal ? (
              <>
                <Database className="w-3.5 h-3.5 text-amber-400" />
                <span className="text-white/50">本地存储模式</span>
              </>
            ) : (
              <>
                <Cloud className="w-3.5 h-3.5 text-emerald-400" />
                <span className="text-white/50">云端同步模式</span>
              </>
            )}
          </div>
        </div>
        
        {/* 统计数据 */}
        {!loading && surveys.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4 mb-10 sm:mb-12 max-w-2xl mx-auto">
            <div className="bg-white/5 backdrop-blur-sm rounded-xl p-4 border border-white/10 text-center">
              <Users className="w-6 h-6 text-blue-400 mx-auto mb-2" />
              <p className="text-2xl sm:text-3xl font-bold text-white">{surveys.length}</p>
              <p className="text-xs sm:text-sm text-white/50">参与学生</p>
            </div>
            <div className="bg-white/5 backdrop-blur-sm rounded-xl p-4 border border-white/10 text-center">
              <BookOpen className="w-6 h-6 text-emerald-400 mx-auto mb-2" />
              <p className="text-2xl sm:text-3xl font-bold text-white">6</p>
              <p className="text-xs sm:text-sm text-white/50">学科覆盖</p>
            </div>
            <div className="bg-white/5 backdrop-blur-sm rounded-xl p-4 border border-white/10 text-center col-span-2 sm:col-span-1">
              <GraduationCap className="w-6 h-6 text-violet-400 mx-auto mb-2" />
              <p className="text-2xl sm:text-3xl font-bold text-white">61</p>
              <p className="text-xs sm:text-sm text-white/50">知识模块</p>
            </div>
          </div>
        )}
        
        {/* 主要入口按钮 */}
        <div className="grid sm:grid-cols-2 gap-4 sm:gap-6 max-w-3xl mx-auto">
          <button
            onClick={() => navigate('/survey/student-info')}
            className="group relative bg-gradient-to-br from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white rounded-2xl p-6 sm:p-8 text-left transition-all duration-300 hover:scale-[1.02] hover:shadow-2xl hover:shadow-blue-500/25 overflow-hidden"
          >
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2" />
            <div className="relative z-10">
              <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center mb-4">
                <ClipboardList className="w-6 h-6" />
              </div>
              <h3 className="text-xl sm:text-2xl font-bold mb-2">开始调研</h3>
              <p className="text-white/80 text-sm leading-relaxed">
                填写学生姓名，完成六科知识点掌握情况测评
              </p>
              <div className="mt-4 inline-flex items-center gap-1 text-sm font-medium group-hover:gap-2 transition-all">
                立即开始
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </div>
            </div>
          </button>
          
          <button
            onClick={() => navigate('/result/collective')}
            className="group relative bg-white/10 backdrop-blur-sm hover:bg-white/15 text-white rounded-2xl p-6 sm:p-8 text-left transition-all duration-300 hover:scale-[1.02] border border-white/10 hover:border-white/20 overflow-hidden"
          >
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2" />
            <div className="relative z-10">
              <div className="w-12 h-12 bg-white/10 rounded-xl flex items-center justify-center mb-4">
                <BarChart3 className="w-6 h-6" />
              </div>
              <h3 className="text-xl sm:text-2xl font-bold mb-2">查看统计</h3>
              <p className="text-white/60 text-sm leading-relaxed">
                查看所有参与学生的汇总数据和详细分析报告
              </p>
              <div className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-white/80 group-hover:gap-2 transition-all">
                进入统计
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </div>
            </div>
          </button>
        </div>
        
        {/* 底部说明 */}
        <div className="mt-12 sm:mt-16">
          <div className="bg-white/5 backdrop-blur-sm rounded-xl p-4 sm:p-6 border border-white/10 max-w-xl mx-auto">
            <h4 className="text-white font-medium mb-3 text-sm">📝 使用说明</h4>
            <div className="space-y-2 text-xs text-white/50">
              <p>1. 学生点击「开始调研」，填写姓名并完成六科测评</p>
              <p>2. 提交后生成分享链接，发送给老师或家长</p>
              <p>3. 老师点击「查看统计」，导入所有学生的分享链接</p>
              <p>4. 系统自动生成集体统计分析报告</p>
            </div>
          </div>
          <p className="mt-4 text-center text-white/40 text-xs sm:text-sm">
            数据保存在本地浏览器中，请妥善保管 · 支持通过分享链接汇总数据
          </p>
        </div>
      </div>
    </div>
  );
}
