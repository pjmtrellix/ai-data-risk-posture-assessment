import React from 'react';
import { motion } from 'framer-motion';

interface ProgressBarProps {
	currentQuestionIndex: number;
	questionCount: number;
    responses: Array<object>;
	progress: number; // 0-100
	label?: string;
	showPercentage?: boolean;
	size?: 'sm' | 'md' | 'lg';
	color?: string;
    handleGoToQuestion?: (index: number) => void;
}

export const ProgressBar: React.FC<ProgressBarProps> = ({ currentQuestionIndex, questionCount, responses, progress, label, showPercentage = true, size = 'md', color = 'white', handleGoToQuestion }) => {
	const clampedProgress = Math.max(0, Math.min(100, progress));
    const responseCount = responses.length;

	const sizeClasses = {
		sm: 'h-2',
		md: 'h-3',
		lg: 'h-4',
	};


	return (
		<div className="w-full">
			{(label || showPercentage) && (
				<div className="flex justify-between items-center">
					{label && <span className="text-sm text-gray-800">{label}</span>}
					{showPercentage && (
						<motion.div
							className="relative"
							initial={{ left: 0 }}
							animate={{ left: `${clampedProgress}%` }}
							transition={{ duration: 0.5, ease: 'easeOut' }}
							style={{ transform: 'translateX(-50%)' }}>
							<span className="text-sm font-semibold text-gray-700">{Math.round(clampedProgress)}% Complete</span>
						</motion.div>
					)}
				</div>
			)}
			<div className={`bg-gray-500 rounded-[3px] ${sizeClasses[size]} relative`}>
				<motion.div
					className={`h-full bg-gradient-trellix rounded-[3px]`}
					initial={{ width: 0 }}
					animate={{ width: `${clampedProgress}%` }}
					transition={{ duration: 0.5, ease: 'easeOut' }}
				/>
                {/* Question Markers */}
				<div className="flex justify-between">
					{Array.from({ length: questionCount }, (_, index) => (
						<div
							key={index}
							className={`group absolute top-1/2 transform -translate-x-1/2 -translate-y-1/2 py-2 ${questionCount > 25 ? 'px-[1px]' : 'px-2'} transition-opacity duration-200 ${index <= responseCount ? 'cursor-pointer' : 'cursor-default'}`}
							style={{ left: `${((index + 1) * 100) / questionCount}%`, opacity: index <= responseCount ? 1 : 0 }}
                            onClick={() => (handleGoToQuestion && (index <= responseCount))  && handleGoToQuestion(index)}>
							<div className={`${questionCount > 25 ? 'w-0.5 h-0.5' : 'w-2 h-2'} bg-gray-200`} />
							{/* Tooltip */}
							<div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 bg-gray-800 text-white text-xs rounded whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none z-10">
								Question {index + 1}
								<div className="absolute top-full left-1/2 transform -translate-x-1/2 border-4 border-transparent border-t-gray-800" />
							</div>
						</div>
					))}
				</div>
				<motion.div
					className={`block absolute top-full mt-0.5 border-t-0 border-l-[12px] border-l-transparent border-r-[12px] border-r-transparent border-b-[12px] border-${color}-600`}
					initial={{ left: `${100 / questionCount}%`, translateX: '-50%', width: 24 }}
					animate={{ left: `${(100 * (currentQuestionIndex + 1)) / (questionCount)}%` }}
					transition={{ duration: 0.5, ease: 'easeOut' }}
				/>
			</div>
		</div>
	);
};
