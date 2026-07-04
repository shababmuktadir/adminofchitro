import React from 'react';
import { motion } from 'framer-motion';

export default function StatCards({ title, value, icon: Icon, color, subtitle }) {
  return (
    <motion.div
      whileHover={{ y: -5 }}
      className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm relative overflow-hidden transition-all duration-200 select-none"
    >
      <div className="flex justify-between items-start">
        <div>
          <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
            {title}
          </p>
          <h4 className="text-2xl font-black text-slate-800 dark:text-white mt-2">
            {value}
          </h4>
          <p className="text-[11px] font-medium text-slate-400 mt-1">
            {subtitle}
          </p>
        </div>
        <div className={`w-12 h-12 rounded-2xl bg-gradient-to-tr ${color} flex items-center justify-center text-white shadow-lg flex-shrink-0`}>
          <Icon className="w-6 h-6" />
        </div>
      </div>
    </motion.div>
  );
}