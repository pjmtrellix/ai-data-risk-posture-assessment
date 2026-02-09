import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { MdBusiness, MdDownload, MdShare } from 'react-icons/md';
import type { BenchmarkData, Recommendation, TrendAnalysis, HistoricalAssessment, ExportOptions } from '../types';
import { Card, Button, Icon } from '../components/ui';
import { useAssessmentStore } from '../hooks/useAssessmentStore';

interface AdvancedAnalyticsProps {
	benchmarkData: BenchmarkData;
	recommendations: Recommendation[];
	trendAnalysis?: TrendAnalysis;
	historicalData: HistoricalAssessment[];
	industryInsights: string[];
}

export const AdvancedAnalytics: React.FC<AdvancedAnalyticsProps> = ({
	benchmarkData,
	recommendations,
	trendAnalysis,
	// historicalData, // TODO: Implement historical data visualization
	industryInsights,
}) => {
	const [activeTab, setActiveTab] = useState<'benchmarks' | 'recommendations' | 'trends' | 'insights'>('benchmarks');
	const [showExportModal, setShowExportModal] = useState(false);
	const { exportResults, isExporting, exportError } = useAssessmentStore();

	const handleExport = async (options: ExportOptions) => {
		await exportResults(options);
		setShowExportModal(false);
	};

	const TabButton = ({ tab, label, icon }: { tab: typeof activeTab; label: string; icon: React.ReactNode }) => (
		<button
			onClick={() => setActiveTab(tab)}
			className={`flex items-center px-4 py-2 rounded-lg transition-all duration-200 ${
				activeTab === tab ? 'bg-primary-600 text-white' : 'bg-slate-700 text-gray-300 hover:bg-slate-600'
			}`}>
			{icon}
			<span className="ml-2">{label}</span>
		</button>
	);

	const getBenchmarkColor = (percentile: number) => {
		if (percentile >= 75) return 'text-green-400';
		if (percentile >= 50) return 'text-blue-400';
		if (percentile >= 25) return 'text-yellow-400';
		return 'text-red-400';
	};

	const getPriorityColor = (priority: 'high' | 'medium' | 'low') => {
		switch (priority) {
			case 'high':
				return 'bg-red-600';
			case 'medium':
				return 'bg-yellow-600';
			case 'low':
				return 'bg-green-600';
		}
	};

	const getTrendIcon = (trend: 'improving' | 'declining' | 'stable') => {
		switch (trend) {
			case 'improving':
				return <Icon iconName="GraphUpArrow" className="text-green-400" />;
			case 'declining':
				return <Icon iconName="GraphDownArrow" className="text-red-400" />;
			case 'stable':
				return <Icon iconName="ArrowRight" className="text-gray-400" />;
		}
	};

	return (
		<div className="w-full">
			{/* Tab Navigation */}
			<div className="flex flex-wrap gap-4 mb-8">
				<TabButton tab="benchmarks" label="Benchmarking" icon={<Icon iconName="People" />} />
				<TabButton tab="recommendations" label="Recommendations" icon={<Icon iconName="HandThumbsUpFill" />} />
				{trendAnalysis && <TabButton tab="trends" label="Trends" icon={<Icon iconName="GraphUpArrow" />} />}
				<TabButton tab="insights" label="Insights" icon={<MdBusiness />} />

				<div className="ml-auto flex gap-2">
					<Button onClick={() => setShowExportModal(true)} variant="secondary" className="flex items-center">
						<MdDownload className="mr-2" />
						Export Report
					</Button>
					<Button variant="secondary" className="flex items-center">
						<MdShare className="mr-2" />
						Share Results
					</Button>
				</div>
			</div>

			{/* Tab Content */}
			<motion.div key={activeTab} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
				{activeTab === 'benchmarks' && (
					<div className="space-y-6">
						<Card className="p-6">
							<h3 className="text-xl font-bold text-white mb-4">Industry Benchmarking</h3>

							<div className="grid md:grid-cols-3 gap-6">
								<div className="text-center">
									<MdBusiness className="h-8 w-8 text-primary-600 mx-auto mb-2" />
									<h4 className="font-medium text-white mb-1">Industry Average</h4>
									<p className="text-2xl font-bold text-primary-600 mb-1">
										{benchmarkData.industry.average !== null ? `${benchmarkData.industry.average}%` : 'N/A'}
									</p>
									<p className={`text-sm font-medium ${getBenchmarkColor(benchmarkData.industry.percentile)}`}>
										{benchmarkData.industry.percentile}th percentile
									</p>
									<p className="text-xs text-gray-400 mt-1">
										Based on {benchmarkData.industry.sampleSize.toLocaleString()} assessments
										{benchmarkData.industry.confidence && benchmarkData.industry.confidence !== 'high' && (
											<span className="text-yellow-400 ml-1">({benchmarkData.industry.confidence} confidence)</span>
										)}
									</p>
									{benchmarkData.industry.message && <p className="text-xs text-yellow-400 mt-1">{benchmarkData.industry.message}</p>}
								</div>

								<div className="text-center">
									<Icon iconName="People" className="h-8 w-8 text-primary-600 mx-auto mb-2" />
									<h4 className="font-medium text-white mb-1">Company Size</h4>
									<p className="text-2xl font-bold text-primary-600 mb-1">
										{benchmarkData.companySize.average !== null ? `${benchmarkData.companySize.average}%` : 'N/A'}
									</p>
									<p className={`text-sm font-medium ${getBenchmarkColor(benchmarkData.companySize.percentile)}`}>
										{benchmarkData.companySize.percentile}th percentile
									</p>
									<p className="text-xs text-gray-400 mt-1">
										Based on {benchmarkData.companySize.sampleSize.toLocaleString()} similar organizations
										{benchmarkData.companySize.confidence && benchmarkData.companySize.confidence !== 'high' && (
											<span className="text-yellow-400 ml-1">({benchmarkData.companySize.confidence} confidence)</span>
										)}
									</p>
									{benchmarkData.companySize.message && <p className="text-xs text-yellow-400 mt-1">{benchmarkData.companySize.message}</p>}
								</div>

								<div className="text-center">
									<Icon iconName="GeoAltFill" className="h-8 w-8 text-primary-600 mx-auto mb-2" />
									<h4 className="font-medium text-white mb-1">Regional Average</h4>
									<p className="text-2xl font-bold text-primary-600 mb-1">{benchmarkData.region.average !== null ? `${benchmarkData.region.average}%` : 'N/A'}</p>
									<p className={`text-sm font-medium ${getBenchmarkColor(benchmarkData.region.percentile)}`}>{benchmarkData.region.percentile}th percentile</p>
									<p className="text-xs text-gray-400 mt-1">
										Based on {benchmarkData.region.sampleSize.toLocaleString()} regional assessments
										{benchmarkData.region.confidence && benchmarkData.region.confidence !== 'high' && (
											<span className="text-yellow-400 ml-1">({benchmarkData.region.confidence} confidence)</span>
										)}
									</p>
									{benchmarkData.region.message && <p className="text-xs text-yellow-400 mt-1">{benchmarkData.region.message}</p>}
								</div>
							</div>
						</Card>

						<Card className="p-6">
							<h3 className="text-xl font-bold text-white mb-4">Domain Comparisons</h3>
							<div className="space-y-4">
								{Object.entries(benchmarkData.domainComparisons).map(([domain, comparison]) => (
									<div key={domain} className="flex items-center justify-between p-4 bg-slate-800 rounded-lg">
										<div>
											<h4 className="font-medium text-white capitalize">{domain}</h4>
											<p className="text-sm text-gray-400">Your Score: {comparison.userScore}%</p>
										</div>
										<div className="text-right">
											<p className="text-primary-600 font-medium">Industry: {comparison.industryAverage}%</p>
											<p className={`text-sm ${getBenchmarkColor(comparison.percentile)}`}>{comparison.percentile}th percentile</p>
										</div>
									</div>
								))}
							</div>
						</Card>
					</div>
				)}

				{activeTab === 'recommendations' && (
					<div className="space-y-4">
						{recommendations.map(recommendation => (
							<Card key={recommendation.id} className="p-6">
								<div className="flex items-start justify-between mb-4">
									<div className="flex items-start">
										<div className={`px-2 py-1 rounded-full text-xs font-medium text-white mr-3 mt-1 ${getPriorityColor(recommendation.priority)}`}>
											{recommendation.priority.toUpperCase()}
										</div>
										<div>
											<h3 className="text-lg font-bold text-white mb-2">{recommendation.title}</h3>
											<p className="text-gray-300 mb-4">{recommendation.description}</p>
										</div>
									</div>
									<div className="text-right text-sm text-gray-400">
										<p>
											<strong>Domain:</strong> {recommendation.domain.toUpperCase()}
										</p>
										<p>
											<strong>Effort:</strong> {recommendation.estimatedEffort}
										</p>
									</div>
								</div>

								<div className="mb-4">
									<h4 className="font-medium text-white mb-2">Action Items:</h4>
									<ul className="space-y-1">
										{recommendation.actionItems.map((item, index) => (
											<li key={index} className="flex items-start text-gray-300 text-sm">
												<span className="text-primary-600 mr-2">•</span>
												{item}
											</li>
										))}
									</ul>
								</div>

								{recommendation.resources.length > 0 && (
									<div>
										<h4 className="font-medium text-white mb-2">Resources:</h4>
										<div className="flex flex-wrap gap-2">
											{recommendation.resources.map((resource, index) => (
												<a
													key={index}
													href={resource.url}
													target="_blank"
													rel="noopener noreferrer"
													className="inline-flex items-center px-3 py-1 bg-primary-600 text-white text-xs rounded-full hover:bg-primary-700 transition-colors">
													{resource.title}
												</a>
											))}
										</div>
									</div>
								)}

								<div className="mt-4 p-3 bg-slate-800 rounded-lg">
									<p className="text-sm text-gray-300">
										<strong className="text-white">Expected Impact:</strong> {recommendation.expectedImpact}
									</p>
								</div>
							</Card>
						))}
					</div>
				)}

				{activeTab === 'trends' && trendAnalysis && (
					<div className="space-y-6">
						<Card className="p-6">
							<h3 className="text-xl font-bold text-white mb-4">Overall Trend Analysis</h3>
							<div className="flex items-center justify-center mb-6">
								<div className="text-center">
									{getTrendIcon(trendAnalysis.overallTrend)}
									<h4 className="text-2xl font-bold text-white mt-2 capitalize">{trendAnalysis.overallTrend}</h4>
									<p className="text-primary-600 font-medium">
										{trendAnalysis.trendPercentage > 0 ? '+' : ''}
										{trendAnalysis.trendPercentage.toFixed(1)}% change
									</p>
								</div>
							</div>
						</Card>

						<Card className="p-6">
							<h3 className="text-xl font-bold text-white mb-4">Domain Trends</h3>
							<div className="space-y-4">
								{Object.entries(trendAnalysis.domainTrends).map(([domain, trend]) => (
									<div key={domain} className="flex items-center justify-between p-4 bg-slate-800 rounded-lg">
										<div className="flex items-center">
											{getTrendIcon(trend.trend)}
											<div className="ml-3">
												<h4 className="font-medium text-white capitalize">{domain}</h4>
												<p className="text-sm text-gray-400 capitalize">{trend.trend}</p>
											</div>
										</div>
										<div className="text-right">
											<p
												className={`font-medium ${
													trend.changePercentage > 0 ? 'text-green-400' : trend.changePercentage < 0 ? 'text-red-400' : 'text-gray-400'
												}`}>
												{trend.changePercentage > 0 ? '+' : ''}
												{trend.changePercentage.toFixed(1)}%
											</p>
										</div>
									</div>
								))}
							</div>
						</Card>

						{trendAnalysis.recommendations.length > 0 && (
							<Card className="p-6">
								<h3 className="text-xl font-bold text-white mb-4">Trend-Based Recommendations</h3>
								<ul className="space-y-2">
									{trendAnalysis.recommendations.map((rec, index) => (
										<li key={index} className="flex items-start text-gray-300">
											<span className="text-primary-600 mr-2">•</span>
											{rec}
										</li>
									))}
								</ul>
							</Card>
						)}
					</div>
				)}

				{activeTab === 'insights' && (
					<Card className="p-6">
						<h3 className="text-xl font-bold text-white mb-4">Industry Insights</h3>
						<div className="space-y-4">
							{industryInsights.map((insight, index) => (
								<div key={index} className="p-4 bg-slate-800 rounded-lg border-l-4 border-primary-500">
									<p className="text-gray-300">{insight}</p>
								</div>
							))}
						</div>
					</Card>
				)}
			</motion.div>

			{/* Export Modal */}
			{showExportModal && <ExportModal onClose={() => setShowExportModal(false)} onExport={handleExport} isExporting={isExporting} exportError={exportError} />}
		</div>
	);
};

