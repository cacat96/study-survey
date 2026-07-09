import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, User, ArrowRight, AlertTriangle, Loader2 } from 'lucide-react';
import { useSurveyStore } from '@/store/surveyStore';
import { checkStudentExists } from '@/utils/storage';

export default function StudentInfo() {
  const navigate = useNavigate();
  const { studentName, setStudentName, initNewSurvey, setExistingSurveyId } = useSurveyStore();
  const [name, setName] = useState(studentName);
  const [error, setError] = useState('');
  const [checking, setChecking] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [existingId, setExistingId] = useState<string | null>(null);
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setError('请输入学生姓名');
      return;
    }
    if (trimmed.length < 2) {
      setError('姓名至少需要2个字符');
      return;
    }
    setError('');
    
    // 检查是否已存在
    setChecking(true);
    try {
      const existing = await checkStudentExists(trimmed);
      if (existing) {
        setExistingId(existing.id);
        setShowConfirm(true);
      } else {
        setStudentName(trimmed);
        navigate('/survey/chinese');
      }
    } catch (err) {
      // 检查失败，直接继续
      setStudentName(trimmed);
      navigate('/survey/chinese');
    } finally {
      setChecking(false);
    }
  };
  
  const handleConfirmReplace = () => {
    if (existingId) {
      setExistingSurveyId(existingId);
    }
    setStudentName(name.trim());
    setShowConfirm(false);
    navigate('/survey/chinese');
  };
  
  const handleCancelReplace = () => {
    setShowConfirm(false);
    setExistingId(null);
  };
  
  const handleBack = () => {
    initNewSurvey();
    navigate('/');
  };
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      {/* 顶部导航 */}
      <div className="bg-white/80 backdrop-blur-sm border-b border-gray-100 sticky top-0 z-20">
        <div className="max-w-3xl mx-auto px-4 py-3 flex items-center">
          <button
            onClick={handleBack}
            className="flex items-center gap-1.5 text-gray-500 hover:text-gray-700 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>返回</span>
          </button>
        </div>
      </div>
      
      <div className="max-w-3xl mx-auto px-4 py-8 sm:py-12">
        {/* 进度提示 */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-12 h-12 bg-blue-100 text-blue-600 rounded-full mb-3">
            <User className="w-6 h-6" />
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold text-gray-800 mb-2">填写学生信息</h2>
          <p className="text-gray-500">请填写学生姓名，开始知识点掌握情况调研</p>
        </div>
        
        {/* 表单卡片 */}
        <div className="bg-white rounded-2xl shadow-xl shadow-gray-200/50 p-6 sm:p-8">
          <form onSubmit={handleSubmit}>
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                学生姓名 <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (error) setError('');
                  }}
                  placeholder="请输入学生姓名"
                  className={`w-full pl-12 pr-4 py-3.5 rounded-xl border-2 transition-colors focus:outline-none focus:ring-0 ${
                    error
                      ? 'border-rose-300 bg-rose-50 focus:border-rose-500'
                      : 'border-gray-200 focus:border-blue-500 bg-gray-50 focus:bg-white'
                  }`}
                  autoFocus
                  disabled={checking}
                />
              </div>
              {error && (
                <p className="mt-2 text-sm text-rose-500">{error}</p>
              )}
            </div>
            
            <div className="bg-blue-50 rounded-xl p-4 mb-6">
              <p className="text-sm text-blue-700 leading-relaxed">
                <span className="font-semibold">温馨提示：</span>
                本次调研共6个学科（语文、数学、英语、物理、化学、生物），
                每科约10个知识模块，请如实选择掌握程度，便于后续精准复习。
              </p>
            </div>
            
            <button
              type="submit"
              disabled={checking}
              className="w-full bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white font-semibold py-3.5 rounded-xl transition-all duration-300 hover:shadow-lg hover:shadow-blue-500/25 flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {checking ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  检查中...
                </>
              ) : (
                <>
                  开始调研
                  <ArrowRight className="w-5 h-5" />
                </>
              )}
            </button>
          </form>
        </div>
      </div>

      {/* 重复填报确认弹窗 */}
      {showConfirm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 animate-in fade-in zoom-in duration-200">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-amber-100 rounded-full flex items-center justify-center">
                <AlertTriangle className="w-5 h-5 text-amber-600" />
              </div>
              <h3 className="text-lg font-bold text-gray-800">检测到重复填报</h3>
            </div>
            <p className="text-gray-600 mb-2">
              学生 <span className="font-bold text-gray-800">{name.trim()}</span> 已填写过调研数据。
            </p>
            <p className="text-gray-500 text-sm mb-6">
              如果继续填报，新的数据将替换之前的数据，之前的数据将被舍弃。
            </p>
            <div className="flex gap-3">
              <button
                onClick={handleCancelReplace}
                className="flex-1 py-2.5 px-4 rounded-xl border border-gray-200 text-gray-600 font-medium hover:bg-gray-50 transition-colors"
              >
                取消
              </button>
              <button
                onClick={handleConfirmReplace}
                className="flex-1 py-2.5 px-4 rounded-xl bg-gradient-to-r from-blue-500 to-indigo-600 text-white font-medium hover:from-blue-600 hover:to-indigo-700 transition-colors"
              >
                继续填报
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
