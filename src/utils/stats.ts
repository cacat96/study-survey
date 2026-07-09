import { StudentSurvey, SubjectStats, PointStats, MasteryLevel, MASTERY_LEVELS } from '@/types';
import { SUBJECTS } from '@/data/subjects';

export function calcSubjectScore(survey: StudentSurvey, subjectId: string): number {
  const subject = SUBJECTS.find(s => s.id === subjectId);
  if (!subject) return 0;
  const points = subject.points;
  let total = 0;
  let count = 0;
  for (const point of points) {
    const level = survey.answers[point.id];
    if (level) {
      total += MASTERY_LEVELS[level].score;
      count++;
    }
  }
  return count > 0 ? total / count : 0;
}

export function calcSubjectStats(survey: StudentSurvey, subjectId: string): SubjectStats {
  const subject = SUBJECTS.find(s => s.id === subjectId);
  if (!subject) {
    return {
      subjectId,
      subjectName: '',
      avgScore: 0,
      fullCount: 0,
      basicCount: 0,
      partialCount: 0,
      noneCount: 0,
      totalPoints: 0,
    };
  }
  let full = 0, basic = 0, partial = 0, none = 0;
  let totalScore = 0;
  let answered = 0;
  for (const point of subject.points) {
    const level = survey.answers[point.id];
    if (level) {
      totalScore += MASTERY_LEVELS[level].score;
      answered++;
      if (level === 'full') full++;
      else if (level === 'basic') basic++;
      else if (level === 'partial') partial++;
      else none++;
    }
  }
  return {
    subjectId,
    subjectName: subject.name,
    avgScore: answered > 0 ? totalScore / answered : 0,
    fullCount: full,
    basicCount: basic,
    partialCount: partial,
    noneCount: none,
    totalPoints: subject.points.length,
  };
}

export function calcAllSubjectStats(survey: StudentSurvey): SubjectStats[] {
  return SUBJECTS.map(s => calcSubjectStats(survey, s.id));
}

export function calcRadarData(survey: StudentSurvey): { subject: string; score: number; fullMark: number }[] {
  return SUBJECTS.map(s => ({
    subject: s.name,
    score: Math.round(calcSubjectScore(survey, s.id) * 25),
    fullMark: 100,
  }));
}

export function calcCollectiveStats(surveys: StudentSurvey[]): {
  totalStudents: number;
  subjectStats: SubjectStats[];
  pointStats: PointStats[];
} {
  const totalStudents = surveys.length;
  
  const subjectStats: SubjectStats[] = SUBJECTS.map(subject => {
    let totalScore = 0;
    let full = 0, basic = 0, partial = 0, none = 0;
    let answeredStudents = 0;
    
    for (const survey of surveys) {
      let subjectScore = 0;
      let subjectAnswered = 0;
      for (const point of subject.points) {
        const level = survey.answers[point.id];
        if (level) {
          subjectScore += MASTERY_LEVELS[level].score;
          subjectAnswered++;
          if (level === 'full') full++;
          else if (level === 'basic') basic++;
          else if (level === 'partial') partial++;
          else none++;
        }
      }
      if (subjectAnswered > 0) {
        totalScore += subjectScore / subjectAnswered;
        answeredStudents++;
      }
    }
    
    return {
      subjectId: subject.id,
      subjectName: subject.name,
      avgScore: answeredStudents > 0 ? totalScore / answeredStudents : 0,
      fullCount: full,
      basicCount: basic,
      partialCount: partial,
      noneCount: none,
      totalPoints: subject.points.length * totalStudents,
    };
  });
  
  const pointStats: PointStats[] = [];
  for (const subject of SUBJECTS) {
    for (const point of subject.points) {
      let full = 0, basic = 0, partial = 0, none = 0;
      let totalScore = 0;
      let answered = 0;
      
      for (const survey of surveys) {
        const level = survey.answers[point.id];
        if (level) {
          totalScore += MASTERY_LEVELS[level].score;
          answered++;
          if (level === 'full') full++;
          else if (level === 'basic') basic++;
          else if (level === 'partial') partial++;
          else none++;
        }
      }
      
      pointStats.push({
        pointId: point.id,
        pointContent: point.content,
        pointCode: point.code,
        subjectId: subject.id,
        subjectName: subject.name,
        module: point.module,
        avgScore: answered > 0 ? totalScore / answered : 0,
        masteryRate: answered > 0 ? ((full + basic) / answered) * 100 : 0,
        fullCount: full,
        basicCount: basic,
        partialCount: partial,
        noneCount: none,
      });
    }
  }
  
  return { totalStudents, subjectStats, pointStats };
}

