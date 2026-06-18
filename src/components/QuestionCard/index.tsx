import React, { useState, useEffect } from 'react';
import { View, Text, Textarea, Button } from '@tarojs/components';
import classnames from 'classnames';
import { ValidationResult } from '@/utils/validator';
import styles from './index.module.scss';

interface QuestionCardProps {
  question: string;
  placeholder: string;
  value: string;
  normalizedValue: string;
  suggestions: ValidationResult[];
  isCompleted: boolean;
  onChange: (value: string) => void;
  onConfirm: () => void;
  showNormalized?: boolean;
}

const QuestionCard: React.FC<QuestionCardProps> = ({
  question,
  placeholder,
  value,
  normalizedValue,
  suggestions,
  isCompleted,
  onChange,
  onConfirm,
  showNormalized = true
}) => {
  const [isFocused, setIsFocused] = useState(false);

  const handleBlur = () => {
    setIsFocused(false);
  };

  const handleFocus = () => {
    setIsFocused(true);
  };

  const getLevelIcon = (level: string) => {
    switch (level) {
      case 'error': return '✕';
      case 'warning': return '⚠';
      case 'info': return 'ℹ';
      default: return 'ℹ';
    }
  };

  return (
    <View className={classnames(styles.container, isCompleted && styles.completed)}>
      <View className={styles.questionHeader}>
        <Text className={styles.questionLabel}>问题</Text>
        <Text className={styles.questionText}>{question}</Text>
      </View>

      <View className={classnames(styles.inputWrapper, isFocused && styles.focused)}>
        <Textarea
          className={styles.textarea}
          placeholder={placeholder}
          placeholderClass={styles.placeholder}
          value={value}
          onInput={(e) => onChange(e.detail.value)}
          onFocus={handleFocus}
          onBlur={handleBlur}
          maxlength={500}
          autoHeight
        />
        <Text className={styles.charCount}>{value.length}/500</Text>
      </View>

      {showNormalized && normalizedValue && value !== normalizedValue && (
        <View className={styles.normalizedBox}>
          <View className={styles.normalizedHeader}>
            <Text className={styles.normalizedLabel}>✨ 规范表述</Text>
          </View>
          <Text className={styles.normalizedText}>{normalizedValue}</Text>
        </View>
      )}

      {suggestions.length > 0 && (
        <View className={styles.suggestionsBox}>
          <Text className={styles.suggestionsTitle}>📋 质量检查提示</Text>
          {suggestions.map((suggestion, index) => (
            <View
              key={index}
              className={classnames(
                styles.suggestionItem,
                suggestion.level === 'error' && styles.error,
                suggestion.level === 'warning' && styles.warning,
                suggestion.level === 'info' && styles.info
              )}
            >
              <Text className={styles.suggestionIcon}>{getLevelIcon(suggestion.level)}</Text>
              <Text className={styles.suggestionText}>{suggestion.message}</Text>
            </View>
          ))}
        </View>
      )}

      <View className={styles.actionRow}>
        <Button
          className={classnames(styles.confirmButton, value.trim().length > 0 && styles.active)}
          onClick={onConfirm}
          disabled={value.trim().length === 0}
        >
          {isCompleted ? '重新确认' : '确认本条'}
        </Button>
      </View>
    </View>
  );
};

export default QuestionCard;
