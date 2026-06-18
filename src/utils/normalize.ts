const REPLACE_RULES: Array<{ from: RegExp; to: string }> = [
  { from: /老百姓/g, to: '群众' },
  { from: /老百姓们/g, to: '群众' },
  { from: /村民们/g, to: '村民' },
  { from: /大伙/g, to: '群众' },
  { from: /大家/g, to: '群众' },
  { from: /很生气/g, to: '反应强烈' },
  { from: /非常不满/g, to: '表达了强烈不满' },
  { from: /不满意/g, to: '存在不满情绪' },
  { from: /闹事儿/g, to: '聚集反映问题' },
  { from: /闹事/g, to: '聚集反映问题' },
  { from: /上访/g, to: '到上级部门反映情况' },
  { from: /告状/g, to: '反映问题' },
  { from: /网上骂/g, to: '网络上出现负面言论' },
  { from: /网上炒/g, to: '网络上引发热议' },
  { from: /上热搜/g, to: '登上热搜榜单' },
  { from: /刷屏/g, to: '大量转发传播' },
  { from: /火了/g, to: '引发广泛关注' },
  { from: /好多人/g, to: '大量人员' },
  { from: /很多人/g, to: '大量群众' },
  { from: /一堆人/g, to: '多名群众' },
  { from: /镇里/g, to: '镇党委政府' },
  { from: /镇政府/g, to: '镇人民政府' },
  { from: /县里/g, to: '县级相关部门' },
  { from: /派出所/g, to: '公安派出所' },
  { from: /卫生局/g, to: '卫生健康部门' },
  { from: /教育局/g, to: '教育主管部门' },
  { from: /环保局/g, to: '生态环境部门' },
  { from: /工商局/g, to: '市场监管部门' },
  { from: /国土局/g, to: '自然资源部门' },
  { from: /交通局/g, to: '交通运输部门' },
  { from: /已经/g, to: '已' },
  { from: /正在/g, to: '正' },
  { from: /刚刚/g, to: '近期' },
  { from: /昨天/g, to: '昨日' },
  { from: /今天/g, to: '今日' },
  { from: /明天/g, to: '明日' },
  { from: /赶紧/g, to: '立即' },
  { from: /马上/g, to: '立即' },
  { from: /快点/g, to: '尽快' },
  { from: /不知道/g, to: '尚不明确' },
  { from: /不清楚/g, to: '有待进一步核实' },
  { from: /好像/g, to: '据初步了解' },
  { from: /听说/g, to: '据群众反映' },
  { from: /大概/g, to: '约' },
  { from: /差不多/g, to: '接近' },
  { from: /等等/g, to: '等' },
  { from: /之类的/g, to: '等相关事宜' },
  { from: /什么的/g, to: '等' },
  { from: /搞定/g, to: '处置完毕' },
  { from: /处理好了/g, to: '已妥善处置' },
  { from: /做工作/g, to: '开展思想疏导工作' },
  { from: /做思想工作/g, to: '开展思想疏导工作' },
  { from: /安抚/g, to: '情绪疏导' },
  { from: /稳住/g, to: '稳定' },
  { from: /看住/g, to: '密切关注' },
  { from: /盯着/g, to: '持续跟踪监测' },
  { from: /关注着/g, to: '持续关注' },
  { from: /加强/g, to: '进一步强化' },
  { from: /加大/g, to: '进一步加大' },
];

const LOCATION_NORMALIZE_RULES: Array<{ from: RegExp; to: string }> = [
  { from: /^在/g, to: '' },
  { from: /就是/g, to: '' },
  { from: /那个/g, to: '' },
  { from: /我们村/g, to: '本村' },
  { from: /我们镇/g, to: '我镇' },
];

const COMPLAINT_NORMALIZE_RULES: Array<{ from: RegExp; to: string }> = [
  { from: /他们/g, to: '相关责任方' },
  { from: /太过分/g, to: '存在违规行为' },
  { from: /不公平/g, to: '存在不公现象' },
  { from: /不合理/g, to: '存在不合理之处' },
  { from: /不合法/g, to: '涉嫌违法' },
  { from: /骗人/g, to: '涉嫌欺诈' },
];

const SPREAD_NORMALIZE_RULES: Array<{ from: RegExp; to: string }> = [
  { from: /微信上/g, to: '微信平台' },
  { from: /朋友圈/g, to: '微信朋友圈' },
  { from: /抖音/g, to: '抖音平台' },
  { from: /快手/g, to: '快手平台' },
  { from: /微博/g, to: '微博平台' },
  { from: /贴吧/g, to: '百度贴吧' },
  { from: /论坛/g, to: '网络论坛' },
  { from: /评论区/g, to: '评论区' },
  { from: /播放量/g, to: '播放量' },
  { from: /点赞/g, to: '点赞量' },
  { from: /转发/g, to: '转发量' },
];

const DISPOSAL_NORMALIZE_RULES: Array<{ from: RegExp; to: string }> = [
  { from: /我去了/g, to: '工作人员已赶赴现场' },
  { from: /我们去了/g, to: '工作人员已赶赴现场' },
  { from: /派人/g, to: '安排工作人员' },
  { from: /找了/g, to: '联系' },
  { from: /联系了/g, to: '已与相关方取得联系' },
  { from: /开会/g, to: '召开专题会议研究部署' },
  { from: /讨论/g, to: '研究讨论' },
  { from: /调查/g, to: '开展调查核实工作' },
  { from: /了解情况/g, to: '核实了解相关情况' },
];

const SUPPORT_NORMALIZE_RULES: Array<{ from: RegExp; to: string }> = [
  { from: /帮帮忙/g, to: '给予支持' },
  { from: /来管管/g, to: '介入处置' },
  { from: /来人/g, to: '派工作人员' },
  { from: /出钱/g, to: '给予资金支持' },
  { from: /给点钱/g, to: '给予资金支持' },
  { from: /给政策/g, to: '给予政策支持' },
  { from: /协调/g, to: '协调相关部门' },
];

export function normalizeAnswer(questionId: number, text: string): string {
  if (!text || text.trim() === '') return '';
  
  let result = text.trim();
  
  REPLACE_RULES.forEach(rule => {
    result = result.replace(rule.from, rule.to);
  });
  
  let specificRules: Array<{ from: RegExp; to: string }> = [];
  switch (questionId) {
    case 1:
      specificRules = LOCATION_NORMALIZE_RULES;
      break;
    case 2:
      specificRules = COMPLAINT_NORMALIZE_RULES;
      break;
    case 3:
      specificRules = SPREAD_NORMALIZE_RULES;
      break;
    case 4:
      specificRules = DISPOSAL_NORMALIZE_RULES;
      break;
    case 5:
      specificRules = SUPPORT_NORMALIZE_RULES;
      break;
  }
  
  specificRules.forEach(rule => {
    result = result.replace(rule.from, rule.to);
  });
  
  result = result.replace(/\s+/g, ' ');
  result = result.replace(/[，,]{2,}/g, '，');
  result = result.replace(/[。.]{2,}/g, '。');
  
  if (result.length > 0 && !/[。！？.!?]$/.test(result)) {
    result += '。';
  }
  
  if (questionId === 1 && result.length > 0) {
    result = '事件发生于' + result;
  }
  
  return result;
}
