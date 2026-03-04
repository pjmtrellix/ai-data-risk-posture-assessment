import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Layout } from '../components/layout';
import { Card, Button, Icon } from '../components/ui';
import { useAssessmentStore } from '../hooks/useAssessmentStore';
import { sectionLabels } from '../config/assessmentData';
import { sanitizeUserInfo } from '../utils/sanitization';
import { RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, ResponsiveContainer, Tooltip } from 'recharts';

export const ResultsPage: React.FC = () => {
	const navigate = useNavigate();

	const {
		results,
		currentResultIndex,
		userInfo,
		resetAssessment,
		isSubmitting,
		submitError,
		isSubmitted,
		submitAssessment,
		clearSubmissionError,
		goToNextResult,
		goToPreviousResult,
		getCurrentResult,
	} = useAssessmentStore();

	const result = getCurrentResult();
	const sanitizedUserInfo = result ? sanitizeUserInfo(result.userInfo) : userInfo ? sanitizeUserInfo(userInfo) : null;
	const hasMultipleResults = results.length > 1;

	useEffect(() => {
		if (results.length === 0) {
			navigate('/');
		}
	}, [results, navigate]);

	if (!result) {
		return (
			<Layout title="Assessment Results" showNavigation={true} showFooter={true}>
				<div className="flex-1 flex items-center justify-center">
					<div className="text-center">
						<div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
						<p className="text-gray-700">Loading results...</p>
					</div>
				</div>
			</Layout>
		);
	}

	const handleStartNew = () => {
		resetAssessment();
		navigate('/register');
	};

	const handleRetrySubmission = async () => {
		clearSubmissionError();
		await submitAssessment();
	};

	const handleDownloadResults = () => {
		const dataStr = JSON.stringify(result, null, 2);
		const dataBlob = new Blob([dataStr], { type: 'application/json' });
		const url = URL.createObjectURL(dataBlob);
		const link = document.createElement('a');
		link.href = url;
		link.download = `ai-risk-assessment-${new Date().toISOString().split('T')[0]}.json`;
		link.click();
		URL.revokeObjectURL(url);
	};

	const getRiskColor = (riskPosture: string) => {
		switch (riskPosture) {
			case 'High':
				return 'red';
			case 'Medium':
				return 'yellow';
			case 'Low':
				return 'green';
			default:
				return 'gray';
		}
	};

	const getRiskIcon = (riskPosture: string) => {
		switch (riskPosture) {
			case 'High':
				return 'XSquareFill' as const;
			case 'Medium':
				return 'ExclamationSquareFill' as const;
			case 'Low':
				return 'CheckSquareFill' as const;
			default:
				return 'DashSquareFill' as const;
		}
	};

	const riskColor = getRiskColor(result.riskPosture);
	const riskIcon = getRiskIcon(result.riskPosture);

	const getSectionRisk = (percentage: number) => {
		if (percentage >= 80) return { level: 'Exposed', color: 'red', icon: 'XSquareFill' as const, description: 'Significant gaps in this area', riskClass: 'risk-exposed' };
		if (percentage >= 40) return { level: 'Moderate', color: 'yellow', icon: 'ExclamationSquareFill' as const, description: 'Some controls in place, gaps remain', riskClass: 'risk-inconsistent' };
		return { level: 'Optimized', color: 'green', icon: 'CheckSquareFill' as const, description: 'Strong maturity in this area', riskClass: 'risk-optimized' };
	};

	return (
		<Layout title="Assessment Results" showNavigation={true} showFooter={true}>
			<div className="flex-1 overflow-y-auto">
				{/* Header Section */}
				<section className="bg-gray-200 py-12 px-4 sm:px-6 lg:px-8">
					<div className="max-w-6xl mx-auto flex justify-between items-center">
						<button
							onClick={goToPreviousResult}
							disabled={currentResultIndex === 0}
							className="p-2 hover:bg-gray-300 disabled:opacity-25 disabled:cursor-not-allowed rounded-lg transition-colors"
							aria-label="Previous result">
							<Icon iconName="ChevronLeft" className="h-8 w-8 text-blue-700" />
						</button>
						<div className="mx-auto flex-1">
							<motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="text-center">
								<div className="flex flex-col items-center justify-center mb-4 gap-4">
									<h1 className="text-3xl md:text-5xl">
										Your AI Data Risk Posture
										<br className="hide md:inline"></br>
										Assessment Results
									</h1>
									<div className="flex gap-4 items-center rounded-full bg-white px-4 py-2">
										<span className="text-xl font-semibold">Completed on {new Date(result.timestamp).toLocaleDateString()}</span>
									</div>
									{hasMultipleResults && (
										<p className="text-gray-700 leading-tight">
											Assessment {currentResultIndex + 1} of {results.length}
										</p>
									)}
								</div>
							</motion.div>
						</div>
						<button
							onClick={goToNextResult}
							disabled={currentResultIndex === results.length - 1}
							className="p-2 hover:bg-gray-300 disabled:opacity-25 disabled:cursor-not-allowed rounded-lg transition-colors"
							aria-label="Next result">
							<Icon iconName="ChevronRight" className="h-8 w-8 text-blue-700" />
						</button>
					</div>
				</section>

				{/* Submission Status */}
				<section className="px-4 sm:px-6 lg:px-8 -mt-12 -mb-12">
					<div className="max-w-6xl mx-auto">
						<motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.2 }}>
							{isSubmitting && (
								<Card className="p-4 bg-blue-100 border-blue-600">
									<div className="flex items-center">
										<div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-700 mr-3"></div>
										<span className="text-blue-700">Submitting your assessment results...</span>
									</div>
								</Card>
							)}
							{isSubmitted && !submitError && (
								<Card className="p-4 bg-green-100 border-green-600">
									<div className="flex items-center">
										<Icon iconName="CheckCircle" className="h-5 w-5 text-green-700 mr-3" />
										<span className="text-green-700">Assessment successfully submitted and saved!</span>
									</div>
								</Card>
							)}
							{submitError && (
								<Card className="p-4 bg-red-100 border-red-600">
									<div className="flex items-center justify-between">
										<div className="flex items-center">
											<Icon iconName="XOctagonFill" className="h-10 w-10 text-red-700 mr-4" />
											<div>
												<div className="text-red-700 font-semibold">Submission Failed</div>
												<div className="text-red-700 text-sm">{submitError}</div>
											</div>
										</div>
										<Button
											onClick={handleRetrySubmission}
											variant="secondary"
											className="ml-4 bg-red-700 hover:bg-red-600 border-red-600"
											disabled={isSubmitting}>
											Retry
										</Button>
									</div>
								</Card>
							)}
						</motion.div>
					</div>
				</section>

				{/* Main Content */}
				<section className="py-24 px-4 sm:px-6 lg:px-8">
					<div className="max-w-6xl mx-auto">
						<div className="grid lg:grid-cols-2 gap-8">
							{/* Risk Posture */}
							<motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6, delay: 0.2 }}>
								<Card className="p-6 h-full flex flex-col gap-5">
									<h2 className="text-xl font-bold m-0">Risk Posture</h2>
									<div className={`flex items-center px-6 py-4 bg-${riskColor}-50 border border-${riskColor}-500 rounded-lg`}>
										<Icon iconName={riskIcon} className={`w-12 h-12 mr-4 text-${riskColor}-700`} />
										<div>
											<div className={`text-2xl font-bold text-${riskColor}-700`}>
												{result.riskPosture} Risk - {result.riskPostureLabel}
											</div>
											<div className="text-sm text-gray-700 mt-1">
												Risk Score: {result.totalScore} / {result.maxPossibleScore}
												<span className="text-xs ml-1">(lower is better)</span>
											</div>
										</div>
									</div>
									<div className="w-full flex justify-center" id="polarChartContainer" style={{ height: 350 }}>
										<ResponsiveContainer width="100%" height="100%">
											<RadarChart
												data={result.sectionScores.map(score => ({
													section: sectionLabels[score.section].name,
													score: Math.round((score.score / score.maxScore) * 100),
													fullMark: 100,
												}))}>
												<PolarGrid stroke="#d1d5db" />
												<PolarAngleAxis dataKey="section" tick={{ fill: '#374151', fontSize: 14, fontWeight: 600 }} />
												<PolarRadiusAxis angle={90} domain={[0, 100]} tick={{ fill: '#6b7280', fontSize: 11 }} tickCount={6} />
												<Tooltip
													formatter={(value: number) => [`${value}%`, 'Score']}
													contentStyle={{ backgroundColor: '#fff', border: '1px solid #d1d5db', borderRadius: '8px', fontSize: 13 }}
												/>
												<Radar name="Score" dataKey="score" stroke="#2814ff" fill="#2814ff" fillOpacity={0.2} strokeWidth={2} />
											</RadarChart>
										</ResponsiveContainer>
									</div>
									<p className="text-gray-700">{result.riskPostureDescription}</p>
								</Card>
							</motion.div>

							{/* Section Breakdown */}
							<motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6, delay: 0.4 }}>
								<Card className="p-6 h-full flex flex-col gap-5">
									<h2 className="text-xl font-bold m-0">Section Breakdown</h2>
									{result.sectionScores.map(score => {
										const section = sectionLabels[score.section];
										const percentage = Math.round((score.score / score.maxScore) * 100);
										const sectionRisk = getSectionRisk(percentage);
										return (
											<div key={score.section} className="border border-gray-500 rounded-lg p-3 bg-gray-100">
												<div className="flex items-center justify-between mb-1">
													<div className="flex items-center gap-3">
														<span className={`icon-recolor-${section.color}`}>{section.dot}</span>
														<div>
															<div className={`font-bold text-${section.color}-700 text-lg leading-none`}>{section.name}</div>
															<div className="text-[13px] font-semibold">{section.description}</div>
														</div>
													</div>
													<div className="text-sm text-gray-700">
														{score.score}/{score.maxScore}
													</div>
												</div>
												<div className="w-full bg-gray-300 rounded-full h-2">
												<div className={`risk-bar risk-bar-${section.color} ${sectionRisk.riskClass}`} style={{ width: `${percentage}%` }} />
												</div>
												<div className="mt-2 flex items-center px-2 py-1 border rounded-md bg-white">
													<Icon iconName={sectionRisk.icon} className={`h-5 w-5 mr-2 text-${sectionRisk.color}-700`} />
													<div className={`text-md font-bold text-${sectionRisk.color}-700`}>{percentage}%</div>
													<span className={`text-md font-bold text-${sectionRisk.color}-700`}>&nbsp;{sectionRisk.level}&nbsp;</span>
													<span className="text-[13px] text-gray-700">({sectionRisk.description})</span>
												</div>
											</div>
										);
									})}
								</Card>
							</motion.div>
						</div>

						{/* Assessment Context */}
						<motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.6 }} className="mt-8">
							<Card className="p-6">
								<h2 className="text-xl font-bold mb-4">Assessment Context</h2>
								<div className="grid md:grid-cols-3 gap-6">
									<div>
										<h3 className="text-sm uppercase font-bold mb-2">Participant Information</h3>
										<div className="space-y-1 text-sm text-gray-700">
											<div>
												<span className="font-bold">Name:</span> {sanitizedUserInfo?.name || 'N/A'}
											</div>
											<div>
												<span className="font-bold">Title:</span> {sanitizedUserInfo?.title || 'N/A'}
											</div>
											<div>
												<span className="font-bold">Email:</span> {sanitizedUserInfo?.email || 'N/A'}
											</div>
										</div>
									</div>
									<div>
										<h3 className="text-sm uppercase font-bold mb-2">Organization Details</h3>
										<div className="space-y-1 text-sm text-gray-700">
											<div>
												<span className="font-bold">Industry:</span> {sanitizedUserInfo?.industry || 'N/A'}
											</div>
											<div>
												<span className="font-bold">Region:</span> {sanitizedUserInfo?.region || 'N/A'}
											</div>
											<div>
												<span className="font-bold">Company Size:</span> {sanitizedUserInfo?.companySize || 'N/A'}
											</div>
										</div>
									</div>
									<div>
										<h3 className="text-sm uppercase font-bold mb-2">Assessment Details</h3>
										<div className="space-y-1 text-sm text-gray-700">
											<div>
												<span className="font-bold">Questions:</span> {result.responses.length}
											</div>
											<div>
												<span className="font-bold">Completed:</span> {new Date(result.timestamp).toLocaleString()}
											</div>
											{!!result.completionTime && (
												<div>
													<span className="font-bold">Duration:</span> {result.completionTime} minutes
												</div>
											)}
										</div>
									</div>
								</div>
							</Card>
						</motion.div>

						{/* Action Buttons */}
						<motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.8 }} className="mt-8 text-center">
							<div className="flex flex-col sm:flex-row gap-4 justify-center">
								<Button onClick={handleDownloadResults} variant="secondary" size="lg">
									<Icon iconName="Download" size={20} />
									Download Results
								</Button>
								<Button onClick={handleStartNew} size="lg">
									<Icon iconName="ArrowClockwise" size={20} />
									Take New Assessment
								</Button>
							</div>
							<p className="text-gray-700 text-sm mt-4 max-w-2xl mx-auto italic">
								These results provide insight into your organization's AI data risk posture. Consider using this assessment regularly to track improvements.
							</p>
						</motion.div>
					</div>
				</section>
			</div>
		</Layout>
	);
};
