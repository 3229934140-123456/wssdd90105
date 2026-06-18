import React, { useState, useEffect } from 'react';
import { View, Text, Button, ScrollView } from '@tarojs/components';
import Taro, { useRouter } from '@tarojs/taro';
import classnames from 'classnames';
import { useReport } from '@/store/ReportContext';
import type { ReportData } from '@/types/report';
import styles from './index.module.scss';

const DetailPage: React.FC = () => {
  const router = useRouter();
  const { getReportById, loadDraft } = useReport();
  const [report, setReport] = useState<ReportData | null>(null);

  useEffect(() => {
    const id = router.params.id;
    if (id) {
      const found = getReportById(id);
      setReport(found);
    }
  }, [router.params.id, getReportById]);

  const handleEdit = () => {
    if (report) {
      loadDraft(report.id);
      Taro.switchTab({
        url: '/pages/create/index'
      });
    }
  };

  const handleExport = () => {
    if (report) {
      Taro.navigateTo({
        url: `/pages/generate/index?id=${report.id}`
      });
    }
  };

  const getStatusText = (status: string) => {
    return status === 'completed' ? '已完成' : '草稿';
  };

  const getCompletedCount = () => {
    if (!report) return 0;
    return report.questions.filter(q => q && q.isCompleted).length;
  };

  if (!report) {
    return (
      <View className={styles.container}>
        <View className={styles.content}>
          <View className={styles.notFound}>
            <Text className={styles.notFoundIcon}>😕</Text>
            <Text className={styles.notFoundText}>未找到该专报记录</Text>
          </View>
        </View>
      </View>
    );
  }

  return (
    <View className={styles.container}>
      <ScrollView className={styles.content} scrollY>
        <View className={styles.headerCard}>
          <View className={styles.titleRow}>
            <Text className={styles.title}>{report.title}</Text>
            <View
              className={classnames(
                styles.statusTag,
                report.status === 'completed' ? styles.completed : styles.draft
              )}
            >
              <Text className={styles.statusText}>{getStatusText(report.status)}</Text>
            </View>
          </View>
          <View className={styles.metaRow}>
            <View className={styles.metaItem}>
              <Text className={styles.metaLabel}>创建时间</Text>
              <Text className={styles.metaValue}>{report.createTime}</Text>
            </View>
            <View className={styles.metaItem}>
              <Text className={styles.metaLabel}>更新时间</Text>
              <Text className={styles.metaValue}>{report.updateTime}</Text>
            </View>
            <View className={styles.metaItem}>
              <Text className={styles.metaLabel}>完成度</Text>
              <Text className={styles.metaValue}>{getCompletedCount()}/{report.questions.length}</Text>
            </View>
          </View>
        </View>

        {report.questions.map((q, index) => (
          <View key={q.id} className={styles.sectionCard}>
            <View className={styles.sectionHeader}>
              <View className={styles.sectionNumber}>{index + 1}</View>
              <Text className={styles.sectionTitle}>{q.question}</Text>
            </View>
            <View className={styles.sectionContent}>
              {q.userAnswer ? (
                <>
                  <View className={styles.originalAnswer}>
                    <Text className={styles.originalLabel}>您的输入：</Text>
                    <Text className={styles.originalText}>{q.userAnswer}</Text>
                  </View>
                  {q.normalizedAnswer && q.normalizedAnswer !== q.userAnswer && (
                    <View className={styles.normalizedAnswer}>
                      <Text className={styles.normalizedLabel}>✨ 规范表述：</Text>
                      <Text className={styles.normalizedText}>{q.normalizedAnswer}</Text>
                    </View>
                  )}
                </>
              ) : (
                <View className={styles.emptyAnswer}>
                  <Text className={styles.emptyText}>未填写</Text>
                </View>
              )}
            </View>
          </View>
        ))}

        <View className={styles.optionsSection}>
          <Text className={styles.optionsTitle}>附加信息</Text>
          <View className={styles.optionRow}>
            <Text className={styles.optionLabel}>图片说明</Text>
            <Text className={styles.optionValue}>{report.hasImages ? '已包含' : '未包含'}</Text>
          </View>
          <View className={styles.optionRow}>
            <Text className={styles.optionLabel}>附件清单</Text>
            <Text className={styles.optionValue}>{report.hasAttachments ? '已包含' : '未包含'}</Text>
          </View>
        </View>

        {report.submitInfo && (report.submitInfo.reportUnit || report.submitInfo.approver || report.submitInfo.reporter || report.submitInfo.reporterPhone) && (
          <View className={styles.submitInfoSection}>
            <Text className={styles.submitInfoTitle}>📨 报送信息</Text>
            <View className={styles.submitInfoGrid}>
              <View className={styles.submitInfoRow}>
                <Text className={styles.submitInfoLabel}>报送单位</Text>
                <Text className={styles.submitInfoValue}>
                  {report.submitInfo.reportUnit || <Text className={styles.submitInfoEmpty}>未填写</Text>}
                </Text>
              </View>
              <View className={styles.submitInfoRow}>
                <Text className={styles.submitInfoLabel}>签批人</Text>
                <Text className={styles.submitInfoValue}>
                  {report.submitInfo.approver || <Text className={styles.submitInfoEmpty}>未填写</Text>}
                </Text>
              </View>
              <View className={styles.submitInfoRow}>
                <Text className={styles.submitInfoLabel}>报送人</Text>
                <Text className={styles.submitInfoValue}>
                  {report.submitInfo.reporter || <Text className={styles.submitInfoEmpty}>未填写</Text>}
                </Text>
              </View>
              <View className={styles.submitInfoRow}>
                <Text className={styles.submitInfoLabel}>联系电话</Text>
                <Text className={styles.submitInfoValue}>
                  {report.submitInfo.reporterPhone || <Text className={styles.submitInfoEmpty}>未填写</Text>}
                </Text>
              </View>
            </View>
          </View>
        )}
      </ScrollView>

      <View className={styles.navigationBar}>
        <View className={styles.navButtons}>
          {report.status === 'draft' ? (
            <Button
              className={classnames(styles.navButton, styles.secondaryButton)}
              onClick={handleEdit}
            >
              继续填写
            </Button>
          ) : (
            <Button
              className={classnames(styles.navButton, styles.secondaryButton)}
              onClick={() => Taro.navigateBack()}
            >
              返回列表
            </Button>
          )}
          <Button
            className={classnames(styles.navButton, styles.primaryButton)}
            onClick={handleExport}
          >
            {report.status === 'draft' ? '去生成专报' : '生成专报'}
          </Button>
        </View>
      </View>
    </View>
  );
};

export default DetailPage;
