#!/usr/bin/env python3
"""Rewrite all source files for the simplified single-assessment model."""
import os

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

def write_file(rel_path, content):
    path = os.path.join(BASE, rel_path)
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, 'w') as f:
        f.write(content)
    print(f"  Wrote {rel_path} ({len(content)} bytes)")


# ═══════════════════════════════════════════════════════════════
# 1. useAssessmentStore.ts
# ═══════════════════════════════════════════════════════════════
print("1. Writing useAssessmentStore.ts...")
write_file("src/hooks/useAssessmentStore.ts", """\
import { create } from 'zustand';
import type {
\tAssessmentResponse,
\tAssessmentResult,
\tSectionScore,
\tUserInfo,
\tAssessmentQuestion,
\tAssessmentSection,
} from '../types';
import { assessmentQuestions, getRiskPosture } from '../config/assessmentData';
import { apiClient, type AssessmentSubmission, getErrorMessage } from '../utils/apiClient';

interface AssessmentState {
\t// User information
\tuserInfo: UserInfo | null;

\t// Assessment progress
\tcurrentQuestionIndex: number;
\tresponses: AssessmentResponse[];
\tisCompleted: boolean;
\tstartTime: Date | null;

\t// Results
\tresult: AssessmentResult | null;

\t// API submission state
\tisSubmitting: boolean;
\tsubmitError: string | null;
\tisSubmitted: boolean;

\t// Actions
\tsetUserInfo: (userInfo: UserInfo) => void;
\tanswerQuestion: (questionId: string, answer: string, score: number, section: AssessmentSection) => void;
\tgoToNextQuestion: () => void;
\tgoToPreviousQuestion: () => void;
\tgoToQuestion: (index: number) => void;
\tcalculateResults: () => Promise<void>;
\tsubmitAssessment: () => Promise<boolean>;
\tresetAssessment: () => void;
\tclearSubmissionError: () => void;

\t// Computed values
\tgetProgress: () => number;
\tgetCurrentQuestion: () => AssessmentQuestion | null;
\tgetResponseForQuestion: (questionId: string) => AssessmentResponse | null;
}

export const useAssessmentStore = create<AssessmentState>((set, get) => ({
\t// Initial state
\tuserInfo: null,
\tcurrentQuestionIndex: 0,
\tresponses: [],
\tisCompleted: false,
\tstartTime: null,
\tresult: null,

\t// API submission state
\tisSubmitting: false,
\tsubmitError: null,
\tisSubmitted: false,

\t// Actions
\tsetUserInfo: (userInfo: UserInfo) => {
\t\tset({ userInfo });
\t\tsessionStorage.setItem('userInfo', JSON.stringify(userInfo));
\t},

\tanswerQuestion: (questionId: string, answer: string, score: number, section: AssessmentSection) => {
\t\tset(state => {
\t\t\tconst existingIndex = state.responses.findIndex(r => r.questionId === questionId);
\t\t\tconst newResponse: AssessmentResponse = { questionId, answer, score, section };

\t\t\tlet updatedResponses: AssessmentResponse[];
\t\t\tif (existingIndex >= 0) {
\t\t\t\tupdatedResponses = [...state.responses];
\t\t\t\tupdatedResponses[existingIndex] = newResponse;
\t\t\t} else {
\t\t\t\tupdatedResponses = [...state.responses, newResponse];
\t\t\t}

\t\t\tconst newState = {
\t\t\t\tresponses: updatedResponses,
\t\t\t\tstartTime: state.startTime || new Date(),
\t\t\t};

\t\t\ttry {
\t\t\t\tsessionStorage.setItem('assessmentResponses', JSON.stringify(updatedResponses));
\t\t\t\tsessionStorage.setItem('assessmentStartTime', (newState.startTime as Date).toISOString());
\t\t\t} catch (error) {
\t\t\t\tconsole.warn('Failed to save assessment progress:', error);
\t\t\t}

\t\t\treturn newState;
\t\t});
\t},

\tgoToNextQuestion: () => {
\t\tset(state => {
\t\t\tconst maxIndex = assessmentQuestions.length - 1;
\t\t\tconst nextIndex = Math.min(state.currentQuestionIndex + 1, maxIndex);
\t\t\tconst isCompleted = state.responses.length >= assessmentQuestions.length;

\t\t\ttry {
\t\t\t\tsessionStorage.setItem('currentQuestionIndex', nextIndex.toString());
\t\t\t\tsessionStorage.setItem('isCompleted', isCompleted.toString());
\t\t\t} catch (error) {
\t\t\t\tconsole.warn('Failed to save navigation progress:', error);
\t\t\t}

\t\t\treturn { currentQuestionIndex: nextIndex, isCompleted };
\t\t});
\t},

\tgoToPreviousQuestion: () => {
\t\tset(state => {
\t\t\tconst newIndex = Math.max(state.currentQuestionIndex - 1, 0);
\t\t\ttry {
\t\t\t\tsessionStorage.setItem('currentQuestionIndex', newIndex.toString());
\t\t\t} catch (error) {
\t\t\t\tconsole.warn('Failed to save navigation progress:', error);
\t\t\t}
\t\t\treturn { currentQuestionIndex: newIndex };
\t\t});
\t},

\tgoToQuestion: (index: number) => {
\t\tconst newIndex = Math.max(0, Math.min(index, assessmentQuestions.length - 1));
\t\tset({ currentQuestionIndex: newIndex });
\t\ttry {
\t\t\tsessionStorage.setItem('currentQuestionIndex', newIndex.toString());
\t\t} catch (error) {
\t\t\tconsole.warn('Failed to save navigation progress:', error);
\t\t}
\t},

\tcalculateResults: async () => {
\t\tconst state = get();
\t\tif (!state.userInfo || state.responses.length === 0) return;

\t\t// Calculate section scores
\t\tconst sections: AssessmentSection[] = ['policy', 'training', 'technology'];
\t\tconst sectionScores: SectionScore[] = sections.map(section => {
\t\t\tconst sectionResponses = state.responses.filter(r => r.section === section);
\t\t\tconst score = sectionResponses.reduce((sum, r) => sum + r.score, 0);
\t\t\tconst questionCount = assessmentQuestions.filter(q => q.section === section).length;
\t\t\tconst maxScore = questionCount * 10; // max 10 per question
\t\t\treturn { section, score, maxScore, questionCount };
\t\t});

\t\tconst totalScore = state.responses.reduce((sum, r) => sum + r.score, 0);
\t\tconst maxPossibleScore = assessmentQuestions.length * 10;
\t\tconst riskMapping = getRiskPosture(totalScore);
\t\tconst completionTime = state.startTime
\t\t\t? Math.round((new Date().getTime() - state.startTime.getTime()) / (1000 * 60))
\t\t\t: undefined;

\t\tconst result: AssessmentResult = {
\t\t\tassessmentId: `assessment_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
\t\t\ttimestamp: new Date().toISOString(),
\t\t\tuserInfo: state.userInfo,
\t\t\tresponses: state.responses,
\t\t\tsectionScores,
\t\t\ttotalScore,
\t\t\tmaxPossibleScore,
\t\t\triskPosture: riskMapping.riskPosture,
\t\t\triskPostureLabel: riskMapping.label,
\t\t\triskPostureDescription: riskMapping.description,
\t\t\tcompletionTime,
\t\t};

\t\tset({ result, isCompleted: true });

\t\ttry {
\t\t\tlocalStorage.setItem('assessmentResult', JSON.stringify(result));
\t\t} catch (error) {
\t\t\tconsole.warn('Failed to save result to localStorage:', error);
\t\t}

\t\tsessionStorage.setItem('assessmentResult', JSON.stringify(result));

\t\t// Auto-submit
\t\tawait get().submitAssessment();
\t},

\tsubmitAssessment: async () => {
\t\tconst state = get();
\t\tif (!state.result || !state.userInfo || state.isSubmitting || state.isSubmitted) return false;

\t\tset({ isSubmitting: true, submitError: null });

\t\ttry {
\t\t\tconst submission: AssessmentSubmission = {
\t\t\t\tassessmentId: state.result.assessmentId,
\t\t\t\tuserInfo: state.userInfo,
\t\t\t\tresponses: state.result.responses.map(r => ({
\t\t\t\t\tquestionId: r.questionId,
\t\t\t\t\tanswer: r.answer,
\t\t\t\t\tscore: r.score,
\t\t\t\t\tsection: r.section,
\t\t\t\t})),
\t\t\t\tsectionScores: state.result.sectionScores.map(s => ({
\t\t\t\t\tsection: s.section,
\t\t\t\t\tscore: s.score,
\t\t\t\t\tmaxScore: s.maxScore,
\t\t\t\t\tquestionCount: s.questionCount,
\t\t\t\t})),
\t\t\t\ttotalScore: state.result.totalScore,
\t\t\t\triskPosture: state.result.riskPosture,
\t\t\t};

\t\t\tconst response = await apiClient.submitAssessment(submission);

\t\t\tif (response.error) {
\t\t\t\tset({ isSubmitting: false, submitError: getErrorMessage(response), isSubmitted: false });
\t\t\t\treturn false;
\t\t\t}

\t\t\tset({ isSubmitting: false, submitError: null, isSubmitted: true });
\t\t\tsessionStorage.removeItem('assessmentResult');
\t\t\tsessionStorage.removeItem('assessmentResponses');
\t\t\tsessionStorage.removeItem('assessmentStartTime');
\t\t\treturn true;
\t\t} catch (error) {
\t\t\tconsole.error('Submission error:', error);
\t\t\tset({
\t\t\t\tisSubmitting: false,
\t\t\t\tsubmitError: 'An unexpected error occurred. Your results are saved locally.',
\t\t\t\tisSubmitted: false,
\t\t\t});
\t\t\treturn false;
\t\t}
\t},

\tclearSubmissionError: () => set({ submitError: null }),

\tresetAssessment: () => {
\t\tset({
\t\t\tcurrentQuestionIndex: 0,
\t\t\tresponses: [],
\t\t\tisCompleted: false,
\t\t\tstartTime: null,
\t\t\tresult: null,
\t\t\tisSubmitting: false,
\t\t\tsubmitError: null,
\t\t\tisSubmitted: false,
\t\t});
\t\ttry {
\t\t\tsessionStorage.removeItem('assessmentResult');
\t\t\tsessionStorage.removeItem('userInfo');
\t\t\tsessionStorage.removeItem('assessmentResponses');
\t\t\tsessionStorage.removeItem('currentQuestionIndex');
\t\t\tsessionStorage.removeItem('isCompleted');
\t\t\tsessionStorage.removeItem('assessmentStartTime');
\t\t} catch (error) {
\t\t\tconsole.warn('Failed to clear session storage:', error);
\t\t}
\t},

\t// Computed values
\tgetProgress: () => {
\t\tconst state = get();
\t\treturn (state.responses.length / assessmentQuestions.length) * 100;
\t},

\tgetCurrentQuestion: () => {
\t\tconst state = get();
\t\treturn assessmentQuestions[state.currentQuestionIndex] || null;
\t},

\tgetResponseForQuestion: (questionId: string) => {
\t\tconst state = get();
\t\treturn state.responses.find(r => r.questionId === questionId) || null;
\t},
}));

// Restore state from storage on load
const initializeFromStorage = () => {
\ttry {
\t\tconst state = useAssessmentStore.getState();

\t\tconst userInfo = sessionStorage.getItem('userInfo');
\t\tif (userInfo) state.setUserInfo(JSON.parse(userInfo));

\t\tconst savedResult = localStorage.getItem('assessmentResult');
\t\tif (savedResult) {
\t\t\tuseAssessmentStore.setState({ result: JSON.parse(savedResult) });
\t\t}

\t\tconst responses = sessionStorage.getItem('assessmentResponses');
\t\tconst currentQuestionIndex = sessionStorage.getItem('currentQuestionIndex');
\t\tconst isCompleted = sessionStorage.getItem('isCompleted');
\t\tconst startTime = sessionStorage.getItem('assessmentStartTime');

\t\tif (responses || currentQuestionIndex || isCompleted || startTime) {
\t\t\tuseAssessmentStore.setState({
\t\t\t\tresponses: responses ? JSON.parse(responses) : [],
\t\t\t\tcurrentQuestionIndex: currentQuestionIndex ? parseInt(currentQuestionIndex) : 0,
\t\t\t\tisCompleted: isCompleted === 'true',
\t\t\t\tstartTime: startTime ? new Date(startTime) : null,
\t\t\t});
\t\t}
\t} catch (error) {
\t\tconsole.warn('Failed to initialize from storage:', error);
\t}
};

if (typeof window !== 'undefined') {
\tif (document.readyState === 'loading') {
\t\tdocument.addEventListener('DOMContentLoaded', initializeFromStorage);
\t} else {
\t\tinitializeFromStorage();
\t}
}
""")


