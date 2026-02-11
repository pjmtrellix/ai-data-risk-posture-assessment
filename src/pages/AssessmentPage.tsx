import React, { useEffect, useLayoutEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Layout } from '../components/layout';
import { Card, Button, ProgressBar } from '../components/ui';
import { useAssessmentStore } from '../hooks/useAssessmentStore';
import { domainInfo } from '../config/assessmentData';
import { Icon } from '../components/ui/Icon';
import type { AssessmentQuestion } from '../types';

export const AssessmentPage: React.FC = () => {
	const navigate = useNavigate();
	const {
		userInfo,
		currentQuestionIndex,
		responses,
		// isCompleted,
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

	const shuffleQuestions = (questions: AssessmentQuestion['options']) => {

		const copy = [...questions];
		const output = copy.sort(() => Math.random() - 0.5);
		console.log(output);
		return output;
	};

    const [currentQuestionOrder, setCurrentQuestionOrder] = React.useState<AssessmentQuestion['options']>([]);

    useEffect(() => {
        if (currentQuestion) {
            const newCurrentQuestionOrder = shuffleQuestions(currentQuestion.options);
            console.log(newCurrentQuestionOrder);

            setCurrentQuestionOrder(newCurrentQuestionOrder);
        }
    }, [currentQuestion]);

    // Add keystroke detection for allowing the user to select options using 1-4 keys and navigate with arrow keys
    useEffect(() => {
        const handleKeyDown = (event: KeyboardEvent) => {
            if (!currentQuestion) return;

            if (event.key >= '1' && event.key <= '4') {
                const optionIndex = parseInt(event.key) - 1;
                const option = currentQuestionOrder[optionIndex];
                if (option) {
                    handleAnswerSelect(option.value, option.score);
                }
            } else if (event.key === 'ArrowRight') {
                handleNext();
            } else if (event.key === 'ArrowLeft') {
                handlePrevious();
            } else if (event.key === 'Enter') {
                handleNext();

                if (currentQuestionIndex === questionSet.length - 1 && responses.length === questionSet.length) {
                    calculateResults();
                    navigate('/results');
                }
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => {
            window.removeEventListener('keydown', handleKeyDown);
        };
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

	// Redirect to registration if no user info
	useEffect(() => {
		if (!userInfo) {
			navigate('/register?type=quick');
			return;
		}
	}, [userInfo, navigate]);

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
			<div className="flex-1 flex flex-col gap-12">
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
										<div className="inline-flex items-center">
											<span className={`text-2xl mr-3 icon-recolor-${domain.color}`}>{domain.icon}</span>
											<div className="text-left leading-none">
												<div className={`font-bold text-${domain.color}-600`}>{domain.name}</div>
												<div className="text-xs text-gray-700">{domain.fullName}</div>
											</div>
										</div>
										<span className="font-semibold">
											Question {currentQuestionIndex + 1} / {questionSet.length}
										</span>
									</div>
									<div className="mb-4">
										<h2 className="text-2xl font-bold mb-2">{currentQuestion.text}</h2>
										<p className="text-gray-700">Select the option that best describes your organization's current state.</p>
									</div>

									{/* Answer Options */}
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
															? `border-${domain.color}-600 bg-${domain.color}-500/10`
															: 'border-gray-700 bg-gray-100 hover:border-gray-800 hover:bg-gray-300',
													].join(' ')}>
													<div className="flex items-center gap-4">
														<div
															className={[
																`flex items-center justify-center w-8 h-8 rounded-full border-2`,
																isSelected ? `border-4 border-${domain.color}-500 bg-${domain.color}-500` : 'border-gray-500',
															].join(' ')}>
															{isSelected ? <Icon iconName="CheckCircleFill" className="text-white w-7 h-7" /> : ''}
														</div>
														<div className="flex-1">
															<div className="leading-relaxed font-semibold">{option.text}</div>
															{/* <div className="text-xs text-gray-700 mt-2">Maturity Score: {option.score}/4</div> */}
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
                        <p className="text-center text-sm text-gray-600">Tip: You can use the number keys (1-4) to select an answer and the arrow keys to navigate between questions.</p>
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
