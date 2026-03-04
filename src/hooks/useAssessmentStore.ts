import { create } from 'zustand';
import type {
	AssessmentResponse,
	AssessmentResult,
	SectionScore,
	UserInfo,
	AssessmentQuestion,
	AssessmentSection,
} from '../types';
import { assessmentQuestions, getRiskPosture } from '../config/assessmentData';
import { apiClient, type AssessmentSubmission, getErrorMessage } from '../utils/apiClient';

interface AssessmentState {
	// User information
	userInfo: UserInfo | null;

	// Assessment progress
	currentQuestionIndex: number;
	responses: AssessmentResponse[];
	isCompleted: boolean;
	startTime: Date | null;

	// Results (historical)
	results: AssessmentResult[];
	currentResultIndex: number;

	// API submission state
	isSubmitting: boolean;
	submitError: string | null;
	isSubmitted: boolean;

	// Actions
	setUserInfo: (userInfo: UserInfo) => void;
	answerQuestion: (questionId: string, answer: string, score: number, section: AssessmentSection) => void;
	goToNextQuestion: () => void;
	goToPreviousQuestion: () => void;
	goToQuestion: (index: number) => void;
	calculateResults: () => Promise<void>;
	submitAssessment: () => Promise<boolean>;
	resetAssessment: () => void;
	clearSubmissionError: () => void;
	goToNextResult: () => void;
	goToPreviousResult: () => void;

	// Computed values
	getProgress: () => number;
	getCurrentQuestion: () => AssessmentQuestion | null;
	getResponseForQuestion: (questionId: string) => AssessmentResponse | null;
	getCurrentResult: () => AssessmentResult | null;
}

