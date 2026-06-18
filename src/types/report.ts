export interface ValidationResult {
  level: 'info' | 'warning' | 'error';
  message: string;
}

export interface QuestionAnswer {
  id: number;
  question: string;
  placeholder: string;
  userAnswer: string;
  normalizedAnswer: string;
  suggestions: ValidationResult[];
  isCompleted: boolean;
}

export interface SubmitInfo {
  reportUnit: string;
  approver: string;
  reporter: string;
  reporterPhone: string;
}

export interface ReportData {
  id: string;
  title: string;
  createTime: string;
  updateTime: string;
  questions: QuestionAnswer[];
  hasImages: boolean;
  hasAttachments: boolean;
  status: 'draft' | 'completed';
  submitInfo: SubmitInfo;
  lastOptions?: GenerateOptions;
  currentQuestionIndex?: number;
}

export interface GenerateOptions {
  versionType: 'simple' | 'detailed';
  includeImages: boolean;
  includeAttachments: boolean;
}

export interface GeneratedReport {
  simpleVersion: string;
  detailedVersion: string;
}

export const QUESTION_LIST: Omit<QuestionAnswer, 'userAnswer' | 'normalizedAnswer' | 'suggestions' | 'isCompleted'>[] = [
  {
    id: 1,
    question: '事情发生在哪里？',
    placeholder: '请输入事件发生的具体地点，如：XX镇XX村XX路口'
  },
  {
    id: 2,
    question: '群众主要不满什么？',
    placeholder: '请描述群众反映的核心诉求和主要不满点'
  },
  {
    id: 3,
    question: '网上传播到什么程度？',
    placeholder: '请描述舆情在各平台的传播情况、阅读量、评论数等'
  },
  {
    id: 4,
    question: '已经采取了哪些处置？',
    placeholder: '请详细说明已经开展的处置工作、责任部门、人员等'
  },
  {
    id: 5,
    question: '还需要县级哪些部门支持？',
    placeholder: '请说明需要上级部门协调支持的具体事项'
  }
];
