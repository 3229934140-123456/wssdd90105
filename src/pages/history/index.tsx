import React, { useState, useEffect } from 'react';
import { View, Text, Button, ScrollView } from '@tarojs/components';
import Taro from '@tarojs/taro';
import classnames from 'classnames';
import { useReport } from '@/store/ReportContext';
import ReportCard from '@/components/ReportCard';
import { ReportData } from '@/types/report';
import { mockReports } from '@/data/mockReports';
import styles from './index.module.scss';

type FilterType = 'all' | 'completed' | 'draft';

const HistoryPage: React.FC = () => {
  const { getHistory, deleteFromHistory, loadDraft, createNewReport } = useReport();
  const [filter, setFilter] = useState<FilterType>('all');
  const [reports, setReports] = useState<ReportData[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadReports();
  }, []);

  useEffect(() => {
    loadReports();
  }, [filter]);

  const loadReports = () => {
    setIsLoading(true);
    try {
      let history = getHistory();
      
      if (history.length === 0) {
        console.log('[HistoryPage] No history found, using mock data');
        history = mockReports;
      }

      let filtered = history;
      if (filter === 'completed') {
        filtered = history.filter(r => r.status === 'completed');
      } else if (filter === 'draft') {
        filtered = history.filter(r => r.status === 'draft');
      }

      setReports(filtered);
    } catch (e) {
      console.error('[HistoryPage] Failed to load reports', e);
      setReports([]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleViewDetail = (report: ReportData) => {
    console.log('[HistoryPage] View detail', report.id);
    Taro.navigateTo({
      url: `/pages/detail/index?id=${report.id}`
    });
  };

  const handleDelete = (report: ReportData) => {
    Taro.showModal({
      title: '确认删除',
      content: `确定要删除"${report.title}"吗？此操作不可恢复。`,
      confirmText: '删除',
      confirmColor: '#F53F3F',
      success: (res) => {
        if (res.confirm) {
          deleteFromHistory(report.id);
          loadReports();
          Taro.showToast({
            title: '删除成功',
            icon: 'success'
          });
        }
      }
    });
  };

  const handleEditDraft = (report: ReportData) => {
    loadDraft(report.id);
    Taro.switchTab({
      url: '/pages/create/index'
    });
  };

  const handleCreateNew = () => {
    createNewReport();
    Taro.switchTab({
      url: '/pages/create/index'
    });
  };

  const handleFilterChange = (newFilter: FilterType) => {
    setFilter(newFilter);
  };

  const getFilterCount = (type: FilterType) => {
    const history = getHistory();
    const data = history.length > 0 ? history : mockReports;
    if (type === 'all') return data.length;
    return data.filter(r => r.status === type).length;
  };

  return (
    <View className={styles.container}>
      <View className={styles.header}>
        <Text className={styles.headerTitle}>历史专报</Text>
        <Text className={styles.headerSubtitle}>查看和管理所有专报记录</Text>
      </View>

      <View className={styles.content}>
        <View className={styles.filterBar}>
          <Button
            className={classnames(styles.filterTab, filter === 'all' && styles.active)}
            onClick={() => handleFilterChange('all')}
          >
            全部 ({getFilterCount('all')})
          </Button>
          <Button
            className={classnames(styles.filterTab, filter === 'completed' && styles.active)}
            onClick={() => handleFilterChange('completed')}
          >
            已完成 ({getFilterCount('completed')})
          </Button>
          <Button
            className={classnames(styles.filterTab, filter === 'draft' && styles.active)}
            onClick={() => handleFilterChange('draft')}
          >
            草稿 ({getFilterCount('draft')})
          </Button>
        </View>

        {isLoading ? (
          <View className={styles.loadingState}>
            <Text className={styles.loadingText}>加载中...</Text>
          </View>
        ) : reports.length === 0 ? (
          <View className={styles.emptyState}>
            <Text className={styles.emptyIcon}>📋</Text>
            <Text className={styles.emptyTitle}>暂无专报记录</Text>
            <Text className={styles.emptyDesc}>
              {filter === 'completed' 
                ? '还没有已完成的专报，快去创建一份吧'
                : filter === 'draft'
                ? '还没有草稿，快去创建一份吧'
                : '还没有任何专报记录，点击下方按钮开始创建'}
            </Text>
            <Button
              className={styles.emptyButton}
              onClick={handleCreateNew}
            >
              新建专报
            </Button>
          </View>
        ) : (
          <ScrollView className={styles.listContainer} scrollY>
            <Text className={styles.listTitle}>
              共 {reports.length} 条记录
            </Text>
            {reports.map(report => (
              <ReportCard
                key={report.id}
                report={report}
                onClick={() => handleViewDetail(report)}
                onDelete={() => handleDelete(report)}
              />
            ))}
          </ScrollView>
        )}
      </View>
    </View>
  );
};

export default HistoryPage;
