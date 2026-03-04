import React from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Layout } from '../components/layout';
import { Card, Button, Icon } from '../components/ui';

export const LandingPage: React.FC = () => {
	const navigate = useNavigate();

	const handleStartAssessment = () => {
		navigate('/register');
	};

	return (
		<Layout title="AI Data Risk Posture Assessment" showNavigation={true}>
			<div className="flex flex-col flex-1 relative overflow-hidden gap-24">
				<section className="bg-gray-200 py-24 flex items-center gap-4">
					<div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center flex flex-col items-center">
						<motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
							<h1 className="mb-6 text-3xl md:text-5xl">AI Data Risk Posture Assessment</h1>
							<p className="text-xl max-w-3xl mx-auto mb-8">
								Evaluate your organization's readiness to manage AI-related data risks across Policy, Training, and Technology.
							</p>
						</motion.div>
						<motion.div
							initial={{ opacity: 0, scale: 0.8 }}
							animate={{ opacity: 1, scale: 1 }}
							transition={{ duration: 0.6, delay: 0.2 }}
							className="flex flex-col space-y-3 items-center p-4 border border-gray-600 bg-white/50 rounded-lg">
							<h5 className="font-medium m-0">Assessment Sections</h5>
							<ul className="flex space-x-4">
								<li className="flex items-center">
									<span className="bg-light-blue-700 rounded-md text-white font-semibold py-1 px-3">Policy</span>
								</li>
								<li className="flex items-center">
									<span className="bg-teal-700 rounded-md text-white font-semibold py-1 px-3">Training</span>
								</li>
								<li className="flex items-center">
									<span className="bg-purple-700 rounded-md text-white font-semibold py-1 px-3">Technology</span>
								</li>
							</ul>
						</motion.div>
					</div>
				</section>

				{/* Assessment Card */}
				<section>
					<div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
						<motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.4 }} className="text-center mb-12">
							<h2>The Assessment</h2>
							<p className="max-w-2xl mx-auto">A quick evaluation to understand your organization's AI data risk posture.</p>
						</motion.div>
						<div className="max-w-2xl mx-auto">
							<motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.6 }}>
								<Card className="p-8 flex flex-col shadow-lg gap-6">
									<div className="flex items-center">
										<Icon iconName="ClipboardData" className="h-12 w-12 text-primary-600 mr-4" />
										<div>
											<h3 className="text-2xl mb-0 leading-tight">AI Data Risk Assessment</h3>
											<p>10 Questions &bull; 5-10 Minutes</p>
										</div>
									</div>
									<p className="m-0">
										Evaluate your organization's AI data risk posture across policy governance, workforce training, and technology controls.
										Receive an instant risk rating based on your responses.
									</p>
									<div className="flex flex-col gap-2">
										<div className="flex items-center text-sm">
											<span className="w-3 h-3 bg-light-blue-500 rounded-full mr-3"></span>3 questions on Policy
										</div>
										<div className="flex items-center text-sm">
											<span className="w-3 h-3 bg-teal-500 rounded-full mr-3"></span>3 questions on Training
										</div>
										<div className="flex items-center text-sm">
											<span className="w-3 h-3 bg-purple-500 rounded-full mr-3"></span>4 questions on Technology
										</div>
									</div>
									<Button onClick={handleStartAssessment} className="self-center" size="lg">
										Start Assessment
									</Button>
								</Card>
							</motion.div>
						</div>
					</div>
				</section>

				{/* Risk Posture Levels */}
				<section className="bg-gray-200 py-24 px-4">
					<div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
						<motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.8 }} className="text-center mb-12">
							<h2 className="mb-4">Risk Posture Levels</h2>
							<p className="max-w-3xl mx-auto">Your total score determines your organization's AI data risk posture level.</p>
						</motion.div>

						<div className="grid md:grid-cols-3 gap-8">
							<motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 1.0 }} className="text-center">
								<div className="bg-red-500/20 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
									<Icon iconName="XSquareFill" className="h-10 w-10 text-red-700" />
								</div>
								<h3 className="text-xl font-bold text-red-700 mb-2">High Risk - Exposed</h3>
								<p className="text-sm">Score 80-100. AI governance is in the early stages with limited visibility into AI data risk.</p>
							</motion.div>

							<motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 1.2 }} className="text-center">
								<div className="bg-yellow-500/20 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
									<Icon iconName="ExclamationSquareFill" className="h-10 w-10 text-yellow-700" />
								</div>
								<h3 className="text-xl font-bold text-yellow-700 mb-2">Moderate Risk - Inconsistent</h3>
								<p className="text-sm">Score 40-79. Some AI data risk controls in place, but gaps exist.</p>
							</motion.div>

							<motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 1.4 }} className="text-center">
								<div className="bg-green-500/20 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
									<Icon iconName="CheckSquareFill" className="h-10 w-10 text-green-700" />
								</div>
								<h3 className="text-xl font-bold text-green-700 mb-2">Low Risk - Optimized</h3>
								<p className="text-sm">Score 10-39. Mature framework with strong visibility and control over AI data risks.</p>
							</motion.div>
						</div>
					</div>
				</section>
			</div>
		</Layout>
	);
};