# ═══════════════════════════════════════════════════════════════
# 2. AssessmentPage.tsx
# ═══════════════════════════════════════════════════════════════
print("2. Writing AssessmentPage.tsx...")
write_file("src/pages/AssessmentPage.tsx", """\
import React, { useEffect, useLayoutEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Layout } from '../components/layout';
import { Card, Button, ProgressBar } from '../components/ui';
import { useAssessmentStore } from '../hooks/useAssessmentStore';
import { sectionLabels, assessmentQuestions } from '../config/assessmentData';
import { Icon } from '../components/ui/Icon';
import type { AssessmentQuestion } from '../types';

export const AssessmentPage: React.FC = () => {
\tconst navigate = useNavigate();
\tconst {
\t\tuserInfo,
\t\tcurrentQuestionIndex,
\t\tresponses,
\t\tisCompleted,
\t\tgetCurrentQuestion,
\t\tgetResponseForQuestion,
\t\tgetProgress,
\t\tanswerQuestion,
\t\tgoToNextQuestion,
\t\tgoToPreviousQuestion,
\t\tcalculateResults,
\t} = useAssessmentStore();

\tconst questionSet = assessmentQuestions;
\tconst currentQuestion = getCurrentQuestion();
\tconst progress = getProgress();
\tconst currentResponse = currentQuestion ? getResponseForQuestion(currentQuestion.id) : null;

\tconst shuffleQuestions = (questions: AssessmentQuestion['options']) => {
\t\tconst copy = [...questions];
\t\treturn copy.sort(() => Math.random() - 0.5);
\t};

\tconst [currentQuestionOrder, setCurrentQuestionOrder] = React.useState<AssessmentQuestion['options']>([]);

\tuseEffect(() => {
\t\tif (currentQuestion) {
\t\t\tsetCurrentQuestionOrder(shuffleQuestions(currentQuestion.options));
\t\t}
\t}, [currentQuestion]);

\tuseEffect(() => {
\t\tconst handleKeyDown = (event: KeyboardEvent) => {
\t\t\tif (!currentQuestion) return;
\t\t\tif (event.key >= '1' && event.key <= '3') {
\t\t\t\tconst optionIndex = parseInt(event.key) - 1;
\t\t\t\tconst option = currentQuestionOrder[optionIndex];
\t\t\t\tif (option) handleAnswerSelect(option.value, option.score);
\t\t\t} else if (event.key === 'ArrowRight') {
\t\t\t\thandleNext();
\t\t\t} else if (event.key === 'ArrowLeft') {
\t\t\t\thandlePrevious();
\t\t\t} else if (event.key === 'Enter') {
\t\t\t\thandleNext();
\t\t\t}
\t\t};
\t\twindow.addEventListener('keydown', handleKeyDown);
\t\treturn () => window.removeEventListener('keydown', handleKeyDown);
\t}, [currentQuestion, currentQuestionOrder]);

\tconst previousQuestionIndexRef = useRef<number>(currentQuestionIndex);
\tconst lastDirectionRef = useRef<1 | -1>(1);

\tlet direction: 1 | -1 = lastDirectionRef.current;
\tif (currentQuestionIndex !== previousQuestionIndexRef.current) {
\t\tdirection = currentQuestionIndex > previousQuestionIndexRef.current ? 1 : -1;
\t}

\tuseLayoutEffect(() => {
\t\tif (currentQuestionIndex !== previousQuestionIndexRef.current) {
\t\t\tpreviousQuestionIndexRef.current = currentQuestionIndex;
\t\t\tlastDirectionRef.current = direction;
\t\t}
\t}, [currentQuestionIndex, direction]);

\tuseEffect(() => {
\t\tif (!userInfo) {
\t\t\tnavigate('/register');
\t\t\treturn;
\t\t}
\t}, [userInfo, navigate]);

\tif (!userInfo || !currentQuestion) {
\t\treturn (
\t\t\t<Layout title="AI Data Risk Assessment" showNavigation={true}>
\t\t\t\t<div className="flex-1 flex items-center justify-center">
\t\t\t\t\t<div className="text-center">
\t\t\t\t\t\t<div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
\t\t\t\t\t\t<p className="text-gray-300">Loading assessment...</p>
\t\t\t\t\t</div>
\t\t\t\t</div>
\t\t\t</Layout>
\t\t);
\t}

\tconst handleAnswerSelect = (optionValue: string, optionScore: number) => {
\t\tanswerQuestion(currentQuestion.id, optionValue, optionScore, currentQuestion.section);
\t};

\tconst handleNext = () => {
\t\tif (currentQuestionIndex <= questionSet.length - 1) {
\t\t\tgoToNextQuestion();
\t\t}
\t\tif (currentQuestionIndex === questionSet.length - 1 && responses.length === questionSet.length && isCompleted) {
\t\t\tcalculateResults();
\t\t\tnavigate('/results');
\t\t}
\t};

\tconst handlePrevious = () => {
\t\tif (currentQuestionIndex > 0) goToPreviousQuestion();
\t};

\tconst handleExit = () => navigate('/');

\tconst handleGoToQuestion = (index: number) => {
\t\tif (index >= 0 && index < questionSet.length) {
\t\t\tuseAssessmentStore.getState().goToQuestion(index);
\t\t}
\t};

\tconst section = sectionLabels[currentQuestion.section];
\tconst isLastQuestion = currentQuestionIndex === questionSet.length - 1;
\tconst canProceed = currentResponse !== null;

\tconst questionVariants = {
\t\tenter: (navDirection: 1 | -1) => ({ opacity: 0, x: navDirection === 1 ? 20 : -20 }),
\t\tcenter: { opacity: 1, x: 0 },
\t\texit: (navDirection: 1 | -1) => ({ opacity: 0, x: navDirection === 1 ? -20 : 20 }),
\t};

\treturn (
\t\t<Layout title={`Assessment - Question ${currentQuestionIndex + 1} of ${questionSet.length}`} showNavigation={true}>
\t\t\t<div className="flex-1 flex flex-col gap-12">
\t\t\t\t{/* Progress Header */}
\t\t\t\t<div className="bg-gray-200 pt-2 pb-8 px-4 sm:px-6 lg:px-8">
\t\t\t\t\t<div className="max-w-4xl mx-auto">
\t\t\t\t\t\t<ProgressBar
\t\t\t\t\t\t\tcurrentQuestionIndex={currentQuestionIndex}
\t\t\t\t\t\t\tquestionCount={questionSet.length}
\t\t\t\t\t\t\tresponses={responses}
\t\t\t\t\t\t\tprogress={progress}
\t\t\t\t\t\t\tsize="lg"
\t\t\t\t\t\t\tcolor={section.color}
\t\t\t\t\t\t\thandleGoToQuestion={handleGoToQuestion}
\t\t\t\t\t\t/>
\t\t\t\t\t</div>
\t\t\t\t</div>

\t\t\t\t{/* Question Content */}
\t\t\t\t<div className="flex-1 flex items-center justify-center px-4 sm:px-6 lg:px-8">
\t\t\t\t\t<div className="w-full max-w-4xl">
\t\t\t\t\t\t<AnimatePresence mode="wait" custom={direction}>
\t\t\t\t\t\t\t<motion.div
\t\t\t\t\t\t\t\tkey={currentQuestion.id}
\t\t\t\t\t\t\t\tcustom={direction}
\t\t\t\t\t\t\t\tvariants={questionVariants}
\t\t\t\t\t\t\t\tinitial="enter"
\t\t\t\t\t\t\t\tanimate="center"
\t\t\t\t\t\t\t\texit="exit"
\t\t\t\t\t\t\t\ttransition={{ duration: 0.3 }}>
\t\t\t\t\t\t\t\t<Card className="p-8">
\t\t\t\t\t\t\t\t\t<div className="flex justify-between items-center mb-6">
\t\t\t\t\t\t\t\t\t\t<div className={`font-bold text-${section.color}-600 text-lg`}>{section.name}</div>
\t\t\t\t\t\t\t\t\t\t<span className="font-semibold">
\t\t\t\t\t\t\t\t\t\t\tQuestion {currentQuestionIndex + 1} / {questionSet.length}
\t\t\t\t\t\t\t\t\t\t</span>
\t\t\t\t\t\t\t\t\t</div>
\t\t\t\t\t\t\t\t\t<div className="mb-4">
\t\t\t\t\t\t\t\t\t\t<h2 className="text-2xl font-bold mb-2">{currentQuestion.text}</h2>
\t\t\t\t\t\t\t\t\t\t<p className="text-gray-700">Select the option that best describes your organization's current state.</p>
\t\t\t\t\t\t\t\t\t</div>
\t\t\t\t\t\t\t\t\t<div className="space-y-4">
\t\t\t\t\t\t\t\t\t\t{currentQuestionOrder.map((option: AssessmentQuestion['options'][0]) => {
\t\t\t\t\t\t\t\t\t\t\tconst isSelected = currentResponse?.answer === option.value;
\t\t\t\t\t\t\t\t\t\t\treturn (
\t\t\t\t\t\t\t\t\t\t\t\t<motion.button
\t\t\t\t\t\t\t\t\t\t\t\t\tkey={option.value}
\t\t\t\t\t\t\t\t\t\t\t\t\twhileHover={{ scale: 1.01 }}
\t\t\t\t\t\t\t\t\t\t\t\t\twhileTap={{ scale: 0.99 }}
\t\t\t\t\t\t\t\t\t\t\t\t\tonClick={() => handleAnswerSelect(option.value, option.score)}
\t\t\t\t\t\t\t\t\t\t\t\t\tclassName={[
\t\t\t\t\t\t\t\t\t\t\t\t\t\t'w-full text-left p-5 rounded-lg border-2 transition-all duration-200 will-change-transform',
\t\t\t\t\t\t\t\t\t\t\t\t\t\tisSelected
\t\t\t\t\t\t\t\t\t\t\t\t\t\t\t? `border-${section.color}-600 bg-${section.color}-500/10`
\t\t\t\t\t\t\t\t\t\t\t\t\t\t\t: 'border-gray-700 bg-gray-100 hover:border-gray-800 hover:bg-gray-300',
\t\t\t\t\t\t\t\t\t\t\t\t\t].join(' ')}>
\t\t\t\t\t\t\t\t\t\t\t\t\t<div className="flex items-center gap-4">
\t\t\t\t\t\t\t\t\t\t\t\t\t\t<div
\t\t\t\t\t\t\t\t\t\t\t\t\t\t\tclassName={[
\t\t\t\t\t\t\t\t\t\t\t\t\t\t\t\t'flex items-center justify-center w-8 h-8 rounded-full border-2',
\t\t\t\t\t\t\t\t\t\t\t\t\t\t\t\tisSelected ? `border-4 border-${section.color}-500 bg-${section.color}-500` : 'border-gray-500',
\t\t\t\t\t\t\t\t\t\t\t\t\t\t\t].join(' ')}>
\t\t\t\t\t\t\t\t\t\t\t\t\t\t\t{isSelected ? <Icon iconName="CheckCircleFill" className="text-white w-7 h-7" /> : ''}
\t\t\t\t\t\t\t\t\t\t\t\t\t\t</div>
\t\t\t\t\t\t\t\t\t\t\t\t\t\t<div className="flex-1">
\t\t\t\t\t\t\t\t\t\t\t\t\t\t\t<div className="leading-relaxed font-semibold">{option.text}</div>
\t\t\t\t\t\t\t\t\t\t\t\t\t\t</div>
\t\t\t\t\t\t\t\t\t\t\t\t\t</div>
\t\t\t\t\t\t\t\t\t\t\t\t</motion.button>
\t\t\t\t\t\t\t\t\t\t\t);
\t\t\t\t\t\t\t\t\t\t})}
\t\t\t\t\t\t\t\t\t</div>
\t\t\t\t\t\t\t\t</Card>
\t\t\t\t\t\t\t</motion.div>
\t\t\t\t\t\t</AnimatePresence>
\t\t\t\t\t</div>
\t\t\t\t</div>

\t\t\t\t<div className="px-4 sm:px-6 lg:px-8">
\t\t\t\t\t<div className="max-w-6xl mx-auto">
\t\t\t\t\t\t<p className="text-center text-sm text-gray-600">
\t\t\t\t\t\t\tTip: You can use the number keys (1-3) to select an answer and the arrow keys to navigate between questions.
\t\t\t\t\t\t</p>
\t\t\t\t\t</div>
\t\t\t\t</div>

\t\t\t\t{/* Navigation Footer */}
\t\t\t\t<div className="bg-gray-200 py-4 px-4 sm:px-6 lg:px-8">
\t\t\t\t\t<div className="max-w-4xl mx-auto flex items-center justify-between">
\t\t\t\t\t\t<Button variant="secondary" onClick={handlePrevious} disabled={currentQuestionIndex === 0}>
\t\t\t\t\t\t\tPrevious
\t\t\t\t\t\t\t<Icon iconName="ArrowLeft" className="w-5 h-5 mr-2" />
\t\t\t\t\t\t</Button>
\t\t\t\t\t\t<Button variant={'outline-red'} onClick={handleExit}>
\t\t\t\t\t\t\tExit Assessment
\t\t\t\t\t\t</Button>
\t\t\t\t\t\t<Button onClick={handleNext} disabled={!canProceed}>
\t\t\t\t\t\t\t{isLastQuestion ? (
\t\t\t\t\t\t\t\t<>
\t\t\t\t\t\t\t\t\tComplete Assessment
\t\t\t\t\t\t\t\t\t<Icon iconName="CheckCircleFill" />
\t\t\t\t\t\t\t\t</>
\t\t\t\t\t\t\t) : (
\t\t\t\t\t\t\t\t<>
\t\t\t\t\t\t\t\t\t<Icon iconName="ArrowRight" className="w-5 h-5 mr-2" />
\t\t\t\t\t\t\t\t\tNext Question
\t\t\t\t\t\t\t\t</>
\t\t\t\t\t\t\t)}
\t\t\t\t\t\t</Button>
\t\t\t\t\t</div>
\t\t\t\t</div>
\t\t\t</div>
\t\t</Layout>
\t);
};
""")


