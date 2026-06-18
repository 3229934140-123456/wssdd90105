export interface ValidationResult {
  level: 'info' | 'warning' | 'error';
  message: string;
}

const VAGUE_EXPRESSIONS = [
  '等等', '等', '之类的', '什么的', '一些', '有些', '有的',
  '可能', '大概', '大约', '差不多', '左右',
  '不知道', '不清楚', '不了解',
  '好像', '貌似', '似乎',
  '据说', '听说', '传闻',
  '相关部门', '有关部门', '相关人员', '有关人员',
  '部分', '个别', '少数', '多数', '大部分',
  '适当', '适时', '适度',
  '加强', '加大', '强化', '完善', '改进',
  '等等相关', '等相关',
  '积极', '努力', '全力', '大力',
  '进一步',
];

const RESPONSIBILITY_KEYWORDS = [
  '镇', '村', '乡', '街道', '社区',
  '党委', '政府', '派出所', '公安', '警察',
  '书记', '镇长', '村长', '主任', '局长',
  '部门', '单位', '机构',
  '工作人员', '干部', '领导',
];

const SPECIFIC_MEASURES = [
  '召开会议', '专题会议', '现场处置', '赶赴现场',
  '调查核实', '调查取证', '走访', '约谈', '调解',
  '发布通告', '发布公告', '公开回应',
  '责令整改', '行政处罚', '立案查处',
  '专人负责', '专人处理',
  '制定方案', '应急预案',
  '24小时', '当日', '次日', '立即', '马上', '及时',
];

export function validateAnswer(questionId: number, text: string): ValidationResult[] {
  const results: ValidationResult[] = [];
  if (!text || text.trim().length < 5) {
    results.push({
      level: 'warning',
      message: '内容过短，建议补充更多细节信息'
    });
    return results;
  }

  const normalizedText = text.trim();

  for (const expr of VAGUE_EXPRESSIONS) {
    if (normalizedText.includes(expr)) {
      results.push({
        level: 'warning',
        message: `包含模糊表述"${expr}"，建议具体化描述`
      });
    }
  }

  if (questionId === 1) {
    const locationKeywords = ['镇', '村', '乡', '街道', '路', '街', '号', '村', '组', '队'];
    const hasSpecificLocation = locationKeywords.some(kw => normalizedText.includes(kw));
    if (!hasSpecificLocation && normalizedText.length < 10) {
      results.push({
        level: 'warning',
        message: '地点描述不够具体，请明确到具体村镇、街道或标志性建筑'
      });
    }
  }

  if (questionId === 2) {
    const hasEmotion = ['不满', '反对', '投诉', '反映', '要求'].some(kw => normalizedText.includes(kw));
    if (!hasEmotion) {
      results.push({
        level: 'info',
        message: '建议补充群众的情绪状态和诉求强度'
      });
    }
    if (normalizedText.length < 20) {
      results.push({
        level: 'warning',
        message: '诉求描述较简略，建议补充具体事件经过和涉及人数'
      });
    }
  }

  if (questionId === 3) {
    const platformKeywords = ['微信', '微博', '抖音', '快手', '论坛', '贴吧', '朋友圈', '群', '视频', '评论'];
    const hasPlatform = platformKeywords.some(kw => normalizedText.includes(kw));
    if (!hasPlatform) {
      results.push({
        level: 'warning',
        message: '未明确传播平台，建议说明在哪些平台传播'
      });
    }
    const numberKeywords = ['万', '千', '百', '次', '条', '个'];
    const hasNumbers = numberKeywords.some(kw => normalizedText.includes(kw));
    if (!hasNumbers) {
      results.push({
        level: 'info',
        message: '建议补充具体数据（阅读量、转发量、评论数等量化指标'
      });
    }
  }

  if (questionId === 4) {
    const hasResponsibility = RESPONSIBILITY_KEYWORDS.some(kw => normalizedText.includes(kw));
    if (!hasResponsibility) {
      results.push({
        level: 'warning',
        message: '责任主体不明确，未提及具体负责部门或人员'
      });
    }
    const hasMeasures = SPECIFIC_MEASURES.some(kw => normalizedText.includes(kw));
    if (!hasMeasures) {
      results.push({
        level: 'warning',
        message: '处置措施较空泛，建议补充具体动作和时间节点'
      });
    }
  }

  if (questionId === 5) {
    const supportKeywords = ['公安', '宣传', '网信', '信访', '维稳', '应急', '环保', '卫健', '教育', '市场监管', '自然资源', '交通'];
    const hasSpecificDept = supportKeywords.some(kw => normalizedText.includes(kw));
    if (!hasSpecificDept && normalizedText.length < 10) {
      results.push({
        level: 'warning',
        message: '未明确具体需要哪些部门支持，请具体说明部门名称'
      });
    }
  }

  const uniqueResults: ValidationResult[] = [];
  const seenMessages = new Set<string>();
  for (const r of results) {
    if (!seenMessages.has(r.message)) {
      seenMessages.add(r.message);
      uniqueResults.push(r);
    }
  }

  return uniqueResults.slice(0, 3);
}
