import React from 'react';
import { View, Text, Button, ScrollView } from '@tarojs/components';
import Taro from '@tarojs/taro';
import classnames from 'classnames';
import { useReport } from '@/store/ReportContext';
import styles from './index.module.scss';

const IndexPage: React.FC = () => {
  const { createNewReport, getHistory } = useReport();
  const history = getHistory();

  const handleCreateReport = () => {
    createNewReport();
    Taro.switchTab({
      url: '/pages/create/index'
    });
  };

  const handleViewHistory = () => {
    Taro.switchTab({
      url: '/pages/history/index'
    });
  };

  const completedCount = history.filter(r => r.status === 'completed').length;
  const draftCount = history.filter(r => r.status === 'draft').length;

  return (
    <ScrollView className={styles.container} scrollY>
      <View className={styles.header}>
        <View className={styles.headerContent}>
          <Text className={styles.title}>舆情专报助手</Text>
          <Text className={styles.subtitle}>基层党政办舆情应急处理工具</Text>
        </View>
        <View className={styles.headerDecoration} />
      </View>

      <View className={styles.content}>
        <View className={styles.statsRow}>
          <View className={styles.statsCard}>
            <Text className={styles.statsNumber}>{completedCount}</Text>
            <Text className={styles.statsLabel}>已完成专报</Text>
          </View>
          <View className={styles.statsCard}>
            <Text className={styles.statsNumber}>{draftCount}</Text>
            <Text className={styles.statsLabel}>草稿</Text>
          </View>
          <View className={styles.statsCard}>
            <Text className={styles.statsNumber}>5</Text>
            <Text className={styles.statsLabel">引导问题</Text>
          </View>
        </View>

        <View className={styles.sectionTitle}>
          <Text className={styles.sectionTitleText}>快速入口</Text>
        </View>

        <View className={styles.actionCards}>
          <View
            className={classnames(styles.actionCard, styles.primaryCard)}
            onClick={handleCreateReport}
          >
            <View className={styles.actionIcon}>📝</View>
            <View className={styles.actionInfo}>
              <Text className={styles.actionTitle}>新建专报</Text>
              <Text className={styles.actionDesc}>按5步引导问答，快速生成规范专报</Text>
            </View>
            <View className={styles.actionArrow}>›</View>
          </View>

          <View
            className={classnames(styles.actionCard, styles.secondaryCard)}
            onClick={handleViewHistory}
          >
            <View className={styles.actionIcon}>📋</View>
            <View className={styles.actionInfo}>
              <Text className={styles.actionTitle}>历史专报</Text>
              <Text className={styles.actionDesc}>查看、编辑或导出已保存的专报</Text>
            </View>
            <View className={styles.actionArrow}>›</View>
          </View>
        </View>

        <View className={styles.sectionTitle}>
          <Text className={styles.sectionTitleText}>使用说明</Text>
        </View>

        <View className={styles.guideCard}>
          <View className={styles.guideStep}>
            <View className={styles.guideStepNumber}>1</View>
            <View className={styles.guideStepContent}>
              <Text className={styles.guideStepTitle}>填写5个问题</Text>
              <Text className={styles.guideStepDesc}>按照系统提示，依次回答关于事件地点、群众诉求、传播情况、处置措施和部门需求的问题</Text>
            </View>
          </View>

          <View className={styles.guideStep}>
            <View className={styles.guideStepNumber}>2</View>
            <View className={styles.guideStepContent}>
              <Text className={styles.guideStepTitle}>智能改写优化</Text>
              <Text className={styles.guideStepDesc}>系统自动将口语化表述转换为规范政务用语，并提示可能存在的问题</Text>
            </View>
          </View>

          <View className={styles.guideStep}>
            <View className={styles.guideStepNumber}>3</View>
            <View className={styles.guideStepContent}>
              <Text className={styles.guideStepTitle}>选择版本生成</Text>
              <Text className={styles.guideStepDesc}>可生成"简版报领导"或"详细版报宣传部门"两种格式，按需勾选图片和附件</Text>
            </View>
          </View>

          <View className={styles.guideStep}>
            <View className={styles.guideStepNumber}>4</View>
            <View className={styles.guideStepContent}>
              <Text className={styles.guideStepTitle}>保存导出使用</Text>
              <Text className={styles.guideStepDesc}>专报自动保存到本地，可随时查看、编辑或复制使用</Text>
            </View>
          </View>
        </View>

        <View className={styles.tipBox}>
          <Text className={styles.tipIcon}>💡</Text>
          <Text className={styles.tipText}>
            小贴士：填写时尽量使用具体数据和明确表述，避免"可能""大概""相关部门"等模糊表述，有助于生成高质量的专报。
          </Text>
        </View>
      </View>

      <View className={styles.footer}>
        <Text className={styles.footerText}>适用于乡镇党政办舆情应急处理</Text>
      </View>
    </ScrollView>
  );
};

export default IndexPage;
