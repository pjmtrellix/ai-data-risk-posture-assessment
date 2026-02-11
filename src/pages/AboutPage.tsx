import React from 'react';
import { Layout } from '../components/layout/Layout';
import { motion } from 'framer-motion';
import { Icon } from '../components/ui';
import { Card } from '../components/ui/Card';
import { domainInfo } from '../config/assessmentData';
import { fullAssessmentSummary } from '../config/fullAssessmentData';

export const AboutPage: React.FC = () => {
	return (
		<Layout title="About CTI-CMM" showNavigation={true}>
			<div className="flex flex-col flex-1 relative overflow-hidden gap-24">
				<section className="bg-gray-200 py-24 flex items-center gap-4">
					<div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
						<h1 className="text-4xl md:text-6xl text-center self-center">About CTI-CMM Assessment</h1>
					</div>
				</section>
				<section>
					<div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
						<h3 className="text-2xl mb-3">What is CTI-CMM?</h3>
						<p className="leading-relaxed">
							The Cyber Threat Intelligence Capability Maturity Model (CTI-CMM) is a comprehensive framework designed to help organizations assess and improve their
							threat intelligence capabilities. It provides a structured approach to evaluating your organization's maturity across five critical domains.
						</p>
					</div>
				</section>

				<section>
					<div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col gap-8">
						<motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.4 }} className="text-center">
							<h2 className="m-0">Assessment Types</h2>
						</motion.div>
						{/* Quick Assessment Card */}
						<motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6, delay: 0.6 }}>
							<Card className="p-8 h-full flex flex-col shadow-lg gap-6">
								<div className="flex items-center">
									<Icon iconName="Speedometer2" className="h-12 w-12 text-primary-600 mr-4" />
									<div>
										<h3 className="text-2xl mb-0 leading-tight">Quick Assessment</h3>
										<p>11 Questions • 5-10 Minutes</p>
									</div>
								</div>
								<p className="m-0">
									Get a rapid overview of your CTI program maturity with focused questions across all five domains. Perfect for initial evaluation and
									benchmarking.
								</p>
							</Card>
						</motion.div>
						{/* Full Assessment Card */}
						<motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6, delay: 0.8 }}>
							<Card className="p-8 h-full flex flex-col border-2 border-primary-600 shadow-lg gap-6">
								<div className="flex items-center">
									<Icon iconName="Check2Circle" className="h-12 w-12 text-primary-600 mr-4" />
									<div>
										<h3 className="text-2xl mb-0 leading-tight">Full Assessment</h3>
										<p>
											{fullAssessmentSummary.totalQuestions} Questions • {fullAssessmentSummary.estimatedMinutes} Minutes
										</p>
									</div>
								</div>
								<p className="m-0 flex-grow">
									Comprehensive evaluation covering all aspects of CTI program maturity across {fullAssessmentSummary.totalSections} detailed sections. Includes
									advanced analytics, benchmarking, and detailed improvement recommendations.
								</p>
							</Card>
						</motion.div>
					</div>
				</section>

				<section>
					<div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex gap-20">
						<div>
							<h3 className="text-2xl mb-3">The Five Domains</h3>
							<div className="grid gap-3">
								<div className="flex items-start">
									<span>{domainInfo.threat.icon}</span>
									<div className="ms-2 w-32 text-threat-600 font-bold">THREAT</div>
									<p className="flex-1">Understanding and monitoring the threat environment</p>
								</div>
								<div className="flex items-start">
									<span className="icon-recolor-situation">{domainInfo.situation.icon}</span>
									<div className="ms-2 w-32 text-situation-600 font-bold">SITUATION</div>
									<p className="flex-1">Situational awareness and strategic foresight</p>
								</div>
								<div className="flex items-start">
									<span className="icon-recolor-response">{domainInfo.response.icon}</span>
									<div className="ms-2 w-32 text-response-600 font-bold">RESPONSE</div>
									<p className="flex-1">Incident response and intelligence enablement</p>
								</div>
								<div className="flex items-start">
									<span className="icon-recolor-risk">{domainInfo.risk.icon}</span>
									<div className="ms-2 w-32 text-risk-600 font-bold">RISK</div>
									<p className="flex-1">Threat-informed risk and vulnerability management</p>
								</div>
								<div className="flex items-start">
									<span>{domainInfo.program.icon}</span>
									<div className="ms-2 w-32 text-program-600 font-bold">PROGRAM</div>
									<p className="flex-1">CTI program management and governance</p>
								</div>
							</div>
						</div>
						<div>
							<h3 className="text-2xl mb-3">Maturity Levels</h3>
							<div className="grid grid-cols-[150px_auto] gap-2">
								<div className="flex gap-2 items-center font-bold text-green-700">
									<Icon className="inline h-5 w-5" iconName="CheckSquareFill"></Icon>Optimized
								</div>
								<span>Integrated and continuously improving</span>
								<div className="flex gap-2 items-center font-bold text-light-blue-700">
									<Icon className="inline h-5 w-5" iconName="DashSquareFill"></Icon>Defined
								</div>
								<span>Structured and repeatable processes</span>
								<div className="flex gap-2 items-center font-bold text-yellow-700">
									<Icon className="inline h-5 w-5" iconName="ExclamationSquareFill"></Icon>Emerging
								</div>
								<span>Initial capabilities being developed</span>
								<div className="flex gap-2 items-center font-bold text-red-700">
									<Icon className="inline h-5 w-5" iconName="XSquareFill"></Icon>Ad hoc
								</div>
								<span>Reactive and unstructured approach</span>
							</div>
						</div>
					</div>
				</section>

				<section className="pb-24">
					<div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
						<h3 className="text-2xl mb-3">Who Should Use This?</h3>
						<p className="leading-relaxed">
							This assessment is designed for security leaders, CTI teams, SOC managers, and anyone responsible for developing or improving their organization's
							threat intelligence capabilities. Whether you're just starting your CTI journey or looking to optimize an existing program, this assessment provides
							valuable insights and actionable recommendations.
						</p>
					</div>
				</section>
			</div>
		</Layout>
	);
};
