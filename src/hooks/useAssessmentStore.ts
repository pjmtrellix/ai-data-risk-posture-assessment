import { create } from 'zustand';
import type {
	AssessmentResponse,
	AssessmentResult,
	DomainScore,
	UserInfo,
	AssessmentType,
	AssessmentDomain,
	AssessmentQuestion,
	AssessmentSection,
	HistoricalAssessment,
	BenchmarkData,
	Recommendation,
	TrendAnalysis,
	ExportOptions,
} from '../types';
import { quickAssessmentQuestions } from '../config/assessmentData';
import { fullAssessmentQuestions, fullAssessmentSections } from '../config/fullAssessmentData';
import { apiClient, type AssessmentSubmission, getErrorMessage } from '../utils/apiClient';
import { generateBenchmarkData, generateRecommendations, analyzeTrends, generateIndustryInsights } from '../utils/analyticsEngine';
import { exportAssessment } from '../utils/exportUtilities';

interface AssessmentState {
	// User information
	userInfo: UserInfo | null;
	assessmentType: AssessmentType;

	// Assessment progress
	currentQuestionIndex: number;
	currentSectionIndex: number; // For full assessment section-based navigation
	responses: AssessmentResponse[];
	isCompleted: boolean;
	startTime: Date | null;

	// Full assessment specific
	currentSection: AssessmentSection | null;
	sectionsCompleted: string[];

	// Results and Analytics
	results: AssessmentResult[];
	currentResultIndex: number;
	benchmarkData: BenchmarkData | null;
	recommendations: Recommendation[];
	historicalData: HistoricalAssessment[];
	trendAnalysis: TrendAnalysis | null;
	industryInsights: string[];

	// API submission state
	isSubmitting: boolean;
	submitError: string | null;
	isSubmitted: boolean;

	// Export state
	isExporting: boolean;
	exportError: string | null;

	// Actions
	setUserInfo: (userInfo: UserInfo) => void;
	setAssessmentType: (type: AssessmentType) => void;
	answerQuestion: (questionId: string, answer: string, score: number, domain: string) => void;
	goToNextQuestion: () => void;
	goToPreviousQuestion: () => void;
	goToQuestion: (index: number) => void;
	goToNextSection: () => void;
	goToPreviousSection: () => void;
	goToSection: (sectionIndex: number) => void;
	calculateResults: () => Promise<void>;
	generateAnalytics: () => Promise<void>;
	submitAssessment: () => Promise<boolean>;
	resetAssessment: () => void;
	clearSubmissionError: () => void;

	// Export actions
	exportResults: (options: ExportOptions) => Promise<void>;
	clearExportError: () => void;

	// Historical data actions
	loadHistoricalData: (email: string) => Promise<void>;

	// Result navigation
	goToNextResult: () => void;
	goToPreviousResult: () => void;
	goToResult: (index: number) => void;
	getCurrentResult: () => AssessmentResult | null;
	getResultCount: () => number;

	// Computed values
	getProgress: () => number;
	getCurrentQuestion: () => AssessmentQuestion | null; // Updated to support both quick and full assessments
	getResponseForQuestion: (questionId: string) => AssessmentResponse | null;
	getDomainScores: () => DomainScore[];
	getQuestionSet: () => AssessmentQuestion[]; // Returns appropriate question set based on assessment type
	getSectionProgress: () => { current: number; total: number };
}

