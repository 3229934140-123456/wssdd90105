import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import Taro from '@tarojs/taro';
import { ReportData, QuestionAnswer, QUESTION_LIST, GenerateOptions, GeneratedReport } from '@/types/report';
import { normalizeAnswer } from '@/utils/normalize';
import { validateAnswer, ValidationResult } from '@/utils/validator';

const STORAGE_KEY = 'report_drafts';
const HISTORY_KEY = 'report_history';

interface ReportContextType {
  currentReport: ReportData | null;
  currentQuestionIndex: number;
  validationResults: ValidationResult[];
  createNewReport: () => void;
  updateAnswer: (questionId: number, answer: string) => void;
  confirmAnswer: (questionId: number) => void;
  goToQuestion: (index: number) => void;
  nextQuestion: () => void;
  prevQuestion: () => void;
  saveDraft: () => void;
  generateReport: (options: GenerateOptions) => GeneratedReport;
  saveToHistory: (report: ReportData) => void;
  getHistory: () => ReportData[];
  deleteFromHistory: (id: string) => void;
  clearCurrent: () => void;
  loadDraft: (id: string) => void;
}

const ReportContext = createContext<ReportContextType | null>(null);

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

function getCurrentTime(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  const hours = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');
  return `${year}-${month}-${day} ${hours}:${minutes}`;
}

function initializeQuestions(): QuestionAnswer[] {
  return QUESTION_LIST.map(q => ({
    ...q,
    userAnswer: '',
    normalizedAnswer: '',
    suggestions: [],
    isCompleted: false
  }));
}

