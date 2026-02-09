import React from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Layout } from '../components/layout';
import { Card, Button, Icon } from '../components/ui';
import { fullAssessmentSummary } from '../config/fullAssessmentData';

export const LandingPage: React.FC = () => {
	const navigate = useNavigate();

	const handleQuickAssessment = () => {
		navigate('/register?type=quick');
	};

	const handleFullAssessment = () => {
		navigate('/register?type=full');
	};

	return (
		<Layout title="CTI-CMM Assessment" showNavigation={true}>
			<div className="flex flex-col flex-1 relative overflow-hidden">
				{/* Hero Section */}
				<div className="flex flex-col gap-20 px-4 sm:px-6 lg:px-8 py-24">
					<section>
						<div className="max-w-7xl mx-auto text-center flex flex-col items-center">
							<motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
								<h1 className="mb-6 text-4xl md:text-6xl">
									<span className="text-gradient">CTI-CMM</span> Assessment
								</h1>
								<p className="text-xl text-gray-900 max-w-3xl mx-auto mb-8">
									Evaluate your organization's Cyber Threat Intelligence program maturity across five critical domains with our comprehensive assessment
									framework.
								</p>
							</motion.div>
							<motion.div
								initial={{ opacity: 0, scale: 0.8 }}
								animate={{ opacity: 1, scale: 1 }}
								transition={{ duration: 0.6, delay: 0.2 }}
								className="flex flex-col space-y-3 items-center p-4 border border-gray-600 rounded-lg">
								<div className="flex items-center space-x-2">
									<Icon iconName="ShieldShaded" className="h-6 w-6" />
									<h5 className="font-medium m-0">Cyber Threat Intelligence - Capability Maturity Model</h5>
								</div>
								<div className="flex flex-col items-center">
									<p className="font-semibold mb-1">Assessment Domains</p>
									<ul className="flex space-x-4">
										<li className="flex items-center">
											<span className="bg-threat-700 rounded-md text-white font-semibold py-1 px-3">Threat Environment</span>
										</li>
										<li className="flex items-center">
											<span className="bg-situation-700 rounded-md text-white font-semibold py-1 px-3">Situational Awareness</span>
										</li>
										<li className="flex items-center">
											<span className="bg-response-700 rounded-md text-white font-semibold py-1 px-3">Response Integration</span>
										</li>
										<li className="flex items-center">
											<span className="bg-risk-700 rounded-md text-white font-semibold py-1 px-3">Risk Management</span>
										</li>
										<li className="flex items-center">
											<span className="bg-program-700 rounded-md text-white font-semibold py-1 px-3">Program Governance</span>
										</li>
									</ul>
								</div>
							</motion.div>
						</div>
					</section>
					{/* Assessment Options */}
					<section>
						<div className="max-w-6xl mx-auto">
							<motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.4 }} className="text-center mb-12">
								<h2>Choose Your Assessment Type</h2>
								<p className="text-gray-800 max-w-2xl mx-auto">Select the assessment that best fits your needs and available time.</p>
							</motion.div>
							<div className="grid md:grid-cols-2 gap-8">
								{/* Quick Assessment Card */}
								<motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6, delay: 0.6 }}>
									<Card className="p-8 h-full flex flex-col shadow-lg gap-6">
										<div className="flex items-center">
											<Icon iconName="Speedometer2" className="h-12 w-12 text-primary-600 mr-4" />
											<div>
												<h3 className="text-2xl mb-0 leading-tight">Quick Assessment</h3>
												<p className="text-gray-700">11 Questions • 5-10 Minutes</p>
											</div>
										</div>
										<p className="text-gray-800 m-0">
											Get a rapid overview of your CTI program maturity with focused questions across all five domains. Perfect for initial evaluation and
											benchmarking.
										</p>
										<div className="flex flex-col gap-2 text-gray-700 flex-grow">
                                            <p className="mb-2">This quiz includes:</p>
											<div className="flex items-center text-sm">
												<span className="w-3 h-3 bg-threat-500 rounded-full mr-3"></span>2 questions on Threat Environment
											</div>
											<div className="flex items-center text-sm">
												<span className="w-3 h-3 bg-situation-500 rounded-full mr-3"></span>2 questions on Situational Awareness
											</div>
											<div className="flex items-center text-sm">
												<span className="w-3 h-3 bg-response-500 rounded-full mr-3"></span>2 questions on Response Integration
											</div>
											<div className="flex items-center text-sm">
												<span className="w-3 h-3 bg-risk-500 rounded-full mr-3"></span>2 questions on Risk Management
											</div>
											<div className="flex items-center text-sm">
												<span className="w-3 h-3 bg-program-500 rounded-full mr-3"></span>3 questions on Program Governance
											</div>
										</div>
										<Button onClick={handleQuickAssessment} className="self-center" size="lg">
											Start Quick Assessment
										</Button>
									</Card>
								</motion.div>
								{/* Full Assessment Card */}
								<motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6, delay: 0.8 }}>
									<Card className="p-8 h-full flex flex-col border-2 border-primary-600 shadow-lg gap-6">
										<div className="flex items-center">
											<Icon iconName="Check2Circle" className="h-12 w-12 text-primary-600 mr-4" />
											<div>
												<h3 className="text-2xl mb-0 leading-tight">Full Assessment</h3>
												<p className="text-gray-700">
													{fullAssessmentSummary.totalQuestions} Questions • {fullAssessmentSummary.estimatedMinutes} Minutes
												</p>
											</div>
										</div>
										<p className="text-gray-800 m-0 flex-grow">
											Comprehensive evaluation covering all aspects of CTI program maturity across {fullAssessmentSummary.totalSections} detailed sections.
											Includes advanced analytics, benchmarking, and detailed improvement recommendations.
										</p>
										<div className="flex flex-col gap-2 text-gray-700">
                                            <p className="mb-2">This quiz includes:</p>
											<div className="flex items-center text-sm">
												<span className="w-3 h-3 bg-threat-500 rounded-full mr-3"></span>
												{fullAssessmentSummary.domainBreakdown.threat} questions on Threat Intelligence
											</div>
											<div className="flex items-center text-sm">
												<span className="w-3 h-3 bg-situation-500 rounded-full mr-3"></span>
												{fullAssessmentSummary.domainBreakdown.situation} questions on Situational Awareness
											</div>
											<div className="flex items-center text-sm">
												<span className="w-3 h-3 bg-response-500 rounded-full mr-3"></span>
												{fullAssessmentSummary.domainBreakdown.response} questions on Response Integration
											</div>
											<div className="flex items-center text-sm">
												<span className="w-3 h-3 bg-risk-500 rounded-full mr-3"></span>
												{fullAssessmentSummary.domainBreakdown.risk} questions on Risk Management
											</div>
											<div className="flex items-center text-sm">
												<span className="w-3 h-3 bg-program-500 rounded-full mr-3"></span>
												{fullAssessmentSummary.domainBreakdown.program} questions on Program Governance
											</div>
										</div>
										<div className="border border-primary-600 rounded-lg p-4">
											<p className="text-primary-600 text-sm font-medium mb-2 flex items-center">
												<Icon iconName="ClipboardData" className="h-5 w-5 mr-2" />
												Advanced Features
											</p>
											<ul className="text-gray-700 text-sm space-y-1">
												<li>• Industry benchmarking and peer comparison</li>
												<li>• Personalized improvement recommendations</li>
												<li>• Historical trend analysis</li>
												<li>• Export reports (PDF, Excel, JSON)</li>
											</ul>
										</div>
										<Button onClick={handleFullAssessment} className="self-center" size='lg'>
											Start Full Assessment
										</Button>
									</Card>
								</motion.div>
							</div>
						</div>
					</section>
				</div>

				{/* Features Section */}
				<section className="bg-gray-200 py-24 px-4 sm:px-6 lg:px-8">
					<div className="max-w-6xl mx-auto">
						<motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 1.0 }} className="text-center mb-12">
							<h2 className="mb-4">Assessment Features</h2>
							<p className="text-gray-800 max-w-3xl mx-auto">Our assessment platform provides comprehensive insights into your CTI program maturity.</p>
						</motion.div>

						<div className="grid md:grid-cols-3 gap-8">
							<motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 1.2 }} className="text-center">
								<div className="bg-primary-500/20 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
									<Icon iconName="BarChartLine" className="h-12 w-12 text-primary-600" />
								</div>
								<h3 className="text-xl font-bold text-black mb-2">Real-time Scoring</h3>
								<p className="text-gray-700">Get immediate feedback with dynamic scoring across all five CTI domains.</p>
							</motion.div>

							<motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 1.4 }} className="text-center">
								<div className="bg-primary-500/20 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
									<Icon iconName="PieChart" className="h-12 w-12 text-primary-600" />
								</div>
								<h3 className="text-xl font-bold text-black mb-2">Visual Analytics</h3>
								<p className="text-gray-700">Interactive radar charts and detailed breakdowns of your maturity scores.</p>
							</motion.div>

							<motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 1.6 }} className="text-center">
								<div className="bg-primary-500/20 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
									<Icon iconName="ShieldShaded" className="h-12 w-12 text-primary-600" />
								</div>
								<h3 className="text-xl font-bold text-black mb-2">Secure & Private</h3>
								<p className="text-gray-700">Your assessment data is securely stored and encrypted with enterprise-grade security.</p>
							</motion.div>
						</div>
					</div>
				</section>
			</div>
		</Layout>
	);
};
