import React from 'react';
import { motion } from 'framer-motion';
import { Icon } from '../ui';
import trellixFooterLogo from '../../assets/Trellix-X-I.svg';

export const Footer: React.FC = () => {
	return (
		<motion.footer initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-gray-dark  mt-auto">
			<hr className="w-100 h-[7px] bg-gradient-trellix" />
			<div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-7">
				<div className="grid grid-cols-1 md:grid-cols-3 gap-8">
					<div className="w-8/12">
						<h3 className="text-[13px] font-semibold text-white mb-4 uppercase">CTI-CMM Assessment</h3>
						<p className="text-gray-400 text-sm leading-relaxed">
							A comprehensive tool for evaluating your organization's Cyber Threat Intelligence program maturity across five key domains.
						</p>
					</div>

					<div>
						<h3 className="text-[13px] font-semibold text-white mb-4 uppercase">Assessment Domains</h3>
						<ul className="space-y-2 text-sm text-gray-400">
							<li className="flex items-center">
								<span className="w-3 h-3 bg-threat-500 text-[13px] rounded-full mr-2"></span>
								Threat Environment
							</li>
							<li className="flex items-center">
								<span className="w-3 h-3 bg-situation-500 text-[13px] rounded-full mr-2"></span>
								Situational Awareness
							</li>
							<li className="flex items-center">
								<span className="w-3 h-3 bg-response-500 text-[13px] rounded-full mr-2"></span>
								Response Integration
							</li>
							<li className="flex items-center">
								<span className="w-3 h-3 bg-risk-500 text-[13px] rounded-full mr-2"></span>
								Risk Management
							</li>
							<li className="flex items-center">
								<span className="w-3 h-3 bg-program-500 text-[13px] rounded-full mr-2"></span>
								Program Governance
							</li>
						</ul>
					</div>

					<div>
						<h3 className="text-[13px] font-semibold text-white mb-4 uppercase">Contact & Support</h3>
						<div className="space-y-3">
							<a href="mailto:contact@cti-cmm.org" className="flex items-center text-sm text-gray-400 hover:text-blue-400 transition-colors">
								<Icon iconName="EnvelopeFill" className="mr-2" />
								contact@cti-cmm.org
							</a>
							<div className="flex items-center text-sm text-gray-400">
								<Icon iconName="InfoCircleFill" className="mr-2" />
								Assessment Framework v1.0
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
