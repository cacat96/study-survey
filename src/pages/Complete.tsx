import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle, Home, BarChart3, User, Loader2, Share2, Copy, Check } from 'lucide-react';
import { useSurveyStore } from '@/store/surveyStore';
import { getSurveyById, generateShareLink } from '@/utils/storage';
import { StudentSurvey } from '@/types';

export default function Complete() {
  const navigate = useNavigate();
  const { studentName, submitSurvey, currentSurveyId, initNewSurvey, isSubmitting } = useSurveyStore();
  const [surveyId, setSurveyId] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [shareLink, setShareLink] = useState('');
  const [copied, setCopied] = useState(false);
  
  useEffect(() => {
    if (!studentName) {
      navigate('/');
      return;
    }
    if (currentSurveyId) {
      setSurveyId(currentSurveyId);
      return;
    }
    (async () => {
      try {
        const id = await submitSurvey();
        setSurveyId(id);
      } catch (err: any) {
        setError(err.message || '提交失败，请重试');
      }
    })();
  }, [studentName, submitSurvey, currentSurveyId, navigate]);
  
  useEffect(() => {
    if (surveyId) {
      (async () => {
        const survey = await getSurveyById(surveyId);
        if (survey) {
          setShareLink(generateShareLink(survey));
        }
      })();
    }
  }, [surveyId]);
  
  const handleCopyLink = () => {
    if (shareLink) {
      navigator.clipboard.writeText(shareLink);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };
  
  const handleViewResult = () => {
    if (surveyId) {
      navigate(`/result/personal/${surveyId}`);
    }
  };
  
  const handleHome = () => {
    initNewSurvey();
    navigate('/');
  };
  
  const handleCollective = () => {
    navigate('/result/collective');
  };
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50 flex items-center justify-center px-4 py-12">
      <div className="max-w-lg w-full">
        <div className="bg-white rounded-3xl shadow-2xl shadow-emerald-100/50 p-8 sm:p-10 text-center">
          {isSubmitting || (!surveyId && !error) ? (
            <>
              <div className="w-24 h-24 mx-auto flex items-center justify-center mb-6">
                <Loader2 className="w-12 h-12 text-emerald-500 animate-spin" />
              </div>
              <h2 className="text-2xl font-bold text-gray-800 mb-2">正在提交...</h2>
              <p className="text-gray-500">请稍候，数据正在上传</p>
            </>
          ) : error ? (
            <>
              <div className="w-24 h-24 mx-auto flex items-center justify-center mb-6">
                <div className="w-20 h-20 rounded-full bg-rose-100 flex items-center justify-center">
                  <span className="text-4xl">😕</span>
                </div>
              </div>
              <h2 className="text-2xl font-bold text-gray-800 mb-2">提交遇到问题</h2>
              <p className="text-gray-500 mb-6">{error}</p>
              <p className="text-sm text-gray-400 mb-6">
                数据已保存在本地，你可以稍后再查看结果
              </p>
              <button
                onClick={handleHome}
                className="w-full bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white font-semibold py-3.5 rounded-xl transition-all"
              >
                返回首页
              </button>
            </>
          ) : (
            <>
              {/* 成功图标动画 */}
              <div className="relative mb-6">
                <div className="w-24 h-24 mx-auto relative">
                  <div className="absolute inset-0 bg-emerald-100 rounded-full animate-ping opacity-50" />
                  <div className="relative w-24 h-24 bg-gradient-to-br from-emerald-400 to-teal-500 rounded-full flex items-center justify-center">
                    <CheckCircle className="w-12 h-12 text-white" strokeWidth={2.5} />
                  </div>
                </div>
              </div>
              
              <h2 className="text-2xl sm:text-3xl font-bold text-gray-800 mb-2">
                调研提交成功！
              </h2>
              <p className="text-gray-500 mb-6">
                <span className="font-medium text-gray-700">{studentName}</span> 同学的知识点掌握情况已记录
              </p>
              
              {/* 分享链接 */}
              <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-2xl p-5 mb-8">
                <div className="flex items-center justify-center gap-2 mb-3">
                  <Share2 className="w-5 h-5 text-blue-500" />
                  <p className="text-sm text-blue-700 font-medium">分享给老师</p>
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={shareLink}
                    readOnly
                    className="flex-1 px-3 py-2 rounded-xl border border-blue-200 text-sm text-gray-700 bg-white truncate"
                  />
                  <button
                    onClick={handleCopyLink}
                    className="px-4 py-2 rounded-xl bg-blue-500 text-white hover:bg-blue-600 transition-colors flex items-center gap-1.5"
                  >
                    {copied ? (
                      <>
                        <Check className="w-4 h-4" />
                        <span className="text-sm">已复制</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4" />
                        <span className="text-sm">复制</span>
                      </>
                    )}
                  </button>
                </div>
                <p className="text-xs text-blue-500/70 mt-2">
                  老师打开链接即可查看你的个人分析报告
                </p>
              </div>
              
              {/* 统计概览 */}
              <div className="bg-gradient-to-r from-emerald-50 to-teal-50 rounded-2xl p-5 mb-8">
                <p className="text-sm text-emerald-700 font-medium mb-3">完成情况</p>
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <p className="text-2xl font-bold text-emerald-600">6</p>
                    <p className="text-xs text-emerald-600/70">学科</p>
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-emerald-600">61</p>
                    <p className="text-xs text-emerald-600/70">知识点</p>
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-emerald-600">100%</p>
                    <p className="text-xs text-emerald-600/70">完成率</p>
                  </div>
                </div>
              </div>
              
              {/* 操作按钮 */}
              <div className="space-y-3">
                <button
                  onClick={handleViewResult}
                  className="w-full bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white font-semibold py-3.5 rounded-xl transition-all duration-300 hover:shadow-lg hover:shadow-emerald-500/25 flex items-center justify-center gap-2"
                >
                  <User className="w-5 h-5" />
                  查看个人分析报告
                </button>
                
                <div className="grid grid-cols-2 gap-3">
                  <button
                    onClick={handleCollective}
                    className="px-4 py-3 rounded-xl border border-gray-200 text-gray-600 font-medium hover:bg-gray-50 hover:border-gray-300 transition-colors flex items-center justify-center gap-1.5"
                  >
                    <BarChart3 className="w-4 h-4" />
                    <span className="text-sm">集体统计</span>
                  </button>
                  <button
                    onClick={handleHome}
                    className="px-4 py-3 rounded-xl border border-gray-200 text-gray-600 font-medium hover:bg-gray-50 hover:border-gray-300 transition-colors flex items-center justify-center gap-1.5"
                  >
                    <Home className="w-4 h-4" />
                    <span className="text-sm">返回首页</span>
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}