export const useAssessmentStore = create<AssessmentState>((set, get) => ({
	// Initial state
	userInfo: null,
	assessmentType: 'quick',
	currentQuestionIndex: 0,
	currentSectionIndex: 0,
	responses: [],
	isCompleted: false,
	startTime: null,

	// Full assessment specific
	currentSection: null,
	sectionsCompleted: [],

	// Results and Analytics
	results: [],
	currentResultIndex: -1,
	benchmarkData: null,
	recommendations: [],
	historicalData: [],
	trendAnalysis: null,
	industryInsights: [],

	// API submission state
	isSubmitting: false,
	submitError: null,
	isSubmitted: false,

	// Export state
	isExporting: false,
	exportError: null,

	// Actions
	setUserInfo: (userInfo: UserInfo) => {
		set({ userInfo });

		// Also store in session storage for persistence
		sessionStorage.setItem('userInfo', JSON.stringify(userInfo));
	},

	setAssessmentType: (assessmentType: AssessmentType) => {
		set({
			assessmentType,
			currentQuestionIndex: 0,
			currentSectionIndex: 0,
			currentSection: assessmentType === 'full' ? fullAssessmentSections[0] : null,
			responses: [],
			isCompleted: false,
			sectionsCompleted: [],
		});
		sessionStorage.setItem('assessmentType', assessmentType);
	},

	answerQuestion: (questionId: string, answer: string, score: number, domain: string) => {
		set(state => {
			const existingResponseIndex = state.responses.findIndex(r => r.questionId === questionId);
			const newResponse: AssessmentResponse = {
				questionId,
				answer,
				score,
				domain: domain as AssessmentDomain,
			};

			let updatedResponses;
			if (existingResponseIndex >= 0) {
				// Update existing response
				updatedResponses = [...state.responses];
				updatedResponses[existingResponseIndex] = newResponse;
			} else {
				// Add new response
				updatedResponses = [...state.responses, newResponse];
			}

			const newState = {
				responses: updatedResponses,
				startTime: state.startTime || new Date(),
			};

			// CRITICAL FIX: Persist assessment progress to sessionStorage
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
			// Use global question set for navigation (both quick and full assessments)
			const questionSet = state.assessmentType === 'full' ? fullAssessmentQuestions : quickAssessmentQuestions;
			const maxIndex = questionSet.length - 1;
			const nextIndex = Math.min(state.currentQuestionIndex + 1, maxIndex);

			// Assessment is completed when all questions are answered
			const isCompleted = state.responses.length >= questionSet.length;

			const newState = {
				currentQuestionIndex: nextIndex,
				isCompleted,
			};

			// Persist navigation state
			try {
				sessionStorage.setItem('currentQuestionIndex', nextIndex.toString());
				sessionStorage.setItem('isCompleted', isCompleted.toString());
			} catch (error) {
				console.warn('Failed to save navigation progress:', error);
			}

			return newState;
		});
	},

	goToPreviousQuestion: () => {
		set(state => {
			const newIndex = Math.max(state.currentQuestionIndex - 1, 0);

			// Persist navigation state
			try {
				sessionStorage.setItem('currentQuestionIndex', newIndex.toString());
			} catch (error) {
				console.warn('Failed to save navigation progress:', error);
			}

			return {
				currentQuestionIndex: newIndex,
			};
		});
	},

	goToQuestion: (index: number) => {
		const state = get();
		const questionSet = state.assessmentType === 'full' ? fullAssessmentQuestions : quickAssessmentQuestions;
		const newIndex = Math.max(0, Math.min(index, questionSet.length - 1));

		set({
			currentQuestionIndex: newIndex,
		});

		// CRITICAL FIX: Persist navigation state
		try {
			sessionStorage.setItem('currentQuestionIndex', newIndex.toString());
		} catch (error) {
			console.warn('Failed to save navigation progress:', error);
		}
	},

	goToNextSection: () => {
		set(state => {
			if (state.assessmentType !== 'full') return state;

			const nextSectionIndex = Math.min(state.currentSectionIndex + 1, fullAssessmentSections.length - 1);
			const nextSection = fullAssessmentSections[nextSectionIndex];

			// Mark current section as completed
			const sectionsCompleted = [...state.sectionsCompleted];
			if (state.currentSection && !sectionsCompleted.includes(state.currentSection.id)) {
				sectionsCompleted.push(state.currentSection.id);
			}

			return {
				currentSectionIndex: nextSectionIndex,
				currentSection: nextSection,
				currentQuestionIndex: 0, // Reset to first question of new section
				sectionsCompleted,
			};
		});
	},

	goToPreviousSection: () => {
		set(state => {
			if (state.assessmentType !== 'full') return state;

			const prevSectionIndex = Math.max(state.currentSectionIndex - 1, 0);
			const prevSection = fullAssessmentSections[prevSectionIndex];

			return {
				currentSectionIndex: prevSectionIndex,
				currentSection: prevSection,
				currentQuestionIndex: 0,
			};
		});
	},

	goToSection: (sectionIndex: number) => {
		set(state => {
			if (state.assessmentType !== 'full') return state;

			const targetIndex = Math.max(0, Math.min(sectionIndex, fullAssessmentSections.length - 1));
			const targetSection = fullAssessmentSections[targetIndex];

			return {
				currentSectionIndex: targetIndex,
				currentSection: targetSection,
				currentQuestionIndex: 0,
			};
		});
	},

	calculateResults: async () => {
		const state = get();
		if (!state.userInfo || state.responses.length === 0) return;

		// Calculate domain scores
		const domainScores: DomainScore[] = [];
		const domains = ['threat', 'situation', 'response', 'risk', 'program'];

		domains.forEach(domain => {
			const domainResponses = state.responses.filter(r => r.domain === domain);
			if (domainResponses.length > 0) {
				const totalScore = domainResponses.reduce((sum, r) => sum + r.score, 0);
				const maxPossibleScore = domainResponses.length * 4; // Max score is 4 per question
				const percentage = (totalScore / maxPossibleScore) * 100;

				domainScores.push({
					domain: domain as AssessmentDomain,
					score: totalScore,
					maxScore: maxPossibleScore,
					percentage: Math.round(percentage),
				});
			}
		});

		// Calculate overall score
		const totalScore = state.responses.reduce((sum, r) => sum + r.score, 0);
		const maxPossibleScore = state.responses.length * 4;
		const overallPercentage = (totalScore / maxPossibleScore) * 100;

		// Calculate completion time
		const completionTime = state.startTime ? Math.round((new Date().getTime() - state.startTime.getTime()) / (1000 * 60)) : undefined;

		const result: AssessmentResult = {
			assessmentId: `assessment_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
			timestamp: new Date().toISOString(),
			assessmentType: state.assessmentType,
			userInfo: state.userInfo,
			responses: state.responses,
			domainScores,
			overallScore: totalScore,
			overallPercentage: Math.round(overallPercentage),
			completionTime,
			sectionsCompleted: state.sectionsCompleted,
		};

		// Add result to results array
		set(prevState => {
			const updatedResults = [...prevState.results, result];
			const newResultIndex = updatedResults.length - 1;

			// Persist to localStorage
			try {
				localStorage.setItem('assessmentResults', JSON.stringify(updatedResults));
			} catch (error) {
				console.warn('Failed to save results to localStorage:', error);
			}

			return {
				results: updatedResults,
				currentResultIndex: newResultIndex,
				isCompleted: true,
			};
		});

		// Generate analytics automatically
		await get().generateAnalytics();

		// Store results in session storage
		sessionStorage.setItem('assessmentResult', JSON.stringify(result));

		// Automatically attempt to submit to backend
		await get().submitAssessment();
	},

	submitAssessment: async () => {
		const state = get();
		const currentResult = state.results[state.currentResultIndex];

		if (!currentResult || !state.userInfo || state.isSubmitting || state.isSubmitted) {
			console.log('Submission skipped - missing data or already submitted');
			return false;
		}

		set({ isSubmitting: true, submitError: null });

		try {
			const submission: AssessmentSubmission = {
				assessmentId: currentResult.assessmentId,
				userInfo: state.userInfo,
				responses: currentResult.responses,
				domainScores: currentResult.domainScores,
				overallScore: currentResult.overallScore,
				overallPercentage: currentResult.overallPercentage,
				assessmentType: state.assessmentType,
			};

			console.log('Submitting assessment:', submission);
			console.log('API endpoint:', import.meta.env.VITE_API_BASE_URL);

			const response = await apiClient.submitAssessment(submission);

			if (response.error) {
				const errorMessage = getErrorMessage(response);
				set({
					isSubmitting: false,
					submitError: errorMessage,
					isSubmitted: false,
				});

				console.error('Assessment submission failed:', {
					error: response.error,
					status: response.status,
					fullResponse: response,
				});
				return false;
			}

			set({
				isSubmitting: false,
				submitError: null,
				isSubmitted: true,
			});

			// Clear session storage after successful submission
			sessionStorage.removeItem('assessmentResult');
			sessionStorage.removeItem('assessmentResponses');
			sessionStorage.removeItem('assessmentStartTime');

			console.log('Assessment submitted successfully:', response.data);
			return true;
		} catch (error) {
			console.error('Unexpected error during submission:', error);
			set({
				isSubmitting: false,
				submitError: 'An unexpected error occurred while submitting your assessment. Your results are saved locally.',
				isSubmitted: false,
			});
			return false;
		}
	},

	clearSubmissionError: () => {
		set({ submitError: null });
	},

	resetAssessment: () => {
		set({
			currentQuestionIndex: 0,
			currentSectionIndex: 0,
			responses: [],
			isCompleted: false,
			startTime: null,
			currentSection: null,
			sectionsCompleted: [],
			benchmarkData: null,
			recommendations: [],
			historicalData: [],
			trendAnalysis: null,
			industryInsights: [],
			isSubmitting: false,
			submitError: null,
			isSubmitted: false,
			isExporting: false,
			exportError: null,
		});

		// CRITICAL FIX: Clear session storage but keep localStorage results
		try {
			sessionStorage.removeItem('assessmentResult');
			sessionStorage.removeItem('userInfo');
			sessionStorage.removeItem('assessmentType');
			sessionStorage.removeItem('assessmentResponses');
			sessionStorage.removeItem('currentQuestionIndex');
			sessionStorage.removeItem('isCompleted');
			sessionStorage.removeItem('assessmentStartTime');
		} catch (error) {
			console.warn('Failed to clear session storage:', error);
		}
	},

	generateAnalytics: async () => {
		const state = get();
		const currentResult = state.results[state.currentResultIndex];

		if (!currentResult || !state.userInfo) return;

		try {
			// Generate benchmark data (now async for dynamic data)
			const benchmarkData = await generateBenchmarkData(currentResult);

			// Generate recommendations
			const recommendations = generateRecommendations(currentResult, benchmarkData);

			// Generate industry insights
			const industryInsights = generateIndustryInsights(currentResult, benchmarkData);

			// Analyze trends if historical data is available
			let trendAnalysis = null;
			if (state.historicalData.length > 1) {
				trendAnalysis = analyzeTrends(currentResult, state.historicalData);
			}

			// Update result with analytics
			set(prevState => {
				const updatedResults = [...prevState.results];
				if (updatedResults[prevState.currentResultIndex]) {
					updatedResults[prevState.currentResultIndex] = {
						...updatedResults[prevState.currentResultIndex],
						recommendations,
						benchmarkData,
					};
				}

				// Persist updated results
				try {
					localStorage.setItem('assessmentResults', JSON.stringify(updatedResults));
				} catch (error) {
					console.warn('Failed to save results to localStorage:', error);
				}

				return {
					results: updatedResults,
					benchmarkData,
					recommendations,
					trendAnalysis,
					industryInsights,
				};
			});
		} catch (error) {
			console.error('Failed to generate analytics:', error);
		}
	},

	exportResults: async (options: ExportOptions) => {
		const state = get();
		const currentResult = state.results[state.currentResultIndex];

		if (!currentResult) return;

		set({ isExporting: true, exportError: null });

		try {
			const { blob, filename } = await exportAssessment(currentResult, options, state.historicalData, state.trendAnalysis || undefined);

			// Create download link and trigger download
			const url = URL.createObjectURL(blob);
			const link = document.createElement('a');
			link.href = url;
			link.download = filename;
			link.click();
			URL.revokeObjectURL(url);

			set({ isExporting: false });
		} catch (error) {
			console.error('Export failed:', error);
			set({
				isExporting: false,
				exportError: error instanceof Error ? error.message : 'Export failed',
			});
		}
	},

	clearExportError: () => {
		set({ exportError: null });
	},

	loadHistoricalData: async (email: string) => {
		try {
			// Try to fetch from API first
			const response = await apiClient.listAssessments({ email, limit: 10 });

			if (response.data && response.data.assessments && response.data.assessments.length > 0) {
				const historicalData: HistoricalAssessment[] = (response.data.assessments as unknown as Record<string, unknown>[]).map((assessment: Record<string, unknown>) => ({
					assessmentId: assessment.assessmentId as string,
					timestamp: (assessment.timestamp as string) || new Date().toISOString(),
					date: (assessment.timestamp as string) || new Date().toISOString(),
					overallScore: assessment.overallPercentage as number,
					overallPercentage: assessment.overallPercentage as number,
					domainScores: (assessment.domainScores as DomainScore[]) || [],
					assessmentType: (assessment.assessmentType as AssessmentType) || 'quick',
				}));

				set({ historicalData });

				// Regenerate trend analysis with new historical data
				const state = get();
				const currentResult = state.results[state.currentResultIndex];
				if (currentResult && historicalData.length > 1) {
					const trendAnalysis = analyzeTrends(currentResult, historicalData);
					set({ trendAnalysis });
				}

				// Also store locally as backup
				localStorage.setItem(`historicalData_${email}`, JSON.stringify(historicalData));
			} else {
				// Fallback to local storage if API fails or returns no data
				const storedHistory = localStorage.getItem(`historicalData_${email}`);
				if (storedHistory) {
					const historicalData = JSON.parse(storedHistory) as HistoricalAssessment[];
					set({ historicalData });

					// Regenerate trend analysis with new historical data
					const state = get();
					const currentResult = state.results[state.currentResultIndex];
					if (currentResult && historicalData.length > 1) {
						const trendAnalysis = analyzeTrends(currentResult, historicalData);
						set({ trendAnalysis });
					}
				}
			}
		} catch (error) {
			console.error('Failed to load historical data from API, falling back to local storage:', error);

			// Fallback to local storage
			const storedHistory = localStorage.getItem(`historicalData_${email}`);
			if (storedHistory) {
				const historicalData = JSON.parse(storedHistory) as HistoricalAssessment[];
				set({ historicalData });

				// Regenerate trend analysis with new historical data
				const state = get();
				const currentResult = state.results[state.currentResultIndex];
				if (currentResult && historicalData.length > 1) {
					const trendAnalysis = analyzeTrends(currentResult, historicalData);
					set({ trendAnalysis });
				}
			}
		}
	},

	// Result navigation methods
	goToNextResult: () => {
		set(state => {
			const nextIndex = Math.min(state.currentResultIndex + 1, state.results.length - 1);
			const nextResult = state.results[nextIndex];

			return {
				currentResultIndex: nextIndex,
				benchmarkData: nextResult?.benchmarkData || null,
				recommendations: nextResult?.recommendations || [],
				trendAnalysis: null, // Reset trend analysis when navigating
			};
		});
	},

	goToPreviousResult: () => {
		set(state => {
			const prevIndex = Math.max(state.currentResultIndex - 1, 0);
			const prevResult = state.results[prevIndex];

			return {
				currentResultIndex: prevIndex,
				benchmarkData: prevResult?.benchmarkData || null,
				recommendations: prevResult?.recommendations || [],
				trendAnalysis: null, // Reset trend analysis when navigating
			};
		});
	},

	goToResult: (index: number) => {
		set(state => {
			const validIndex = Math.max(0, Math.min(index, state.results.length - 1));
			const targetResult = state.results[validIndex];

			return {
				currentResultIndex: validIndex,
				benchmarkData: targetResult?.benchmarkData || null,
				recommendations: targetResult?.recommendations || [],
				trendAnalysis: null, // Reset trend analysis when navigating
			};
		});
	},

	getCurrentResult: () => {
		const state = get();
		return state.results[state.currentResultIndex] || null;
	},

	getResultCount: () => {
		const state = get();
		return state.results.length;
	},

	// Computed values
	getProgress: () => {
		const state = get();
		const questionSet = state.assessmentType === 'full' ? fullAssessmentQuestions : quickAssessmentQuestions;
		return (state.responses.length / questionSet.length) * 100;
	},

	getCurrentQuestion: () => {
		const state = get();
		const questionSet = state.assessmentType === 'full' ? fullAssessmentQuestions : quickAssessmentQuestions;
		return questionSet[state.currentQuestionIndex] || null;
	},

	getQuestionSet: () => {
		const state = get();
		return state.assessmentType === 'full' ? fullAssessmentQuestions : quickAssessmentQuestions;
	},

	getSectionProgress: () => {
		const state = get();
		if (state.assessmentType !== 'full') {
			return { current: 1, total: 1 };
		}
		return {
			current: state.currentSectionIndex + 1,
			total: fullAssessmentSections.length,
		};
	},

	getResponseForQuestion: (questionId: string) => {
		const state = get();
		return state.responses.find(r => r.questionId === questionId) || null;
	},

	getDomainScores: () => {
		const state = get();
		const currentResult = state.results[state.currentResultIndex];

		// If viewing a saved result, return its domain scores
		if (currentResult) {
			return currentResult.domainScores;
		}

		// Otherwise calculate from current responses (for in-progress assessment)
		const domains = ['threat', 'situation', 'response', 'risk', 'program'];

		return domains.map(domain => {
			const domainResponses = state.responses.filter(r => r.domain === domain);
			if (domainResponses.length === 0) {
				return {
					domain: domain as AssessmentDomain,
					score: 0,
					maxScore: 0,
					percentage: 0,
				};
			}

			const totalScore = domainResponses.reduce((sum, r) => sum + r.score, 0);
			const maxPossibleScore = domainResponses.length * 4;
			const percentage = (totalScore / maxPossibleScore) * 100;

			return {
				domain: domain as AssessmentDomain,
				score: totalScore,
				maxScore: maxPossibleScore,
				percentage: Math.round(percentage),
			};
		});
	},
}));

// CRITICAL FIX: Complete state recovery from session and local storage
const initializeFromStorage = () => {
	try {
		const state = useAssessmentStore.getState();

		// Restore user info from session storage
		const userInfo = sessionStorage.getItem('userInfo');
		if (userInfo) {
			state.setUserInfo(JSON.parse(userInfo));
		}

		// Restore assessment type from session storage
		const assessmentType = sessionStorage.getItem('assessmentType');
		if (assessmentType) {
			state.setAssessmentType(assessmentType as AssessmentType);
		}

		// Restore results from local storage
		const results = localStorage.getItem('assessmentResults');
		if (results) {
			const parsedResults: AssessmentResult[] = JSON.parse(results);
			if (parsedResults.length > 0) {
				const currentIndex = parsedResults.length - 1;
				const currentResult = parsedResults[currentIndex];

				// Set the most recent result as current
				useAssessmentStore.setState({
					results: parsedResults,
					currentResultIndex: currentIndex,
					benchmarkData: currentResult?.benchmarkData || null,
					recommendations: currentResult?.recommendations || [],
				});
			}
		}

		// CRITICAL FIX: Restore assessment progress from session storage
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
		// If there's an error, clear potentially corrupted data
		try {
			sessionStorage.removeItem('assessmentResponses');
			sessionStorage.removeItem('currentQuestionIndex');
			sessionStorage.removeItem('isCompleted');
			sessionStorage.removeItem('assessmentStartTime');
		} catch (clearError) {
			console.warn('Failed to clear corrupted session storage:', clearError);
		}
	}
};

// Initialize on module load with proper error handling
if (typeof window !== 'undefined') {
	// Initialize immediately without setTimeout to avoid race conditions
	// Use requestAnimationFrame for next tick execution if needed
	const initStore = () => {
		try {
			initializeFromStorage();
		} catch (error) {
			console.warn('Failed to initialize store from storage:', error);
		}
	};

	// Initialize immediately if document is ready
	if (document.readyState === 'loading') {
		document.addEventListener('DOMContentLoaded', initStore);
	} else {
		initStore();
	}
}
