import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import Taro from '@tarojs/taro';
import type {
  ReportData,
  QuestionAnswer,
  GenerateOptions,
  GeneratedReport,
  ValidationResult,
  SubmitInfo
} from '@/types/report';
import { QUESTION_LIST } from '@/types/report';
import { normalizeAnswer } from '@/utils/normalize';
import { validateAnswer } from '@/utils/validator';
import { mockReports } from '@/data/mockReports';

const HISTORY_KEY = 'report_history';

const DEFAULT_SUBMIT_INFO: SubmitInfo = {
  reportUnit: '',
  approver: '',
  reporter: '',
  reporterPhone: ''
};

const DEFAULT_LAST_OPTIONS: GenerateOptions = {
  versionType: 'simple',
  includeImages: false,
  includeAttachments: false
};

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

function normalizeSubmitInfo(raw: Partial<SubmitInfo> | undefined): SubmitInfo {
  return {
    reportUnit: raw?.reportUnit || '',
    approver: raw?.approver || '',
    reporter: raw?.reporter || '',
    reporterPhone: raw?.reporterPhone || ''
  };
}

function normalizeLastOptions(raw: Partial<GenerateOptions> | undefined): GenerateOptions {
  return {
    versionType: raw?.versionType === 'detailed' ? 'detailed' : 'simple',
    includeImages: !!raw?.includeImages,
    includeAttachments: !!raw?.includeAttachments
  };
}

function normalizeReportData(raw: any): ReportData {
  if (!raw) return raw;
  return {
    ...raw,
    submitInfo: normalizeSubmitInfo(raw.submitInfo),
    lastOptions: normalizeLastOptions(raw.lastOptions),
    currentQuestionIndex: typeof raw.currentQuestionIndex === 'number' ? raw.currentQuestionIndex : undefined
  };
}

function safeGetStorage<T>(key: string, fallback: T): T {
  try {
    const value = Taro.getStorageSync(key);
    if (value === '' || value === null || value === undefined) {
      return fallback;
    }
    return value as T;
  } catch (e) {
    console.error('[ReportContext] safeGetStorage error for key', key, e);
    return fallback;
  }
}

function safeSetStorage(key: string, value: unknown): boolean {
  try {
    Taro.setStorageSync(key, value);
    return true;
  } catch (e) {
    console.error('[ReportContext] safeSetStorage error for key', key, e);
    return false;
  }
}

export function generateReportFromData(report: ReportData, options: GenerateOptions): GeneratedReport {
  if (!report || !report.questions || report.questions.length === 0) {
    return { simpleVersion: '', detailedVersion: '' };
  }

  const { questions, submitInfo } = report;
  const location = questions[0]?.normalizedAnswer || '';
  const complaint = questions[1]?.normalizedAnswer || '';
  const spread = questions[2]?.normalizedAnswer || '';
  const disposal = questions[3]?.normalizedAnswer || '';
  const support = questions[4]?.normalizedAnswer || '';

  const time = report.updateTime || getCurrentTime();
  const unit = submitInfo?.reportUnit || 'XX镇党政办公室';
  const approver = submitInfo?.approver || '________';
  const reporter = submitInfo?.reporter || '________';
  const phone = submitInfo?.reporterPhone || '________';

  const simpleVersion =
`舆情专报（简版）
报送单位：${unit}
报送时间：${time}

一、基本情况
${location}
${complaint}

二、传播情况
${spread}

三、处置情况
${disposal}

四、请求支持
${support}

${options.includeImages ? '【附现场图片】' : ''}
${options.includeAttachments ? '【附相关附件】' : ''}`.trim();

  const detailedVersion =
`舆情专报
报送单位：${unit}
报送时间：${time}
签批人：${approver}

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

报送人：${reporter}
联系电话：${phone}

${options.includeImages ? '【附：现场图片及网络截图共若干张】\n' : ''}
${options.includeAttachments ? '【附：相关材料附件清单】\n1. 事件初步调查情况说明\n2. 舆情监测数据统计表\n3. 现场处置工作记录\n' : ''}`.trim();

  return { simpleVersion, detailedVersion };
}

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
  updateSubmitInfo: (info: Partial<SubmitInfo>) => void;
  generateReport: (options: GenerateOptions) => GeneratedReport;
  generateReportFromData: (report: ReportData, options: GenerateOptions) => GeneratedReport;
  saveToHistory: (report: ReportData) => void;
  getHistory: () => ReportData[];
  getReportById: (id: string) => ReportData | null;
  deleteFromHistory: (id: string) => void;
  clearCurrent: () => void;
  setCurrentReport: (report: ReportData) => void;
  loadDraft: (id: string) => void;
}

