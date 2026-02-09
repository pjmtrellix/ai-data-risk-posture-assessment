import React, { useEffect, useLayoutEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Layout } from '../components/layout';
import { Card, Button, ProgressBar } from '../components/ui';
import { useAssessmentStore } from '../hooks/useAssessmentStore';
import { domainInfo } from '../config/assessmentData';
import { MdArrowBack, MdArrowForward, MdCheckCircle } from 'react-icons/md';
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
		getQuestionSet,
	} = useAssessmentStore();

	const questionSet = getQuestionSet();
	const currentQuestion = getCurrentQuestion();
	const progress = getProgress();
	const currentResponse = currentQuestion ? getResponseForQuestion(currentQuestion.id) : null;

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

	// Redirect to registration if no user info
	useEffect(() => {
		if (!userInfo) {
			navigate('/register?type=quick');
			return;
		}
	}, [userInfo, navigate]);

	// Navigate to results when assessment is completed
	useEffect(() => {
		if (isCompleted && responses.length === questionSet.length) {
			const handleCompletion = async () => {
				await calculateResults();
				navigate('/results');
			};
			handleCompletion();
		}
	}, [isCompleted, responses.length, questionSet.length, calculateResults, navigate]);

	if (!userInfo || !currentQuestion) {
		return (
			<Layout title="CTI-CMM Assessment" showNavigation={true}>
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
		answerQuestion(currentQuestion.id, optionValue, optionScore, currentQuestion.domain);
	};

	const handleNext = () => {
		if (currentQuestionIndex < questionSet.length - 1) {
			goToNextQuestion();
		} else if (responses.length === questionSet.length) {
			calculateResults();
			navigate('/results');
		}
	};

	const handlePrevious = () => {
		if (currentQuestionIndex > 0) {
			goToPreviousQuestion();
		}
	};

	const handleExit = () => {
		navigate('/');
	};

	const handleGoToQuestion = (index: number) => {
		if (index >= 0 && index < questionSet.length) {
			const targetQuestion = questionSet[index];
			if (targetQuestion) {
				// Update the current question index directly
				useAssessmentStore.getState().goToQuestion(index);
			}
		}
	};

	const domain = domainInfo[currentQuestion?.domain as keyof typeof domainInfo];
	const isLastQuestion = currentQuestionIndex === questionSet.length - 1;
	const canProceed = currentResponse !== null;

	const questionVariants = {
		enter: (navDirection: 1 | -1) => ({
			opacity: 0,
			x: navDirection === 1 ? 20 : -20,
		}),
		center: {
			opacity: 1,
			x: 0,
		},
		exit: (navDirection: 1 | -1) => ({
			opacity: 0,
			x: navDirection === 1 ? -20 : 20,
		}),
	};

	return (
		<Layout title={`Assessment - Question ${currentQuestionIndex + 1} of ${questionSet.length}`} showNavigation={true}>
			<div className="flex-1 flex flex-col">
				{/* Progress Header */}
				<div className="bg-gray-200 pt-2 pb-8 px-4 sm:px-6 lg:px-8">
					<div className="max-w-4xl mx-auto">
						{/* <div className="flex items-center justify-between">
							<div className="text-sm text-gray-800">
								Question {currentQuestionIndex + 1} of {questionSet.length}
							</div>
							<div className="text-sm text-gray-800">{Math.round(progress)}% Complete</div>
						</div> */}
						<ProgressBar
							currentQuestionIndex={currentQuestionIndex}
							questionCount={questionSet.length}
							responses={responses}
							progress={progress}
							size="lg"
							color={domain.color}
							handleGoToQuestion={handleGoToQuestion}
						/>
					</div>
				</div>

				{/* Question Content */}
				<div className="flex-1 flex items-center justify-center py-16 px-4 sm:px-6 lg:px-8">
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
								{/* Domain Header */}
								{/* Question Card */}
								<Card className="p-8">
									<div className="flex justify-between items-center mb-6">
                                        <div className="inline-flex items-center">
                                            <span className={`text-2xl mr-3 icon-recolor-${domain.color}`}>{domain.icon}</span>
                                            <div className="text-left leading-none">
                                                <div className={`font-bold text-${domain.color}-600`}>{domain.name}</div>
                                                <div className="text-xs text-gray-700">{domain.fullName}</div>
                                            </div>
                                        </div>
                                        <span className='font-semibold'>Question {currentQuestionIndex + 1} / {questionSet.length}</span>
                                    </div>
									<div className="mb-4">
										<h2 className="text-2xl font-bold mb-2">{currentQuestion.text}</h2>
										<p className="text-gray-700">Select the option that best describes your organization's current state.</p>
									</div>

									{/* Answer Options */}
									<div className="space-y-4">
										{currentQuestion.options.map((option: AssessmentQuestion['options'][0]) => {
											const isSelected = currentResponse?.answer === option.value;

											return (
												<motion.button
													key={option.value}
													whileHover={{ scale: 1.01 }}
													whileTap={{ scale: 0.99 }}
													onClick={() => handleAnswerSelect(option.value, option.score)}
													className={[
														'w-full text-left p-6 rounded-lg border-2 transition-all duration-200',
														isSelected
															? `border-${domain.color}-600 bg-${domain.color}-500/10`
															: 'border-gray-700 bg-gray-100 hover:border-gray-800 hover:bg-gray-300',
													].join(' ')}>
													<div className="flex items-center">
														<div
															className={[
																'flex items-center justify-center w-8 h-8 rounded-full border-2 mr-4 mt-1',
																isSelected ? `border-${domain.color}-500 bg-${domain.color}-500` : 'border-gray-500',
															].join(' ')}>
															{isSelected ? <MdCheckCircle className="text-white h-6 w-6" /> : ''}
														</div>
														<div className="flex-1">
															{/* <div className="font-medium mb-1">
                                Option {option.value}
                              </div> */}
															<div className="leading-relaxed font-semibold">{option.text}</div>
															<div className="text-xs text-gray-700 mt-2">Maturity Score: {option.score}/4</div>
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

				{/* Navigation Footer */}
				<div className="bg-gray-200 py-4 px-4 sm:px-6 lg:px-8">
					<div className="max-w-4xl mx-auto flex items-center justify-between">
						<Button variant="secondary" onClick={handlePrevious} disabled={currentQuestionIndex === 0} className="flex items-center">
							<MdArrowBack className="mr-2" />
							Previous
						</Button>
						<Button variant="secondary" onClick={handleExit} className="text-gray-300">
							Exit Assessment
						</Button>

						<Button onClick={handleNext} disabled={!canProceed} className="flex items-center">
							{isLastQuestion ? (
								<>
									<MdCheckCircle className="mr-2" />
									Complete Assessment
								</>
							) : (
								<>
									Next Question
									<MdArrowForward className="ml-2" />
								</>
							)}
						</Button>
					</div>
				</div>
			</div>
		</Layout>
	);
};
