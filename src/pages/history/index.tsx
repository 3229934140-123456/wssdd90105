import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { View, Text, Button, ScrollView, Input } from '@tarojs/components';
import Taro, { useDidShow } from '@tarojs/taro';
import classnames from 'classnames';
import { useReport } from '@/store/ReportContext';
import ReportCard from '@/components/ReportCard';
import type { ReportData } from '@/types/report';
import styles from './index.module.scss';

type FilterType = 'all' | 'completed' | 'draft';
type SortType = 'desc' | 'asc';

const HistoryPage: React.FC = () => {
  const { getHistory, deleteFromHistory, loadDraft, createNewReport } = useReport();
  const [filter, setFilter] = useState<FilterType>('all');
  const [keyword, setKeyword] = useState('');
  const [sortType, setSortType] = useState<SortType>('desc');
  const [allReports, setAllReports] = useState<ReportData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showAdvancedFilter, setShowAdvancedFilter] = useState(false);
  const [filterUnit, setFilterUnit] = useState('');
  const [filterApprover, setFilterApprover] = useState('');
  const [filterHasImage, setFilterHasImage] = useState<boolean | null>(null);
  const [filterHasAttachment, setFilterHasAttachment] = useState<boolean | null>(null);

  const loadReports = useCallback(() => {
    setIsLoading(true);
    try {
      const history = getHistory() || [];
      const safeHistory = history.filter(r => r && r.id && r.questions);
      setAllReports(safeHistory);
    } catch (e) {
      console.error('[HistoryPage] Failed to load reports', e);
      setAllReports([]);
    } finally {
      setIsLoading(false);
    }
  }, [getHistory]);

  useEffect(() => {
    loadReports();
  }, [loadReports]);

  useDidShow(() => {
    loadReports();
  });

  const displayReports = useMemo(() => {
    let list = [...allReports];

    if (filter === 'completed') {
      list = list.filter(r => r.status === 'completed');
    } else if (filter === 'draft') {
      list = list.filter(r => r.status === 'draft');
    }

    const kw = keyword.trim().toLowerCase();
    if (kw.length > 0) {
      list = list.filter(r => {
        const titleMatch = r.title?.toLowerCase().includes(kw);
        const bodyMatch = r.questions?.some(q =>
          (q.userAnswer || '').toLowerCase().includes(kw) ||
          (q.normalizedAnswer || '').toLowerCase().includes(kw)
        );
        return titleMatch || bodyMatch;
      });
    }

    if (filterUnit.trim().length > 0) {
      const kwUnit = filterUnit.trim().toLowerCase();
      list = list.filter(r => (r.submitInfo?.reportUnit || '').toLowerCase().includes(kwUnit));
    }

    if (filterApprover.trim().length > 0) {
      const kwApprover = filterApprover.trim().toLowerCase();
      list = list.filter(r => (r.submitInfo?.approver || '').toLowerCase().includes(kwApprover));
    }

    if (filterHasImage !== null) {
      list = list.filter(r => !!r.hasImages === filterHasImage);
    }

    if (filterHasAttachment !== null) {
      list = list.filter(r => !!r.hasAttachments === filterHasAttachment);
    }

    list.sort((a, b) => {
      const ta = new Date(a.updateTime || a.createTime || 0).getTime();
      const tb = new Date(b.updateTime || b.createTime || 0).getTime();
      return sortType === 'desc' ? tb - ta : ta - tb;
    });

    return list;
  }, [allReports, filter, keyword, sortType, filterUnit, filterApprover, filterHasImage, filterHasAttachment]);

  const draftList = useMemo(() => displayReports.filter(r => r.status === 'draft'), [displayReports]);
  const completedList = useMemo(() => displayReports.filter(r => r.status === 'completed'), [displayReports]);

  const handleCardClick = (report: ReportData) => {
    if (report.status === 'draft') {
      loadDraft(report.id);
      Taro.switchTab({
        url: '/pages/create/index'
      });
    } else {
      Taro.navigateTo({
        url: `/pages/detail/index?id=${report.id}`
      });
    }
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

  const handleCreateNew = () => {
    createNewReport();
    Taro.switchTab({
      url: '/pages/create/index'
    });
  };

  const handleFilterChange = (newFilter: FilterType) => {
    setFilter(newFilter);
  };

  const handleSortToggle = () => {
    setSortType(prev => (prev === 'desc' ? 'asc' : 'desc'));
  };

  const getFilterCount = (type: FilterType) => {
    const data = allReports || [];
    if (type === 'all') return data.length;
    return data.filter(r => r && r.status === type).length;
  };

  const hasAdvancedFilter = filterUnit || filterApprover || filterHasImage !== null || filterHasAttachment !== null;

  const toggleHasImage = () => {
    setFilterHasImage(prev => prev === null ? true : prev === true ? false : null);
  };

  const toggleHasAttachment = () => {
    setFilterHasAttachment(prev => prev === null ? true : prev === true ? false : null);
  };

  const resetAdvancedFilter = () => {
    setFilterUnit('');
    setFilterApprover('');
    setFilterHasImage(null);
    setFilterHasAttachment(null);
  };

  const renderGroup = (title: string, icon: string, list: ReportData[]) => {
    if (list.length === 0) return null;
    return (
      <View className={styles.sectionGroup}>
        <View className={styles.sectionGroupTitle}>
          <Text className={styles.sectionGroupIcon}>{icon}</Text>
          <Text className={styles.sectionGroupLabel}>{title}</Text>
          <Text className={styles.sectionGroupCount}>{list.length} 条</Text>
        </View>
        {list.map(report => (
          <ReportCard
            key={report.id}
            report={report}
            onClick={() => handleCardClick(report)}
            onDelete={() => handleDelete(report)}
          />
        ))}
      </View>
    );
  };

  return (
    <View className={styles.container}>
      <View className={styles.header}>
        <Text className={styles.headerTitle}>历史专报</Text>
        <Text className={styles.headerSubtitle}>草稿可继续填写，已完成的可查看详情并生成</Text>
      </View>

      <View className={styles.content}>
        <View className={styles.searchBar}>
          <View className={styles.searchInputWrapper}>
            <Text className={styles.searchIcon}>🔍</Text>
            <Input
              className={styles.searchInput}
              placeholder="搜索标题或正文内容"
              placeholderClass={styles.searchInput}
              value={keyword}
              onInput={(e) => setKeyword(e.detail.value)}
              confirmType="search"
            />
          </View>
          <Button
            className={classnames(styles.sortButton, sortType === 'desc' && styles.active)}
            onClick={handleSortToggle}
          >
            {sortType === 'desc' ? '最新优先' : '最早优先'}
          </Button>
        </View>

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
          <Button
            className={classnames(styles.filterTab, showAdvancedFilter && styles.active)}
            onClick={() => setShowAdvancedFilter(prev => !prev)}
          >
            筛选{hasAdvancedFilter ? ' *' : ''}
          </Button>
        </View>

        {showAdvancedFilter && (
          <View className={styles.filterPanel}>
            <View className={styles.filterRow}>
              <Text className={styles.filterLabel}>报送单位</Text>
              <Input
                className={styles.filterInput}
                placeholder="模糊匹配报送单位"
                placeholderClass={styles.filterInput}
                value={filterUnit}
                onInput={(e) => setFilterUnit(e.detail.value)}
              />
            </View>
            <View className={styles.filterRow}>
              <Text className={styles.filterLabel}>签批人</Text>
              <Input
                className={styles.filterInput}
                placeholder="模糊匹配签批人"
                placeholderClass={styles.filterInput}
                value={filterApprover}
                onInput={(e) => setFilterApprover(e.detail.value)}
              />
            </View>
            <View className={styles.filterRow}>
              <Text className={styles.filterLabel}>图片附件</Text>
              <View className={styles.filterToggleRow}>
                <Button
                  className={classnames(styles.filterToggle, filterHasImage === true && styles.active)}
                  onClick={toggleHasImage}
                >
                  📷 {filterHasImage === null ? '全部' : filterHasImage === true ? '含图片' : '不含图片'}
                </Button>
                <Button
                  className={classnames(styles.filterToggle, filterHasAttachment === true && styles.active)}
                  onClick={toggleHasAttachment}
                >
                  📎 {filterHasAttachment === null ? '全部' : filterHasAttachment === true ? '含附件' : '不含附件'}
                </Button>
                {hasAdvancedFilter && (
                  <Button
                    className={styles.filterToggle}
                    onClick={resetAdvancedFilter}
                  >
                    重置
                  </Button>
                )}
              </View>
            </View>
          </View>
        )}

        {isLoading ? (
          <View className={styles.loadingState}>
            <Text className={styles.loadingText}>加载中...</Text>
          </View>
        ) : displayReports.length === 0 ? (
          <View className={styles.emptyState}>
            <Text className={styles.emptyIcon}>📋</Text>
            <Text className={styles.emptyTitle}>
              {keyword || hasAdvancedFilter ? '未找到匹配的专报' : '暂无专报记录'}
            </Text>
            <Text className={styles.emptyDesc}>
              {keyword || hasAdvancedFilter
                ? '试试更换筛选条件，或清空搜索'
                : filter === 'completed'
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
              共 {displayReports.length} 条记录
              {keyword && `（搜索："${keyword}"）`}
            </Text>
            {filter === 'all' ? (
              <>
                {renderGroup('草稿（点此继续填写）', '📝', draftList)}
                {renderGroup('已完成（点此查看详情）', '✅', completedList)}
              </>
            ) : (
              displayReports.map(report => (
                <ReportCard
                  key={report.id}
                  report={report}
                  onClick={() => handleCardClick(report)}
                  onDelete={() => handleDelete(report)}
                />
              ))
            )}
          </ScrollView>
        )}
      </View>
    </View>
  );
};

export default HistoryPage;
