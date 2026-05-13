
import React from 'react';
import { motion } from 'motion/react';
import { Loader2 } from 'lucide-react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'glow' | 'outline';
  size?: 'sm' | 'md' | 'lg';
  isLoading?: boolean;
}

export const Button: React.FC<ButtonProps> = ({ 
  children, 
  variant = 'primary', 
  size = 'md',
  isLoading, 
  className = '', 
  disabled,
  ...props 
}) => {
  const baseStyles = "relative flex items-center justify-center font-semibold transition-fast cursor-pointer focus:outline-none focus:ring-2 focus:ring-violet-500/40 focus:ring-offset-2 focus:ring-offset-[#0b0c0d] disabled:opacity-40 disabled:cursor-not-allowed overflow-hidden";
  
  const sizes = {
    sm: "px-4 py-2 text-xs rounded-xl",
    md: "px-6 py-3 text-sm rounded-2xl",
    lg: "px-10 py-5 text-base rounded-[20px]"
  };

  const variants = {
    primary: "bg-violet-600 hover:bg-violet-500 active:bg-violet-700 text-white border border-white/10 active:shadow-inner",
    secondary: "bg-white/5 hover:bg-white/10 active:bg-white/20 text-violet-300 border border-white/10 backdrop-blur-md active:shadow-inner",
    ghost: "bg-transparent hover:bg-white/5 active:bg-white/10 text-[#c4c7c5] hover:text-white",
    outline: "bg-transparent border-2 border-white/10 hover:border-white/20 active:bg-white/5 text-white",
    glow: "bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 active:from-violet-700 active:to-indigo-700 text-white border border-white/20 active:shadow-inner"
  };

  return (
    <button 
      className={`${baseStyles} ${sizes[size]} ${variants[variant]} ${className}`}
      disabled={disabled || isLoading}
      {...props}
    >
      {/* Shine effect overlay */}
      {variant === 'glow' && !isLoading && !disabled && (
        <motion.div 
          initial={{ x: '-100%' }}
          animate={{ x: '200%' }}
          transition={{ repeat: Infinity, duration: 2, ease: "linear" }}
          className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent z-10 pointer-events-none" 
        />
      )}

      {isLoading && (
        <Loader2 className="animate-spin -ml-1 mr-3 h-4 w-4 text-current" />
      )}
      <span className="relative z-0 flex items-center gap-2">{children}</span>
    </button>
  );
};
