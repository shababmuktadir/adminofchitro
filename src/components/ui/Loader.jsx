import React from 'react';
import { motion } from 'framer-motion';

export default function Loader({ text = "Loading Data..." }) {
  return (
    <div className="flex flex-col items-center justify-center min-h-[50vh] space-y-4 select-none">
      <div className="relative w-12 h-12 flex items-center justify-center">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1.2, repeat: Infinity, ease: "linear" }}
          className="absolute inset-0 rounded-full border-4 border-slate-200 dark:border-slate-800 border-t-cyan-500"
        />
        <div className="w-3 h-3 bg-cyan-500 rounded-full animate-pulse" />
      </div>
      <p className="text-xs font-bold tracking-widest uppercase text-slate-500 dark:text-slate-400 animate-pulse">
        {text}
      </p>
    </div>
  );
}