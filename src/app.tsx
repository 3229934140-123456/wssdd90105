import React, { useEffect } from 'react';
import { useDidShow, useDidHide } from '@tarojs/taro';
import { ReportProvider } from '@/store/ReportContext';
// 全局样式
import './app.scss';

function App(props) {
  useEffect(() => {});

  useDidShow(() => {});

  useDidHide(() => {});

  return (
    <ReportProvider>
      {props.children}
    </ReportProvider>
  );
}

export default App;
