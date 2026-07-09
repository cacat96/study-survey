import { useEffect, useState, useRef } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check, AlertCircle } from 'lucide-react';
import { useSurveyStore } from '@/store/surveyStore';
import { SUBJECTS, SUBJECT_ORDER, getSubjectById } from '@/data/subjects';
import SubjectIcon from '@/components/SubjectIcon';
import QuestionCard from '@/components/QuestionCard';
import { MasteryLevel } from '@/types';

export default function Survey() {
  const { subjectId } = useParams<{ subjectId: string }>();
  const navigate = useNavigate();
  const { answers, setAnswer, studentName, isSubjectComplete, getProgress } = useSurveyStore();
  const [showIncomplete, setShowIncomplete] = useState(false);
  const questionRefs = useRef<(HTMLDivElement | null)[]>([]);
  
  const subject = getSubjectById(subjectId || '');
  const currentIndex = subjectId ? SUBJECT_ORDER.indexOf(subjectId) : 0;
  const isFirst = currentIndex === 0;
  const isLast = currentIndex === SUBJECT_ORDER.length - 1;
  const completed = isSubjectComplete(subjectId || '');
  
  useEffect(() => {
    if (!subject) {
      navigate('/survey/chinese');
    }
    if (!studentName) {
      navigate('/survey/student-info');
    }
    window.scrollTo(0, 0);
  }, [subjectId, subject, studentName, navigate]);
  
  if (!subject) return null;
  
  const handlePrev = () => {
    if (isFirst) {
      navigate('/survey/student-info');
    } else {
      const prevSubject = SUBJECT_ORDER[currentIndex - 1];
      navigate(`/survey/${prevSubject}`);
    }
  };
  
  const handleNext = () => {
    if (!completed) {
      setShowIncomplete(true);
      const firstUnansweredIndex = subject.points.findIndex(p => !answers[p.id]);
      if (firstUnansweredIndex >= 0 && questionRefs.current[firstUnansweredIndex]) {
        questionRefs.current[firstUnansweredIndex]?.scrollIntoView({
          behavior: 'smooth',
          block: 'center',
        });
        questionRefs.current[firstUnansweredIndex]?.focus();
      }
      return;
    }
    setShowIncomplete(false);
    if (isLast) {
      navigate('/survey/complete');
    } else {
      const nextSubject = SUBJECT_ORDER[currentIndex + 1];
      navigate(`/survey/${nextSubject}`);
    }
  };
  
  const handleSelect = (pointId: string, level: MasteryLevel) => {
    setAnswer(pointId, level);
    if (showIncomplete) setShowIncomplete(false);
  };
  
  const answeredCount = subject.points.filter(p => answers[p.id]).length;
  const progress = getProgress();
  const completedSubjects = SUBJECTS.filter(s => isSubjectComplete(s.id)).map(s => s.id);
  
  const unansweredPoints = subject.points.filter(p => !answers[p.id]);
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-gray-100">
      {/* 顶部固定栏 */}
      <div className="bg-white/90 backdrop-blur-md border-b border-gray-100 sticky top-0 z-30">
        <div className="max-w-4xl mx-auto px-4 py-3">
          {/* 学生信息和进度 */}
          <div className="flex items-center justify-between mb-3">
            <Link to="/" className="text-sm text-gray-500 hover:text-gray-700 flex items-center gap-1">
              <ArrowLeft className="w-4 h-4" />
              返回首页
            </Link>
            <div className="text-sm text-gray-600">
              <span className="font-medium text-gray-800">{studentName}</span>
              <span className="mx-2 text-gray-300">|</span>
              <span>总进度 {Math.round(progress)}%</span>
            </div>
          </div>
          
          {/* 总进度条 */}
          <div className="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden mb-4">
            <div
              className="h-full bg-gradient-to-r from-blue-500 to-indigo-500 transition-all duration-500 ease-out"
              style={{ width: `${progress}%` }}
            />
          </div>
          
          {/* 科目步骤 */}
          <div className="flex items-center justify-between gap-1">
            {SUBJECTS.map((s, index) => {
              const isActive = s.id === subjectId;
              const isDone = completedSubjects.includes(s.id);
              const isPast = index < currentIndex;
              
              return (
                <Link
                  key={s.id}
                  to={`/survey/${s.id}`}
                  className="flex-1 flex flex-col items-center group"
                >
                  <div
                    className={`relative w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center transition-all duration-300 ${
                      isActive
                        ? `bg-gradient-to-br ${s.gradient} text-white shadow-lg scale-110`
                        : isDone
                        ? 'bg-emerald-500 text-white group-hover:bg-emerald-600'
                        : isPast
                        ? 'bg-gray-200 text-gray-500 group-hover:bg-gray-300'
                        : 'bg-gray-100 text-gray-400 group-hover:bg-gray-200'
                    }`}
                  >
                    {isDone ? (
                      <Check className="w-4 h-4 sm:w-5 sm:h-5" />
                    ) : (
                      <span className="text-xs sm:text-sm font-bold">{index + 1}</span>
                    )}
                  </div>
                  <span className={`mt-1 text-[10px] sm:text-xs font-medium ${isActive ? 'text-gray-800' : 'text-gray-400'}`}>
                    {s.name}
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </div>
      
      {/* 主要内容区 */}
      <div className="max-w-4xl mx-auto px-4 py-6 pb-32">
        {/* 科目标题 */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 sm:p-6 mb-6">
          <div className="flex items-center gap-4">
            <div className={`w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-gradient-to-br ${subject.gradient} flex items-center justify-center text-white shadow-lg`}>
              <SubjectIcon iconName={subject.icon} className="w-7 h-7 sm:w-8 sm:h-8" />
            </div>
            <div className="flex-1">
              <h2 className="text-xl sm:text-2xl font-bold text-gray-800">{subject.name}知识模块调研</h2>
              <p className="text-sm text-gray-500 mt-0.5">
                共 {subject.points.length} 个知识点 · 已完成 {answeredCount} 个
                {unansweredPoints.length > 0 && showIncomplete && (
                  <span className="text-rose-500 ml-2">（还有 {unansweredPoints.length} 个未回答）</span>
                )}
              </p>
            </div>
            <div className={`px-3 py-1.5 rounded-full text-sm font-medium ${
              completed ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
            }`}>
              {completed ? '已完成' : '进行中'}
            </div>
          </div>
        </div>
        
        {/* 未完成提示 */}
        {showIncomplete && !completed && (
          <div className="bg-rose-50 border-2 border-rose-200 rounded-xl p-4 mb-6 flex items-start gap-3 animate-pulse">
            <AlertCircle className="w-5 h-5 text-rose-500 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-rose-800 font-medium">请完成所有题目后再继续</p>
              <p className="text-rose-600 text-sm mt-1">
                当前还有 <span className="font-bold">{unansweredPoints.length}</span> 个知识点未选择，请作答后再进入下一个学科
              </p>
            </div>
          </div>
        )}
        
        {/* 问题列表 */}
        <div className="space-y-4">
          {subject.points.map((point, index) => {
            const isUnanswered = !answers[point.id];
            const shouldHighlight = showIncomplete && isUnanswered;
            
            return (
              <div
                key={point.id}
                ref={(el) => { questionRefs.current[index] = el; }}
                tabIndex={shouldHighlight ? 0 : -1}
                className={`transition-all duration-300 ${shouldHighlight ? 'ring-2 ring-rose-400 ring-offset-2' : ''}`}
              >
                <QuestionCard
                  point={point}
                  index={index}
                  selectedLevel={answers[point.id]}
                  onSelect={(level) => handleSelect(point.id, level)}
                  highlight={shouldHighlight}
                />
              </div>
            );
          })}
        </div>
      </div>
      
      {/* 底部固定导航 */}
      <div className="fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur-md border-t border-gray-100 z-30">
        <div className="max-w-4xl mx-auto px-4 py-3 flex items-center gap-3">
          <button
            onClick={handlePrev}
            className="flex-1 sm:flex-none px-5 py-3 rounded-xl border border-gray-200 text-gray-600 font-medium hover:bg-gray-50 hover:border-gray-300 transition-colors flex items-center justify-center gap-1.5"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>{isFirst ? '返回信息' : '上一科'}</span>
          </button>
          
          <div className="hidden sm:block text-sm text-gray-500 flex-1 text-center">
            第 {currentIndex + 1} / {SUBJECT_ORDER.length} 科
          </div>
          
          <button
            onClick={handleNext}
            className={`flex-1 sm:flex-none px-5 py-3 rounded-xl font-medium transition-all duration-300 flex items-center justify-center gap-1.5 ${
              isLast
                ? 'bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white hover:shadow-lg hover:shadow-emerald-500/25'
                : 'bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white hover:shadow-lg hover:shadow-blue-500/25'
            }`}
          >
            <span>{isLast ? '提交调研' : '下一科'}</span>
            {isLast ? <Check className="w-5 h-5" /> : <ArrowRight className="w-5 h-5" />}
          </button>
        </div>
      </div>
    </div>
  );
}
