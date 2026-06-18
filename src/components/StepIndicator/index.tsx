import React from 'react';
import { View, Text } from '@tarojs/components';
import classnames from 'classnames';
import styles from './index.module.scss';

interface StepIndicatorProps {
  steps: Array<{ id: number; title: string; isCompleted: boolean }>;
  currentStep: number;
  onStepClick?: (index: number) => void;
}

const StepIndicator: React.FC<StepIndicatorProps> = ({ steps, currentStep, onStepClick }) => {
  return (
    <View className={styles.container}>
      {steps.map((step, index) => (
        <React.Fragment key={step.id}>
          <View
            className={classnames(
              styles.stepItem,
              index < currentStep && styles.completed,
              index === currentStep && styles.active,
              onStepClick && styles.clickable
            )}
            onClick={() => onStepClick && onStepClick(index)}
          >
            <View className={styles.stepCircle}>
              {step.isCompleted ? (
                <Text className={styles.checkIcon}>✓</Text>
              ) : (
                <Text className={styles.stepNumber}>{index + 1}</Text>
              )}
            </View>
            <Text className={styles.stepTitle}>{step.title}</Text>
          </View>
          {index < steps.length - 1 && (
            <View
              className={classnames(
                styles.stepLine,
                index < currentStep && styles.lineCompleted
              )}
            />
          )}
        </React.Fragment>
      ))}
    </View>
  );
};

export default StepIndicator;
