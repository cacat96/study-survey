import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Cell,
} from 'recharts';
import { ArrowLeft, Lightbulb, User, Calendar, TrendingUp, TrendingDown, Loader2, BookOpen, ChevronDown, ChevronUp } from 'lucide-react';
import { getSurveyById } from '@/utils/storage';
import { StudentSurvey, MASTERY_LEVELS, MasteryLevel } from '@/types';
import { SUBJECTS } from '@/data/subjects';
import {
  calcRadarData, calcAllSubjectStats, generateStudyAdvice,
  getScoreLabel, getScoreColor, getScoreBgColor
} from '@/utils/stats';
import SubjectIcon from '@/components/SubjectIcon';

export default function PersonalResult() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [survey, setSurvey] = useState<StudentSurvey | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeSubject, setActiveSubject] = useState<string | null>(null);
  const [expandedSubjects, setExpandedSubjects] = useState<Set<string>>(new Set());
  
  useEffect(() => {
    if (!id) {
      navigate('/');
      return;
    }
    let mounted = true;
    (async () => {
      try {
        const data = await getSurveyById(id);
        if (mounted) {
          if (data) {
            setSurvey(data);
          } else {
            navigate('/');
          }
        }
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => { mounted = false; };
  }, [id, navigate]);
  
  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-10 h-10 text-blue-500 animate-spin mx-auto mb-4" />
          <p className="text-gray-500">加载中...</p>
        </div>
      </div>
    );
  }
  
  if (!survey) return null;
  
  const radarData = calcRadarData(survey);
  const subjectStats = calcAllSubjectStats(survey);
  const advice = generateStudyAdvice(survey);
  
  const overallAvg = subjectStats.reduce((sum, s) => sum + s.avgScore, 0) / subjectStats.length;
  const overallPercent = Math.round(overallAvg * 25);
  
  const sortedStats = [...subjectStats].sort((a, b) => b.avgScore - a.avgScore);
  const strongest = sortedStats[0];
  const weakest = sortedStats[sortedStats.length - 1];
  
  const barData = subjectStats.map(s => ({
    subject: s.subjectName,
    平均分: Number(s.avgScore.toFixed(2)),
    fullMark: 4,
  }));
  
  const toggleSubject = (subjectId: string) => {
    setExpandedSubjects(prev => {
      const next = new Set(prev);
      if (next.has(subjectId)) {
        next.delete(subjectId);
      } else {
        next.add(subjectId);
      }
      return next;
    });
  };

  const handleExport = () => {
    const text = generateReportText(survey);
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${survey.studentName}_知识点掌握情况报告.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };
  
  const generateReportText = (s: StudentSurvey): string => {
    let text = `========================================\n`;
    text += `   ${s.studentName}同学 知识点掌握情况报告\n`;
    text += `   生成时间：${new Date(s.createdAt).toLocaleString()}\n`;
    text += `========================================\n\n`;
    
    text += `【综合评价】\n`;
    text += `综合掌握程度：${getScoreLabel(overallAvg)}（${overallPercent}分）\n\n`;
    
    text += `【各科成绩】\n`;
    for (const stat of subjectStats) {
      text += `${stat.subjectName}：${stat.avgScore.toFixed(2)}分 - ${getScoreLabel(stat.avgScore)}\n`;
      text += `  完全掌握：${stat.fullCount}个 | 基本掌握：${stat.basicCount}个 | 部分掌握：${stat.partialCount}个 | 不会：${stat.noneCount}个\n`;
    }
    text += `\n`;
    
    text += `【学习建议】\n`;
    advice.forEach((a, i) => {
      text += `${i + 1}. ${a}\n`;
    });
    
    text += `\n========================================\n`;
    return text;
  };
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      {/* 顶部 */}
      <div className="bg-white/80 backdrop-blur-sm border-b border-gray-100 sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-1.5 text-gray-500 hover:text-gray-700 transition-colors">
            <ArrowLeft className="w-5 h-5" />
            <span>返回首页</span>
          </Link>
          <button
            onClick={handleExport}
            className="text-sm text-blue-600 hover:text-blue-700 font-medium"
          >
            导出报告
          </button>
        </div>
      </div>
      
      <div className="max-w-6xl mx-auto px-4 py-6 sm:py-8">
        {/* 学生信息总览 */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-6">
          <div className="flex flex-col sm:flex-row sm:items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white shadow-lg">
              <User className="w-8 h-8" />
            </div>
            <div className="flex-1">
              <h1 className="text-2xl font-bold text-gray-800">{survey.studentName} 同学</h1>
              <div className="flex items-center gap-4 mt-1 text-sm text-gray-500">
                <span className="flex items-center gap-1">
                  <Calendar className="w-4 h-4" />
                  {new Date(survey.createdAt).toLocaleDateString()}
                </span>
              </div>
            </div>
            <div className="text-center sm:text-right">
              <p className="text-sm text-gray-500">综合掌握程度</p>
              <p className={`text-3xl font-bold ${getScoreColor(overallAvg)}`}>
                {overallPercent}<span className="text-lg">分</span>
              </p>
              <p className={`text-sm font-medium ${getScoreColor(overallAvg)}`}>
                {getScoreLabel(overallAvg)}
              </p>
            </div>
          </div>
        </div>
        
        <div className="grid lg:grid-cols-2 gap-6 mb-6">
          {/* 雷达图 */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <h3 className="text-lg font-bold text-gray-800 mb-4">六科能力雷达图</h3>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={radarData}>
                  <PolarGrid stroke="#e5e7eb" />
                  <PolarAngleAxis dataKey="subject" tick={{ fill: '#6b7280', fontSize: 12 }} />
                  <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fill: '#9ca3af', fontSize: 10 }} />
                  <Radar
                    name="掌握程度"
                    dataKey="score"
                    stroke="#3b82f6"
                    fill="#3b82f6"
                    fillOpacity={0.3}
                    strokeWidth={2}
                  />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </div>
          
          {/* 柱状图 */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <h3 className="text-lg font-bold text-gray-800 mb-4">各科平均分对比</h3>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={barData} layout="vertical">
                  <XAxis type="number" domain={[0, 4]} tick={{ fill: '#9ca3af', fontSize: 12 }} />
                  <YAxis type="category" dataKey="subject" width={50} tick={{ fill: '#6b7280', fontSize: 12 }} />
                  <Tooltip
                    formatter={(value: number) => [value.toFixed(2), '平均分']}
                    contentStyle={{ borderRadius: '8px', border: '1px solid #e5e7eb' }}
                  />
                  <Bar dataKey="平均分" radius={[0, 6, 6, 0]}>
                    {barData.map((_, index) => (
                      <Cell key={index} fill={SUBJECTS[index]?.color || '#3b82f6'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
        
        {/* 强弱项 */}
        <div className="grid sm:grid-cols-2 gap-4 mb-6">
          <div className="bg-gradient-to-br from-emerald-50 to-teal-50 rounded-2xl p-5 border border-emerald-100">
            <div className="flex items-center gap-2 mb-2">
              <TrendingUp className="w-5 h-5 text-emerald-600" />
              <span className="text-sm font-medium text-emerald-700">最强学科</span>
            </div>
            <p className="text-xl font-bold text-emerald-800">{strongest?.subjectName}</p>
            <p className="text-sm text-emerald-600 mt-1">
              平均分 {strongest?.avgScore.toFixed(2)} · {getScoreLabel(strongest?.avgScore || 0)}
            </p>
          </div>
          <div className="bg-gradient-to-br from-rose-50 to-orange-50 rounded-2xl p-5 border border-rose-100">
            <div className="flex items-center gap-2 mb-2">
              <TrendingDown className="w-5 h-5 text-rose-600" />
              <span className="text-sm font-medium text-rose-700">待加强学科</span>
            </div>
            <p className="text-xl font-bold text-rose-800">{weakest?.subjectName}</p>
            <p className="text-sm text-rose-600 mt-1">
              平均分 {weakest?.avgScore.toFixed(2)} · {getScoreLabel(weakest?.avgScore || 0)}
            </p>
          </div>
        </div>
        
        {/* 各科详情 */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-6">
          <h3 className="text-lg font-bold text-gray-800 mb-4">各科详细情况</h3>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {subjectStats.map((stat) => {
              const subject = SUBJECTS.find(s => s.id === stat.subjectId);
              const percent = Math.round(stat.avgScore * 25);
              
              return (
                <button
                  key={stat.subjectId}
                  onClick={() => setActiveSubject(activeSubject === stat.subjectId ? null : stat.subjectId)}
                  className="text-left p-4 rounded-xl border border-gray-100 hover:border-gray-200 hover:bg-gray-50 transition-all"
                >
                  <div className="flex items-center gap-3 mb-3">
                    <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${subject?.gradient} flex items-center justify-center text-white`}>
                      <SubjectIcon iconName={subject?.icon || ''} className="w-5 h-5" />
                    </div>
                    <div className="flex-1">
                      <p className="font-semibold text-gray-800">{stat.subjectName}</p>
                      <p className="text-xs text-gray-500">{stat.totalPoints}个知识点</p>
                    </div>
                    <div className={`text-lg font-bold ${getScoreColor(stat.avgScore)}`}>
                      {percent}<span className="text-xs">分</span>
                    </div>
                  </div>
                  
                  <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden mb-2">
                    <div
                      className={`h-full rounded-full ${getScoreBgColor(stat.avgScore)}`}
                      style={{ width: `${percent}%` }}
                    />
                  </div>
                  
                  <div className="flex justify-between text-xs">
                    <span className="text-emerald-600">完全 {stat.fullCount}</span>
                    <span className="text-blue-600">基本 {stat.basicCount}</span>
                    <span className="text-amber-600">部分 {stat.partialCount}</span>
                    <span className="text-rose-600">不会 {stat.noneCount}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
        
        {/* 分科目知识点掌握详情 */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-6">
          <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-blue-500" />
            分科目知识点掌握详情
          </h3>
          
          <div className="space-y-4">
            {SUBJECTS.map(subject => {
              const isExpanded = expandedSubjects.has(subject.id);
              const subjectStat = subjectStats.find(s => s.subjectId === subject.id);
              
              // 按掌握等级分组知识点
              const groupedPoints: Record<MasteryLevel, typeof subject.points> = {
                none: [],
                partial: [],
                basic: [],
                full: [],
              };
              
              for (const point of subject.points) {
                const level = survey.answers[point.id];
                if (level) {
                  groupedPoints[level].push(point);
                }
              }
              
              const levelOrder: MasteryLevel[] = ['none', 'partial', 'basic', 'full'];
              
              return (
                <div key={subject.id} className="border border-gray-100 rounded-xl overflow-hidden">
                  {/* 科目头部 */}
                  <button
                    onClick={() => toggleSubject(subject.id)}
                    className="w-full px-4 py-3 flex items-center justify-between hover:bg-gray-50/50 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <div 
                        className="w-9 h-9 rounded-lg flex items-center justify-center text-white font-bold text-sm"
                        style={{ backgroundColor: subject.color }}
                      >
                        {subject.name.charAt(0)}
                      </div>
                      <div className="text-left">
                        <span className="font-semibold text-gray-800">{subject.name}</span>
                        <span className="text-sm text-gray-500 ml-2">
                          {subjectStat ? `${subjectStat.avgScore.toFixed(1)}分 · ` : ''}
                          已答 {subject.points.filter(p => survey.answers[p.id]).length}/{subject.points.length} 题
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="hidden sm:flex items-center gap-1.5 text-xs">
                        {groupedPoints.none.length > 0 && (
                          <span className="px-1.5 py-0.5 bg-rose-100 text-rose-600 rounded">不会 {groupedPoints.none.length}</span>
                        )}
                        {groupedPoints.partial.length > 0 && (
                          <span className="px-1.5 py-0.5 bg-amber-100 text-amber-600 rounded">部分 {groupedPoints.partial.length}</span>
                        )}
                        {groupedPoints.basic.length > 0 && (
                          <span className="px-1.5 py-0.5 bg-blue-100 text-blue-600 rounded">基本 {groupedPoints.basic.length}</span>
                        )}
                        {groupedPoints.full.length > 0 && (
                          <span className="px-1.5 py-0.5 bg-emerald-100 text-emerald-600 rounded">完全 {groupedPoints.full.length}</span>
                        )}
                      </div>
                      {isExpanded ? (
                        <ChevronUp className="w-5 h-5 text-gray-400" />
                      ) : (
                        <ChevronDown className="w-5 h-5 text-gray-400" />
                      )}
                    </div>
                  </button>
                  
                  {/* 知识点详情 */}
                  {isExpanded && (
                    <div className="border-t border-gray-100 px-4 py-3">
                      <div className="space-y-4">
                        {levelOrder.map(level => {
                          const points = groupedPoints[level];
                          if (points.length === 0) return null;
                          const config = MASTERY_LEVELS[level];
                          
                          return (
                            <div key={level}>
                              <div className="flex items-center gap-2 mb-2">
                                <span className={`w-2 h-2 rounded-full ${
                                  level === 'full' ? 'bg-emerald-500' :
                                  level === 'basic' ? 'bg-blue-500' :
                                  level === 'partial' ? 'bg-amber-500' : 'bg-rose-500'
                                }`} />
                                <span className={`text-sm font-medium ${config.color}`}>
                                  {config.label}（{points.length}个）
                                </span>
                              </div>
                              <div className="space-y-1.5 pl-4">
                                {points.map(point => (
                                  <div 
                                    key={point.id} 
                                    className={`flex items-start gap-2 p-2 rounded-lg text-sm ${config.bgColor}`}
                                  >
                                    <span className="flex-shrink-0 w-5 h-5 rounded-full bg-white/80 text-gray-600 text-xs font-bold flex items-center justify-center">
                                      {point.code}
                                    </span>
                                    <div>
                                      <p className="text-gray-700">{point.content}</p>
                                      <p className="text-xs text-gray-400 mt-0.5">{point.module}</p>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          );
                        })}
                        
                        {levelOrder.every(l => groupedPoints[l].length === 0) && (
                          <p className="text-gray-400 text-sm text-center py-4">该科目暂无答题数据</p>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
        
        {/* 学习建议 */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <div className="flex items-center gap-2 mb-4">
            <Lightbulb className="w-5 h-5 text-amber-500" />
            <h3 className="text-lg font-bold text-gray-800">学习建议</h3>
          </div>
          <div className="space-y-3">
            {advice.map((item, index) => (
              <div key={index} className="flex gap-3 p-3 bg-amber-50/50 rounded-xl border border-amber-100">
                <span className="flex-shrink-0 w-6 h-6 rounded-full bg-amber-100 text-amber-700 text-sm font-medium flex items-center justify-center">
                  {index + 1}
                </span>
                <p className="text-sm text-gray-700 leading-relaxed pt-0.5">{item}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
