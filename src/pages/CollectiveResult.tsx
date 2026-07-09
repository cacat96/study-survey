import { useEffect, useState, useMemo, useCallback } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell,
  PieChart, Pie, Legend
} from 'recharts';
import { ArrowLeft, Users, TrendingUp, AlertTriangle, Search, Trash2, Download, Loader2, RefreshCw, BookOpen, ChevronDown, ChevronUp, Lock, ShieldCheck, AlertCircle, LogOut } from 'lucide-react';
import { getAllSurveys, deleteSurvey, clearAllSurveys } from '@/utils/storage';
import { StudentSurvey } from '@/types';
import { SUBJECTS } from '@/data/subjects';
import { calcCollectiveStats, getScoreLabel, getScoreColor, calcSubjectScore, getSubjectPointStats, getScoreBgColor } from '@/utils/stats';

export default function CollectiveResult() {
  const navigate = useNavigate();
  const [surveys, setSurveys] = useState<StudentSurvey[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedSubject, setSelectedSubject] = useState<string>('all');
  const [expandedSubjects, setExpandedSubjects] = useState<Set<string>>(new Set());
  const [isTeacher, setIsTeacher] = useState(false);
  const [password, setPassword] = useState('');
  const [passwordError, setPasswordError] = useState('');
  
  const loadSurveys = useCallback(async () => {
    setRefreshing(true);
    try {
      const data = await getAllSurveys();
      setSurveys(data);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);
  
  useEffect(() => {
    const auth = localStorage.getItem('teacher_auth');
    if (auth === 'true') {
      setIsTeacher(true);
    }
  }, []);

  useEffect(() => {
    if (isTeacher) {
      loadSurveys();
    }
  }, [isTeacher, loadSurveys]);

  const handleTeacherLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === 'teacher2026') {
      localStorage.setItem('teacher_auth', 'true');
      setIsTeacher(true);
      setPasswordError('');
    } else {
      setPasswordError('密码错误，请重试');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('teacher_auth');
    setIsTeacher(false);
  };
  
  const stats = useMemo(() => calcCollectiveStats(surveys), [surveys]);
  
  const filteredSurveys = surveys.filter(s =>
    s.studentName.toLowerCase().includes(searchTerm.toLowerCase())
  );
  
  const sortedByScore = [...filteredSurveys].sort((a, b) => {
    const avgA = SUBJECTS.reduce((sum, s) => sum + calcSubjectScore(a, s.id), 0) / SUBJECTS.length;
    const avgB = SUBJECTS.reduce((sum, s) => sum + calcSubjectScore(b, s.id), 0) / SUBJECTS.length;
    return avgB - avgA;
  });
  
  const weakPoints = stats.pointStats
    .filter(p => p.masteryRate < 60)
    .sort((a, b) => a.masteryRate - b.masteryRate)
    .slice(0, 10);
  
  const strongPoints = stats.pointStats
    .filter(p => p.masteryRate >= 80)
    .sort((a, b) => b.masteryRate - a.masteryRate)
    .slice(0, 10);
  
  const barData = stats.subjectStats.map(s => ({
    subject: s.subjectName,
    平均分: Number(s.avgScore.toFixed(2)),
    fullMark: 4,
  }));
  
  const overallAvg = stats.subjectStats.reduce((sum, s) => sum + s.avgScore, 0) / stats.subjectStats.length;
  const overallPercent = Math.round(overallAvg * 25);

  // 获取每个科目的知识点统计
  const subjectPointStats = useMemo(() => {
    const result: Record<string, ReturnType<typeof getSubjectPointStats>> = {};
    for (const subject of SUBJECTS) {
      result[subject.id] = getSubjectPointStats(surveys, subject.id);
    }
    return result;
  }, [surveys]);

  // 切换科目展开状态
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
  
  const handleDelete = async (id: string, name: string) => {
    if (confirm(`确定要删除 ${name} 的调研数据吗？`)) {
      await deleteSurvey(id);
      loadSurveys();
    }
  };
  
  const handleClearAll = async () => {
    if (confirm('确定要清空所有调研数据吗？此操作不可恢复！')) {
      await clearAllSurveys();
      setSurveys([]);
      setShowDeleteConfirm(false);
    }
  };
  
  const handleExportCSV = () => {
    if (surveys.length === 0) return;
    
    let csv = '\uFEFF';
    csv += '学生姓名,提交时间';
    for (const subject of SUBJECTS) {
      csv += `,${subject.name}平均分`;
    }
    csv += ',综合分数\n';
    
    for (const survey of surveys) {
      csv += `${survey.studentName},${new Date(survey.createdAt).toLocaleString()}`;
      let total = 0;
      for (const subject of SUBJECTS) {
        const score = calcSubjectScore(survey, subject.id);
        total += score;
        csv += `,${score.toFixed(2)}`;
      }
      csv += `,${(total / SUBJECTS.length * 25).toFixed(0)}\n`;
    }
    
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = '知识点掌握情况统计.csv';
    a.click();
    URL.revokeObjectURL(url);
  };
  
  if (!isTeacher) {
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
              <div className="w-16 h-16 bg-gradient-to-br from-amber-400 to-orange-500 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg shadow-orange-500/25">
                <Lock className="w-8 h-8 text-white" />
              </div>
              <h1 className="text-2xl font-bold text-white mb-2">教师登录</h1>
              <p className="text-white/60 text-sm">输入教师密码查看集体统计数据</p>
            </div>
            <div className="bg-amber-500/10 border border-amber-500/20 rounded-xl p-4 mb-6">
              <div className="flex gap-3">
                <ShieldCheck className="w-5 h-5 text-amber-400 flex-shrink-0 mt-0.5" />
                <div className="text-sm text-amber-200/80">
                  <p className="font-medium text-amber-300 mb-1">数据隐私保护</p>
                  <p>教师端可查看所有学生的调研数据，请妥善保管密码，勿外传。</p>
                </div>
              </div>
            </div>
            <form onSubmit={handleTeacherLogin}>
              <div className="mb-6">
                <label className="block text-sm font-medium text-white/80 mb-2">教师密码</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setPasswordError('');
                  }}
                  placeholder="请输入教师密码"
                  className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-transparent transition-all"
                  autoFocus
                />
              </div>
              {passwordError && (
                <div className="mb-6 flex items-center gap-2 text-red-400 text-sm bg-red-500/10 border border-red-500/20 rounded-xl p-3">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  <span>{passwordError}</span>
                </div>
              )}
              <button
                type="submit"
                disabled={!password}
                className="w-full py-3 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white font-medium rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-orange-500/25"
              >
                登录查看统计
              </button>
            </form>
          </div>
          <p className="text-center text-white/40 text-xs mt-6">仅教师可访问 · 数据严格保密</p>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-10 h-10 text-blue-500 animate-spin mx-auto mb-4" />
          <p className="text-gray-500">加载数据中...</p>
        </div>
      </div>
    );
  }
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      {/* 顶部 */}
      <div className="bg-white/80 backdrop-blur-sm border-b border-gray-100 sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-1.5 text-gray-500 hover:text-gray-700 transition-colors">
            <ArrowLeft className="w-5 h-5" />
            <span>返回首页</span>
          </Link>
          <div className="flex items-center gap-3">
            <button
              onClick={loadSurveys}
              disabled={refreshing}
              className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-700 font-medium disabled:opacity-50"
            >
              <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
              刷新
            </button>
            <button
              onClick={handleExportCSV}
              className="flex items-center gap-1.5 text-sm text-blue-600 hover:text-blue-700 font-medium"
            >
              <Download className="w-4 h-4" />
              导出CSV
            </button>
            <button
              onClick={() => setShowDeleteConfirm(true)}
              className="flex items-center gap-1.5 text-sm text-rose-500 hover:text-rose-600 font-medium"
            >
              <Trash2 className="w-4 h-4" />
              清空数据
            </button>
            <div className="h-5 w-px bg-gray-200" />
            <button
              onClick={handleLogout}
              className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-700 font-medium"
            >
              <LogOut className="w-4 h-4" />
              退出
            </button>
          </div>
        </div>
      </div>
      
      <div className="max-w-7xl mx-auto px-4 py-6 sm:py-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-800 mb-6">集体统计分析</h1>
        
        {/* 总览卡片 */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
          <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
            <Users className="w-8 h-8 text-blue-500 mb-2" />
            <p className="text-2xl sm:text-3xl font-bold text-gray-800">{stats.totalStudents}</p>
            <p className="text-sm text-gray-500">参与学生</p>
          </div>
          <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
            <TrendingUp className="w-8 h-8 text-emerald-500 mb-2" />
            <p className="text-2xl sm:text-3xl font-bold text-gray-800">{overallPercent}<span className="text-lg">分</span></p>
            <p className="text-sm text-gray-500">综合平均分</p>
          </div>
          <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
            <AlertTriangle className="w-8 h-8 text-amber-500 mb-2" />
            <p className="text-2xl sm:text-3xl font-bold text-gray-800">{weakPoints.length}</p>
            <p className="text-sm text-gray-500">薄弱知识点</p>
          </div>
          <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
            <div className={`text-2xl sm:text-3xl font-bold mb-1 ${getScoreColor(overallAvg)}`}>
              {getScoreLabel(overallAvg)}
            </div>
            <p className="text-sm text-gray-500">整体掌握程度</p>
          </div>
        </div>
        
        <div className="grid lg:grid-cols-3 gap-6 mb-6">
          {/* 各科平均分 */}
          <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <h3 className="text-lg font-bold text-gray-800 mb-4">各科平均掌握程度</h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={barData}>
                  <XAxis dataKey="subject" tick={{ fill: '#6b7280', fontSize: 12 }} />
                  <YAxis domain={[0, 4]} tick={{ fill: '#9ca3af', fontSize: 12 }} />
                  <Tooltip
                    formatter={(value: number) => [value.toFixed(2), '平均分']}
                    contentStyle={{ borderRadius: '8px', border: '1px solid #e5e7eb' }}
                  />
                  <Bar dataKey="平均分" radius={[6, 6, 0, 0]}>
                    {barData.map((_, index) => (
                      <Cell key={index} fill={SUBJECTS[index]?.color || '#3b82f6'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
          
          {/* 等级分布 */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <h3 className="text-lg font-bold text-gray-800 mb-4">掌握等级分布</h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={[
                      { name: '完全掌握', value: stats.subjectStats.reduce((s, x) => s + x.fullCount, 0), color: '#10b981' },
                      { name: '基本掌握', value: stats.subjectStats.reduce((s, x) => s + x.basicCount, 0), color: '#3b82f6' },
                      { name: '部分掌握', value: stats.subjectStats.reduce((s, x) => s + x.partialCount, 0), color: '#f59e0b' },
                      { name: '不会', value: stats.subjectStats.reduce((s, x) => s + x.noneCount, 0), color: '#ef4444' },
                    ]}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={80}
                    dataKey="value"
                    paddingAngle={2}
                  >
                    {[{ color: '#10b981' }, { color: '#3b82f6' }, { color: '#f59e0b' }, { color: '#ef4444' }].map((_, index) => (
                      <Cell key={index} fill={_.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
        
        {/* 分科目知识点统计 */}
        <div className="mb-6">
          <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
            <BookOpen className="w-6 h-6 text-blue-500" />
            分科目知识点掌握情况
          </h2>
          <div className="bg-amber-50 border border-amber-100 rounded-xl px-4 py-3 mb-4">
            <div className="flex items-start gap-2">
              <span className="text-amber-600 text-lg">💡</span>
              <p className="text-sm text-amber-700">
                <strong>排序说明：</strong>知识点按照平均分从低到高排序。分数越低，说明学生整体掌握情况越差，越需要老师重点讲解和强化训练。
              </p>
            </div>
          </div>
          
          <div className="space-y-4">
            {SUBJECTS.map(subject => {
              const subjectStats = stats.subjectStats.find(s => s.subjectId === subject.id);
              const pointStats = subjectPointStats[subject.id] || [];
              const isExpanded = expandedSubjects.has(subject.id);
              const subjectAvg = subjectStats?.avgScore || 0;
              
              return (
                <div key={subject.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                  {/* 科目头部 */}
                  <button
                    onClick={() => toggleSubject(subject.id)}
                    className="w-full px-6 py-4 flex items-center justify-between hover:bg-gray-50/50 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <div 
                        className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold text-sm"
                        style={{ backgroundColor: subject.color }}
                      >
                        {subject.name.charAt(0)}
                      </div>
                      <div className="text-left">
                        <h3 className="font-bold text-gray-800">{subject.name}</h3>
                        <p className="text-sm text-gray-500">
                          平均分 <span className={`font-medium ${getScoreColor(subjectAvg)}`}>{subjectAvg.toFixed(2)}</span>
                          · {pointStats.length} 个知识点
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="hidden sm:flex items-center gap-2">
                        <span className="text-xs text-gray-500">掌握率</span>
                        <div className="w-24 h-2 bg-gray-200 rounded-full overflow-hidden">
                          <div 
                            className={`h-full rounded-full ${getScoreBgColor(subjectAvg)}`}
                            style={{ width: `${Math.min((subjectAvg / 4) * 100, 100)}%` }}
                          />
                        </div>
                        <span className="text-sm font-medium text-gray-700">
                          {Math.round((subjectAvg / 4) * 100)}%
                        </span>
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
                    <div className="border-t border-gray-100 px-6 py-4">
                      <div className="space-y-3">
                        {pointStats
                          .sort((a, b) => a.avgScore - b.avgScore)
                          .map((point, index) => (
                          <div key={point.pointId} className={`flex items-start gap-3 p-3 rounded-xl ${index === 0 && point.avgScore < 2 ? 'bg-rose-50/50 border border-rose-100' : 'bg-gray-50/50'}`}>
                            <span className="flex-shrink-0 w-6 h-6 rounded-full text-white text-xs font-bold flex items-center justify-center mt-0.5" style={{ backgroundColor: index === 0 && point.avgScore < 2 ? '#ef4444' : '#9ca3af' }}>
                              {index + 1}
                            </span>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center justify-between gap-2 mb-1.5">
                                <p className="text-sm text-gray-800 font-medium truncate">{point.pointContent}</p>
                                <span className={`text-xs font-bold whitespace-nowrap ${getScoreColor(point.avgScore)}`}>
                                  {point.avgScore.toFixed(1)}分
                                </span>
                              </div>
                              <p className="text-xs text-gray-500 mb-2">{point.module}</p>
                              {index === 0 && point.avgScore < 2 && (
                                <div className="bg-rose-100 text-rose-600 text-xs px-2 py-1 rounded-lg mb-2 inline-block">
                                  ⚠️ 该知识点掌握最差，建议重点讲解
                                </div>
                              )}
                              
                              {/* 掌握情况分布 */}
                              <div className="flex items-center gap-3">
                                <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden flex">
                                  {point.answeredCount > 0 && (
                                    <>
                                      <div 
                                        className="h-full bg-emerald-500"
                                        style={{ width: `${(point.fullCount / point.answeredCount) * 100}%` }}
                                      />
                                      <div 
                                        className="h-full bg-blue-500"
                                        style={{ width: `${(point.basicCount / point.answeredCount) * 100}%` }}
                                      />
                                      <div 
                                        className="h-full bg-amber-500"
                                        style={{ width: `${(point.partialCount / point.answeredCount) * 100}%` }}
                                      />
                                      <div 
                                        className="h-full bg-rose-500"
                                        style={{ width: `${(point.noneCount / point.answeredCount) * 100}%` }}
                                      />
                                    </>
                                  )}
                                </div>
                                <span className="text-xs text-gray-500 whitespace-nowrap">
                                  {point.answeredCount}/{point.totalStudents}人
                                </span>
                              </div>
                              
                              {/* 分布图例 */}
                              <div className="flex items-center gap-3 mt-1.5 text-xs">
                                <span className="flex items-center gap-1">
                                  <span className="w-2 h-2 rounded-full bg-emerald-500" />
                                  <span className="text-gray-500">完全({point.fullCount})</span>
                                </span>
                                <span className="flex items-center gap-1">
                                  <span className="w-2 h-2 rounded-full bg-blue-500" />
                                  <span className="text-gray-500">基本({point.basicCount})</span>
                                </span>
                                <span className="flex items-center gap-1">
                                  <span className="w-2 h-2 rounded-full bg-amber-500" />
                                  <span className="text-gray-500">部分({point.partialCount})</span>
                                </span>
                                <span className="flex items-center gap-1">
                                  <span className="w-2 h-2 rounded-full bg-rose-500" />
                                  <span className="text-gray-500">不会({point.noneCount})</span>
                                </span>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
        
        <div className="grid lg:grid-cols-2 gap-6 mb-6">
          {/* 薄弱知识点 */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-rose-500" />
              薄弱知识点 Top10
            </h3>
            <div className="space-y-3 max-h-80 overflow-y-auto">
              {weakPoints.length === 0 ? (
                <p className="text-gray-500 text-center py-8">暂无薄弱知识点，整体掌握较好</p>
              ) : (
                weakPoints.map((point, index) => (
                  <div key={point.pointId} className="flex items-start gap-3 p-3 bg-rose-50/50 rounded-xl">
                    <span className="flex-shrink-0 w-6 h-6 rounded-full bg-rose-100 text-rose-600 text-xs font-bold flex items-center justify-center">
                      {index + 1}
                    </span>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-gray-800 font-medium truncate">{point.pointContent}</p>
                      <p className="text-xs text-gray-500 mt-0.5">{point.subjectName} · {point.module}</p>
                      <div className="flex items-center gap-2 mt-1.5">
                        <div className="flex-1 h-1.5 bg-gray-200 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-rose-500 rounded-full"
                            style={{ width: `${point.masteryRate}%` }}
                          />
                        </div>
                        <span className="text-xs text-rose-600 font-medium">{point.masteryRate.toFixed(0)}%</span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
          
          {/* 掌握较好的知识点 */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-emerald-500" />
              掌握较好知识点 Top10
            </h3>
            <div className="space-y-3 max-h-80 overflow-y-auto">
              {strongPoints.length === 0 ? (
                <p className="text-gray-500 text-center py-8">暂无数据</p>
              ) : (
                strongPoints.map((point, index) => (
                  <div key={point.pointId} className="flex items-start gap-3 p-3 bg-emerald-50/50 rounded-xl">
                    <span className="flex-shrink-0 w-6 h-6 rounded-full bg-emerald-100 text-emerald-600 text-xs font-bold flex items-center justify-center">
                      {index + 1}
                    </span>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-gray-800 font-medium truncate">{point.pointContent}</p>
                      <p className="text-xs text-gray-500 mt-0.5">{point.subjectName} · {point.module}</p>
                      <div className="flex items-center gap-2 mt-1.5">
                        <div className="flex-1 h-1.5 bg-gray-200 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-emerald-500 rounded-full"
                            style={{ width: `${point.masteryRate}%` }}
                          />
                        </div>
                        <span className="text-xs text-emerald-600 font-medium">{point.masteryRate.toFixed(0)}%</span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
        
        {/* 学生列表 */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
            <h3 className="text-lg font-bold text-gray-800">学生列表</h3>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="搜索学生姓名..."
                className="pl-10 pr-4 py-2 rounded-xl border border-gray-200 focus:border-blue-500 focus:outline-none text-sm w-full sm:w-56"
              />
            </div>
          </div>
          
          <div className="overflow-x-auto -mx-6 px-6">
            <table className="w-full min-w-[500px]">
              <thead>
                <tr className="border-b border-gray-100">
                  <th className="text-left py-3 px-2 text-sm font-medium text-gray-500">排名</th>
                  <th className="text-left py-3 px-2 text-sm font-medium text-gray-500">学生姓名</th>
                  {SUBJECTS.map(s => (
                    <th key={s.id} className="text-center py-3 px-2 text-sm font-medium text-gray-500 whitespace-nowrap">
                      {s.name}
                    </th>
                  ))}
                  <th className="text-right py-3 px-2 text-sm font-medium text-gray-500">综合分</th>
                  <th className="text-right py-3 px-2 text-sm font-medium text-gray-500">操作</th>
                </tr>
              </thead>
              <tbody>
                {sortedByScore.map((survey, index) => {
                  const overall = SUBJECTS.reduce((sum, s) => sum + calcSubjectScore(survey, s.id), 0) / SUBJECTS.length;
                  return (
                    <tr key={survey.id} className="border-b border-gray-50 hover:bg-gray-50">
                      <td className="py-3 px-2">
                        <span className={`inline-flex items-center justify-center w-6 h-6 rounded-full text-xs font-bold ${
                          index === 0 ? 'bg-amber-100 text-amber-700' :
                          index === 1 ? 'bg-gray-200 text-gray-600' :
                          index === 2 ? 'bg-orange-100 text-orange-700' :
                          'bg-gray-100 text-gray-500'
                        }`}>
                          {index + 1}
                        </span>
                      </td>
                      <td className="py-3 px-2">
                        <button
                          onClick={() => navigate(`/result/personal/${survey.id}`)}
                          className="text-blue-600 hover:text-blue-700 font-medium text-left"
                        >
                          {survey.studentName}
                        </button>
                      </td>
                      {SUBJECTS.map(s => {
                        const score = calcSubjectScore(survey, s.id);
                        return (
                          <td key={s.id} className="text-center py-3 px-2">
                            <span className={`text-sm font-medium ${getScoreColor(score)}`}>
                              {score.toFixed(1)}
                            </span>
                          </td>
                        );
                      })}
                      <td className="text-right py-3 px-2">
                        <span className={`text-base font-bold ${getScoreColor(overall)}`}>
                          {Math.round(overall * 25)}
                        </span>
                      </td>
                      <td className="text-right py-3 px-2">
                        <button
                          onClick={() => handleDelete(survey.id, survey.studentName)}
                          className="text-gray-400 hover:text-rose-500 transition-colors"
                          title="删除"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          
          {sortedByScore.length === 0 && searchTerm && (
            <p className="text-center text-gray-500 py-8">未找到匹配的学生</p>
          )}
        </div>
      </div>
      
      {/* 清空确认弹窗 */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 px-4">
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full">
            <h3 className="text-lg font-bold text-gray-800 mb-2">确认清空数据？</h3>
            <p className="text-gray-500 text-sm mb-6">此操作将删除所有学生的调研数据，且无法恢复，请谨慎操作。</p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowDeleteConfirm(false)}
                className="flex-1 px-4 py-2.5 rounded-xl border border-gray-200 text-gray-600 font-medium hover:bg-gray-50 transition-colors"
              >
                取消
              </button>
              <button
                onClick={handleClearAll}
                className="flex-1 px-4 py-2.5 rounded-xl bg-rose-500 text-white font-medium hover:bg-rose-600 transition-colors"
              >
                确认清空
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}