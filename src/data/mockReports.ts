import { ReportData } from '@/types/report';

export const mockReports: ReportData[] = [
  {
    id: 'mock1',
    title: '关于XX村道路积水问题的舆情专报',
    createTime: '2024-06-15 09:30',
    updateTime: '2024-06-15 14:20',
    status: 'completed',
    hasImages: true,
    hasAttachments: true,
    submitInfo: {
      reportUnit: 'XX镇党政办公室',
      approver: '张书记',
      reporter: '李秘书',
      reporterPhone: '13800138001'
    },
    questions: [
      {
        id: 1,
        question: '事情发生在哪里？',
        placeholder: '',
        userAnswer: '我们村二组村口那条路',
        normalizedAnswer: '事件发生于XX村二组村口路段。',
        suggestions: [],
        isCompleted: true
      },
      {
        id: 2,
        question: '群众主要不满什么？',
        placeholder: '',
        userAnswer: '下雨就积水，老百姓出行很不方便，反映好多次了都没解决，大家很生气',
        normalizedAnswer: '每逢降雨便出现积水现象，群众出行受到严重影响，已多次反映问题尚未得到有效解决，群众反应强烈。',
        suggestions: [],
        isCompleted: true
      },
      {
        id: 3,
        question: '网上传播到什么程度？',
        placeholder: '',
        userAnswer: '有人拍了视频发抖音，还有微信群里在转，大概有几千人看吧',
        normalizedAnswer: '已有群众拍摄现场视频发布于抖音平台，相关内容在微信群中大量转发传播，约有数千人次观看。',
        suggestions: [
          {
            level: 'info',
            message: '建议补充具体数据（阅读量、转发量、评论数等量化指标'
          }
        ],
        isCompleted: true
      },
      {
        id: 4,
        question: '已经采取了哪些处置？',
        placeholder: '',
        userAnswer: '镇里已经派人去现场看了，联系了交通局，正在想办法',
        normalizedAnswer: '镇党委政府已安排工作人员赶赴现场核实情况，已与交通运输部门取得联系，正研究解决方案。',
        suggestions: [
          {
            level: 'warning',
            message: '包含模糊表述"想办法"，建议具体化描述'
          },
          {
            level: 'warning',
            message: '处置措施较空泛，建议补充具体动作和时间节点'
          }
        ],
        isCompleted: true
      },
      {
        id: 5,
        question: '还需要县级哪些部门支持？',
        placeholder: '',
        userAnswer: '需要交通局帮忙修路，还有水务局看看排水的问题',
        normalizedAnswer: '需要交通运输部门给予道路修缮方面的支持，同时需要水利部门协助排查解决排水相关事宜。',
        suggestions: [],
        isCompleted: true
      }
    ]
  },
  {
    id: 'mock2',
    title: '关于XX小学食品安全的舆情专报',
    createTime: '2024-06-10 16:45',
    updateTime: '2024-06-10 18:30',
    status: 'completed',
    hasImages: false,
    hasAttachments: true,
    submitInfo: {
      reportUnit: 'XX镇党政办公室',
      approver: '王镇长',
      reporter: '赵秘书',
      reporterPhone: '13800138002'
    },
    questions: [
      {
        id: 1,
        question: '事情发生在哪里？',
        placeholder: '',
        userAnswer: 'XX镇中心小学食堂',
        normalizedAnswer: '事件发生于XX镇中心小学食堂。',
        suggestions: [],
        isCompleted: true
      },
      {
        id: 2,
        question: '群众主要不满什么？',
        placeholder: '',
        userAnswer: '有家长反映孩子吃了学校食堂的饭菜后拉肚子，担心食品安全问题，很多家长都在问',
        normalizedAnswer: '据家长反映，部分学生食用学校食堂餐后出现腹泻症状，家长对学校食品安全状况存在担忧，大量家长表达了关切。',
        suggestions: [],
        isCompleted: true
      },
      {
        id: 3,
        question: '网上传播到什么程度？',
        placeholder: '',
        userAnswer: '主要是家长群里在讨论，还没有发到公开平台',
        normalizedAnswer: '相关讨论主要集中在家长微信群内，尚未扩散至公开网络平台。',
        suggestions: [
          {
            level: 'warning',
            message: '未明确传播平台，建议说明在哪些平台传播'
          }
        ],
        isCompleted: true
      },
      {
        id: 4,
        question: '已经采取了哪些处置？',
        placeholder: '',
        userAnswer: '镇政府和卫生院已经去学校调查了，留样送检，密切关注学生身体情况',
        normalizedAnswer: '镇人民政府联合卫生健康部门已赴学校开展调查核实工作，对留存食品样本进行送检，持续跟踪监测学生健康状况。',
        suggestions: [],
        isCompleted: true
      },
      {
        id: 5,
        question: '还需要县级哪些部门支持？',
        placeholder: '',
        userAnswer: '需要教育局和市场监管局来人检查指导',
        normalizedAnswer: '需要教育主管部门和市场监管部门派工作人员进行检查指导。',
        suggestions: [],
        isCompleted: true
      }
    ]
  },
  {
    id: 'mock3',
    title: '关于XX村环境污染的舆情专报（草稿）',
    createTime: '2024-06-18 10:00',
    updateTime: '2024-06-18 11:30',
    status: 'draft',
    hasImages: false,
    hasAttachments: false,
    submitInfo: {
      reportUnit: '',
      approver: '',
      reporter: '',
      reporterPhone: ''
    },
    questions: [
      {
        id: 1,
        question: '事情发生在哪里？',
        placeholder: '',
        userAnswer: 'XX村三组河边',
        normalizedAnswer: '事件发生于XX村三组河边区域。',
        suggestions: [],
        isCompleted: true
      },
      {
        id: 2,
        question: '群众主要不满什么？',
        placeholder: '',
        userAnswer: '河水发黑发臭，好多鱼都死了，老百姓怀疑是上游工厂排污',
        normalizedAnswer: '河水出现发黑发臭现象，大量鱼类死亡，群众怀疑系上游企业排污所致，表达了强烈不满。',
        suggestions: [],
        isCompleted: true
      },
      {
        id: 3,
        question: '网上传播到什么程度？',
        placeholder: '',
        userAnswer: '朋友圈有人发，微博也有，大概有几万阅读了',
        normalizedAnswer: '微信朋友圈已有相关内容发布，微博平台也有相关讨论，约有数万阅读量。',
        suggestions: [],
        isCompleted: true
      },
      {
        id: 4,
        question: '已经采取了哪些处置？',
        placeholder: '',
        userAnswer: '已经找了环保部门，他们正在等进一步核实',
        normalizedAnswer: '已联系生态环境部门，相关情况有待进一步核实。',
        suggestions: [
          {
            level: 'warning',
            message: '包含模糊表述"等"，建议具体化描述'
          },
          {
            level: 'warning',
            message: '包含模糊表述"进一步"，建议具体化描述'
          }
        ],
        isCompleted: false
      },
      {
        id: 5,
        question: '还需要县级哪些部门支持？',
        placeholder: '',
        userAnswer: '',
        normalizedAnswer: '',
        suggestions: [],
        isCompleted: false
      }
    ]
  }
];
