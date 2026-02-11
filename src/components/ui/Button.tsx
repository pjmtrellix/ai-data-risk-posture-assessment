import React from 'react';
import { motion } from 'framer-motion';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
	variant?: 'primary' | 'secondary' | 'danger' | 'outline-red' | 'outline-primary';
	size?: 'sm' | 'md' | 'lg';
	loading?: boolean;
	children: React.ReactNode;
}

export const Button: React.FC<ButtonProps> = ({ variant = 'primary', size = 'md', loading = false, children, className = '', disabled, ...props }) => {
	const baseClasses =
		'font-semibold rounded-[3px] transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-900 disabled:opacity-50 disabled:cursor-not-allowed flex flex-row-reverse items-center justify-center gap-x-3';

	// THEME FIX: Use electric theme colors instead of generic blue
	const variantClasses = {
		primary: 'bg-primary-600 hover:bg-primary-700 text-white focus:ring-primary-500',
		secondary: 'bg-dark-600 hover:bg-gray-dark text-white border border-dark-600 focus:ring-dark-500',
		danger: 'bg-threat-600 hover:bg-threat-700 text-white focus:ring-threat-500',
        'outline-red': 'hover:bg-red-700 border border-red-700 border-2 text-red-700 hover:text-white focus:ring-red-500',
		'outline-primary': 'bg-transparent hover:bg-primary-600 text-primary-600 hover:text-white border border-2 border-primary-600 focus:ring-primary-500',
	};

	const sizeClasses = {
		sm: 'px-3 py-1.5 text-sm',
		md: 'px-4 py-2 text-base',
		lg: 'px-6 py-3 text-base',
	};

	const classes = `${baseClasses} ${variantClasses[variant]} ${sizeClasses[size]} ${className}`;

	return (
		<motion.button
			//   whileHover={{ scale: loading ? 1 : 1.02 }}
			//   whileTap={{ scale: loading ? 1 : 0.98 }}
			className={classes}
			disabled={disabled || loading}
			type={props.type || 'button'}
			onClick={props.onClick}>
			{loading ? (
				<div className="flex items-center justify-center">
					<div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
					Loading...
				</div>
			) : (
				children
			)}
		</motion.button>
	);
};