export function ReportProvider({ children }: { children: ReactNode }) {
  const [currentReport, setCurrentReport] = useState<ReportData | null>(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [validationResults, setValidationResults] = useState<ValidationResult[]>([]);

  const createNewReport = useCallback(() => {
    const newReport: ReportData = {
      id: generateId(),
      title: '舆情专报',
      createTime: getCurrentTime(),
      updateTime: getCurrentTime(),
      questions: initializeQuestions(),
      hasImages: false,
      hasAttachments: false,
      status: 'draft'
    };
    setCurrentReport(newReport);
    setCurrentQuestionIndex(0);
    setValidationResults([]);
  }, []);

  const updateAnswer = useCallback((questionId: number, answer: string) => {
    if (!currentReport) return;

    const normalized = normalizeAnswer(questionId, answer);
    const validation = validateAnswer(questionId, normalized);
    setValidationResults(validation);

    setCurrentReport(prev => {
      if (!prev) return prev;
      const questions = prev.questions.map(q => {
        if (q.id === questionId) {
          return { ...q, userAnswer: answer, normalizedAnswer: normalized };
        }
        return q;
      });
      return { ...prev, questions, updateTime: getCurrentTime() };
    });
  }, [currentReport]);

  const confirmAnswer = useCallback((questionId: number) => {
    if (!currentReport) return;

    setCurrentReport(prev => {
      if (!prev) return prev;
      const questions = prev.questions.map(q => {
        if (q.id === questionId) {
          return { ...q, isCompleted: true };
        }
        return q;
      });
      return { ...prev, questions, updateTime: getCurrentTime() };
    });

    setValidationResults([]);
  }, [currentReport]);

  const goToQuestion = useCallback((index: number) => {
    if (!currentReport) return;
    if (index >= 0 && index < currentReport.questions.length) {
      setCurrentQuestionIndex(index);
      const q = currentReport.questions[index];
      if (q.normalizedAnswer) {
        setValidationResults(validateAnswer(q.id, q.normalizedAnswer));
      } else {
        setValidationResults([]);
      }
    }
  }, [currentReport]);

  const nextQuestion = useCallback(() => {
    if (!currentReport) return;
    if (currentQuestionIndex < currentReport.questions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
      setValidationResults([]);
    }
  }, [currentReport, currentQuestionIndex]);

  const prevQuestion = useCallback(() => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(prev => prev - 1);
      setValidationResults([]);
    }
  }, [currentQuestionIndex]);

  const saveDraft = useCallback(() => {
    if (!currentReport) return;

    try {
      const drafts: ReportData[] = Taro.getStorageSync(STORAGE_KEY) || [];
      const existingIndex = drafts.findIndex(d => d.id === currentReport.id);
      if (existingIndex >= 0) {
        drafts[existingIndex] = { ...currentReport, updateTime: getCurrentTime() };
      } else {
        drafts.unshift({ ...currentReport, updateTime: getCurrentTime() });
      }
      Taro.setStorageSync(STORAGE_KEY, drafts);
      console.log('[ReportContext] Draft saved successfully', currentReport.id);
    } catch (e) {
      console.error('[ReportContext] Failed to save draft', e);
    }
  }, [currentReport]);

  const generateReport = useCallback((options: GenerateOptions): GeneratedReport => {
    if (!currentReport) {
      return { simpleVersion: '', detailedVersion: '' };
    }

    const { questions } = currentReport;
    const location = questions[0]?.normalizedAnswer || '';
    const complaint = questions[1]?.normalizedAnswer || '';
    const spread = questions[2]?.normalizedAnswer || '';
    const disposal = questions[3]?.normalizedAnswer || '';
    const support = questions[4]?.normalizedAnswer || '';

    const time = getCurrentTime();

    const simpleVersion = `
舆情专报（简版）
${time}

一、基本情况
${location}
${complaint}

二、传播情况
${spread}

三、处置情况
${disposal}

四、请求支持
${support}

${options.includeImages ? '【附现场图片】\n' : ''}
${options.includeAttachments ? '【附相关附件】\n' : ''}
    `.trim();

    const detailedVersion = `
舆情专报
报送单位：XX镇党政办公室
报送时间：${time}
签批人：________

━━━━━━━━━━━━━━━━━━━━━━━━━━━━

一、事件概况
${location}近期发生舆情事件。${complaint}

二、舆情传播态势
截至目前，${spread}

三、已采取的处置措施
事件发生后，我镇高度重视，立即启动应急预案。${disposal}

四、存在困难及问题
目前处置工作中还存在以下困难：一是处置力量相对薄弱，缺乏专业舆情应对人员；二是部分环节需要跨部门协调，单靠乡镇层面难以推进；三是舆情监测手段有限，难以全面掌握网络传播动态。

五、请求县级部门支持事项
${support}

六、下一步工作打算
1. 持续密切关注舆情发展态势，安排专人24小时监测网络舆情；
2. 加强与涉事群众的沟通对接，及时回应群众合理诉求；
3. 严格按照程序推进事件调查处置，确保处置结果公开透明；
4. 及时上报处置进展，接受上级部门指导。

━━━━━━━━━━━━━━━━━━━━━━━━━━━━

报送人：________
联系电话：________

${options.includeImages ? '【附：现场图片及网络截图共 ' + (currentReport.hasImages ? '若干' : '0') + ' 张】\n' : ''}
${options.includeAttachments ? '【附：相关材料附件清单】\n1. 事件初步调查情况说明\n2. 舆情监测数据统计表\n3. 现场处置工作记录\n' : ''}
    `.trim();

    return { simpleVersion, detailedVersion };
  }, [currentReport]);

  const saveToHistory = useCallback((report: ReportData) => {
    try {
      const history: ReportData[] = Taro.getStorageSync(HISTORY_KEY) || [];
      const savedReport = {
        ...report,
        status: 'completed' as const,
        updateTime: getCurrentTime()
      };
      history.unshift(savedReport);
      Taro.setStorageSync(HISTORY_KEY, history);
      console.log('[ReportContext] Report saved to history', savedReport.id);
    } catch (e) {
      console.error('[ReportContext] Failed to save to history', e);
    }
  }, []);

  const getHistory = useCallback((): ReportData[] => {
    try {
      return Taro.getStorageSync(HISTORY_KEY) || [];
    } catch (e) {
      console.error('[ReportContext] Failed to get history', e);
      return [];
    }
  }, []);

  const deleteFromHistory = useCallback((id: string) => {
    try {
      const history: ReportData[] = Taro.getStorageSync(HISTORY_KEY) || [];
      const filtered = history.filter(r => r.id !== id);
      Taro.setStorageSync(HISTORY_KEY, filtered);
      console.log('[ReportContext] Report deleted from history', id);
    } catch (e) {
      console.error('[ReportContext] Failed to delete from history', e);
    }
  }, []);

  const clearCurrent = useCallback(() => {
    setCurrentReport(null);
    setCurrentQuestionIndex(0);
    setValidationResults([]);
  }, []);

  const loadDraft = useCallback((id: string) => {
    try {
      const drafts: ReportData[] = Taro.getStorageSync(STORAGE_KEY) || [];
      const draft = drafts.find(d => d.id === id);
      if (draft) {
        setCurrentReport(draft);
        setCurrentQuestionIndex(0);
        setValidationResults([]);
        console.log('[ReportContext] Draft loaded', id);
      }
    } catch (e) {
      console.error('[ReportContext] Failed to load draft', e);
    }
  }, []);

  return (
    <ReportContext.Provider value={{
      currentReport,
      currentQuestionIndex,
      validationResults,
      createNewReport,
      updateAnswer,
      confirmAnswer,
      goToQuestion,
      nextQuestion,
      prevQuestion,
      saveDraft,
      generateReport,
      saveToHistory,
      getHistory,
      deleteFromHistory,
      clearCurrent,
      loadDraft
    }}>
      {children}
    </ReportContext.Provider>
  );
}

export function useReport() {
  const context = useContext(ReportContext);
  if (!context) {
    throw new Error('useReport must be used within a ReportProvider');
  }
  return context;
}