# ═══════════════════════════════════════════════════════════════
# 3. ResultsPage.tsx
# ═══════════════════════════════════════════════════════════════
print("3. Writing ResultsPage.tsx...")
write_file("src/pages/ResultsPage.tsx", """\
import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Layout } from '../components/layout';
import { Card, Button, Icon } from '../components/ui';
import { useAssessmentStore } from '../hooks/useAssessmentStore';
import { sectionLabels } from '../config/assessmentData';
import { sanitizeUserInfo } from '../utils/sanitization';

export const ResultsPage: React.FC = () => {
\tconst navigate = useNavigate();

\tconst {
\t\tresult,
\t\tuserInfo,
\t\tresetAssessment,
\t\tisSubmitting,
\t\tsubmitError,
\t\tisSubmitted,
\t\tsubmitAssessment,
\t\tclearSubmissionError,
\t} = useAssessmentStore();

\tconst sanitizedUserInfo = userInfo ? sanitizeUserInfo(userInfo) : null;

\tuseEffect(() => {
\t\tif (!result || !userInfo) {
\t\t\tnavigate('/');
\t\t}
\t}, [result, userInfo, navigate]);

\tif (!result || !userInfo) {
\t\treturn (
\t\t\t<Layout title="Assessment Results" showNavigation={true} showFooter={true}>
\t\t\t\t<div className="flex-1 flex items-center justify-center">
\t\t\t\t\t<div className="text-center">
\t\t\t\t\t\t<div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
\t\t\t\t\t\t<p className="text-gray-700">Loading results...</p>
\t\t\t\t\t</div>
\t\t\t\t</div>
\t\t\t</Layout>
\t\t);
\t}

\tconst handleStartNew = () => {
\t\tresetAssessment();
\t\tnavigate('/');
\t};

\tconst handleRetrySubmission = async () => {
\t\tclearSubmissionError();
\t\tawait submitAssessment();
\t};

\tconst handleDownloadResults = () => {
\t\tconst dataStr = JSON.stringify(result, null, 2);
\t\tconst dataBlob = new Blob([dataStr], { type: 'application/json' });
\t\tconst url = URL.createObjectURL(dataBlob);
\t\tconst link = document.createElement('a');
\t\tlink.href = url;
\t\tlink.download = `ai-risk-assessment-${new Date().toISOString().split('T')[0]}.json`;
\t\tlink.click();
\t\tURL.revokeObjectURL(url);
\t};

\tconst getRiskColor = (riskPosture: string) => {
\t\tswitch (riskPosture) {
\t\t\tcase 'High': return 'red';
\t\t\tcase 'Medium': return 'yellow';
\t\t\tcase 'Low': return 'green';
\t\t\tdefault: return 'gray';
\t\t}
\t};

\tconst getRiskIcon = (riskPosture: string) => {
\t\tswitch (riskPosture) {
\t\t\tcase 'High': return 'XSquareFill' as const;
\t\t\tcase 'Medium': return 'ExclamationSquareFill' as const;
\t\t\tcase 'Low': return 'CheckSquareFill' as const;
\t\t\tdefault: return 'DashSquareFill' as const;
\t\t}
\t};

\tconst riskColor = getRiskColor(result.riskPosture);
\tconst riskIcon = getRiskIcon(result.riskPosture);

\treturn (
\t\t<Layout title="Assessment Results" showNavigation={true} showFooter={true}>
\t\t\t<div className="flex-1 overflow-y-auto">
\t\t\t\t{/* Header Section */}
\t\t\t\t<section className="bg-gray-200 py-12 px-4 sm:px-6 lg:px-8">
\t\t\t\t\t<div className="max-w-6xl mx-auto">
\t\t\t\t\t\t<motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="text-center">
\t\t\t\t\t\t\t<h1 className="text-3xl md:text-5xl mb-4">Your AI Data Risk Posture<br />Assessment Results</h1>
\t\t\t\t\t\t\t<div className="flex items-center justify-center gap-4">
\t\t\t\t\t\t\t\t<span className="text-xl font-semibold">Completed on {new Date(result.timestamp).toLocaleDateString()}</span>
\t\t\t\t\t\t\t</div>
\t\t\t\t\t\t</motion.div>
\t\t\t\t\t</div>
\t\t\t\t</section>

\t\t\t\t{/* Submission Status */}
\t\t\t\t<section className="px-4 sm:px-6 lg:px-8 -mt-12 -mb-12">
\t\t\t\t\t<div className="max-w-6xl mx-auto">
\t\t\t\t\t\t<motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.2 }}>
\t\t\t\t\t\t\t{isSubmitting && (
\t\t\t\t\t\t\t\t<Card className="p-4 bg-blue-100 border-blue-600">
\t\t\t\t\t\t\t\t\t<div className="flex items-center">
\t\t\t\t\t\t\t\t\t\t<div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-700 mr-3"></div>
\t\t\t\t\t\t\t\t\t\t<span className="text-blue-700">Submitting your assessment results...</span>
\t\t\t\t\t\t\t\t\t</div>
\t\t\t\t\t\t\t\t</Card>
\t\t\t\t\t\t\t)}
\t\t\t\t\t\t\t{isSubmitted && !submitError && (
\t\t\t\t\t\t\t\t<Card className="p-4 bg-green-100 border-green-600">
\t\t\t\t\t\t\t\t\t<div className="flex items-center">
\t\t\t\t\t\t\t\t\t\t<Icon iconName="CheckCircle" className="h-5 w-5 text-green-700 mr-3" />
\t\t\t\t\t\t\t\t\t\t<span className="text-green-700">Assessment successfully submitted and saved!</span>
\t\t\t\t\t\t\t\t\t</div>
\t\t\t\t\t\t\t\t</Card>
\t\t\t\t\t\t\t)}
\t\t\t\t\t\t\t{submitError && (
\t\t\t\t\t\t\t\t<Card className="p-4 bg-red-100 border-red-600">
\t\t\t\t\t\t\t\t\t<div className="flex items-center justify-between">
\t\t\t\t\t\t\t\t\t\t<div className="flex items-center">
\t\t\t\t\t\t\t\t\t\t\t<Icon iconName="XOctagonFill" className="h-10 w-10 text-red-700 mr-4" />
\t\t\t\t\t\t\t\t\t\t\t<div>
\t\t\t\t\t\t\t\t\t\t\t\t<div className="text-red-700 font-semibold">Submission Failed</div>
\t\t\t\t\t\t\t\t\t\t\t\t<div className="text-red-700 text-sm">{submitError}</div>
\t\t\t\t\t\t\t\t\t\t\t</div>
\t\t\t\t\t\t\t\t\t\t</div>
\t\t\t\t\t\t\t\t\t\t<Button onClick={handleRetrySubmission} variant="secondary" className="ml-4 bg-red-700 hover:bg-red-600 border-red-600" disabled={isSubmitting}>
\t\t\t\t\t\t\t\t\t\t\tRetry
\t\t\t\t\t\t\t\t\t\t</Button>
\t\t\t\t\t\t\t\t\t</div>
\t\t\t\t\t\t\t\t</Card>
\t\t\t\t\t\t\t)}
\t\t\t\t\t\t</motion.div>
\t\t\t\t\t</div>
\t\t\t\t</section>

\t\t\t\t{/* Main Content */}
\t\t\t\t<section className="py-24 px-4 sm:px-6 lg:px-8">
\t\t\t\t\t<div className="max-w-6xl mx-auto">
\t\t\t\t\t\t<div className="grid lg:grid-cols-2 gap-8">
\t\t\t\t\t\t\t{/* Risk Posture */}
\t\t\t\t\t\t\t<motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6, delay: 0.2 }}>
\t\t\t\t\t\t\t\t<Card className="p-6 h-full flex flex-col gap-5">
\t\t\t\t\t\t\t\t\t<h2 className="text-xl font-bold m-0">Risk Posture</h2>
\t\t\t\t\t\t\t\t\t<div className={`flex items-center px-6 py-4 bg-${riskColor}-50 border border-${riskColor}-500 rounded-lg`}>
\t\t\t\t\t\t\t\t\t\t<Icon iconName={riskIcon} className={`w-12 h-12 mr-4 text-${riskColor}-700`} />
\t\t\t\t\t\t\t\t\t\t<div>
\t\t\t\t\t\t\t\t\t\t\t<div className={`text-2xl font-bold text-${riskColor}-700`}>
\t\t\t\t\t\t\t\t\t\t\t\t{result.riskPosture} Risk - {result.riskPostureLabel}
\t\t\t\t\t\t\t\t\t\t\t</div>
\t\t\t\t\t\t\t\t\t\t\t<div className="text-sm text-gray-700 mt-1">Total Score: {result.totalScore} / {result.maxPossibleScore}</div>
\t\t\t\t\t\t\t\t\t\t</div>
\t\t\t\t\t\t\t\t\t</div>
\t\t\t\t\t\t\t\t\t<p className="text-gray-700">{result.riskPostureDescription}</p>
\t\t\t\t\t\t\t\t</Card>
\t\t\t\t\t\t\t</motion.div>

\t\t\t\t\t\t\t{/* Section Breakdown */}
\t\t\t\t\t\t\t<motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6, delay: 0.4 }}>
\t\t\t\t\t\t\t\t<Card className="p-6 h-full flex flex-col gap-5">
\t\t\t\t\t\t\t\t\t<h2 className="text-xl font-bold m-0">Section Breakdown</h2>
\t\t\t\t\t\t\t\t\t{result.sectionScores.map(score => {
\t\t\t\t\t\t\t\t\t\tconst section = sectionLabels[score.section];
\t\t\t\t\t\t\t\t\t\tconst percentage = Math.round((score.score / score.maxScore) * 100);
\t\t\t\t\t\t\t\t\t\treturn (
\t\t\t\t\t\t\t\t\t\t\t<div key={score.section} className="border border-gray-500 rounded-lg p-3 bg-gray-100">
\t\t\t\t\t\t\t\t\t\t\t\t<div className="flex items-center justify-between mb-1">
\t\t\t\t\t\t\t\t\t\t\t\t\t<div className={`font-bold text-${section.color}-600 text-lg`}>{section.name}</div>
\t\t\t\t\t\t\t\t\t\t\t\t\t<div className="text-sm text-gray-700">{score.score}/{score.maxScore}</div>
\t\t\t\t\t\t\t\t\t\t\t\t</div>
\t\t\t\t\t\t\t\t\t\t\t\t<div className="w-full bg-gray-300 rounded-full h-2">
\t\t\t\t\t\t\t\t\t\t\t\t\t<div
\t\t\t\t\t\t\t\t\t\t\t\t\t\tclassName={`bg-${section.color}-500 h-2 rounded-full transition-all duration-500`}
\t\t\t\t\t\t\t\t\t\t\t\t\t\tstyle={{ width: `${percentage}%` }}
\t\t\t\t\t\t\t\t\t\t\t\t\t/>
\t\t\t\t\t\t\t\t\t\t\t\t</div>
\t\t\t\t\t\t\t\t\t\t\t\t<div className="text-xs text-gray-600 mt-1">{section.description}</div>
\t\t\t\t\t\t\t\t\t\t\t</div>
\t\t\t\t\t\t\t\t\t\t);
\t\t\t\t\t\t\t\t\t})}
\t\t\t\t\t\t\t\t</Card>
\t\t\t\t\t\t\t</motion.div>
\t\t\t\t\t\t</div>

\t\t\t\t\t\t{/* Assessment Context */}
\t\t\t\t\t\t<motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.6 }} className="mt-8">
\t\t\t\t\t\t\t<Card className="p-6">
\t\t\t\t\t\t\t\t<h2 className="text-xl font-bold mb-4">Assessment Context</h2>
\t\t\t\t\t\t\t\t<div className="grid md:grid-cols-3 gap-6">
\t\t\t\t\t\t\t\t\t<div>
\t\t\t\t\t\t\t\t\t\t<h3 className="text-sm uppercase font-bold mb-2">Participant Information</h3>
\t\t\t\t\t\t\t\t\t\t<div className="space-y-1 text-sm text-gray-700">
\t\t\t\t\t\t\t\t\t\t\t<div><span className="font-bold">Name:</span> {sanitizedUserInfo?.name || 'N/A'}</div>
\t\t\t\t\t\t\t\t\t\t\t<div><span className="font-bold">Title:</span> {sanitizedUserInfo?.title || 'N/A'}</div>
\t\t\t\t\t\t\t\t\t\t\t<div><span className="font-bold">Email:</span> {sanitizedUserInfo?.email || 'N/A'}</div>
\t\t\t\t\t\t\t\t\t\t</div>
\t\t\t\t\t\t\t\t\t</div>
\t\t\t\t\t\t\t\t\t<div>
\t\t\t\t\t\t\t\t\t\t<h3 className="text-sm uppercase font-bold mb-2">Organization Details</h3>
\t\t\t\t\t\t\t\t\t\t<div className="space-y-1 text-sm text-gray-700">
\t\t\t\t\t\t\t\t\t\t\t<div><span className="font-bold">Industry:</span> {sanitizedUserInfo?.industry || 'N/A'}</div>
\t\t\t\t\t\t\t\t\t\t\t<div><span className="font-bold">Region:</span> {sanitizedUserInfo?.region || 'N/A'}</div>
\t\t\t\t\t\t\t\t\t\t\t<div><span className="font-bold">Company Size:</span> {sanitizedUserInfo?.companySize || 'N/A'}</div>
\t\t\t\t\t\t\t\t\t\t</div>
\t\t\t\t\t\t\t\t\t</div>
\t\t\t\t\t\t\t\t\t<div>
\t\t\t\t\t\t\t\t\t\t<h3 className="text-sm uppercase font-bold mb-2">Assessment Details</h3>
\t\t\t\t\t\t\t\t\t\t<div className="space-y-1 text-sm text-gray-700">
\t\t\t\t\t\t\t\t\t\t\t<div><span className="font-bold">Questions:</span> {result.responses.length}</div>
\t\t\t\t\t\t\t\t\t\t\t<div><span className="font-bold">Completed:</span> {new Date(result.timestamp).toLocaleString()}</div>
\t\t\t\t\t\t\t\t\t\t\t{!!result.completionTime && (
\t\t\t\t\t\t\t\t\t\t\t\t<div><span className="font-bold">Duration:</span> {result.completionTime} minutes</div>
\t\t\t\t\t\t\t\t\t\t\t)}
\t\t\t\t\t\t\t\t\t\t</div>
\t\t\t\t\t\t\t\t\t</div>
\t\t\t\t\t\t\t\t</div>
\t\t\t\t\t\t\t</Card>
\t\t\t\t\t\t</motion.div>

\t\t\t\t\t\t{/* Action Buttons */}
\t\t\t\t\t\t<motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.8 }} className="mt-8 text-center">
\t\t\t\t\t\t\t<div className="flex flex-col sm:flex-row gap-4 justify-center">
\t\t\t\t\t\t\t\t<Button onClick={handleDownloadResults} variant="secondary" size="lg">
\t\t\t\t\t\t\t\t\t<Icon iconName="Download" size={20} />
\t\t\t\t\t\t\t\t\tDownload Results
\t\t\t\t\t\t\t\t</Button>
\t\t\t\t\t\t\t\t<Button onClick={handleStartNew} size="lg">
\t\t\t\t\t\t\t\t\t<Icon iconName="ArrowClockwise" size={20} />
\t\t\t\t\t\t\t\t\tTake New Assessment
\t\t\t\t\t\t\t\t</Button>
\t\t\t\t\t\t\t</div>
\t\t\t\t\t\t\t<p className="text-gray-700 text-sm mt-4 max-w-2xl mx-auto italic">
\t\t\t\t\t\t\t\tThese results provide insight into your organization's AI data risk posture. Consider using this assessment regularly to track improvements.
\t\t\t\t\t\t\t</p>
\t\t\t\t\t\t</motion.div>
\t\t\t\t\t</div>
\t\t\t\t</section>
\t\t\t</div>
\t\t</Layout>
\t);
};
""")


