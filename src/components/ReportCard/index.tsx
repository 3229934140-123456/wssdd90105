import React from 'react';
import { View, Text, Button } from '@tarojs/components';
import classnames from 'classnames';
import { ReportData } from '@/types/report';
import styles from './index.module.scss';

interface ReportCardProps {
  report: ReportData;
  onClick?: () => void;
  onDelete?: () => void;
}

const ReportCard: React.FC<ReportCardProps> = ({ report, onClick, onDelete }) => {
  const getFirstAnswer = () => {
    const firstAnswered = report.questions.find(q => q.normalizedAnswer);
    if (firstAnswered) {
      const text = firstAnswered.normalizedAnswer;
      return text.length > 50 ? text.substring(0, 50) + '...' : text;
    }
    return '暂无内容';
  };

  const getStatusText = () => {
    return report.status === 'completed' ? '已完成' : '草稿';
  };

  const getCompletedCount = () => {
    return report.questions.filter(q => q.isCompleted).length;
  };

  return (
    <View className={styles.container} onClick={onClick}>
      <View className={styles.header}>
        <View className={styles.titleRow}>
          <Text className={styles.title}>{report.title}</Text>
          <View
            className={classnames(
              styles.statusTag,
              report.status === 'completed' ? styles.completed : styles.draft
            )}
          >
            <Text className={styles.statusText}>{getStatusText()}</Text>
          </View>
        </View>
        <Text className={styles.time}>{report.updateTime}</Text>
      </View>

      <View className={styles.content}>
        <Text className={styles.preview}>{getFirstAnswer()}</Text>
      </View>

      <View className={styles.footer}>
        <View className={styles.progress}>
          <Text className={styles.progressText}>
            完成度：{getCompletedCount()}/{report.questions.length}
          </Text>
          <View className={styles.progressBar}>
            <View
              className={styles.progressFill}
              style={{ width: `${(getCompletedCount() / report.questions.length) * 100}%` }}
            />
          </View>
        </View>

        {onDelete && (
          <Button
            className={styles.deleteButton}
            onClick={(e) => {
              e.stopPropagation();
              onDelete();
            }}
          >
            删除
          </Button>
        )}
      </View>
    </View>
  );
};

export default ReportCard;