export const useAssessmentStore = create<AssessmentState>((set, get) => ({
	// Initial state
	userInfo: null,
	currentQuestionIndex: 0,
	responses: [],
	isCompleted: false,
	startTime: null,
	results: [],
	currentResultIndex: 0,

	// API submission state
	isSubmitting: false,
	submitError: null,
	isSubmitted: false,

	// Actions
	setUserInfo: (userInfo: UserInfo) => {
		set({ userInfo });
		sessionStorage.setItem('userInfo', JSON.stringify(userInfo));
	},

	answerQuestion: (questionId: string, answer: string, score: number, section: AssessmentSection) => {
		set(state => {
			const existingIndex = state.responses.findIndex(r => r.questionId === questionId);
			const newResponse: AssessmentResponse = { questionId, answer, score, section };

			let updatedResponses: AssessmentResponse[];
			if (existingIndex >= 0) {
				updatedResponses = [...state.responses];
				updatedResponses[existingIndex] = newResponse;
			} else {
				updatedResponses = [...state.responses, newResponse];
			}

			const newState = {
				responses: updatedResponses,
				startTime: state.startTime || new Date(),
			};

			try {
				sessionStorage.setItem('assessmentResponses', JSON.stringify(updatedResponses));
				sessionStorage.setItem('assessmentStartTime', (newState.startTime as Date).toISOString());
			} catch (error) {
				console.warn('Failed to save assessment progress:', error);
			}

			return newState;
		});
	},

	goToNextQuestion: () => {
		set(state => {
			const maxIndex = assessmentQuestions.length - 1;
			const nextIndex = Math.min(state.currentQuestionIndex + 1, maxIndex);
			const isCompleted = state.responses.length >= assessmentQuestions.length;

			try {
				sessionStorage.setItem('currentQuestionIndex', nextIndex.toString());
				sessionStorage.setItem('isCompleted', isCompleted.toString());
			} catch (error) {
				console.warn('Failed to save navigation progress:', error);
			}

			return { currentQuestionIndex: nextIndex, isCompleted };
		});
	},

	goToPreviousQuestion: () => {
		set(state => {
			const newIndex = Math.max(state.currentQuestionIndex - 1, 0);
			try {
				sessionStorage.setItem('currentQuestionIndex', newIndex.toString());
			} catch (error) {
				console.warn('Failed to save navigation progress:', error);
			}
			return { currentQuestionIndex: newIndex };
		});
	},

	goToQuestion: (index: number) => {
		const newIndex = Math.max(0, Math.min(index, assessmentQuestions.length - 1));
		set({ currentQuestionIndex: newIndex });
		try {
			sessionStorage.setItem('currentQuestionIndex', newIndex.toString());
		} catch (error) {
			console.warn('Failed to save navigation progress:', error);
		}
	},

	calculateResults: async () => {
		const state = get();
		if (!state.userInfo || state.responses.length === 0) return;

		// Calculate section scores
		const sections: AssessmentSection[] = ['policy', 'training', 'technology'];
		const sectionScores: SectionScore[] = sections.map(section => {
			const sectionResponses = state.responses.filter(r => r.section === section);
			const score = sectionResponses.reduce((sum, r) => sum + r.score, 0);
			const questionCount = assessmentQuestions.filter(q => q.section === section).length;
			const maxScore = questionCount * 10; // max 10 per question
			return { section, score, maxScore, questionCount };
		});

		const totalScore = state.responses.reduce((sum, r) => sum + r.score, 0);
		const maxPossibleScore = assessmentQuestions.length * 10;
		const riskMapping = getRiskPosture(totalScore);
		const completionTime = state.startTime
			? Math.round((new Date().getTime() - state.startTime.getTime()) / (1000 * 60))
			: undefined;

		const newResult: AssessmentResult = {
			assessmentId: `assessment_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
			timestamp: new Date().toISOString(),
			userInfo: state.userInfo,
			responses: state.responses,
			sectionScores,
			totalScore,
			maxPossibleScore,
			riskPosture: riskMapping.riskPosture,
			riskPostureLabel: riskMapping.label,
			riskPostureDescription: riskMapping.description,
			completionTime,
		};

		const updatedResults = [...state.results, newResult];
		set({ results: updatedResults, currentResultIndex: updatedResults.length - 1, isCompleted: true });

		try {
			localStorage.setItem('assessmentResults', JSON.stringify(updatedResults));
		} catch (error) {
			console.warn('Failed to save results to localStorage:', error);
		}

		// Auto-submit
		await get().submitAssessment();
	},

	submitAssessment: async () => {
		const state = get();
		const currentResult = state.results[state.currentResultIndex];
		if (!currentResult || !state.userInfo || state.isSubmitting || state.isSubmitted) return false;

		set({ isSubmitting: true, submitError: null });

		try {
			const submission: AssessmentSubmission = {
				assessmentId: currentResult.assessmentId,
				userInfo: state.userInfo,
				responses: currentResult.responses.map(r => ({
					questionId: r.questionId,
					answer: r.answer,
					score: r.score,
					section: r.section,
				})),
				sectionScores: currentResult.sectionScores.map(s => ({
					section: s.section,
					score: s.score,
					maxScore: s.maxScore,
					questionCount: s.questionCount,
				})),
				totalScore: currentResult.totalScore,
				riskPosture: currentResult.riskPosture,
			};

			const response = await apiClient.submitAssessment(submission);

			if (response.error) {
				set({ isSubmitting: false, submitError: getErrorMessage(response), isSubmitted: false });
				return false;
			}

			set({ isSubmitting: false, submitError: null, isSubmitted: true });
			sessionStorage.removeItem('assessmentResponses');
			sessionStorage.removeItem('assessmentStartTime');
			return true;
		} catch (error) {
			console.error('Submission error:', error);
			set({
				isSubmitting: false,
				submitError: 'An unexpected error occurred. Your results are saved locally.',
				isSubmitted: false,
			});
			return false;
		}
	},

	clearSubmissionError: () => set({ submitError: null }),

	goToNextResult: () => {
		set(state => {
			if (state.currentResultIndex < state.results.length - 1) {
				return { currentResultIndex: state.currentResultIndex + 1 };
			}
			return {};
		});
	},

	goToPreviousResult: () => {
		set(state => {
			if (state.currentResultIndex > 0) {
				return { currentResultIndex: state.currentResultIndex - 1 };
			}
			return {};
		});
	},

	resetAssessment: () => {
		set({
			currentQuestionIndex: 0,
			responses: [],
			isCompleted: false,
			startTime: null,
			isSubmitting: false,
			submitError: null,
			isSubmitted: false,
		});
		try {
			sessionStorage.removeItem('assessmentResponses');
			sessionStorage.removeItem('currentQuestionIndex');
			sessionStorage.removeItem('isCompleted');
			sessionStorage.removeItem('assessmentStartTime');
		} catch (error) {
			console.warn('Failed to clear session storage:', error);
		}
	},

	// Computed values
	getProgress: () => {
		const state = get();
		return (state.responses.length / assessmentQuestions.length) * 100;
	},

	getCurrentQuestion: () => {
		const state = get();
		return assessmentQuestions[state.currentQuestionIndex] || null;
	},

	getResponseForQuestion: (questionId: string) => {
		const state = get();
		return state.responses.find(r => r.questionId === questionId) || null;
	},

	getCurrentResult: () => {
		const state = get();
		return state.results[state.currentResultIndex] || null;
	},
}));

// Restore state from storage on load
const initializeFromStorage = () => {
	try {
		const state = useAssessmentStore.getState();

		const userInfo = sessionStorage.getItem('userInfo');
		if (userInfo) state.setUserInfo(JSON.parse(userInfo));

		const savedResults = localStorage.getItem('assessmentResults');
		if (savedResults) {
			const parsed: AssessmentResult[] = JSON.parse(savedResults);
			if (parsed.length > 0) {
				useAssessmentStore.setState({ results: parsed, currentResultIndex: parsed.length - 1 });
			}
		}

		const responses = sessionStorage.getItem('assessmentResponses');
		const currentQuestionIndex = sessionStorage.getItem('currentQuestionIndex');
		const isCompleted = sessionStorage.getItem('isCompleted');
		const startTime = sessionStorage.getItem('assessmentStartTime');

		if (responses || currentQuestionIndex || isCompleted || startTime) {
			useAssessmentStore.setState({
				responses: responses ? JSON.parse(responses) : [],
				currentQuestionIndex: currentQuestionIndex ? parseInt(currentQuestionIndex) : 0,
				isCompleted: isCompleted === 'true',
				startTime: startTime ? new Date(startTime) : null,
			});
		}
	} catch (error) {
		console.warn('Failed to initialize from storage:', error);
	}
};

if (typeof window !== 'undefined') {
	if (document.readyState === 'loading') {
		document.addEventListener('DOMContentLoaded', initializeFromStorage);
	} else {
		initializeFromStorage();
	}
}
