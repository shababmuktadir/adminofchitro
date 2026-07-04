import React from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Header from './Header';

export default function AdminLayout() {
  return (
    <div className="flex min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 font-sans transition-colors duration-200">
      {/* বাম পাশে সাইডবার */}
      <Sidebar />

      {/* ডান পাশে মূল কন্টেন্ট এরিয়া */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <Header />
        <main className="flex-1 overflow-y-auto p-6 md:p-8">
          <Outlet /> {/* প্রতিটি পেজ এখানে লোড হবে */}
        </main>
      </div>
    </div>
  );
}