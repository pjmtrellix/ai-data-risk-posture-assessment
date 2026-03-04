import React from 'react';
import { motion } from 'framer-motion';
import { Icon } from '../ui';
import trellixFooterLogo from '../../assets/Trellix-X-I.svg';
import { sectionLabels } from '../../config/assessmentData';

export const Footer: React.FC = () => {
	const sections = Object.values(sectionLabels);

	return (
		<motion.footer initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-gray-dark  mt-auto">
			<hr className="w-100 h-[7px] bg-gradient-trellix" />
			<div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-7">
				<div className="grid grid-cols-1 md:grid-cols-3 gap-8">
					<div className="w-8/12">
						<h3 className="text-[13px] font-semibold text-white mb-4 uppercase">AI Data Risk Posture Assessment</h3>
						<p className="text-gray-400 text-sm leading-relaxed">
							Evaluate your organization's AI data risk posture across policy, training, and technology to identify gaps and strengthen your security framework.
						</p>
					</div>

					<div>
						<h3 className="text-[13px] font-semibold text-white mb-4 uppercase">Assessment Sections</h3>
						<ul className="space-y-2 text-sm text-gray-400">
							{sections.map(section => (
								<li key={section.name} className="flex items-center">
									<span className={`w-3 h-3 bg-${section.color}-500 text-[13px] rounded-full mr-2`}></span>
									{section.name}
								</li>
							))}
						</ul>
					</div>

					<div>
						<h3 className="text-[13px] font-semibold text-white mb-4 uppercase">Contact & Support</h3>
						<div className="space-y-3">
							<a href="mailto:contact@trellix.com" className="flex items-center text-sm text-gray-400 hover:text-blue-400 transition-colors">
								<Icon iconName="EnvelopeFill" className="mr-2" />
								contact@trellix.com
							</a>
							<div className="flex items-center text-sm text-gray-400">
								<Icon iconName="InfoCircleFill" className="mr-2" />
								AI Data Risk Assessment v1.0
							</div>
						</div>
					</div>
				</div>

				<div className="border-t border-white/50 mt-7 pt-8 text-center flex justify-between items-center">
					<a href="https://www.trellix.com/" target="_blank">
						<img src={trellixFooterLogo} alt="Trellix Logo" className="h-8 mr-4" />
					</a>
					<div className="text-sm text-gray-400 flex items-center justify-center gap-2 flex-wrap">
						<span className="col-12 col-lg-auto text-center">
							Copyright © 2026 Musarubra US LLC
						</span>
						<span className="d-none d-lg-inline">|</span>
						<a href="https://www.trellix.com/about/legal/privacy/" target='_blank'>
							Privacy
						</a>
						<span>|</span>
						<a href="https://www.trellix.com/about/legal/" target='_blank'>
							Legal
						</a>
						<span>|</span>
						<a href="https://www.trellix.com/about/legal/website-terms-of-service/" target='_blank'>
							Terms of Service
						</a>
					</div>
					<p></p>
				</div>
			</div>
		</motion.footer>
	);
};
