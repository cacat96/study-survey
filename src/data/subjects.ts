import { SubjectConfig } from '@/types';

export const SUBJECTS: SubjectConfig[] = [
  {
    id: 'chinese',
    name: '语文',
    icon: 'BookOpen',
    color: '#dc2626',
    gradient: 'from-red-500 to-rose-600',
    points: [
      { id: 'chinese-A', code: 'A', content: '小说阅读全题型（情节/人物/环境/主旨/探究）', module: '阅读基础' },
      { id: 'chinese-B', code: 'B', content: '非连续性文本阅读（客观题避坑+主观题信息整合）', module: '阅读基础' },
      { id: 'chinese-C', code: 'C', content: '文言文阅读（断句/核心实词/翻译得分技巧）', module: '阅读基础' },
      { id: 'chinese-D', code: 'D', content: '整本书阅读（《乡土中国》《红楼梦》教考衔接）', module: '阅读基础' },
      { id: 'chinese-E', code: 'E', content: '语言文字运用核心题型（病句/补写句子）', module: '语用基础' },
      { id: 'chinese-F', code: 'F', content: '议论文审题立意方法与偏题规避', module: '议论文写作' },
      { id: 'chinese-G', code: 'G', content: '议论文结构搭建与分论点设计', module: '议论文写作' },
      { id: 'chinese-H', code: 'H', content: '论证方法强化与素材一材多用技巧', module: '议论文写作' },
      { id: 'chinese-I', code: 'I', content: '作文语言升格与思辨性深度提升', module: '议论文写作' },
      { id: 'chinese-J', code: 'J', content: '实用类文体写作（发言稿/书信/演讲稿）', module: '其他写作' },
      { id: 'chinese-K', code: 'K', content: '作文错题复盘与个性化升格指导', module: '写作提升' },
    ],
  },
  {
    id: 'math',
    name: '数学',
    icon: 'Calculator',
    color: '#2563eb',
    gradient: 'from-blue-500 to-indigo-600',
    points: [
      { id: 'math-A', code: 'A', content: '指对幂函数性质与比大小技巧', module: '函数与导数' },
      { id: 'math-B', code: 'B', content: '函数核心性质与图像综合应用', module: '函数与导数' },
      { id: 'math-C', code: 'C', content: '函数零点问题与抽象函数专项', module: '函数与导数' },
      { id: 'math-D', code: 'D', content: '导数基础与切线方程求解', module: '函数与导数' },
      { id: 'math-E', code: 'E', content: '导数单调性与含参讨论', module: '函数与导数' },
      { id: 'math-F', code: 'F', content: '导数零点求参与不等式恒成立', module: '函数与导数' },
      { id: 'math-G', code: 'G', content: '导数与不等式证明压轴技巧', module: '函数与导数' },
      { id: 'math-H', code: 'H', content: '三角恒等变换与图像性质', module: '三角与解三角形' },
      { id: 'math-I', code: 'I', content: '正余弦定理与解三角形基础', module: '三角与解三角形' },
      { id: 'math-J', code: 'J', content: '解三角形最值与范围综合题', module: '三角与解三角形' },
    ],
  },
  {
    id: 'english',
    name: '英语',
    icon: 'Languages',
    color: '#7c3aed',
    gradient: 'from-violet-500 to-purple-600',
    points: [
      { id: 'english-A', code: 'A', content: '三大从句与动词核心语法体系', module: '语法基础' },
      { id: 'english-B', code: 'B', content: '语法填空全题型解题技巧', module: '基础题型' },
      { id: 'english-C', code: 'C', content: '阅读理解核心题型（细节/主旨/七选五）', module: '阅读题型' },
      { id: 'english-D', code: 'D', content: '完形填空逻辑与高频词汇积累', module: '基础题型' },
      { id: 'english-E', code: 'E', content: '应用文高频题型格式与基础框架', module: '应用文写作' },
      { id: 'english-F', code: 'F', content: '应用文高分句型与句式升级优化', module: '应用文写作' },
      { id: 'english-G', code: 'G', content: '应用文话题词汇与易错点规避', module: '应用文写作' },
      { id: 'english-H', code: 'H', content: '读后续写情节构建与逻辑推进', module: '读后续写' },
      { id: 'english-I', code: 'I', content: '读后续写五感细节描写技法', module: '读后续写' },
      { id: 'english-J', code: 'J', content: '读后续写句式升级与主题升华', module: '读后续写' },
    ],
  },
  {
    id: 'physics',
    name: '物理',
    icon: 'Atom',
    color: '#0891b2',
    gradient: 'from-cyan-500 to-teal-600',
    points: [
      { id: 'physics-A', code: 'A', content: '受力分析与动态平衡问题', module: '力学基础' },
      { id: 'physics-B', code: 'B', content: '运动学图像与牛顿运动定律综合', module: '力学基础' },
      { id: 'physics-C', code: 'C', content: '曲线运动（平抛/圆周）核心题型', module: '力学基础' },
      { id: 'physics-D', code: 'D', content: '万有引力与航天专项', module: '力学基础' },
      { id: 'physics-E', code: 'E', content: '功、功率与能量守恒定律', module: '能量与动量' },
      { id: 'physics-F', code: 'F', content: '动量定理与动量守恒定律', module: '能量与动量' },
      { id: 'physics-G', code: 'G', content: '力学综合计算题（多过程/碰撞/临界）', module: '力学综合' },
      { id: 'physics-H', code: 'H', content: '静电场与带电粒子偏转', module: '电磁学开篇' },
      { id: 'physics-I', code: 'I', content: '磁场与带电粒子复合场问题', module: '电磁学开篇' },
      { id: 'physics-J', code: 'J', content: '电磁感应核心题型（线框/单棒/双棒）', module: '电磁学开篇' },
    ],
  },
  {
    id: 'chemistry',
    name: '化学',
    icon: 'FlaskConical',
    color: '#16a34a',
    gradient: 'from-green-500 to-emerald-600',
    points: [
      { id: 'chemistry-A', code: 'A', content: '离子反应与离子方程式书写', module: '基础原理' },
      { id: 'chemistry-B', code: 'B', content: '氧化还原反应与方程式配平', module: '基础原理' },
      { id: 'chemistry-C', code: 'C', content: '原电池与化学电源', module: '电化学' },
      { id: 'chemistry-D', code: 'D', content: '电解池原理与电化学综合', module: '电化学' },
      { id: 'chemistry-E', code: 'E', content: '金属元素及其化合物（钠/铁）', module: '元素化合物' },
      { id: 'chemistry-F', code: 'F', content: '非金属元素及其化合物（氮/硫）', module: '元素化合物' },
      { id: 'chemistry-G', code: 'G', content: '化学反应速率与影响因素', module: '反应原理' },
      { id: 'chemistry-H', code: 'H', content: '化学平衡、平衡移动与图像分析', module: '反应原理' },
      { id: 'chemistry-I', code: 'I', content: '弱电解质电离与水的电离平衡', module: '反应原理' },
      { id: 'chemistry-J', code: 'J', content: '盐类水解与微粒浓度大小比较', module: '反应原理' },
    ],
  },
  {
    id: 'biology',
    name: '生物',
    icon: 'Leaf',
    color: '#ca8a04',
    gradient: 'from-yellow-500 to-amber-600',
    points: [
      { id: 'biology-A', code: 'A', content: '细胞代谢核心考点（呼吸/光合）', module: '基础铺垫' },
      { id: 'biology-B', code: 'B', content: '细胞分裂与遗传的细胞学基础', module: '基础铺垫' },
      { id: 'biology-C', code: 'C', content: '基因分离定律与基础题型', module: '遗传定律' },
      { id: 'biology-D', code: 'D', content: '基因自由组合定律与常规计算', module: '遗传定律' },
      { id: 'biology-E', code: 'E', content: '遗传定律特殊比例与拓展题型', module: '遗传定律' },
      { id: 'biology-F', code: 'F', content: '伴性遗传与遗传系谱图分析', module: '遗传定律' },
      { id: 'biology-G', code: 'G', content: '基因的本质与基因表达', module: '分子遗传' },
      { id: 'biology-H', code: 'H', content: '生物变异与育种应用', module: '变异与育种' },
      { id: 'biology-I', code: 'I', content: '遗传实验设计与探究大题专项', module: '遗传综合' },
      { id: 'biology-J', code: 'J', content: '遗传综合题型复盘与解题策略', module: '遗传综合' },
    ],
  },
];

export const SUBJECT_ORDER = ['chinese', 'math', 'english', 'physics', 'chemistry', 'biology'];

export function getSubjectById(id: string): SubjectConfig | undefined {
  return SUBJECTS.find(s => s.id === id);
}

export function getSubjectIndex(id: string): number {
  return SUBJECT_ORDER.indexOf(id);
}
