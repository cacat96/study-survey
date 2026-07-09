import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Search, User, Loader2, AlertCircle, FileText } from 'lucide-react';
import { getSurveyByName } from '@/utils/storage';
import { StudentSurvey } from '@/types';
import PersonalResult from '@/pages/PersonalResult';

export default function ParentView() {
  const navigate = useNavigate();
  const [studentName, setStudentName] = useState('');
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState('');
  const [survey, setSurvey] = useState<StudentSurvey | null>(null);
  const [showResult, setShowResult] = useState(false);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentName.trim()) {
      setError('请输入学生姓名');
      return;
    }

    setSearching(true);
    setError('');

    try {
      const data = await getSurveyByName(studentName.trim());
      if (data) {
        setSurvey(data);
        setShowResult(true);
      } else {
        setError('未找到该学生的调研数据，请确认姓名是否正确');
      }
    } catch (err) {
      setError('查询失败，请稍后重试');
    } finally {
      setSearching(false);
    }
  };

  if (showResult && survey) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
        <div className="bg-white/80 backdrop-blur-sm border-b border-gray-100 sticky top-0 z-20">
          <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between">
            <button
              onClick={() => setShowResult(false)}
              className="flex items-center gap-1.5 text-gray-500 hover:text-gray-700 transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
              <span>返回查询</span>
            </button>
            <div className="text-sm text-gray-500">
              正在查看：<span className="font-medium text-gray-700">{survey.studentName}</span> 的学情报告
            </div>
          </div>
        </div>
        
        {/* 直接渲染个人报告内容 */}
        <div className="max-w-4xl mx-auto px-4 py-6">
          <PersonalResultWrapper survey={survey} />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 relative overflow-hidden">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl" />
        <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl" />
      </div>

      <div className="relative z-10 max-w-md mx-auto px-4 py-12 sm:py-20">
        <Link to="/" className="inline-flex items-center gap-2 text-white/60 hover:text-white transition-colors mb-8">
          <ArrowLeft className="w-4 h-4" />
          返回首页
        </Link>

        <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-6 sm:p-8 border border-white/10">
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-gradient-to-br from-emerald-400 to-teal-500 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg shadow-teal-500/25">
              <FileText className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-white mb-2">查看孩子学情报告</h1>
            <p className="text-white/60 text-sm">输入学生姓名即可查看该学生的知识点掌握情况</p>
          </div>

          <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-xl p-4 mb-6">
            <div className="flex gap-3">
              <User className="w-5 h-5 text-emerald-400 flex-shrink-0 mt-0.5" />
              <div className="text-sm text-emerald-200/80">
                <p className="font-medium text-emerald-300 mb-1">家长查看入口</p>
                <p>仅可查看指定学生的个人报告，不会看到其他学生的数据。</p>
              </div>
            </div>
          </div>

          <form onSubmit={handleSearch}>
            <div className="mb-6">
              <label className="block text-sm font-medium text-white/80 mb-2">
                学生姓名
              </label>
              <input
                type="text"
                value={studentName}
                onChange={(e) => {
                  setStudentName(e.target.value);
                  setError('');
                }}
                placeholder="请输入学生姓名"
                className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-transparent transition-all"
                autoFocus
              />
            </div>

            {error && (
              <div className="mb-6 flex items-center gap-2 text-red-400 text-sm bg-red-500/10 border border-red-500/20 rounded-xl p-3">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={searching || !studentName.trim()}
              className="w-full py-3 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white font-medium rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-teal-500/25 flex items-center justify-center gap-2"
            >
              {searching ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  查询中...
                </>
              ) : (
                <>
                  <Search className="w-5 h-5" />
                  查询学情报告
                </>
              )}
            </button>
          </form>
        </div>

        <p className="text-center text-white/40 text-xs mt-6">
          仅查看指定学生数据 · 保护隐私
        </p>
      </div>
    </div>
  );
}