# ═══════════════════════════════════════════════════════════════
# 4. LandingPage.tsx
# ═══════════════════════════════════════════════════════════════
print("4. Writing LandingPage.tsx...")
write_file("src/pages/LandingPage.tsx", """\
import React from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Layout } from '../components/layout';
import { Card, Button, Icon } from '../components/ui';

export const LandingPage: React.FC = () => {
\tconst navigate = useNavigate();

\tconst handleStartAssessment = () => {
\t\tnavigate('/register');
\t};

\treturn (
\t\t<Layout title="AI Data Risk Posture Assessment" showNavigation={true}>
\t\t\t<div className="flex flex-col flex-1 relative overflow-hidden gap-24">
\t\t\t\t<section className="bg-gray-200 py-24 flex items-center gap-4">
\t\t\t\t\t<div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center flex flex-col items-center">
\t\t\t\t\t\t<motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
\t\t\t\t\t\t\t<h1 className="mb-6 text-3xl md:text-5xl">AI Data Risk Posture Assessment</h1>
\t\t\t\t\t\t\t<p className="text-xl max-w-3xl mx-auto mb-8">
\t\t\t\t\t\t\t\tEvaluate your organization's readiness to manage AI-related data risks across Policy, Training, and Technology.
\t\t\t\t\t\t\t</p>
\t\t\t\t\t\t</motion.div>
\t\t\t\t\t\t<motion.div
\t\t\t\t\t\t\tinitial={{ opacity: 0, scale: 0.8 }}
\t\t\t\t\t\t\tanimate={{ opacity: 1, scale: 1 }}
\t\t\t\t\t\t\ttransition={{ duration: 0.6, delay: 0.2 }}
\t\t\t\t\t\t\tclassName="flex flex-col space-y-3 items-center p-4 border border-gray-600 bg-white/50 rounded-lg">
\t\t\t\t\t\t\t<h5 className="font-medium m-0">Assessment Sections</h5>
\t\t\t\t\t\t\t<ul className="flex space-x-4">
\t\t\t\t\t\t\t\t<li className="flex items-center">
\t\t\t\t\t\t\t\t\t<span className="bg-blue-700 rounded-md text-white font-semibold py-1 px-3">Policy</span>
\t\t\t\t\t\t\t\t</li>
\t\t\t\t\t\t\t\t<li className="flex items-center">
\t\t\t\t\t\t\t\t\t<span className="bg-green-700 rounded-md text-white font-semibold py-1 px-3">Training</span>
\t\t\t\t\t\t\t\t</li>
\t\t\t\t\t\t\t\t<li className="flex items-center">
\t\t\t\t\t\t\t\t\t<span className="bg-purple-700 rounded-md text-white font-semibold py-1 px-3">Technology</span>
\t\t\t\t\t\t\t\t</li>
\t\t\t\t\t\t\t</ul>
\t\t\t\t\t\t</motion.div>
\t\t\t\t\t</div>
\t\t\t\t</section>

\t\t\t\t{/* Assessment Card */}
\t\t\t\t<section>
\t\t\t\t\t<div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
\t\t\t\t\t\t<motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.4 }} className="text-center mb-12">
\t\t\t\t\t\t\t<h2>The Assessment</h2>
\t\t\t\t\t\t\t<p className="max-w-2xl mx-auto">A quick evaluation to understand your organization's AI data risk posture.</p>
\t\t\t\t\t\t</motion.div>
\t\t\t\t\t\t<div className="max-w-2xl mx-auto">
\t\t\t\t\t\t\t<motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.6 }}>
\t\t\t\t\t\t\t\t<Card className="p-8 flex flex-col shadow-lg gap-6">
\t\t\t\t\t\t\t\t\t<div className="flex items-center">
\t\t\t\t\t\t\t\t\t\t<Icon iconName="ClipboardData" className="h-12 w-12 text-primary-600 mr-4" />
\t\t\t\t\t\t\t\t\t\t<div>
\t\t\t\t\t\t\t\t\t\t\t<h3 className="text-2xl mb-0 leading-tight">AI Data Risk Assessment</h3>
\t\t\t\t\t\t\t\t\t\t\t<p>10 Questions &bull; 5-10 Minutes</p>
\t\t\t\t\t\t\t\t\t\t</div>
\t\t\t\t\t\t\t\t\t</div>
\t\t\t\t\t\t\t\t\t<p className="m-0">
\t\t\t\t\t\t\t\t\t\tEvaluate your organization's AI data risk posture across policy governance, workforce training, and technology controls.
\t\t\t\t\t\t\t\t\t\tReceive an instant risk rating based on your responses.
\t\t\t\t\t\t\t\t\t</p>
\t\t\t\t\t\t\t\t\t<div className="flex flex-col gap-2">
\t\t\t\t\t\t\t\t\t\t<div className="flex items-center text-sm">
\t\t\t\t\t\t\t\t\t\t\t<span className="w-3 h-3 bg-blue-500 rounded-full mr-3"></span>3 questions on Policy
\t\t\t\t\t\t\t\t\t\t</div>
\t\t\t\t\t\t\t\t\t\t<div className="flex items-center text-sm">
\t\t\t\t\t\t\t\t\t\t\t<span className="w-3 h-3 bg-green-500 rounded-full mr-3"></span>3 questions on Training
\t\t\t\t\t\t\t\t\t\t</div>
\t\t\t\t\t\t\t\t\t\t<div className="flex items-center text-sm">
\t\t\t\t\t\t\t\t\t\t\t<span className="w-3 h-3 bg-purple-500 rounded-full mr-3"></span>4 questions on Technology
\t\t\t\t\t\t\t\t\t\t</div>
\t\t\t\t\t\t\t\t\t</div>
\t\t\t\t\t\t\t\t\t<Button onClick={handleStartAssessment} className="self-center" size="lg">
\t\t\t\t\t\t\t\t\t\tStart Assessment
\t\t\t\t\t\t\t\t\t</Button>
\t\t\t\t\t\t\t\t</Card>
\t\t\t\t\t\t\t</motion.div>
\t\t\t\t\t\t</div>
\t\t\t\t\t</div>
\t\t\t\t</section>

\t\t\t\t{/* Risk Posture Levels */}
\t\t\t\t<section className="bg-gray-200 py-24 px-4">
\t\t\t\t\t<div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
\t\t\t\t\t\t<motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.8 }} className="text-center mb-12">
\t\t\t\t\t\t\t<h2 className="mb-4">Risk Posture Levels</h2>
\t\t\t\t\t\t\t<p className="max-w-3xl mx-auto">Your total score determines your organization's AI data risk posture level.</p>
\t\t\t\t\t\t</motion.div>

\t\t\t\t\t\t<div className="grid md:grid-cols-3 gap-8">
\t\t\t\t\t\t\t<motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 1.0 }} className="text-center">
\t\t\t\t\t\t\t\t<div className="bg-red-500/20 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
\t\t\t\t\t\t\t\t\t<Icon iconName="XSquareFill" className="h-10 w-10 text-red-600" />
\t\t\t\t\t\t\t\t</div>
\t\t\t\t\t\t\t\t<h3 className="text-xl font-bold text-red-700 mb-2">High Risk - Exposed</h3>
\t\t\t\t\t\t\t\t<p className="text-sm">Score 80-100. AI governance is in the early stages with limited visibility into AI data risk.</p>
\t\t\t\t\t\t\t</motion.div>

\t\t\t\t\t\t\t<motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 1.2 }} className="text-center">
\t\t\t\t\t\t\t\t<div className="bg-yellow-500/20 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
\t\t\t\t\t\t\t\t\t<Icon iconName="ExclamationSquareFill" className="h-10 w-10 text-yellow-600" />
\t\t\t\t\t\t\t\t</div>
\t\t\t\t\t\t\t\t<h3 className="text-xl font-bold text-yellow-700 mb-2">Medium Risk - Inconsistent</h3>
\t\t\t\t\t\t\t\t<p className="text-sm">Score 40-79. Some AI data risk controls in place, but gaps exist.</p>
\t\t\t\t\t\t\t</motion.div>

\t\t\t\t\t\t\t<motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 1.4 }} className="text-center">
\t\t\t\t\t\t\t\t<div className="bg-green-500/20 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
\t\t\t\t\t\t\t\t\t<Icon iconName="CheckSquareFill" className="h-10 w-10 text-green-600" />
\t\t\t\t\t\t\t\t</div>
\t\t\t\t\t\t\t\t<h3 className="text-xl font-bold text-green-700 mb-2">Low Risk - Optimized</h3>
\t\t\t\t\t\t\t\t<p className="text-sm">Score 10-39. Mature framework with strong visibility and control over AI data risks.</p>
\t\t\t\t\t\t\t</motion.div>
\t\t\t\t\t\t</div>
\t\t\t\t\t</div>
\t\t\t\t</section>
\t\t\t</div>
\t\t</Layout>
\t);
};
""")


