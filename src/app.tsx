import React from 'react';
import { ReportProvider } from '@/store/ReportContext';
// 全局样式
import './app.scss';

function App(props) {
  return (
    <ReportProvider>
      {props.children}
    </ReportProvider>
  );
}

export default App;
