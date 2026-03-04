import React from 'react';
import { Layout } from '../components/layout/Layout';
import { motion } from 'framer-motion';
import { Icon } from '../components/ui';
import { Card } from '../components/ui/Card';

export const AboutPage: React.FC = () => {
	return (
		<Layout title="About the Assessment" showNavigation={true}>
			<div className="flex flex-col flex-1 relative overflow-hidden gap-24">
				<section className="bg-gray-200 py-24 flex items-center gap-4">
					<div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
						<h1 className="text-3xl md:text-5xl text-center self-center">About the AI Data Risk Posture Assessment</h1>
					</div>
				</section>
				<section>
					<div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
						<h3 className="text-2xl mb-3">What is this Assessment?</h3>
						<p className="leading-relaxed">
							The AI Data Risk Posture Assessment is designed to help organizations evaluate their readiness to manage AI-related data risks.
							It provides a structured approach to evaluating your organization across three critical areas: Policy, Training, and Technology.
						</p>
					</div>
				</section>

				<section>
					<div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col gap-8">
						<motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.4 }} className="text-center">
							<h2 className="m-0">The Assessment</h2>
						</motion.div>
						<motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6, delay: 0.6 }}>
							<Card className="p-8 h-full flex flex-col shadow-lg gap-6">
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
							</Card>
						</motion.div>
					</div>
				</section>

				<section>
					<div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex gap-20">
						<div>
							<h3 className="text-2xl mb-3">The Three Sections</h3>
							<div className="grid gap-3">
								<div className="flex items-start">
									<div className="ms-2 w-32 text-light-blue-600 font-bold">POLICY</div>
									<p className="flex-1">AI governance policies, acceptable use, and regulatory compliance</p>
								</div>
								<div className="flex items-start">
									<div className="ms-2 w-32 text-teal-600 font-bold">TRAINING</div>
									<p className="flex-1">Workforce AI risk awareness and real-time training capabilities</p>
								</div>
								<div className="flex items-start">
									<div className="ms-2 w-32 text-purple-600 font-bold">TECHNOLOGY</div>
									<p className="flex-1">Browser management, data loss prevention, and monitoring controls</p>
								</div>
							</div>
						</div>
						<div>
							<h3 className="text-2xl mb-3">Risk Posture Levels</h3>
							<div className="grid grid-cols-[150px_auto] gap-2">
								<div className="flex gap-2 items-center font-bold text-red-700">
									<Icon className="inline h-5 w-5" iconName="XSquareFill"></Icon>Exposed
								</div>
								<span>Early-stage AI governance with limited controls</span>
								<div className="flex gap-2 items-center font-bold text-yellow-700">
									<Icon className="inline h-5 w-5" iconName="ExclamationSquareFill"></Icon>Moderate
								</div>
								<span>Some controls in place but gaps remain</span>
								<div className="flex gap-2 items-center font-bold text-green-700">
									<Icon className="inline h-5 w-5" iconName="CheckSquareFill"></Icon>Optimized
								</div>
								<span>Mature framework with strong visibility and control</span>
							</div>
						</div>
					</div>
				</section>

				<section className="pb-24">
					<div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
						<h3 className="text-2xl mb-3">Who Should Use This?</h3>
						<p className="leading-relaxed">
							This assessment is designed for security leaders, IT governance teams, CISOs, data protection officers, and anyone responsible for managing
							AI-related data risks in their organization. Whether you are just beginning to address AI governance or looking to validate your existing
							controls, this assessment provides valuable insights.
						</p>
					</div>
				</section>
			</div>
		</Layout>
	);
};
