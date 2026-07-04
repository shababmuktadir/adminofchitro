import React from 'react';
import { NavLink } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  LayoutDashboard, 
  UploadCloud, 
  BookOpen, 
  Users, 
  Search, 
  Mail, 
  LogOut,
  Palette, 
  FileText, 
  Image 
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function Sidebar() {
  const { logout } = useAuth();

  const navItems = [
    { name: 'Dashboard', path: '/', icon: LayoutDashboard },
    { name: 'Upload Course', path: '/upload-course', icon: UploadCloud },
    { name: 'Manage Courses', path: '/manage-courses', icon: BookOpen },
    { name: 'Manage Students', path: '/manage-students', icon: Users },
    { name: 'Student Search & Pay', path: '/student-search', icon: Search }, 
    { name: 'Send Live Email', path: '/send-email', icon: Mail },
    // এখানে Artwork Gallery-ই আপনার মেইন পেজ হিসেবে থাকবে
    { name: 'Artwork Gallery', path: '/artwork-gallery', icon: Palette },
    { name: 'Blog', path: '/blog', icon: FileText },
    { name: 'Exhibition', path: '/exhibition', icon: Image }
  ];

  return (
    <motion.aside 
      initial={{ x: -250 }}
      animate={{ x: 0 }}
      className="w-64 bg-slate-900 border-r border-slate-800 text-slate-300 flex flex-col justify-between h-screen sticky top-0 z-50 select-none shadow-xl"
    >
      <div>
        {/* লোগো ও ব্র্যান্ডিং */}
        <div className="p-6 border-b border-slate-800/80 flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-cyan-500 to-blue-600 flex items-center justify-center text-white font-black text-xl shadow-lg shadow-cyan-500/20">
            C
          </div>
          <div>
            <h1 className="font-extrabold text-lg text-white tracking-wider">CHITRO</h1>
            <p className="text-[10px] text-cyan-400 font-semibold tracking-widest uppercase">Admin Portal</p>
          </div>
        </div>

        {/* নেভিগেশন মেনু */}
        <nav className="p-4 space-y-1.5 mt-2 overflow-y-auto max-h-[calc(100vh-180px)] scrollbar-hide">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 cursor-pointer ${
                    isActive
                      ? 'bg-gradient-to-r from-cyan-500/20 to-blue-500/10 text-cyan-400 border border-cyan-500/30 shadow-sm'
                      : 'hover:bg-slate-800/60 hover:text-white'
                  }`
                }
              >
                <Icon className="w-5 h-5 flex-shrink-0" />
                <span>{item.name}</span>
              </NavLink>
            );
          })}
        </nav>
      </div>

      {/* লগআউট বাটন */}
      <div className="p-4 border-t border-slate-800/80">
        <button
          onClick={logout}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold text-rose-400 hover:bg-rose-500/10 hover:text-rose-300 transition-all cursor-pointer"
        >
          <LogOut className="w-5 h-5" />
          <span>Logout Portal</span>
        </button>
      </div>
    </motion.aside>
  );
}