export default defineAppConfig({
  pages: [
    'pages/index/index',
    'pages/create/index',
    'pages/history/index',
    'pages/detail/index',
    'pages/generate/index'
  ],
  window: {
    backgroundTextStyle: 'light',
    navigationBarBackgroundColor: '#C41E3A',
    navigationBarTitleText: '舆情专报助手',
    navigationBarTextStyle: 'white',
    backgroundColor: '#F5F7FA'
  },
  tabBar: {
    color: '#86909C',
    selectedColor: '#C41E3A',
    backgroundColor: '#FFFFFF',
    borderStyle: 'black',
    list: [
      {
        pagePath: 'pages/index/index',
        text: '首页'
      },
      {
        pagePath: 'pages/create/index',
        text: '新建专报'
      },
      {
        pagePath: 'pages/history/index',
        text: '历史专报'
      }
    ]
  }
})
