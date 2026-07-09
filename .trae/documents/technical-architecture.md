## 1. 架构设计

```mermaid
graph TB
    subgraph "前端 (React + TypeScript)"
        A["页面层 (Pages)"]
        B["组件层 (Components)"]
        C["状态管理 (Zustand)"]
        D["工具函数 (Utils)"]
        E["数据配置 (Data)"]
    end
    subgraph "存储层"
        F["LocalStorage"]
    end
    A --> B
    A --> C
    B --> C
    C --> F
    D --> F
    E --> A
```

## 2. 技术描述
- **前端**：React@18 + TypeScript + Vite
- **样式**：TailwindCSS@3
- **状态管理**：Zustand
- **图表**：recharts（React图表库）
- **图标**：lucide-react
- **数据存储**：浏览器 LocalStorage（纯前端，无需后端）
- **初始化工具**：vite-init

## 3. 路由定义
| 路由 | 用途 |
|-------|---------|
| / | 首页入口 |
| /survey/student-info | 填写学生姓名 |
| /survey/:subject | 学科调研页（subject: chinese/math/english/physics/chemistry/biology） |
| /survey/complete | 提交完成页 |
| /result/personal/:id | 个人结果页 |
| /result/collective | 集体统计页 |

## 4. 数据模型

### 4.1 知识点配置
```typescript
interface KnowledgePoint {
  id: string;
  code: string; // A, B, C...
  content: string;
  module: string;
}

interface SubjectConfig {
  id: string;
  name: string;
  icon: string;
  color: string;
  points: KnowledgePoint[];
}
```

### 4.2 调研答案
```typescript
type MasteryLevel = 'full' | 'basic' | 'partial' | 'none';
// 完全掌握=4分, 基本掌握=3分, 部分掌握=2分, 不会=1分

interface SurveyAnswer {
  pointId: string;
  level: MasteryLevel;
}

interface StudentSurvey {
  id: string;
  studentName: string;
  createdAt: string;
  answers: Record<string, MasteryLevel>; // pointId -> level
}
```

### 4.3 统计数据
```typescript
interface SubjectStats {
  subjectId: string;
  subjectName: string;
  avgScore: number;
  fullCount: number;
  basicCount: number;
  partialCount: number;
  noneCount: number;
}

interface PointStats {
  pointId: string;
  pointContent: string;
  subjectId: string;
  avgScore: number;
  masteryRate: number; // 完全掌握+基本掌握的比例
}
```

## 5. 项目结构

```
src/
├── components/
│   ├── ProgressBar.tsx       # 进度条组件
│   ├── SubjectCard.tsx       # 科目卡片
│   ├── QuestionCard.tsx      # 问题选项卡片
│   ├── RadarChart.tsx        # 雷达图组件
│   ├── BarChart.tsx          # 柱状图组件
│   └── NavButton.tsx         # 导航按钮
├── pages/
│   ├── Home.tsx              # 首页
│   ├── StudentInfo.tsx       # 学生信息页
│   ├── Survey.tsx            # 学科调研页
│   ├── Complete.tsx          # 完成页
│   ├── PersonalResult.tsx    # 个人结果页
│   └── CollectiveResult.tsx  # 集体统计页
├── data/
│   └── subjects.ts           # 六科知识点配置数据
├── store/
│   └── surveyStore.ts        # Zustand状态管理
├── utils/
│   ├── storage.ts            # LocalStorage工具
│   └── stats.ts              # 统计计算工具
├── types/
│   └── index.ts              # 类型定义
├── App.tsx
├── main.tsx
└── index.css
```
