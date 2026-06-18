import React, { useEffect } from 'react';
import { View, Text, Button, ScrollView } from '@tarojs/components';
import Taro from '@tarojs/taro';
import classnames from 'classnames';
import { useReport } from '@/store/ReportContext';
import StepIndicator from '@/components/StepIndicator';
import QuestionCard from '@/components/QuestionCard';
import { QUESTION_LIST } from '@/types/report';
import styles from './index.module.scss';

const CreatePage: React.FC = () => {
  const {
    currentReport,
    currentQuestionIndex,
    validationResults,
    createNewReport,
    updateAnswer,
    confirmAnswer,
    goToQuestion,
    nextQuestion,
    prevQuestion,
    saveDraft
  } = useReport();

  useEffect(() => {
    if (!currentReport) {
      console.log('[CreatePage] No current report, creating new one');
    }
  }, [currentReport]);

  const handleCreateNew = () => {
    createNewReport();
  };

  const handleNext = () => {
    if (currentReport && currentQuestionIndex < currentReport.questions.length - 1) {
      const currentQ = currentReport.questions[currentQuestionIndex];
      if (!currentQ.isCompleted && currentQ.userAnswer.trim()) {
        confirmAnswer(currentQ.id);
      }
      nextQuestion();
    }
  };

  const handlePrev = () => {
    prevQuestion();
  };

  const handleGenerate = () => {
    if (currentReport) {
      const currentQ = currentReport.questions[currentQuestionIndex];
      if (!currentQ.isCompleted && currentQ.userAnswer.trim()) {
        confirmAnswer(currentQ.id);
      }
      Taro.navigateTo({
        url: '/pages/generate/index'
      });
    }
  };

  const handleSaveDraft = () => {
    saveDraft();
    Taro.showToast({
      title: '草稿已保存',
      icon: 'success'
    });
  };

  const handleConfirm = () => {
    if (currentReport) {
      const currentQ = currentReport.questions[currentQuestionIndex];
      confirmAnswer(currentQ.id);
    }
  };

  const handleAnswerChange = (value: string) => {
    if (currentReport) {
      const currentQ = currentReport.questions[currentQuestionIndex];
      updateAnswer(currentQ.id, value);
    }
  };

  const handleStepClick = (index: number) => {
    goToQuestion(index);
  };

  const getStepTitles = () => {
    return QUESTION_LIST.map((q, index) => ({
      id: q.id,
      title: `第${index + 1}题`,
      isCompleted: currentReport?.questions[index]?.isCompleted || false
    }));
  };

  if (!currentReport) {
    return (
      <View className={styles.container}>
        <View className={styles.content}>
          <View className={styles.emptyState}>
            <Text className={styles.emptyIcon}>📝</Text>
            <Text className={styles.emptyTitle}>开始新建专报</Text>
            <Text className={styles.emptyDesc}>
              点击下方按钮，按照5个引导问题填写信息，系统将自动转换为规范政务表述，并生成可用的舆情专报。
            </Text>
            <Button
              className={styles.emptyButton}
              onClick={handleCreateNew}
            >
              开始填写
            </Button>
          </View>
        </View>
      </View>
    );
  }

  const currentQuestion = currentReport.questions[currentQuestionIndex];
  const isLastQuestion = currentQuestionIndex === currentReport.questions.length - 1;
  const isFirstQuestion = currentQuestionIndex === 0;
  const allCompleted = currentReport.questions.every(q => q.isCompleted);
  const hasAnswer = currentQuestion.userAnswer.trim().length > 0;

  return (
    <View className={styles.container}>
      <ScrollView className={styles.content} scrollY>
        <StepIndicator
          steps={getStepTitles()}
          currentStep={currentQuestionIndex}
          onStepClick={handleStepClick}
        />

        <View className={styles.progressTip}>
          <Text className={styles.progressTipText}>
            第 {currentQuestionIndex + 1} / {currentReport.questions.length} 题
          </Text>
        </View>

        <QuestionCard
          question={currentQuestion.question}
          placeholder={currentQuestion.placeholder}
          value={currentQuestion.userAnswer}
          normalizedValue={currentQuestion.normalizedAnswer}
          suggestions={validationResults}
          isCompleted={currentQuestion.isCompleted}
          onChange={handleAnswerChange}
          onConfirm={handleConfirm}
        />

        <View className={styles.navButtonContainer}>
          <Button
            className={styles.saveButton}
            onClick={handleSaveDraft}
          >
            💾 保存草稿
          </Button>
        </View>
      </ScrollView>

      <View className={styles.navigationBar}>
        <View className={styles.navButtons}>
          <Button
            className={classnames(styles.navButton, styles.prevButton)}
            onClick={handlePrev}
            disabled={isFirstQuestion}
          >
            上一题
          </Button>
          {isLastQuestion ? (
            <Button
              className={classnames(styles.navButton, styles.generateButton)}
              onClick={handleGenerate}
              disabled={!hasAnswer}
            >
              生成专报
            </Button>
          ) : (
            <Button
              className={classnames(styles.navButton, styles.nextButton)}
              onClick={handleNext}
              disabled={!hasAnswer}
            >
              下一题
            </Button>
          )}
        </View>
      </View>
    </View>
  );
};

export default CreatePage;
