import React from 'react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export const Card = ({ children, className, onClick, hover = false }) => {
  return (
    <div
      onClick={onClick}
      className={twMerge(
        clsx(
          'bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl shadow-xs overflow-hidden p-6 transition-all duration-300',
          (onClick || hover) && 'hover:-translate-y-0.5 hover:shadow-lg hover:border-teal-500/40 dark:hover:border-teal-500/40',
          onClick && 'cursor-pointer',
          className
        )
      )}
    >
      {children}
    </div>
  );
};
