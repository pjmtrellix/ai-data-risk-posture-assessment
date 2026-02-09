import React from 'react';
import { motion } from 'framer-motion';

interface SelectOption {
  value: string;
  label: string;
}

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  helperText?: string;
  options: SelectOption[];
  placeholder?: string;
}

export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(({
  label,
  error,
  helperText,
  options,
  placeholder = 'Select an option',
  className = '',
  id,
  ...props
}, ref) => {
  const inputId = id || label?.toLowerCase().replace(/\s+/g, '-');

  const selectClasses = `
    w-full bg-white border px-3 py-2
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
          className="block text-sm mb-2"
        >
          {label}
        </label>
      )}
      <select
        {...props}
        ref={ref}
        id={inputId}
        className={selectClasses}
        defaultValue=''
      >
        <option value="" disabled>
          {placeholder}
        </option>
        {options.map((option) => (
          <option
            key={option.value}
            value={option.value}
          >
            {option.label}
          </option>
        ))}
      </select>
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

Select.displayName = 'Select';