// 包装组件，直接传入 survey 数据
function PersonalResultWrapper({ survey }: { survey: StudentSurvey }) {
  // 复制 PersonalResult 的核心渲染逻辑，但简化导航
  const [activeSubject, setActiveSubject] = useState<string | null>(null);
  const [expandedSubjects, setExpandedSubjects] = useState<Set<string>>(new Set());

  const radarData = survey ? calcRadarData(survey) : [];
  const subjectStats = survey ? calcAllSubjectStats(survey) : [];
  const advice = survey ? generateStudyAdvice(subjectStats) : [];

  // 计算总分
  const totalAvg = subjectStats.reduce((sum, s) => sum + s.avgScore, 0) / subjectStats.length;
  const totalPercent = Math.round(totalAvg * 25);

  // 导出打印
  const handleExport = () => {
    window.print();
  };

  // 从 stats.ts 导入需要的函数
  function calcRadarData(s: StudentSurvey) {
    return SUBJECTS.map(sub => {
      const answers = s.answers[sub.id] || {};
      let total = 0;
      let count = 0;
      for (const point of sub.points) {
        const level = answers[point.id];
        if (level) {
          total += MASTERY_LEVELS[level].score;
          count++;
        }
      }
      const avg = count > 0 ? total / count : 0;
      return { subject: sub.name, score: Number(avg.toFixed(2)), fullMark: 4 };
    });
  }

  function calcAllSubjectStats(s: StudentSurvey) {
    return SUBJECTS.map(sub => {
      const answers = s.answers[sub.id] || {};
      let total = 0;
      let count = 0;
      const pointDetails: any[] = [];
      for (const point of sub.points) {
        const level = answers[point.id];
        if (level) {
          total += MASTERY_LEVELS[level].score;
          count++;
          pointDetails.push({
            pointId: point.id,
            pointContent: point.content,
            module: point.module,
            level,
            score: MASTERY_LEVELS[level].score,
          });
        }
      }
      const avg = count > 0 ? total / count : 0;
      return {
        subjectId: sub.id,
        subjectName: sub.name,
        avgScore: avg,
        pointCount: count,
        totalPoints: sub.points.length,
        pointDetails,
      };
    });
  }

  function generateStudyAdvice(stats: any[]) {
    const weak = stats.filter(s => s.avgScore < 2.5).sort((a, b) => a.avgScore - b.avgScore);
    const strong = stats.filter(s => s.avgScore >= 3.5).sort((a, b) => b.avgScore - a.avgScore);
    return [
      { type: '需加强', subjects: weak.map(s => s.subjectName), color: 'rose' },
      { type: '掌握较好', subjects: strong.map(s => s.subjectName), color: 'emerald' },
    ].filter(a => a.subjects.length > 0);
  }

  function getScoreLabel(score: number) {
    if (score >= 3.5) return '完全掌握';
    if (score >= 2.5) return '基本掌握';
    if (score >= 1.5) return '部分掌握';
    return '不会';
  }

  function getScoreColor(score: number) {
    if (score >= 3.5) return 'text-emerald-600';
    if (score >= 2.5) return 'text-blue-600';
    if (score >= 1.5) return 'text-amber-600';
    return 'text-rose-600';
  }

  function getScoreBgColor(score: number) {
    if (score >= 3.5) return 'bg-emerald-100 text-emerald-700';
    if (score >= 2.5) return 'bg-blue-100 text-blue-700';
    if (score >= 1.5) return 'bg-amber-100 text-amber-700';
    return 'bg-rose-100 text-rose-700';
  }

  const toggleSubject = (subjectId: string) => {
    setExpandedSubjects(prev => {
      const next = new Set(prev);
      if (next.has(subjectId)) next.delete(subjectId);
      else next.add(subjectId);
      return next;
    });
  };

  // 按掌握等级分组知识点
  const groupByLevel = (points: any[]) => {
    const groups: Record<string, any[]> = {
      '不会': [],
      '部分掌握': [],
      '基本掌握': [],
      '完全掌握': [],
    };
    for (const p of points) {
      const label = getScoreLabel(p.score);
      groups[label].push(p);
    }
    return groups;
  };

  if (!survey) return null;

  return (
    <div className="print-area">
      {/* 学生信息 */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 mb-6">
        <div className="flex items-center gap-4 mb-4">
          <div className="w-12 h-12 bg-gradient-to-br from-blue-400 to-indigo-500 rounded-xl flex items-center justify-center">
            <User className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-800">{survey.studentName} 同学</h1>
            <p className="text-gray-500 text-sm">高二升高三知识点掌握情况分析报告</p>
          </div>
          <div className="ml-auto text-right">
            <p className="text-2xl font-bold text-blue-600">{totalPercent}分</p>
            <p className="text-xs text-gray-500">综合评分</p>
          </div>
        </div>
        <div className="flex items-center gap-2 text-xs text-gray-400">
          <Calendar className="w-4 h-4" />
          提交时间：{new Date(survey.createdAt).toLocaleString()}
        </div>
      </div>

      {/* 导出按钮 */}
      <div className="mb-6 no-print">
        <button
          onClick={handleExport}
          className="w-full py-3 bg-white border border-gray-200 rounded-xl text-gray-700 font-medium hover:bg-gray-50 transition-colors flex items-center justify-center gap-2"
        >
          <FileText className="w-5 h-5" />
          导出打印报告
        </button>
      </div>

      {/* 雷达图 */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 mb-6">
        <h2 className="text-lg font-bold text-gray-800 mb-4">学科能力分布</h2>
        <div className="h-[300px]">
          <ResponsiveContainer width="100%" height="100%">
            <RadarChart data={radarData}>
              <PolarGrid stroke="#e5e7eb" />
              <PolarAngleAxis dataKey="subject" tick={{ fill: '#6b7280', fontSize: 12 }} />
              <PolarRadiusAxis angle={30} domain={[0, 4]} tick={{ fill: '#9ca3af', fontSize: 10 }} />
              <Radar name="掌握程度" dataKey="score" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.3} />
            </RadarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* 各科分数 */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 mb-6">
        <h2 className="text-lg font-bold text-gray-800 mb-4">各科得分详情</h2>
        <div className="space-y-3">
          {subjectStats.map(stat => (
            <div key={stat.subjectId} className="flex items-center gap-4">
              <div className="w-20 text-sm font-medium text-gray-700">{stat.subjectName}</div>
              <div className="flex-1 h-6 bg-gray-100 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all ${
                    stat.avgScore >= 3.5 ? 'bg-emerald-500' :
                    stat.avgScore >= 2.5 ? 'bg-blue-500' :
                    stat.avgScore >= 1.5 ? 'bg-amber-500' : 'bg-rose-500'
                  }`}
                  style={{ width: `${(stat.avgScore / 4) * 100}%` }}
                />
              </div>
              <div className={`w-20 text-right font-bold ${getScoreColor(stat.avgScore)}`}>
                {stat.avgScore.toFixed(2)}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 学习建议 */}
      {advice.length > 0 && (
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 mb-6">
          <div className="flex items-center gap-2 mb-4">
            <Lightbulb className="w-5 h-5 text-amber-500" />
            <h2 className="text-lg font-bold text-gray-800">学习建议</h2>
          </div>
          <div className="space-y-3">
            {advice.map((item, idx) => (
              <div key={idx} className={`p-4 rounded-xl ${
                item.color === 'rose' ? 'bg-rose-50 border border-rose-200' :
                'bg-emerald-50 border border-emerald-200'
              }`}>
                <p className={`font-medium mb-2 ${
                  item.color === 'rose' ? 'text-rose-700' : 'text-emerald-700'
                }`}>
                  {item.type}的科目：
                </p>
                <p className={`text-sm ${
                  item.color === 'rose' ? 'text-rose-600' : 'text-emerald-600'
                }`}>
                  {item.subjects.join('、')}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 分科目知识点详情 */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 mb-6">
        <h2 className="text-lg font-bold text-gray-800 mb-4">分科目知识点掌握详情</h2>
        <div className="space-y-4">
          {SUBJECTS.map(subject => {
            const stat = subjectStats.find(s => s.subjectId === subject.id);
            if (!stat || stat.pointDetails.length === 0) return null;
            const groups = groupByLevel(stat.pointDetails);
            const isExpanded = expandedSubjects.has(subject.id);

            return (
              <div key={subject.id} className="border border-gray-200 rounded-xl overflow-hidden">
                <button
                  onClick={() => toggleSubject(subject.id)}
                  className="w-full px-4 py-3 flex items-center justify-between bg-gray-50 hover:bg-gray-100 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <SubjectIcon iconName={subject.icon} className="w-5 h-5" />
                    <span className="font-medium text-gray-800">{subject.name}</span>
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${getScoreBgColor(stat.avgScore)}`}>
                      平均分 {stat.avgScore.toFixed(2)}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-gray-500">
                    <span className="px-2 py-0.5 rounded bg-rose-100 text-rose-700">{groups['不会'].length} 不会</span>
                    <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-700">{groups['部分掌握'].length} 部分</span>
                    <span className="px-2 py-0.5 rounded bg-blue-100 text-blue-700">{groups['基本掌握'].length} 基本</span>
                    <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-700">{groups['完全掌握'].length} 完全</span>
                    {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  </div>
                </button>

                {isExpanded && (
                  <div className="p-4 bg-white">
                    {(['不会', '部分掌握', '基本掌握', '完全掌握'] as const).map(level => {
                      const points = groups[level];
                      if (points.length === 0) return null;
                      const levelColor = level === '不会' ? 'rose' : level === '部分掌握' ? 'amber' : level === '基本掌握' ? 'blue' : 'emerald';
                      return (
                        <div key={level} className="mb-4 last:mb-0">
                          <p className={`font-medium mb-2 text-${levelColor}-700`}>{level}的知识点：</p>
                          <div className={`space-y-2 p-3 rounded-lg bg-${levelColor}-50`}>
                            {points.map(p => (
                              <div key={p.pointId} className="text-sm text-gray-700">
                                <span className="font-medium">{p.pointId}</span> · {p.pointContent}
                                <span className="text-gray-400 ml-2">({p.module})</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// 从 types 导入
import { MASTERY_LEVELS, MasteryLevel } from '@/types';
import { SUBJECTS } from '@/data/subjects';
import SubjectIcon from '@/components/SubjectIcon';
import {
  Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  ResponsiveContainer,
} from 'recharts';
import { Lightbulb, Calendar, ChevronDown, ChevronUp } from 'lucide-react';