export function generateStudyAdvice(survey: StudentSurvey): string[] {
  const advice: string[] = [];
  const subjectStats = calcAllSubjectStats(survey);
  
  const sorted = [...subjectStats].sort((a, b) => a.avgScore - b.avgScore);
  const weakest = sorted[0];
  const strongest = sorted[sorted.length - 1];
  
  if (weakest && weakest.avgScore < 2.5) {
    advice.push(`${weakest.subjectName}是目前相对薄弱的科目，建议优先安排时间进行系统复习，从基础概念开始夯实。`);
  }
  
  if (strongest && strongest.avgScore > 3) {
    advice.push(`${strongest.subjectName}掌握较好，可以适当减少基础复习时间，转向难题突破和综合提升。`);
  }
  
  for (const stat of subjectStats) {
    const subject = SUBJECTS.find(s => s.id === stat.subjectId);
    if (!subject) continue;
    
    const weakPoints: string[] = [];
    for (const point of subject.points) {
      const level = survey.answers[point.id];
      if (level === 'none' || level === 'partial') {
        weakPoints.push(point.content.substring(0, 15) + '...');
      }
    }
    
    if (weakPoints.length >= 3) {
      advice.push(`${stat.subjectName}中有${weakPoints.length}个知识点需要加强：${weakPoints.slice(0, 3).join('、')}等。`);
    }
  }
  
  advice.push('建议制定详细的学习计划，每天固定时间段针对薄弱科目进行专项训练。');
  advice.push('定期回顾错题本，总结解题方法和思路，避免重复犯错。');
  
  return advice;
}

export function getScoreLabel(score: number): string {
  if (score >= 3.5) return '优秀';
  if (score >= 2.8) return '良好';
  if (score >= 2.0) return '中等';
  if (score >= 1.5) return '较弱';
  return '薄弱';
}

export function getScoreColor(score: number): string {
  if (score >= 3.5) return 'text-emerald-600';
  if (score >= 2.8) return 'text-blue-600';
  if (score >= 2.0) return 'text-amber-600';
  return 'text-rose-600';
}

export function getScoreBgColor(score: number): string {
  if (score >= 3.5) return 'bg-emerald-500';
  if (score >= 2.8) return 'bg-blue-500';
  if (score >= 2.0) return 'bg-amber-500';
  return 'bg-rose-500';
}

export interface SubjectPointDetail {
  pointId: string;
  pointContent: string;
  pointCode: string;
  module: string;
  avgScore: number;
  masteryRate: number;
  fullCount: number;
  basicCount: number;
  partialCount: number;
  noneCount: number;
  answeredCount: number;
  totalStudents: number;
}

export function getSubjectPointStats(surveys: StudentSurvey[], subjectId: string): SubjectPointDetail[] {
  const subject = SUBJECTS.find(s => s.id === subjectId);
  if (!subject) return [];

  return subject.points.map(point => {
    let full = 0, basic = 0, partial = 0, none = 0;
    let totalScore = 0;
    let answered = 0;

    for (const survey of surveys) {
      const level = survey.answers[point.id];
      if (level) {
        totalScore += MASTERY_LEVELS[level].score;
        answered++;
        if (level === 'full') full++;
        else if (level === 'basic') basic++;
        else if (level === 'partial') partial++;
        else none++;
      }
    }

    return {
      pointId: point.id,
      pointContent: point.content,
      pointCode: point.code,
      module: point.module,
      avgScore: answered > 0 ? totalScore / answered : 0,
      masteryRate: answered > 0 ? ((full + basic) / answered) * 100 : 0,
      fullCount: full,
      basicCount: basic,
      partialCount: partial,
      noneCount: none,
      answeredCount: answered,
      totalStudents: surveys.length,
    };
  });
}
