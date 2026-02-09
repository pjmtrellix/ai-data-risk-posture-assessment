import React from 'react';
import { motion } from 'framer-motion';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(({
  label,
  error,
  helperText,
  className = '',
  id,
  ...props
}, ref) => {
  const inputId = id || label?.toLowerCase().replace(/\s+/g, '-');

  const inputClasses = `
    w-full border placeholder-gray-600  px-3 py-2
    transition-colors duration-200 focus:outline-none focus:ring-2
    ${error
      ? 'border-red-600 focus:ring-threat-500 focus:border-threat-500'
      : 'border-black focus:ring-primary-500 focus:border-primary-500'
    }
    ${className}
  `;

  return (
    <div className="w-full">
      {label && (
        <label
          htmlFor={inputId}
          className="block text-sm font-medium mb-2"
        >
          {label}
        </label>
      )}
      <input
        {...props}
        ref={ref}
        id={inputId}
        className={inputClasses}
      />
      {error && (
        <motion.p
          initial={{ opacity: 0, y: -5 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-1 text-sm text-red-600"
        >
          {error}
        </motion.p>
      )}
      {helperText && !error && (
        <p className="mt-1 text-sm text-gray-700">
          {helperText}
        </p>
      )}
    </div>
  );
});

Input.displayName = 'Input';