const ReportContext = createContext<ReportContextType | null>(null);

export function ReportProvider({ children }: { children: ReactNode }) {
  const [currentReport, setCurrentReportState] = useState<ReportData | null>(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [validationResults, setValidationResults] = useState<ValidationResult[]>([]);

  const persistReportToHistory = useCallback((report: ReportData, questionIndex?: number) => {
    try {
      const history: ReportData[] = safeGetStorage<ReportData[]>(HISTORY_KEY, []);
      const toSave: ReportData = normalizeReportData({
        ...report,
        updateTime: getCurrentTime(),
        ...(typeof questionIndex === 'number' ? { currentQuestionIndex: questionIndex } : {})
      });
      const existingIndex = history.findIndex(d => d.id === toSave.id);
      if (existingIndex >= 0) {
        history[existingIndex] = toSave;
      } else {
        history.unshift(toSave);
      }
      safeSetStorage(HISTORY_KEY, history);
    } catch (e) {
      console.error('[ReportContext] persistReportToHistory error', e);
    }
  }, []);

  const createNewReport = useCallback(() => {
    const newReport: ReportData = {
      id: generateId(),
      title: '舆情专报',
      createTime: getCurrentTime(),
      updateTime: getCurrentTime(),
      questions: initializeQuestions(),
      hasImages: false,
      hasAttachments: false,
      status: 'draft',
      submitInfo: { ...DEFAULT_SUBMIT_INFO },
      lastOptions: { ...DEFAULT_LAST_OPTIONS },
      currentQuestionIndex: 0
    };
    setCurrentReportState(newReport);
    setCurrentQuestionIndex(0);
    setValidationResults([]);
    persistReportToHistory(newReport, 0);
  }, [persistReportToHistory]);

  const setCurrentReport = useCallback((report: ReportData) => {
    const normalized = normalizeReportData(report);
    setCurrentReportState(normalized);
    const idx = typeof normalized.currentQuestionIndex === 'number'
      ? normalized.currentQuestionIndex
      : 0;
    setCurrentQuestionIndex(idx);
    setValidationResults([]);
  }, []);

  const updateSubmitInfo = useCallback((info: Partial<SubmitInfo>) => {
    setCurrentReportState(prev => {
      if (!prev) return prev;
      const updated = {
        ...prev,
        submitInfo: { ...prev.submitInfo, ...info },
        updateTime: getCurrentTime()
      };
      persistReportToHistory(updated, currentQuestionIndex);
      return updated;
    });
  }, [persistReportToHistory, currentQuestionIndex]);

  const updateAnswer = useCallback((questionId: number, answer: string) => {
    setCurrentReportState(prev => {
      if (!prev) return prev;
      const normalized = normalizeAnswer(questionId, answer);
      const validation = validateAnswer(questionId, normalized);
      setValidationResults(validation);

      const questions = prev.questions.map(q => {
        if (q.id === questionId) {
          return { ...q, userAnswer: answer, normalizedAnswer: normalized };
        }
        return q;
      });
      const updated = { ...prev, questions, updateTime: getCurrentTime() };
      persistReportToHistory(updated, currentQuestionIndex);
      return updated;
    });
  }, [persistReportToHistory, currentQuestionIndex]);

  const confirmAnswer = useCallback((questionId: number) => {
    setCurrentReportState(prev => {
      if (!prev) return prev;
      const questions = prev.questions.map(q => {
        if (q.id === questionId) {
          return { ...q, isCompleted: true };
        }
        return q;
      });
      const updated = { ...prev, questions, updateTime: getCurrentTime() };
      persistReportToHistory(updated, currentQuestionIndex);
      return updated;
    });
    setValidationResults([]);
  }, [persistReportToHistory, currentQuestionIndex]);

  const goToQuestion = useCallback((index: number) => {
    if (!currentReport) return;
    if (index >= 0 && index < currentReport.questions.length) {
      setCurrentQuestionIndex(index);
      const q = currentReport.questions[index];
      if (q && q.normalizedAnswer) {
        setValidationResults(validateAnswer(q.id, q.normalizedAnswer));
      } else {
        setValidationResults([]);
      }
      persistReportToHistory(currentReport, index);
    }
  }, [currentReport, persistReportToHistory]);

  const nextQuestion = useCallback(() => {
    if (!currentReport) return;
    if (currentQuestionIndex < currentReport.questions.length - 1) {
      const nextIdx = currentQuestionIndex + 1;
      setCurrentQuestionIndex(nextIdx);
      setValidationResults([]);
      persistReportToHistory(currentReport, nextIdx);
    }
  }, [currentReport, currentQuestionIndex, persistReportToHistory]);

  const prevQuestion = useCallback(() => {
    if (!currentReport) return;
    if (currentQuestionIndex > 0) {
      const prevIdx = currentQuestionIndex - 1;
      setCurrentQuestionIndex(prevIdx);
      setValidationResults([]);
      persistReportToHistory(currentReport, prevIdx);
    }
  }, [currentReport, currentQuestionIndex, persistReportToHistory]);

  const saveDraft = useCallback(() => {
    if (!currentReport) return;
    const toSave: ReportData = {
      ...currentReport,
      status: 'draft',
      updateTime: getCurrentTime(),
      currentQuestionIndex
    };
    persistReportToHistory(toSave, currentQuestionIndex);
  }, [currentReport, currentQuestionIndex, persistReportToHistory]);

  const generateReport = useCallback((options: GenerateOptions): GeneratedReport => {
    if (!currentReport) {
      return { simpleVersion: '', detailedVersion: '' };
    }
    return generateReportFromData(currentReport, options);
  }, [currentReport]);

  const saveToHistory = useCallback((report: ReportData) => {
    try {
      const savedReport: ReportData = normalizeReportData({
        ...report,
        status: 'completed',
        updateTime: getCurrentTime()
      });
      persistReportToHistory(savedReport, typeof report.currentQuestionIndex === 'number' ? report.currentQuestionIndex : 0);
    } catch (e) {
      console.error('[ReportContext] saveToHistory error', e);
    }
  }, [persistReportToHistory]);

  const getHistory = useCallback((): ReportData[] => {
    try {
      const storage = safeGetStorage<ReportData[]>(HISTORY_KEY, []);
      if (storage && storage.length > 0) {
        return storage.map(normalizeReportData);
      }
      return mockReports.map(normalizeReportData);
    } catch (e) {
      console.error('[ReportContext] getHistory error', e);
      return mockReports.map(normalizeReportData);
    }
  }, []);

  const getReportById = useCallback((id: string): ReportData | null => {
    try {
      const history = safeGetStorage<ReportData[]>(HISTORY_KEY, []);
      let found = history.find(r => r.id === id);
      if (!found) {
        found = mockReports.find(r => r.id === id) || null;
      }
      return found ? normalizeReportData(found) : null;
    } catch (e) {
      console.error('[ReportContext] getReportById error', e);
      return null;
    }
  }, []);

  const deleteFromHistory = useCallback((id: string) => {
    try {
      const history: ReportData[] = safeGetStorage<ReportData[]>(HISTORY_KEY, []);
      const filtered = history.filter(r => r.id !== id);
      safeSetStorage(HISTORY_KEY, filtered);
    } catch (e) {
      console.error('[ReportContext] deleteFromHistory error', e);
    }
  }, []);

  const clearCurrent = useCallback(() => {
    setCurrentReportState(null);
    setCurrentQuestionIndex(0);
    setValidationResults([]);
  }, []);

  const loadDraft = useCallback((id: string) => {
    try {
      const draft = getReportById(id);
      if (draft) {
        const normalized = normalizeReportData(draft);
        setCurrentReportState(normalized);
        const storedIdx = typeof normalized.currentQuestionIndex === 'number'
          ? normalized.currentQuestionIndex
          : -1;
        let targetIndex: number;
        if (storedIdx >= 0 && storedIdx < normalized.questions.length) {
          targetIndex = storedIdx;
        } else {
          const firstIncompleteIndex = normalized.questions.findIndex(q => !q.isCompleted);
          targetIndex = firstIncompleteIndex >= 0
            ? firstIncompleteIndex
            : Math.max(0, normalized.questions.length - 1);
        }
        setCurrentQuestionIndex(targetIndex);
        const q = normalized.questions[targetIndex];
        if (q && q.normalizedAnswer) {
          setValidationResults(validateAnswer(q.id, q.normalizedAnswer));
        } else {
          setValidationResults([]);
        }
      }
    } catch (e) {
      console.error('[ReportContext] loadDraft error', e);
    }
  }, [getReportById]);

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
      updateSubmitInfo,
      generateReport,
      generateReportFromData,
      saveToHistory,
      getHistory,
      getReportById,
      deleteFromHistory,
      clearCurrent,
      setCurrentReport,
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
