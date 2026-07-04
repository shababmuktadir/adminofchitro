import React, { useEffect, useState } from 'react';
import { db } from '../config/firebase';
import { collection, onSnapshot } from 'firebase/firestore';
import { motion } from 'framer-motion';
import { 
  DollarSign, 
  BookOpen, 
  Users, 
  TrendingUp, 
  Award,
  Calendar
} from 'lucide-react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer 
} from 'recharts';

export default function Dashboard() {
  const [courses, setCourses] = useState([]);
  const [students, setStudents] = useState([]);
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // ৩টি কালেকশন থেকেই রিয়েলটাইম ডেটা আনা হচ্ছে
    const unsubCourses = onSnapshot(collection(db, "courses"), (snap) => {
      setCourses(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    });

    const unsubStudents = onSnapshot(collection(db, "students"), (snap) => {
      setStudents(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    });

    const unsubPayments = onSnapshot(collection(db, "payments"), (snap) => {
      setPayments(snap.docs.map(d => ({ id: d.id, ...d.data() })));
      setLoading(false);
    });

    return () => {
      unsubCourses();
      unsubStudents();
      unsubPayments();
    };
  }, []);

  // পরিসংখ্যান হিসাব (Calculations)
  const totalCourses = courses.length;
  const totalStudents = students.length;
  
  // ভেরিফাইড পেমেন্ট থেকে মোট আয় হিসাব
  const verifiedPayments = payments.filter(p => p.status === 'verified' || !p.status);
  const totalEarnings = verifiedPayments.reduce((acc, curr) => acc + Number(curr.amount || 0), 0);
  const totalSoldCourses = verifiedPayments.length;

  // গ্রাফের জন্য ডেটা প্রসেসিং (তারিখ অনুযায়ী আয়ের হিসাব)
  const earningByDate = verifiedPayments.reduce((acc, curr) => {
    const date = curr.date ? new Date(curr.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) : 'Today';
    acc[date] = (acc[date] || 0) + Number(curr.amount || 0);
    return acc;
  }, {});

  const chartData = Object.keys(earningByDate).map(date => ({
    name: date,
    Amount: earningByDate[date]
  })).slice(-7); // শেষ ৭ দিনের ডেটা দেখাবে

  // Famous Courses (যেসব কোর্সে বিক্রির সংখ্যা বা এনরোলমেন্ট বেশি)
  const famousCourses = courses.map(course => {
    const buyersCount = verifiedPayments.filter(p => p.courseId === course.id).length;
    const courseEarnings = buyersCount * Number(course.price || 0);
    return {
      ...course,
      buyersCount,
      courseEarnings
    };
  }).sort((a, b) => b.buyersCount - a.buyersCount).slice(0, 5); // টপ ৫টি কোর্স

  if (loading) {
    return (
      <div className="h-[80vh] flex items-center justify-center text-slate-400">
        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-cyan-500 mr-3"></div>
        Loading Analytics...
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* ১. স্ট্যাট কার্ডস */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          title="Total Earnings" 
          value={`৳ ${totalEarnings.toLocaleString()}`} 
          icon={DollarSign} 
          color="from-emerald-500 to-teal-600"
          subtitle="Revenue Generated"
        />
        <StatCard 
          title="Sold Courses" 
          value={totalSoldCourses} 
          icon={TrendingUp} 
          color="from-blue-500 to-indigo-600"
          subtitle="Total Enrolled Paid"
        />
        <StatCard 
          title="Total Courses" 
          value={totalCourses} 
          icon={BookOpen} 
          color="from-amber-500 to-orange-600"
          subtitle="Free & Paid Artworks"
        />
        <StatCard 
          title="Total Students" 
          value={totalStudents} 
          icon={Users} 
          color="from-purple-500 to-pink-600"
          subtitle="Registered Artists"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* ২. আয়ের গ্রাফ চার্ট (Recharts) */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="lg:col-span-2 bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm"
        >
          <div className="flex justify-between items-center mb-6">
            <div>
              <h3 className="text-lg font-bold text-slate-800 dark:text-white flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-cyan-500" />
                <span>Revenue Analytics</span>
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">Daily earnings growth chart</p>
            </div>
            <span className="text-xs font-semibold px-3 py-1 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-lg flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5" /> Last 7 Days
            </span>
          </div>

          <div className="h-72 w-full">
            {chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="colorAmount" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.4}/>
                      <stop offset="95%" stopColor="#06b6d4" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.2} />
                  <XAxis dataKey="name" stroke="#64748b" fontSize={12} tickLine={false} />
                  <YAxis stroke="#64748b" fontSize={12} tickLine={false} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', borderRadius: '12px', color: '#fff' }} 
                    itemStyle={{ color: '#06b6d4' }}
                  />
                  <Area type="monotone" dataKey="Amount" stroke="#06b6d4" strokeWidth={3} fillOpacity={1} fill="url(#colorAmount)" />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-slate-400 text-sm">
                কোনো আয়ের গ্রাফ ডেটা নেই
              </div>
            )}
          </div>
        </motion.div>

        {/* ৩. সবচেয়ে জনপ্রিয় বা Famous Course লিস্ট */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between"
        >
          <div>
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-bold text-slate-800 dark:text-white flex items-center gap-2">
                <Award className="w-5 h-5 text-amber-500" />
                <span>Famous Courses</span>
              </h3>
              <span className="text-xs font-semibold text-cyan-500 bg-cyan-500/10 px-2.5 py-1 rounded-full">
                Top 5
              </span>
            </div>

            <div className="space-y-4">
              {famousCourses.length > 0 ? (
                famousCourses.map((course, idx) => (
                  <div key={course.id} className="flex items-center justify-between p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/50 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
                    <div className="flex items-center gap-3">
                      <span className="w-6 h-6 rounded-full bg-slate-200 dark:bg-slate-700 font-bold text-xs flex items-center justify-center text-slate-600 dark:text-slate-300">
                        #{idx + 1}
                      </span>
                      <img 
                        src={course.thumbnail || "https://via.placeholder.com/150"} 
                        alt="thumb" 
                        className="w-10 h-10 rounded-xl object-cover" 
                      />
                      <div>
                        <p className="text-sm font-bold text-slate-800 dark:text-white line-clamp-1">
                          {course.title || "Untitled Art"}
                        </p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">
                          {course.category} • <span className="text-cyan-500 uppercase font-semibold">{course.type}</span>
                        </p>
                      </div>
                    </div>

                    <div className="text-right">
                      <p className="text-xs font-bold text-emerald-500">
                        ৳ {course.courseEarnings.toLocaleString()}
                      </p>
                      <p className="text-[10px] text-slate-400">
                        {course.buyersCount} Sold
                      </p>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-center text-sm text-slate-400 py-8">কোনো কোর্স পাওয়া যায়নি!</p>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

// Reusable Stat Card Component
function StatCard({ title, value, icon: Icon, color, subtitle }) {
  return (
    <motion.div 
      whileHover={{ y: -5 }}
      className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm relative overflow-hidden"
    >
      <div className="flex justify-between items-start">
        <div>
          <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">{title}</p>
          <h4 className="text-2xl font-black text-slate-800 dark:text-white mt-2">{value}</h4>
          <p className="text-[11px] text-slate-400 mt-1">{subtitle}</p>
        </div>
        <div className={`w-12 h-12 rounded-2xl bg-gradient-to-tr ${color} flex items-center justify-center text-white shadow-lg`}>
          <Icon className="w-6 h-6" />
        </div>
      </div>
    </motion.div>
  );
}