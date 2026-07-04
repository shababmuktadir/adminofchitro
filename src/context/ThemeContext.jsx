import React, { createContext, useContext, useEffect, useState } from 'react';

const ThemeContext = createContext();

export function ThemeProvider({ children }) {
  // লোকাল স্টোরেজ থেকে থিম লোড হবে, না থাকলে ডিফল্ট ডার্ক মোড থাকবে
  const [theme, setTheme] = useState(() => {
    const savedTheme = localStorage.getItem('admin_theme');
    return savedTheme ? savedTheme : 'dark';
  });

  useEffect(() => {
    const root = window.document.documentElement;
    
    // আগের থিম ক্লাস রিমুভ করে নতুন থিম অ্যাপ্লাই করা
    root.classList.remove('light', 'dark');
    root.classList.add(theme);
    
    // লোকাল স্টোরেজে সেভ রাখা
    localStorage.setItem('admin_theme', theme);
  }, [theme]);

  // থিম টগল করার ফাংশন
  const toggleTheme = () => {
    setTheme((prevTheme) => (prevTheme === 'dark' ? 'light' : 'dark'));
  };

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export const useTheme = () => useContext(ThemeContext);