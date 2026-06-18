import React, { useState, useEffect, useMemo } from 'react';
import { View, Text, Button, ScrollView } from '@tarojs/components';
import Taro, { useRouter } from '@tarojs/taro';
import classnames from 'classnames';
import { useReport } from '@/store/ReportContext';
import type { GenerateOptions, GeneratedReport, ReportData } from '@/types/report';
import styles from './index.module.scss';

const GeneratePage: React.FC = () => {
  const router = useRouter();
  const { getReportById, currentReport, saveToHistory, createNewReport, generateReportFromData } = useReport();
  const [report, setReport] = useState<ReportData | null>(null);
  const [options, setOptions] = useState<GenerateOptions>({
    versionType: 'simple',
    includeImages: false,
    includeAttachments: false
  });

  useEffect(() => {
    const id = router.params.id;
    if (id) {
      const found = getReportById(id);
      if (found) {
        setReport(found);
        setOptions(prev => ({
          ...prev,
          includeImages: found.hasImages || false,
          includeAttachments: found.hasAttachments || false
        }));
      }
    } else if (currentReport) {
      setReport(currentReport);
    }
  }, [router.params.id, currentReport, getReportById]);

  const generated: GeneratedReport = useMemo(() => {
    if (!report) {
      return { simpleVersion: '', detailedVersion: '' };
    }
    return generateReportFromData(report, options);
  }, [report, options, generateReportFromData]);

  const handleVersionSelect = (type: 'simple' | 'detailed') => {
    setOptions(prev => ({ ...prev, versionType: type }));
  };

  const handleImageToggle = () => {
    setOptions(prev => ({ ...prev, includeImages: !prev.includeImages }));
  };

  const handleAttachmentToggle = () => {
    setOptions(prev => ({ ...prev, includeAttachments: !prev.includeAttachments }));
  };

  const handleCopy = () => {
    const content = options.versionType === 'simple'
      ? generated?.simpleVersion
      : generated?.detailedVersion;

    if (content && content.trim().length > 0) {
      Taro.setClipboardData({
        data: content,
        success: () => {
          Taro.showToast({
            title: '已复制到剪贴板',
            icon: 'success'
          });
        },
        fail: () => {
          Taro.showToast({
            title: '复制失败',
            icon: 'none'
          });
        }
      });
    } else {
      Taro.showToast({
        title: '内容为空，无法复制',
        icon: 'none'
      });
    }
  };

  const handleSave = () => {
    if (!report) return;

    const reportToSave: ReportData = {
      ...report,
      hasImages: options.includeImages,
      hasAttachments: options.includeAttachments,
      status: 'completed',
      updateTime: new Date().toLocaleString('zh-CN', { hour12: false }).replace(/\//g, '-')
    };

    saveToHistory(reportToSave);
    Taro.showToast({
      title: '专报已保存',
      icon: 'success'
    });

    setTimeout(() => {
      Taro.switchTab({
        url: '/pages/history/index'
      });
    }, 1500);
  };

  const handleBack = () => {
    Taro.navigateBack();
  };

  const handleCreateNew = () => {
    createNewReport();
    Taro.switchTab({
      url: '/pages/create/index'
    });
  };

  const getPreviewContent = () => {
    if (!generated) return '';
    return options.versionType === 'simple'
      ? generated.simpleVersion
      : generated.detailedVersion;
  };

  const getUnansweredCount = () => {
    if (!report) return 0;
    return report.questions.filter(q => !q.userAnswer || !q.userAnswer.trim()).length;
  };

  if (!report) {
    return (
      <View className={styles.container}>
        <View className={styles.content}>
          <View className={styles.emptyState}>
            <Text className={styles.emptyIcon}>📝</Text>
            <Text className={styles.emptyTitle}>暂无可生成的专报</Text>
            <Text className={styles.emptyDesc}>
              请先完成专报信息的填写，再进行生成操作
            </Text>
            <Button
              className={styles.emptyButton}
              onClick={handleCreateNew}
            >
              去填写专报
            </Button>
          </View>
        </View>
      </View>
    );
  }

  const unansweredCount = getUnansweredCount();
  const previewContent = getPreviewContent();

  return (
    <View className={styles.container}>
      <ScrollView className={styles.content} scrollY>
        <View className={styles.header}>
          <Text className={styles.headerTitle}>生成专报</Text>
          <Text className={styles.headerSubtitle}>选择版本和附加信息，生成可用的专报</Text>
        </View>

        {unansweredCount > 0 && (
          <View className={styles.tipBox}>
            <Text className={styles.tipIcon}>⚠️</Text>
            <Text className={styles.tipText}>
              还有 {unansweredCount} 个问题未填写，建议返回补充完整信息后再生成专报，以确保专报质量。
            </Text>
          </View>
        )}

        <View className={styles.section}>
          <Text className={styles.sectionTitle}>选择专报版本</Text>
          <View
            className={classnames(styles.versionCard, options.versionType === 'simple' && styles.selected)}
            onClick={() => handleVersionSelect('simple')}
          >
            <View className={styles.versionHeader}>
              <Text className={styles.versionName}>简版报领导</Text>
              <View className={styles.versionCheck}>
                <Text className={styles.versionCheckIcon}>✓</Text>
              </View>
            </View>
            <Text className={styles.versionDesc}>
              简明扼要，突出核心信息，适合快速汇报给领导了解情况。
            </Text>
            <Text className={styles.versionTag}>约300字</Text>
          </View>

          <View
            className={classnames(styles.versionCard, options.versionType === 'detailed' && styles.selected)}
            onClick={() => handleVersionSelect('detailed')}
          >
            <View className={styles.versionHeader}>
              <Text className={styles.versionName}>详细版报宣传部门</Text>
              <View className={styles.versionCheck}>
                <Text className={styles.versionCheckIcon}>✓</Text>
              </View>
            </View>
            <Text className={styles.versionDesc}>
              内容详实，包含事件概况、传播态势、处置措施、困难问题、下一步打算等完整内容，适合报送宣传或网信部门。
            </Text>
            <Text className={styles.versionTag}>约800字</Text>
          </View>
        </View>

        <View className={styles.section}>
          <Text className={styles.sectionTitle}>附加内容</Text>
          <View className={styles.checkboxRow} onClick={handleImageToggle}>
            <View className={classnames(styles.checkbox, options.includeImages && styles.checked)}>
              <Text className={styles.checkboxIcon}>✓</Text>
            </View>
            <Text className={styles.checkboxLabel}>加入图片说明</Text>
          </View>
          <View className={styles.checkboxRow} onClick={handleAttachmentToggle}>
            <View className={classnames(styles.checkbox, options.includeAttachments && styles.checked)}>
              <Text className={styles.checkboxIcon}>✓</Text>
            </View>
            <Text className={styles.checkboxLabel}>加入附件清单</Text>
          </View>
        </View>

        <View className={styles.previewSection}>
          <View className={styles.previewHeader}>
            <Text className={styles.previewTitle}>
              预览 {options.versionType === 'simple' ? '（简版）' : '（详细版）'}
            </Text>
            <Button
              className={styles.copyButton}
              onClick={handleCopy}
            >
              复制内容
            </Button>
          </View>
          <View className={styles.previewContent}>
            <Text className={styles.previewText} selectable>{previewContent || '暂无内容，请检查填写信息'}</Text>
          </View>
        </View>
      </ScrollView>

      <View className={styles.navigationBar}>
        <View className={styles.navButtons}>
          <Button
            className={classnames(styles.navButton, styles.secondaryButton)}
            onClick={handleBack}
          >
            返回修改
          </Button>
          <Button
            className={classnames(styles.navButton, styles.primaryButton)}
            onClick={handleSave}
          >
            保存专报
          </Button>
        </View>
      </View>
    </View>
  );
};

export default GeneratePage;