# ═══════════════════════════════════════════════════════════════
# 5. RegistrationPage.tsx
# ═══════════════════════════════════════════════════════════════
print("5. Writing RegistrationPage.tsx...")
write_file("src/pages/RegistrationPage.tsx", """\
import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Layout } from '../components/layout';
import { Button, Input, Select } from '../components/ui';
import { useAssessmentStore } from '../hooks/useAssessmentStore';
import type { UserInfo } from '../types';

const registrationSchema = z.object({
\tname: z.string().min(2, 'Name must be at least 2 characters'),
\temail: z.string().email('Please enter a valid email address'),
\tindustry: z.string().min(1, 'Please select an industry'),
\tregion: z.string().min(1, 'Please select a region'),
\tcompanySize: z.string().min(1, 'Please select company size'),
\ttitle: z.string().min(2, 'Job title must be at least 2 characters'),
});

type RegistrationForm = z.infer<typeof registrationSchema>;

const industryOptions = [
\t{ value: 'technology', label: 'Technology' },
\t{ value: 'financial-services', label: 'Financial Services' },
\t{ value: 'healthcare', label: 'Healthcare' },
\t{ value: 'government', label: 'Government' },
\t{ value: 'defense', label: 'Defense & Aerospace' },
\t{ value: 'energy', label: 'Energy & Utilities' },
\t{ value: 'manufacturing', label: 'Manufacturing' },
\t{ value: 'telecommunications', label: 'Telecommunications' },
\t{ value: 'education', label: 'Education' },
\t{ value: 'consulting', label: 'Consulting' },
\t{ value: 'retail', label: 'Retail' },
\t{ value: 'transportation', label: 'Transportation' },
\t{ value: 'other', label: 'Other' },
];

const regionOptions = [
\t{ value: 'north-america', label: 'North America' },
\t{ value: 'europe', label: 'Europe' },
\t{ value: 'asia-pacific', label: 'Asia Pacific' },
\t{ value: 'middle-east-africa', label: 'Middle East & Africa' },
\t{ value: 'south-america', label: 'South America' },
\t{ value: 'australia', label: 'Australia & Oceania' },
];

const companySizeOptions = [
\t{ value: 'less-than-50', label: 'Less than 50 employees' },
\t{ value: '50-200', label: '50-200 employees' },
\t{ value: '200-1000', label: '200-1,000 employees' },
\t{ value: '1000-5000', label: '1,000-5,000 employees' },
\t{ value: 'more-than-5000', label: 'More than 5,000 employees' },
];

export const RegistrationPage: React.FC = () => {
\tconst navigate = useNavigate();
\tconst { setUserInfo } = useAssessmentStore();

\tconst {
\t\tregister,
\t\thandleSubmit,
\t\tformState: { errors, isSubmitting },
\t\tsetValue,
\t} = useForm<RegistrationForm>({
\t\tresolver: zodResolver(registrationSchema),
\t});

\tuseEffect(() => {
\t\tconst savedUserInfo = sessionStorage.getItem('userInfo');
\t\tif (savedUserInfo) {
\t\t\ttry {
\t\t\t\tconst userInfo: UserInfo = JSON.parse(savedUserInfo);
\t\t\t\tsetValue('name', userInfo.name);
\t\t\t\tsetValue('email', userInfo.email);
\t\t\t\tsetValue('industry', userInfo.industry);
\t\t\t\tsetValue('region', userInfo.region);
\t\t\t\tsetValue('companySize', userInfo.companySize);
\t\t\t\tsetValue('title', userInfo.title);
\t\t\t} catch (error) {
\t\t\t\tconsole.error('Failed to parse saved user info:', error);
\t\t\t}
\t\t}
\t}, [setValue]);

\tconst onSubmit = async (data: RegistrationForm) => {
\t\ttry {
\t\t\tconst userInfo: UserInfo = { ...data };
\t\t\tsetUserInfo(userInfo);
\t\t\tnavigate('/assessment');
\t\t} catch (error) {
\t\t\tconsole.error('Registration error:', error);
\t\t}
\t};

\tconst handleBack = () => navigate('/');

\treturn (
\t\t<Layout title="User Registration" showNavigation={true} showFooter={true}>
\t\t\t<div className="flex-1 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
\t\t\t\t<div className="w-full max-w-2xl">
\t\t\t\t\t<motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
\t\t\t\t\t\t<div className="text-center mb-8">
\t\t\t\t\t\t\t<h1 className="text-3xl mb-4">Before We Start...</h1>
\t\t\t\t\t\t\t<p className="max-w-lg mx-auto">
\t\t\t\t\t\t\t\tPlease provide some basic information to personalize your assessment experience.
\t\t\t\t\t\t\t</p>
\t\t\t\t\t\t</div>
\t\t\t\t\t\t<form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
\t\t\t\t\t\t\t<div>
\t\t\t\t\t\t\t\t<Input {...register('name')} label="Full Name *" placeholder="Enter your full name" error={errors.name?.message} autoComplete="name" />
\t\t\t\t\t\t\t</div>
\t\t\t\t\t\t\t<div>
\t\t\t\t\t\t\t\t<Input
\t\t\t\t\t\t\t\t\t{...register('email')}
\t\t\t\t\t\t\t\t\ttype="email"
\t\t\t\t\t\t\t\t\tlabel="Contact Email *"
\t\t\t\t\t\t\t\t\tplaceholder="your.email@company.com"
\t\t\t\t\t\t\t\t\terror={errors.email?.message}
\t\t\t\t\t\t\t\t\tautoComplete="email"
\t\t\t\t\t\t\t\t/>
\t\t\t\t\t\t\t</div>
\t\t\t\t\t\t\t<div className="grid grid-cols-1 md:grid-cols-2 gap-6">
\t\t\t\t\t\t\t\t<div>
\t\t\t\t\t\t\t\t\t<Select
\t\t\t\t\t\t\t\t\t\t{...register('industry')}
\t\t\t\t\t\t\t\t\t\tlabel="Industry *"
\t\t\t\t\t\t\t\t\t\tplaceholder="Select your industry"
\t\t\t\t\t\t\t\t\t\toptions={industryOptions}
\t\t\t\t\t\t\t\t\t\terror={errors.industry?.message}
\t\t\t\t\t\t\t\t\t/>
\t\t\t\t\t\t\t\t</div>
\t\t\t\t\t\t\t\t<div>
\t\t\t\t\t\t\t\t\t<Select {...register('region')} label="Region *" placeholder="Select your region" options={regionOptions} error={errors.region?.message} />
\t\t\t\t\t\t\t\t</div>
\t\t\t\t\t\t\t</div>
\t\t\t\t\t\t\t<div className="grid grid-cols-1 md:grid-cols-2 gap-6">
\t\t\t\t\t\t\t\t<div>
\t\t\t\t\t\t\t\t\t<Select
\t\t\t\t\t\t\t\t\t\t{...register('companySize')}
\t\t\t\t\t\t\t\t\t\tlabel="Company Size *"
\t\t\t\t\t\t\t\t\t\tplaceholder="Select company size"
\t\t\t\t\t\t\t\t\t\toptions={companySizeOptions}
\t\t\t\t\t\t\t\t\t\terror={errors.companySize?.message}
\t\t\t\t\t\t\t\t\t/>
\t\t\t\t\t\t\t\t</div>
\t\t\t\t\t\t\t\t<div>
\t\t\t\t\t\t\t\t\t<Input
\t\t\t\t\t\t\t\t\t\t{...register('title')}
\t\t\t\t\t\t\t\t\t\tlabel="Job Title *"
\t\t\t\t\t\t\t\t\t\tplaceholder="e.g., Security Analyst, CISO"
\t\t\t\t\t\t\t\t\t\terror={errors.title?.message}
\t\t\t\t\t\t\t\t\t\tautoComplete="organization-title"
\t\t\t\t\t\t\t\t\t/>
\t\t\t\t\t\t\t\t</div>
\t\t\t\t\t\t\t</div>
\t\t\t\t\t\t\t<p className="text-sm">
\t\t\t\t\t\t\t\t<b className="text-black">Privacy Notice:</b> Your information is used solely for assessment personalization and results context. We do
\t\t\t\t\t\t\t\tnot share your data with third parties and implement enterprise-grade security measures.
\t\t\t\t\t\t\t</p>
\t\t\t\t\t\t\t<div className="flex flex-col sm:flex-row sm:justify-between gap-4 pt-4">
\t\t\t\t\t\t\t\t<Button type="button" variant="outline-primary" onClick={handleBack} className="sm:w-auto">
\t\t\t\t\t\t\t\t\tBack to Home
\t\t\t\t\t\t\t\t</Button>
\t\t\t\t\t\t\t\t<Button type="submit" loading={isSubmitting} className="flex-1 sm:flex-none sm:px-8">
\t\t\t\t\t\t\t\t\t{isSubmitting ? 'Starting Assessment...' : 'Start Assessment'}
\t\t\t\t\t\t\t\t</Button>
\t\t\t\t\t\t\t</div>
\t\t\t\t\t\t</form>

\t\t\t\t\t\t<motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6, delay: 0.3 }} className="mt-8 text-center">
\t\t\t\t\t\t\t<div className="inline-flex items-center space-x-4 text-sm text-gray-600">
\t\t\t\t\t\t\t\t<div className="pt-1 pb-[3px] px-3 border border-gray-600 rounded-md">10 Questions</div>
\t\t\t\t\t\t\t\t<div className="pt-1 pb-[3px] px-3 border border-gray-600 rounded-md">5-10 Minutes</div>
\t\t\t\t\t\t\t\t<div className="pt-1 pb-[3px] px-3 border border-gray-600 rounded-md">3 Sections</div>
\t\t\t\t\t\t\t</div>
\t\t\t\t\t\t</motion.div>
\t\t\t\t\t</motion.div>
\t\t\t\t</div>
\t\t\t</div>
\t\t</Layout>
\t);
};
""")


