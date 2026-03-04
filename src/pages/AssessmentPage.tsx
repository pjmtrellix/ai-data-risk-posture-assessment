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
	const navigate = useNavigate();
	const {
		userInfo,
		currentQuestionIndex,
		responses,
		isCompleted,
		getCurrentQuestion,
		getResponseForQuestion,
		getProgress,
		answerQuestion,
		goToNextQuestion,
		goToPreviousQuestion,
		calculateResults,
	} = useAssessmentStore();

	const questionSet = assessmentQuestions;
	const currentQuestion = getCurrentQuestion();
	const progress = getProgress();
	const currentResponse = currentQuestion ? getResponseForQuestion(currentQuestion.id) : null;

	const shuffleQuestions = (questions: AssessmentQuestion['options']) => {
		const copy = [...questions];
		return copy.sort(() => Math.random() - 0.5);
	};

	const [currentQuestionOrder, setCurrentQuestionOrder] = React.useState<AssessmentQuestion['options']>([]);

	useEffect(() => {
		if (currentQuestion) {
			setCurrentQuestionOrder(shuffleQuestions(currentQuestion.options));
		}
	}, [currentQuestion]);

	useEffect(() => {
		const handleKeyDown = (event: KeyboardEvent) => {
			if (!currentQuestion) return;
			if (event.key >= '1' && event.key <= '3') {
				const optionIndex = parseInt(event.key) - 1;
				const option = currentQuestionOrder[optionIndex];
				if (option) handleAnswerSelect(option.value, option.score);
			} else if (event.key === 'ArrowRight') {
				handleNext();
			} else if (event.key === 'ArrowLeft') {
				handlePrevious();
			} else if (event.key === 'Enter') {
				handleNext();
			}
		};
		window.addEventListener('keydown', handleKeyDown);
		return () => window.removeEventListener('keydown', handleKeyDown);
	}, [currentQuestion, currentQuestionOrder]);

	const previousQuestionIndexRef = useRef<number>(currentQuestionIndex);
	const lastDirectionRef = useRef<1 | -1>(1);

	let direction: 1 | -1 = lastDirectionRef.current;
	if (currentQuestionIndex !== previousQuestionIndexRef.current) {
		direction = currentQuestionIndex > previousQuestionIndexRef.current ? 1 : -1;
	}

	useLayoutEffect(() => {
		if (currentQuestionIndex !== previousQuestionIndexRef.current) {
			previousQuestionIndexRef.current = currentQuestionIndex;
			lastDirectionRef.current = direction;
		}
	}, [currentQuestionIndex, direction]);

	useEffect(() => {
		if (!userInfo) {
			navigate('/register');
			return;
		}
	}, [userInfo, navigate]);

	if (!userInfo || !currentQuestion) {
		return (
			<Layout title="AI Data Risk Assessment" showNavigation={true}>
				<div className="flex-1 flex items-center justify-center">
					<div className="text-center">
						<div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
						<p className="text-gray-300">Loading assessment...</p>
					</div>
				</div>
			</Layout>
		);
	}

	const handleAnswerSelect = (optionValue: string, optionScore: number) => {
		answerQuestion(currentQuestion.id, optionValue, optionScore, currentQuestion.section);
	};

	const handleNext = async () => {
		if (currentQuestionIndex === questionSet.length - 1 && responses.length === questionSet.length) {
			await calculateResults();
			navigate('/results');
			return;
		}
		if (currentQuestionIndex < questionSet.length - 1) {
			goToNextQuestion();
		}
	};

	const handlePrevious = () => {
		if (currentQuestionIndex > 0) goToPreviousQuestion();
	};

	const handleExit = () => navigate('/');

	const handleGoToQuestion = (index: number) => {
		if (index >= 0 && index < questionSet.length) {
			useAssessmentStore.getState().goToQuestion(index);
		}
	};

	const section = sectionLabels[currentQuestion.section];
	const isLastQuestion = currentQuestionIndex === questionSet.length - 1;
	const canProceed = currentResponse !== null;

	const questionVariants = {
		enter: (navDirection: 1 | -1) => ({ opacity: 0, x: navDirection === 1 ? 20 : -20 }),
		center: { opacity: 1, x: 0 },
		exit: (navDirection: 1 | -1) => ({ opacity: 0, x: navDirection === 1 ? -20 : 20 }),
	};

	return (
		<Layout title={`Assessment - Question ${currentQuestionIndex + 1} of ${questionSet.length}`} showNavigation={true}>
			<div className="flex-1 flex flex-col gap-12">
				{/* Progress Header */}
				<div className="bg-gray-200 pt-2 pb-8 px-4 sm:px-6 lg:px-8">
					<div className="max-w-4xl mx-auto">
						<ProgressBar
							currentQuestionIndex={currentQuestionIndex}
							questionCount={questionSet.length}
							responses={responses}
							progress={progress}
							size="lg"
							color={section.color}
							handleGoToQuestion={handleGoToQuestion}
						/>
					</div>
				</div>

				{/* Question Content */}
				<div className="flex-1 flex items-center justify-center px-4 sm:px-6 lg:px-8">
					<div className="w-full max-w-4xl">
						<AnimatePresence mode="wait" custom={direction}>
							<motion.div
								key={currentQuestion.id}
								custom={direction}
								variants={questionVariants}
								initial="enter"
								animate="center"
								exit="exit"
								transition={{ duration: 0.3 }}>
								<Card className="p-8">
									<div className="flex justify-between items-center mb-6">
										<div className="flex items-center gap-2">
											<span>{section.dot}</span>
											<span className={`font-bold text-${section.color}-600 text-lg`}>{section.name}</span>
										</div>
										<span className="font-semibold">
											Question {currentQuestionIndex + 1} / {questionSet.length}
										</span>
									</div>
									<div className="mb-4">
										<h2 className="text-2xl font-bold mb-2">{currentQuestion.text}</h2>
										<p className="text-gray-700">Select the option that best describes your organization's current state.</p>
									</div>
									<div className="space-y-4">
										{currentQuestionOrder.map((option: AssessmentQuestion['options'][0]) => {
											const isSelected = currentResponse?.answer === option.value;
											return (
												<motion.button
													key={option.value}
													whileHover={{ scale: 1.01 }}
													whileTap={{ scale: 0.99 }}
													onClick={() => handleAnswerSelect(option.value, option.score)}
													className={[
														'w-full text-left p-5 rounded-lg border-2 transition-all duration-200 will-change-transform',
														isSelected
															? `border-${section.color}-600 bg-${section.color}-500/10`
															: 'border-gray-700 bg-gray-100 hover:border-gray-800 hover:bg-gray-300',
													].join(' ')}>
													<div className="flex items-center gap-4">
														<div
															className={[
																'flex items-center justify-center w-8 h-8 rounded-full border-2',
																isSelected ? `border-4 border-${section.color}-500 bg-${section.color}-500` : 'border-gray-500',
															].join(' ')}>
															{isSelected ? <Icon iconName="CheckCircleFill" className="text-white w-7 h-7" /> : ''}
														</div>
														<div className="flex-1">
															<div className="leading-relaxed font-semibold">{option.text}</div>
														</div>
													</div>
												</motion.button>
											);
										})}
									</div>
								</Card>
							</motion.div>
						</AnimatePresence>
					</div>
				</div>

				<div className="px-4 sm:px-6 lg:px-8">
					<div className="max-w-6xl mx-auto">
						<p className="text-center text-sm text-gray-600">
							Tip: You can use the number keys (1-3) to select an answer and the arrow keys to navigate between questions.
						</p>
					</div>
				</div>

				{/* Navigation Footer */}
				<div className="bg-gray-200 py-4 px-4 sm:px-6 lg:px-8">
					<div className="max-w-4xl mx-auto flex items-center justify-between">
						<Button variant="secondary" onClick={handlePrevious} disabled={currentQuestionIndex === 0}>
							Previous
							<Icon iconName="ArrowLeft" className="w-5 h-5 mr-2" />
						</Button>
						<Button variant={'outline-red'} onClick={handleExit}>
							Exit Assessment
						</Button>
						<Button onClick={handleNext} disabled={!canProceed}>
							{isLastQuestion ? (
								<>
									Complete Assessment
									<Icon iconName="CheckCircleFill" />
								</>
							) : (
								<>
									<Icon iconName="ArrowRight" className="w-5 h-5 mr-2" />
									Next Question
								</>
							)}
						</Button>
					</div>
				</div>
			</div>
		</Layout>
	);
};
