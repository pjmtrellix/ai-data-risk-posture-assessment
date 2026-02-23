import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer } from 'recharts';
import { Layout } from '../components/layout';
import { Card, Button, Icon } from '../components/ui';
import { AdvancedAnalytics } from '../components/AdvancedAnalytics';
import { useAssessmentStore } from '../hooks/useAssessmentStore';
import { domainInfo } from '../config/assessmentData';
import { sanitizeUserInfo } from '../utils/sanitization';

export const ResultsPage: React.FC = () => {
	const navigate = useNavigate();
	const [showAdvancedAnalytics, setShowAdvancedAnalytics] = useState(false);

	const {
		results,
		currentResultIndex,
		userInfo,
		benchmarkData,
		recommendations,
		trendAnalysis,
		historicalData,
		industryInsights,
		resetAssessment,
		isSubmitting,
		submitError,
		isSubmitted,
		submitAssessment,
		clearSubmissionError,
		goToNextResult,
		goToPreviousResult,
		getResultCount,
	} = useAssessmentStore();

	const result = results[currentResultIndex] || null;

	// SECURITY FIX: Sanitize user info to prevent XSS attacks
	const sanitizedUserInfo = userInfo ? sanitizeUserInfo(userInfo) : null;

	// Redirect if no results available and load historical data
	useEffect(() => {
		if (!result || !userInfo) {
			navigate('/');
			return;
		}

		// Show advanced analytics for full assessments by default
		if (result.assessmentType === 'full') {
			setShowAdvancedAnalytics(true);
		}
	}, [result, userInfo, navigate]);

	if (!result || !userInfo) {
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

	// Prepare data for radar chart
	const radarData = result.domainScores.map(score => ({
		domain: domainInfo[score.domain].name,
		fullName: domainInfo[score.domain].fullName,
		score: score.percentage,
		maxScore: 100,
		color: domainInfo[score.domain].color,
		fill: domainInfo[score.domain].color,
		stroke: domainInfo[score.domain].color,
	}));

	const handleStartNew = () => {
		resetAssessment();
		navigate('/');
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
		link.download = `cti-assessment-results-${new Date().toISOString().split('T')[0]}.json`;
		link.click();
		URL.revokeObjectURL(url);
	};

	const getMaturityLevel = (percentage: number) => {
		if (percentage >= 85)
			return {
				level: 'Optimized & Integrated',
				color: 'green',
				description: 'Excellent maturity',
				icon: 'CheckSquareFill' as const,
			};
		if (percentage >= 65)
			return {
				level: 'Defined & Repeatable',
				color: 'light-blue',
				description: 'Good maturity',
				icon: 'DashSquareFill' as const,
			};
		if (percentage >= 45)
			return {
				level: 'Emerging',
				color: 'yellow',
				description: 'Developing maturity',
				icon: 'ExclamationSquareFill' as const,
			};
		return {
			level: 'Ad hoc',
			color: 'red',
			description: 'Limited maturity',
			icon: 'XSquareFill' as const,
		};
	};

	const overallMaturity = getMaturityLevel(result.overallPercentage);

	return (
		<Layout title="Assessment Results" showNavigation={true} showFooter={true}>
			<div className="flex-1 overflow-y-auto">
				{/* Header Section */}
				<section className="bg-gray-200 py-12 px-4 sm:px-6 lg:px-8">
					<div className="max-w-6xl mx-auto flex justify-between items-center">
                        <button
                            onClick={goToPreviousResult}
                            disabled={currentResultIndex === 0}
                            className="p-2 hover:bg-gray-300 disabled:opacity-25 disabled:cursor-not-allowed rounded-lg transition-colors">
                            <Icon iconName="ChevronLeft" className="h-8 w-8 text-blue-700" />
                        </button>
                        <div className="mx-auto flex-1">
                            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="text-center">
                                <div className="flex flex-col items-center justify-center mb-4 gap-4">
                                    <h1 className="text-3xl md:text-5xl">Your Threat Intelligence Maturity<br className='hide md:inline'></br>Assessment Results</h1>
                                    <div className="flex flex-col items-center gap-4">
                                        <div className="flex gap-4 items-center rounded-full bg-white pe-4">
                                            {result.assessmentType === 'quick' ? (
                                                <div className="text-xl font-semibold flex items-center gap-2 px-4 py-2 rounded-full text-white bg-primary-600">
                                                    <Icon iconName="Speedometer2" className="h-8 w-8" />
                                                    <span>
                                                        <i>Quick</i>
                                                    </span>
                                                </div>
                                            ) : (
                                                <div className="text-xl font-semibold flex items-center gap-2 px-4 py-2 rounded-full text-white bg-primary-600">
                                                    <Icon iconName="Check2Circle" className="h-8 w-8" />
                                                    <span>
                                                        <i>Full</i>
                                                    </span>
                                                </div>
                                            )}
                                            <span className="text-xl font-semibold">Completed on {new Date(result.timestamp).toLocaleDateString()}</span>
                                        </div>
                                        {getResultCount() > 1 && (
                                            <p className="text-gray-700 leading-tight">
                                                Assessment {currentResultIndex + 1} of {getResultCount()}
                                            </p>
                                        )}
                                    </div>
                                </div>
                                {/* Overall Score */}
                            </motion.div>
                        </div>
                        <button
                            onClick={goToNextResult}
                            disabled={currentResultIndex === getResultCount() - 1}
                            className="p-2 hover:bg-gray-300 disabled:opacity-25 disabled:cursor-not-allowed rounded-lg transition-colors">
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
									<div className="flex items-center justify-between">
										<div className="flex items-center">
											<Icon iconName="CheckCircle" className="h-5 w-5 text-green-700 mr-3" />
											<span className="text-green-700">Assessment successfully submitted and saved!</span>
										</div>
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
												<div className="text-red-700 text-sm">Your results are saved locally and you can try again.</div>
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
							{/* Radar Chart */}
							<motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6, delay: 0.2 }}>
								<Card className="p-6 h-full flex flex-col gap-5">
									<h2 className="text-xl font-bold m-0">Domain Maturity Overview</h2>
                                    <div className="flex items-center px-6 py-3 bg-gray-100 border border-gray-500 rounded-lg">
										<Icon iconName="GraphUpArrow" className={`w-10 h-10 mr-3 text-${overallMaturity.color}-700`} />
										<div className="text-left">
											<div className="text-sm text-gray-700 font-semibold">Overall Maturity</div>
											<div className={`text-xl font-bold text-${overallMaturity.color}-700 flex items-center`}>
												<Icon iconName={overallMaturity.icon} className="w-5 h-5 mr-2 inline" />
												<span>
													{result.overallPercentage}% {overallMaturity.level}
												</span>
											</div>
										</div>
									</div>
									<div className="grow w-full" id="polarChartContainer">
										<ResponsiveContainer width="100%" height="100%">
											<RadarChart data={radarData} margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
												<PolarGrid stroke="#777" strokeWidth={1.5} gridType="polygon" />
												<PolarAngleAxis dataKey="domain" tick={{ fontSize: 12, fill: '#888', fontWeight: 700 }} className="text-sm" />
												<PolarRadiusAxis
													angle={90}
													domain={[0, 100]}
													tick={{ fontSize: 11, fill: '#000', fontWeight: 600, transform: 'translate(4 5)' }}
													tickCount={5}
													stroke="#000"
													opacity={1}
												/>
												<Radar
													name="Maturity Score"
													dataKey="score"
													stroke="#666"
													fill="#777"
													fillOpacity={0.3}
													strokeWidth={2.5}
													dot={{ fill: '#333', strokeWidth: 2, r: 4 }}
												/>
											</RadarChart>
										</ResponsiveContainer>
									</div>
									<p className="text-gray-700 text-sm m-0">
										This radar chart visualizes your organization's maturity across all five CTI domains. Higher values indicate greater capability maturity.
									</p>
								</Card>
							</motion.div>

							{/* Domain Breakdown */}
							<motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6, delay: 0.4 }}>
								<Card className="p-6 h-full flex flex-col gap-5">
									<h2 className="text-xl font-bold m-0">Detailed Domain Analysis</h2>
										{result.domainScores.map(score => {
											const domain = domainInfo[score.domain];
											const maturity = getMaturityLevel(score.percentage);

											return (
												<div key={score.domain} className="border border-gray-500 rounded-lg p-3 bg-gray-100">
													<div className="flex items-center justify-between mb-1">
														<div className="flex items-center gap-3">
															<span className={`text-xl icon-recolor-${domain.color}`}>{domain.icon}</span>
															<div>
																<div className={`font-bold text-${domain.color}-600 leading-none text-lg`}>{domain.name}</div>
																<div className="text-[13px] font-semibold">{domain.fullName}</div>
															</div>
														</div>
														<div className="text-right">
															<div className="text-sm text-gray-700">
																{score.score}/{score.maxScore}
															</div>
														</div>
													</div>

													{/* Progress Bar */}
													<div className="w-full bg-gray-300 rounded-full h-2">
														<div
															className={`bg-${domain.color}-500 h-2 rounded-full transition-all duration-500`}
															style={{ width: `${score.percentage}%` }}
														/>
													</div>

													<div className={`mt-2 flex items-center px-2 py-1 border rounded-md bg-white`}>
														<Icon iconName={maturity.icon} className={`h-5 w-5 mr-2 text-${maturity.color}-700`} />
														<div className={`text-md font-bold text-${maturity.color}-700`}>{score.percentage}%</div>
														<span className={`text-md font-bold text-${maturity.color}-700`}> &nbsp;{maturity.level}&nbsp;</span>
														<span className="text-[13px] text-gray-700">({maturity.description})</span>
														<div className="flex shrink-0"></div>
													</div>
												</div>
											);
										})}
								</Card>
							</motion.div>
						</div>

						{/* User Context */}
						<motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.6 }} className="mt-8">
							<Card className="p-6">
								<h2 className="text-xl font-bold  mb-4">Assessment Context</h2>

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
												<span className="font-bold">Type:</span> {result.assessmentType === 'full' ? 'Full Assessment' : 'Quick Assessment'}
											</div>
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

						{/* Advanced Analytics Section */}
						{/* {benchmarkData && recommendations.length > 0 && ( */}
						{benchmarkData && recommendations.length > 0 && (
							<motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.7 }} className="mt-8">
								<Card className="p-6">
									<div className="flex items-center justify-between mb-4">
										<div className="flex items-center">
											<Icon iconName="BarChartLine" className="h-6 w-6 text-primary-600 mr-3" />
											<h2 className="text-xl font-bold">Advanced Analytics & Insights</h2>
										</div>
										<Button onClick={() => setShowAdvancedAnalytics(!showAdvancedAnalytics)} variant="secondary" className="flex items-center">
											{showAdvancedAnalytics ? (
												<>
													<Icon iconName="ChevronUp" className="mr-2" />
													Hide Details
												</>
											) : (
												<>
													<Icon iconName="ChevronDown" className="mr-2" />
													View Details
												</>
											)}
										</Button>
									</div>

									{!showAdvancedAnalytics && (
										<div className="grid md:grid-cols-3 gap-6">
											<div className="text-center">
												<Icon iconName="GraphUpArrow" className="h-8 w-8 text-primary-600 mx-auto mb-2" />
												<h4 className="font-medium  mb-1">Industry Ranking</h4>
												<p className="text-primary-600 text-lg font-bold">{benchmarkData.industry.percentile}th percentile</p>
												<p className="text-gray-700 text-sm">vs. {benchmarkData.industry.sampleSize.toLocaleString()} peers</p>
											</div>
											<div className="text-center">
												<Icon iconName="CheckCircle" className="h-8 w-8 text-green-400 mx-auto mb-2" />
												<h4 className="font-medium  mb-1">Recommendations</h4>
												<p className="text-green-400 text-lg font-bold">{recommendations.filter(r => r.priority === 'high').length} High Priority</p>
												<p className="text-gray-700 text-sm">{recommendations.length} total recommendations</p>
											</div>
											<div className="text-center">
												{trendAnalysis ? (
													<>
														<div className="mx-auto mb-2">
															{trendAnalysis.overallTrend === 'improving' && <Icon iconName="GraphUpArrow" className="h-8 w-8 text-green-400" />}
															{trendAnalysis.overallTrend === 'declining' && <Icon iconName="GraphDownArrow" className="h-8 w-8 text-red-400" />}
															{trendAnalysis.overallTrend === 'stable' && <Icon iconName="ArrowRight" className="h-8 w-8 text-gray-700" />}
														</div>
														<h4 className="font-medium  mb-1">Trend Analysis</h4>
														<p className="text-blue-400 text-lg font-bold capitalize">{trendAnalysis.overallTrend}</p>
														<p className="text-gray-700 text-sm">
															{trendAnalysis.trendPercentage > 0 ? '+' : ''}
															{trendAnalysis.trendPercentage.toFixed(1)}% change
														</p>
													</>
												) : (
													<>
														<Icon iconName="ClipboardDataFill" className="h-8 w-8 text-blue-400 mx-auto mb-2" />
														<h4 className="font-medium  mb-1">Assessment Data</h4>
														<p className="text-blue-400 text-lg font-bold">{result.responses.length} Responses</p>
														<p className="text-gray-700 text-sm">Comprehensive analysis available</p>
													</>
												)}
											</div>
										</div>
									)}

									{showAdvancedAnalytics && (
										<AdvancedAnalytics
											benchmarkData={benchmarkData}
											recommendations={recommendations}
											trendAnalysis={trendAnalysis || undefined}
											historicalData={historicalData}
											industryInsights={industryInsights}
										/>
									)}
								</Card>
							</motion.div>
						)}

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
								These results provide insight into your current CTI program maturity. Consider using this assessment regularly to track improvements and identify
								areas for growth.
							</p>
						</motion.div>
					</div>
				</section>
			</div>
		</Layout>
	);
};