# ═══════════════════════════════════════════════════════════════
# 6. AboutPage.tsx
# ═══════════════════════════════════════════════════════════════
print("6. Writing AboutPage.tsx...")
write_file("src/pages/AboutPage.tsx", """\
import React from 'react';
import { Layout } from '../components/layout/Layout';
import { motion } from 'framer-motion';
import { Icon } from '../components/ui';
import { Card } from '../components/ui/Card';

export const AboutPage: React.FC = () => {
\treturn (
\t\t<Layout title="About the Assessment" showNavigation={true}>
\t\t\t<div className="flex flex-col flex-1 relative overflow-hidden gap-24">
\t\t\t\t<section className="bg-gray-200 py-24 flex items-center gap-4">
\t\t\t\t\t<div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
\t\t\t\t\t\t<h1 className="text-3xl md:text-5xl text-center self-center">About the AI Data Risk Posture Assessment</h1>
\t\t\t\t\t</div>
\t\t\t\t</section>
\t\t\t\t<section>
\t\t\t\t\t<div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
\t\t\t\t\t\t<h3 className="text-2xl mb-3">What is this Assessment?</h3>
\t\t\t\t\t\t<p className="leading-relaxed">
\t\t\t\t\t\t\tThe AI Data Risk Posture Assessment is designed to help organizations evaluate their readiness to manage AI-related data risks.
\t\t\t\t\t\t\tIt provides a structured approach to evaluating your organization across three critical areas: Policy, Training, and Technology.
\t\t\t\t\t\t</p>
\t\t\t\t\t</div>
\t\t\t\t</section>

\t\t\t\t<section>
\t\t\t\t\t<div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col gap-8">
\t\t\t\t\t\t<motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.4 }} className="text-center">
\t\t\t\t\t\t\t<h2 className="m-0">The Assessment</h2>
\t\t\t\t\t\t</motion.div>
\t\t\t\t\t\t<motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6, delay: 0.6 }}>
\t\t\t\t\t\t\t<Card className="p-8 h-full flex flex-col shadow-lg gap-6">
\t\t\t\t\t\t\t\t<div className="flex items-center">
\t\t\t\t\t\t\t\t\t<Icon iconName="ClipboardData" className="h-12 w-12 text-primary-600 mr-4" />
\t\t\t\t\t\t\t\t\t<div>
\t\t\t\t\t\t\t\t\t\t<h3 className="text-2xl mb-0 leading-tight">AI Data Risk Assessment</h3>
\t\t\t\t\t\t\t\t\t\t<p>10 Questions &bull; 5-10 Minutes</p>
\t\t\t\t\t\t\t\t\t</div>
\t\t\t\t\t\t\t\t</div>
\t\t\t\t\t\t\t\t<p className="m-0">
\t\t\t\t\t\t\t\t\tEvaluate your organization's AI data risk posture across policy governance, workforce training, and technology controls.
\t\t\t\t\t\t\t\t\tReceive an instant risk rating based on your responses.
\t\t\t\t\t\t\t\t</p>
\t\t\t\t\t\t\t</Card>
\t\t\t\t\t\t</motion.div>
\t\t\t\t\t</div>
\t\t\t\t</section>

\t\t\t\t<section>
\t\t\t\t\t<div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex gap-20">
\t\t\t\t\t\t<div>
\t\t\t\t\t\t\t<h3 className="text-2xl mb-3">The Three Sections</h3>
\t\t\t\t\t\t\t<div className="grid gap-3">
\t\t\t\t\t\t\t\t<div className="flex items-start">
\t\t\t\t\t\t\t\t\t<div className="ms-2 w-32 text-blue-600 font-bold">POLICY</div>
\t\t\t\t\t\t\t\t\t<p className="flex-1">AI governance policies, acceptable use, and regulatory compliance</p>
\t\t\t\t\t\t\t\t</div>
\t\t\t\t\t\t\t\t<div className="flex items-start">
\t\t\t\t\t\t\t\t\t<div className="ms-2 w-32 text-green-600 font-bold">TRAINING</div>
\t\t\t\t\t\t\t\t\t<p className="flex-1">Workforce AI risk awareness and real-time training capabilities</p>
\t\t\t\t\t\t\t\t</div>
\t\t\t\t\t\t\t\t<div className="flex items-start">
\t\t\t\t\t\t\t\t\t<div className="ms-2 w-32 text-purple-600 font-bold">TECHNOLOGY</div>
\t\t\t\t\t\t\t\t\t<p className="flex-1">Browser management, data loss prevention, and monitoring controls</p>
\t\t\t\t\t\t\t\t</div>
\t\t\t\t\t\t\t</div>
\t\t\t\t\t\t</div>
\t\t\t\t\t\t<div>
\t\t\t\t\t\t\t<h3 className="text-2xl mb-3">Risk Posture Levels</h3>
\t\t\t\t\t\t\t<div className="grid grid-cols-[150px_auto] gap-2">
\t\t\t\t\t\t\t\t<div className="flex gap-2 items-center font-bold text-red-700">
\t\t\t\t\t\t\t\t\t<Icon className="inline h-5 w-5" iconName="XSquareFill"></Icon>High - Exposed
\t\t\t\t\t\t\t\t</div>
\t\t\t\t\t\t\t\t<span>Early-stage AI governance with limited controls</span>
\t\t\t\t\t\t\t\t<div className="flex gap-2 items-center font-bold text-yellow-700">
\t\t\t\t\t\t\t\t\t<Icon className="inline h-5 w-5" iconName="ExclamationSquareFill"></Icon>Medium - Inconsistent
\t\t\t\t\t\t\t\t</div>
\t\t\t\t\t\t\t\t<span>Some controls in place but gaps remain</span>
\t\t\t\t\t\t\t\t<div className="flex gap-2 items-center font-bold text-green-700">
\t\t\t\t\t\t\t\t\t<Icon className="inline h-5 w-5" iconName="CheckSquareFill"></Icon>Low - Optimized
\t\t\t\t\t\t\t\t</div>
\t\t\t\t\t\t\t\t<span>Mature framework with strong visibility and control</span>
\t\t\t\t\t\t\t</div>
\t\t\t\t\t\t</div>
\t\t\t\t\t</div>
\t\t\t\t</section>

\t\t\t\t<section className="pb-24">
\t\t\t\t\t<div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
\t\t\t\t\t\t<h3 className="text-2xl mb-3">Who Should Use This?</h3>
\t\t\t\t\t\t<p className="leading-relaxed">
\t\t\t\t\t\t\tThis assessment is designed for security leaders, IT governance teams, CISOs, data protection officers, and anyone responsible for managing
\t\t\t\t\t\t\tAI-related data risks in their organization. Whether you are just beginning to address AI governance or looking to validate your existing
\t\t\t\t\t\t\tcontrols, this assessment provides valuable insights.
\t\t\t\t\t\t</p>
\t\t\t\t\t</div>
\t\t\t\t</section>
\t\t\t</div>
\t\t</Layout>
\t);
};
""")


# ═══════════════════════════════════════════════════════════════
# 7. Delete/empty unused files
# ═══════════════════════════════════════════════════════════════
print("7. Emptying unused files...")

write_file("src/components/AdvancedAnalytics.tsx", """\
// This component is no longer used in the simplified single-assessment model.
// Kept as placeholder to avoid import errors if referenced elsewhere.
export {};
""")

write_file("src/config/fullAssessmentData.ts", """\
// This file is no longer used in the simplified single-assessment model.
export {};
""")

write_file("src/utils/analyticsEngine.ts", """\
// This file is no longer used in the simplified single-assessment model.
export {};
""")

write_file("src/utils/exportUtilities.ts", """\
// This file is no longer used in the simplified single-assessment model.
export {};
""")

print("\\nAll files written successfully!")
