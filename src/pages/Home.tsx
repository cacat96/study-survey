import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ClipboardList, GraduationCap, Users, BookOpen, Sparkles, Cloud, Database, Shield, UserCheck, FileText } from 'lucide-react';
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
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl" />
        <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-violet-500/5 rounded-full blur-3xl" />
      </div>
      
      <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 py-12 sm:py-20">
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

        {!loading && surveys.length > 0 && (
          <div className="grid grid-cols-3 gap-3 sm:gap-4 mb-10 sm:mb-12 max-w-2xl mx-auto">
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
            <div className="bg-white/5 backdrop-blur-sm rounded-xl p-4 border border-white/10 text-center">
              <GraduationCap className="w-6 h-6 text-violet-400 mx-auto mb-2" />
              <p className="text-2xl sm:text-3xl font-bold text-white">61</p>
              <p className="text-xs sm:text-sm text-white/50">知识模块</p>
            </div>
          </div>
        )}

        <div className="max-w-md mx-auto space-y-4">
          <button
            onClick={() => navigate('/survey/student-info')}
            className="w-full group relative bg-gradient-to-br from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white rounded-2xl p-6 sm:p-7 text-left transition-all duration-300 hover:scale-[1.02] hover:shadow-2xl hover:shadow-blue-500/25 overflow-hidden"
          >
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2" />
            <div className="relative z-10 flex items-center gap-4">
              <div className="w-14 h-14 bg-white/20 rounded-xl flex items-center justify-center flex-shrink-0">
                <ClipboardList className="w-7 h-7" />
              </div>
              <div>
                <h3 className="text-xl font-bold mb-1">学生填写入口</h3>
                <p className="text-white/80 text-sm">填写学生姓名，完成六科知识点测评</p>
              </div>
            </div>
          </button>

          <button
            onClick={() => navigate('/teacher-login')}
            className="w-full group relative bg-white/5 backdrop-blur-sm hover:bg-white/10 text-white rounded-2xl p-5 sm:p-6 text-left transition-all duration-300 hover:scale-[1.01] border border-white/10 hover:border-white/20 overflow-hidden"
          >
            <div className="relative z-10 flex items-center gap-4">
              <div className="w-12 h-12 bg-amber-500/20 rounded-xl flex items-center justify-center flex-shrink-0">
                <Shield className="w-6 h-6 text-amber-400" />
              </div>
              <div>
                <h3 className="text-lg font-bold mb-0.5">教师入口</h3>
                <p className="text-white/50 text-xs sm:text-sm">教师登录查看集体统计分析（需密码）</p>
              </div>
            </div>
          </button>

          <button
            onClick={() => navigate('/parent-view')}
            className="w-full group relative bg-white/5 backdrop-blur-sm hover:bg-white/10 text-white rounded-2xl p-5 sm:p-6 text-left transition-all duration-300 hover:scale-[1.01] border border-white/10 hover:border-white/20 overflow-hidden"
          >
            <div className="relative z-10 flex items-center gap-4">
              <div className="w-12 h-12 bg-emerald-500/20 rounded-xl flex items-center justify-center flex-shrink-0">
                <FileText className="w-6 h-6 text-emerald-400" />
              </div>
              <div>
                <h3 className="text-lg font-bold mb-0.5">家长查看入口</h3>
                <p className="text-white/50 text-xs sm:text-sm">输入学生姓名查看孩子的学情报告</p>
              </div>
            </div>
          </button>
        </div>

        <div className="mt-12 sm:mt-16">
          <div className="bg-white/5 backdrop-blur-sm rounded-xl p-4 sm:p-6 border border-white/10 max-w-xl mx-auto">
            <h4 className="text-white font-medium mb-3 text-sm">📝 使用说明</h4>
            <div className="space-y-2 text-xs text-white/50">
              <p>1. 学生点击「学生填写入口」，填写姓名并完成六科测评</p>
              <p>2. 提交后可查看个人学情分析报告，导出保存</p>
              <p>3. 家长点击「家长查看入口」，输入孩子姓名查看报告</p>
              <p>4. 教师点击「教师入口」，输入密码查看全班统计</p>
            </div>
          </div>
          <p className="mt-4 text-center text-white/40 text-xs sm:text-sm">
            <UserCheck className="w-4 h-4 inline mr-1" />
            数据严格保密 · 仅用于教学参考
          </p>
        </div>
      </div>
    </div>
  );
}
