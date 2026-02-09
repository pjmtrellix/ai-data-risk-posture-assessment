import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Icon } from '../ui';
import { useAssessmentStore } from '../../hooks/useAssessmentStore';

import trellixLogo from '../../assets/Trellix-Logo-C-animated.svg';

interface HeaderProps {
	title?: string;
	showNavigation?: boolean;
	showResultsLink?: boolean;
}

export const Header: React.FC<HeaderProps> = ({ title = 'CTI-CMM Assessment', showNavigation = false }) => {
	const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    const { results } = useAssessmentStore();

	return (
		<motion.header
			initial={{ opacity: 0, y: -20 }}
			animate={{ opacity: 1, y: 0 }}
			className="bg-white border-b border-gray-400 sticky top-0 z-50 border-t-[7px] border-t-primary-600">
			<div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
				<div className="flex items-center justify-between h-16">
					<Link to="/" className="flex space-x-3 items-center hover:opacity-90 transition-opacity">
						<img src={trellixLogo} alt="Trellix Logo" className="h-[26px] mr-3" />
						<Icon iconName="ClipboardDataFill" className="h-9 w-9 text-primary-600" />
						<div className="flex flex-col">
							<h1 className="text-xl font-bold mb-0">{title}</h1>
							<p className="text-xs text-gray-800">Cyber Threat Intelligence Capability Maturity Model</p>
						</div>
					</Link>

					{showNavigation && (
						<nav className="hidden md:flex">
							<Link to="/" className="text-black hover:text-primary-600 px-4 text-md font-semibold transition-colors">
								Home
							</Link>
							{(results.length > 0) && (
								<Link to="/results" className="text-black hover:text-primary-600 px-4 text-md font-semibold transition-colors">
									Results
								</Link>
							)}
							<Link to="/about" className="text-black hover:text-primary-600 px-4 text-md font-semibold transition-colors">
								About
							</Link>
						</nav>
					)}

					<div className="flex items-center md:hidden">
						{showNavigation && (
							<button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="text-black hover:text-primary-600 p-2 rounded-md">
								{mobileMenuOpen ? <Icon iconName="XLg" className="h-6 w-6" /> : <Icon iconName="List" className="h-6 w-6" />}
							</button>
						)}
					</div>
				</div>

				{/* Mobile Menu */}
				{showNavigation && mobileMenuOpen && (
					<motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="md:hidden border-t border-slate-700">
						<nav className="px-2 pt-2 pb-3 space-y-1">
							<Link
								to="/"
								className="block text-black hover:text-primary-600 px-3 py-2 rounded-md text-base font-medium transition-colors"
								onClick={() => setMobileMenuOpen(false)}>
								Home
							</Link>
							<Link
								to="/results"
								className="block text-black hover:text-primary-600 px-3 py-2 rounded-md text-base font-medium transition-colors"
								onClick={() => setMobileMenuOpen(false)}>
								Results
							</Link>
							<Link
								to="/about"
								className="block text-black hover:text-primary-600 px-3 py-2 rounded-md text-base font-medium transition-colors"
								onClick={() => setMobileMenuOpen(false)}>
								About
							</Link>
						</nav>
					</motion.div>
				)}
			</div>
		</motion.header>
	);
};