// Export Modal Component
interface ExportModalProps {
	onClose: () => void;
	onExport: (options: ExportOptions) => void;
	isExporting: boolean;
	exportError: string | null;
}

const ExportModal: React.FC<ExportModalProps> = ({ onClose, onExport, isExporting, exportError }) => {
	const [format, setFormat] = useState<'pdf' | 'excel' | 'json'>('pdf');
	const [includeRecommendations, setIncludeRecommendations] = useState(true);
	const [includeBenchmarks, setIncludeBenchmarks] = useState(true);
	const [includeHistorical, setIncludeHistorical] = useState(false);

	const handleSubmit = () => {
		const options: ExportOptions = {
			format,
			includeRecommendations,
			includeBenchmarks,
			includeHistorical,
		};
		onExport(options);
	};

	return (
		<div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
			<motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="bg-slate-800 p-6 rounded-lg shadow-xl max-w-md w-full mx-4">
				<h3 className="text-xl font-bold text-white mb-4">Export Assessment Report</h3>

				<div className="space-y-4">
					<div>
						<label className="block text-sm font-medium text-gray-300 mb-2">Format</label>
						<div className="flex space-x-2">
							{(['pdf', 'excel', 'json'] as const).map(f => (
								<button
									key={f}
									onClick={() => setFormat(f)}
									className={`px-3 py-1 rounded text-sm ${format === f ? 'bg-primary-600 text-white' : 'bg-slate-700 text-gray-300'}`}>
									{f.toUpperCase()}
								</button>
							))}
						</div>
					</div>

					<div className="space-y-2">
						<label className="flex items-center">
							<input type="checkbox" checked={includeRecommendations} onChange={e => setIncludeRecommendations(e.target.checked)} className="mr-2" />
							<span className="text-gray-300">Include Recommendations</span>
						</label>
						<label className="flex items-center">
							<input type="checkbox" checked={includeBenchmarks} onChange={e => setIncludeBenchmarks(e.target.checked)} className="mr-2" />
							<span className="text-gray-300">Include Benchmarking Data</span>
						</label>
						<label className="flex items-center">
							<input type="checkbox" checked={includeHistorical} onChange={e => setIncludeHistorical(e.target.checked)} className="mr-2" />
							<span className="text-gray-300">Include Historical Trends</span>
						</label>
					</div>
				</div>

				{exportError && (
					<div className="mt-4 p-3 bg-red-900/30 border border-red-600 rounded-lg">
						<p className="text-red-300 text-sm">{exportError}</p>
					</div>
				)}

				<div className="flex justify-end space-x-3 mt-6">
					<Button variant="secondary" onClick={onClose} disabled={isExporting}>
						Cancel
					</Button>
					<Button onClick={handleSubmit} loading={isExporting}>
						{isExporting ? 'Exporting...' : 'Export'}
					</Button>
				</div>
			</motion.div>
		</div>
	);
};
