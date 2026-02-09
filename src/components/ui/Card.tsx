import React from 'react';
import { motion } from 'framer-motion';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  hover?: boolean;
  glow?: boolean;
  onClick?: () => void;
}

export const Card: React.FC<CardProps> = ({
  children,
  className = '',
  hover = false,
  glow = false,
  onClick
}) => {
  const baseClasses = 'bg-white border border-gray-500 rounded-lg shadow-lg';
  const glowClasses = glow ? 'shadow-xl glow-electric' : '';
  const hoverClasses = hover ? 'cursor-pointer' : '';

  const classes = `${baseClasses} ${glowClasses} ${hoverClasses} ${className}`;

  const cardContent = (
    <div className={classes}>
      {children}
    </div>
  );

  if (hover || onClick) {
    return (
      <motion.div
        whileHover={{ scale: 1.02, y: -5 }}
        whileTap={{ scale: 0.98 }}
        onClick={onClick}
      >
        {cardContent}
      </motion.div>
    );
  }

  return cardContent;
};