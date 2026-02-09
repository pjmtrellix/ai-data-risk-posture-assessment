import React from 'react';
import { Header } from './Header';
import { Footer } from './Footer';

interface LayoutProps {
	children: React.ReactNode;
	title?: string;
	showNavigation?: boolean;
	showFooter?: boolean;
	showResultsLink?: boolean;
}

export const Layout: React.FC<LayoutProps> = ({ children, title, showNavigation = false, showFooter = true, showResultsLink = false }) => {
	return (
		<div className="min-h-screen flex flex-col bg-white">
			<Header title={title} showNavigation={showNavigation} showResultsLink={showResultsLink} />

			<main className="flex-1 flex flex-col">{children}</main>

			{showFooter && <Footer />}
		</div>
	);
};
