import React, { useEffect, useState } from 'react';
import { db } from '../config/firebase';
import { collection, onSnapshot, deleteDoc, doc, updateDoc, setDoc } from 'firebase/firestore';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  BookOpen, 
  Trash2, 
  Tag, 
  Video, 
  Edit3, 
  X, 
  Save, 
  Ticket, 
  CheckCircle2, 
  DollarSign
} from 'lucide-react';

export default function ManageCourses() {
  const [courses, setCourses] = useState([]);
  const [coupons, setCoupons] = useState({});
  const [filterType, setFilterType] = useState('all');
  const [loading, setLoading] = useState(true);

  // এডিট মডাল স্টেট
  const [editingCourse, setEditingCourse] = useState(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  // কুপন ম্যানেজার স্টেট
  const [isCouponSectionOpen, setIsCouponSectionOpen] = useState(false);
  const [couponData, setCouponData] = useState({
    courseId: '',
    code: '',
    discountType: 'percentage',
    discountAmount: ''
  });

  useEffect(() => {
    // ১. ডেটাবেস থেকে সব কোর্স লোড করা
    const unsubCourses = onSnapshot(collection(db, "courses"), (snap) => {
      setCourses(snap.docs.map(d => ({ id: d.id, ...d.data() })));
      setLoading(false);
    });

    // ২. ডেটাবেস থেকে সব কুপন লোড করা
    const unsubCoupons = onSnapshot(collection(db, "coupons"), (snap) => {
      const couponObj = {};
      snap.docs.forEach(docSnap => {
        couponObj[docSnap.id] = docSnap.data();
      });
      setCoupons(couponObj);
    });

    return () => {
      unsubCourses();
      unsubCoupons();
    };
  }, []);

  // কোর্স ডিলিট লজিক
  const handleDelete = async (id, title) => {
    if (window.confirm(`আপনি কি নিশ্চিতভাবে "${title}" কোর্সটি ডিলিট করতে চান?`)) {
      try {
        await deleteDoc(doc(db, "courses", id));
      } catch (err) {
        alert("এরর: " + err.message);
      }
    }
  };

  // এডিট বাটনে ক্লিক করলে ডেটা মডালে লোড করা
  const handleOpenEdit = (course) => {
    setEditingCourse({ ...course });
    setIsEditModalOpen(true);
  };

  // ডেটাবেসে কোর্স আপডেট করা
  const handleUpdateCourse = async (e) => {
    e.preventDefault();
    try {
      const courseRef = doc(db, "courses", editingCourse.id);
      await updateDoc(courseRef, {
        title: editingCourse.title || '',
        description: editingCourse.description || '',
        price: Number(editingCourse.price || 0),
        videoUrl: editingCourse.videoUrl || '',
        thumbnail: editingCourse.thumbnail || '',
        category: editingCourse.category || '',
        type: editingCourse.type || 'free',
        updatedAt: new Date().toISOString()
      });
      setIsEditModalOpen(false);
      alert("✅ কোর্সটি সফলভাবে আপডেট করা হয়েছে!");
    } catch (err) {
      alert("আপডেট এরর: " + err.message);
    }
  };

  // নতুন কুপন তৈরি এবং নির্দিষ্ট কোর্সের ডেটাবেস ফিল্ডে যোগ করা
  const handleSaveCoupon = async (e) => {
    e.preventDefault();
    if (!couponData.courseId || !couponData.code) {
      alert("দয়া করে কোর্স সিলেক্ট করুন এবং কুপন কোড লিখুন!");
      return;
    }

    try {
      const codeKey = couponData.code.trim().toUpperCase();
      const discountVal = Number(couponData.discountAmount || 0);

      // ১. 'coupons' কালেকশনে কুপন সেভ করা
      await setDoc(doc(db, "coupons", codeKey), {
        courseId: couponData.courseId,
        discountType: couponData.discountType,
        discountAmount: discountVal,
        active: true,
        createdAt: new Date().toISOString()
      });

      // ২. নির্দিষ্ট কোর্স সিলেক্ট করা হলে সরাসরি সেই কোর্সের ডকুমেন্টে নতুন ফিল্ড (appliedCoupon) যোগ করা
      if (couponData.courseId !== 'ALL_COURSES') {
        const courseRef = doc(db, "courses", couponData.courseId);
        await updateDoc(courseRef, {
          appliedCoupon: {
            code: codeKey,
            discountType: couponData.discountType,
            discountAmount: discountVal
          }
        });
      }

      alert(`🎉 কুপন "${codeKey}" সফলভাবে তৈরি হয়েছে এবং কোর্সের ডেটাবেসে যুক্ত হয়েছে!`);
      setCouponData({ courseId: '', code: '', discountType: 'percentage', discountAmount: '' });
    } catch (err) {
      alert("কুপন সেভ করতে সমস্যা হয়েছে: " + err.message);
    }
  };

  // কুপন ডিলিট করা
  const handleDeleteCoupon = async (codeKey, courseId) => {
    if (window.confirm(`আপনি কি কুপন কোড "${codeKey}" ডিলিট করতে চান?`)) {
      await deleteDoc(doc(db, "coupons", codeKey));
      // কোর্সের ভেতর থেকেও কুপন ফিল্ড রিমুভ করে দেওয়া
      if (courseId && courseId !== 'ALL_COURSES') {
        try {
          await updateDoc(doc(db, "courses", courseId), {
            appliedCoupon: null
          });
        } catch (e) {
          console.log("Course update error on coupon delete:", e);
        }
      }
    }
  };

  const filteredCourses = courses.filter(c => {
    if (filterType === 'all') return true;
    return c.type === filterType;
  });

  if (loading) {
    return (
      <div className="h-[70vh] flex items-center justify-center text-slate-400">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-cyan-500 mr-3"></div>
        Loading Courses & Coupons...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      
      {/* ১. কুপন এবং ডিসকাউন্ট ম্যানেজার সেকশন */}
      <div className="bg-white dark:bg-slate-900 p-6 sm:p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-5">
        <div className="flex justify-between items-center">
          <div>
            <h3 className="font-extrabold text-slate-800 dark:text-white text-base sm:text-lg flex items-center gap-2">
              <Ticket className="w-5 h-5 text-cyan-500" />
              <span>Coupon & Discount Manager</span>
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Create special promo codes and automatically bind them to your database courses.
            </p>
          </div>
          <button
            onClick={() => setIsCouponSectionOpen(!isCouponSectionOpen)}
            className="px-4 py-2.5 bg-cyan-500/10 hover:bg-cyan-500 text-cyan-500 hover:text-white font-bold rounded-xl text-xs transition-all cursor-pointer border border-cyan-500/20"
          >
            {isCouponSectionOpen ? "Hide Coupon Form" : "+ Create New Coupon"}
          </button>
        </div>

        {/* কুপন তৈরি করার ফর্ম (Tailwind Styled Form & Dropdowns) */}
        <AnimatePresence>
          {isCouponSectionOpen && (
            <motion.form
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              onSubmit={handleSaveCoupon}
              className="pt-4 border-t border-slate-100 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-4 gap-4 overflow-hidden"
            >
              <div>
                <label className="block text-[11px] font-bold uppercase text-slate-500 dark:text-slate-400 mb-1.5">
                  Select Database Course
                </label>
                <select
                  required
                  value={couponData.courseId}
                  onChange={(e) => setCouponData({ ...couponData, courseId: e.target.value })}
                  className="w-full p-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-semibold text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent transition-all cursor-pointer shadow-inner"
                >
                  <option value="">-- Select Course From Database --</option>
                  <option value="ALL_COURSES">🌟 All Courses (Global Coupon)</option>
                  {courses.map(c => (
                    <option key={c.id} value={c.id}>
                      {c.title} ({c.type.toUpperCase()} - ৳{c.price || 0})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase text-slate-500 dark:text-slate-400 mb-1.5">
                  Coupon Code
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. CHITRO50 or EID2026"
                  value={couponData.code}
                  onChange={(e) => setCouponData({ ...couponData, code: e.target.value.toUpperCase() })}
                  className="w-full p-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-mono font-bold text-slate-800 dark:text-white uppercase placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-cyan-500 transition-all shadow-inner"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase text-slate-500 dark:text-slate-400 mb-1.5">
                  Discount Amount & Type
                </label>
                <div className="flex shadow-inner rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800">
                  <input
                    type="number"
                    required
                    placeholder="e.g. 50"
                    value={couponData.discountAmount}
                    onChange={(e) => setCouponData({ ...couponData, discountAmount: e.target.value })}
                    className="w-full p-3 bg-slate-50 dark:bg-slate-950 text-xs font-bold text-slate-800 dark:text-white focus:outline-none"
                  />
                  <select
                    value={couponData.discountType}
                    onChange={(e) => setCouponData({ ...couponData, discountType: e.target.value })}
                    className="px-3 bg-slate-200 dark:bg-slate-800 border-l border-slate-300 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-300 cursor-pointer focus:outline-none"
                  >
                    <option value="percentage">% Off</option>
                    <option value="fixed">৳ Flat</option>
                  </select>
                </div>
              </div>

              <div className="flex items-end">
                <button
                  type="submit"
                  className="w-full py-3 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-extrabold rounded-xl text-xs shadow-lg shadow-cyan-500/20 transition-all cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <Ticket className="w-4 h-4" /> Save & Attach to Course
                </button>
              </div>
            </motion.form>
          )}
        </AnimatePresence>

        {/* অ্যাক্টিভ কুপন লিস্ট */}
        {Object.keys(coupons).length > 0 && (
          <div className="pt-3 flex flex-wrap gap-2.5 border-t border-slate-100 dark:border-slate-800">
            {Object.entries(coupons).map(([code, details]) => {
              const targetCourseObj = courses.find(c => c.id === details.courseId);
              const courseName = details.courseId === 'ALL_COURSES' ? 'Global All Courses' : (targetCourseObj?.title || 'Unknown Course');
              return (
                <div key={code} className="flex items-center gap-2 px-3.5 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs shadow-sm">
                  <span className="font-mono font-black text-cyan-500">{code}</span>
                  <span className="text-slate-300 dark:text-slate-700">|</span>
                  <span className="font-bold text-emerald-500">
                    {details.discountAmount}{details.discountType === 'percentage' ? '%' : ' BDT'} Off
                  </span>
                  <span className="text-[10px] text-slate-400 truncate max-w-[130px]">({courseName})</span>
                  <button
                    onClick={() => handleDeleteCoupon(code, details.courseId)}
                    className="text-rose-400 hover:text-rose-600 ml-1 font-bold cursor-pointer text-sm leading-none"
                  >
                    ×
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* ২. হেডার ও ফিল্টার বাটন */}
      <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-slate-800 dark:text-white flex items-center gap-2">
            <BookOpen className="w-6 h-6 text-cyan-500" />
            <span>Manage Art Courses ({filteredCourses.length})</span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Review, organize, or edit uploaded fine art courses and workshops.
          </p>
        </div>

        {/* ফিল্টার ট্যাব */}
        <div className="flex items-center gap-1.5 bg-slate-100 dark:bg-slate-950 p-1.5 rounded-2xl border border-slate-200 dark:border-slate-800 w-full sm:w-auto overflow-x-auto">
          {['all', 'free', 'paid', 'live'].map((type) => (
            <button
              key={type}
              onClick={() => setFilterType(type)}
              className={`px-4 py-2 rounded-xl text-xs font-bold capitalize transition-all whitespace-nowrap cursor-pointer ${
                filterType === type
                  ? 'bg-cyan-500 text-white shadow-md shadow-cyan-500/20'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {type}
            </button>
          ))}
        </div>
      </div>

      {/* ৩. কোর্স কার্ড গ্রিড */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <AnimatePresence mode="popLayout">
          {filteredCourses.length > 0 ? (
            filteredCourses.map((course) => (
              <motion.div
                key={course.id}
                layout
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm flex flex-col justify-between group hover:shadow-md transition-shadow"
              >
                <div>
                  {/* থাম্বনেইল ও ব্যাজ */}
                  <div className="relative h-48 w-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <img
                      src={course.thumbnail || "https://via.placeholder.com/400x250"}
                      alt={course.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <span className={`absolute top-3 right-3 px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider shadow-md ${
                      course.type === 'free' ? 'bg-emerald-500 text-white' :
                      course.type === 'live' ? 'bg-rose-500 text-white animate-pulse' :
                      'bg-amber-500 text-white'
                    }`}>
                      {course.type}
                    </span>
                    <span className="absolute bottom-3 left-3 px-3 py-1 rounded-xl bg-slate-900/80 backdrop-blur-md text-white text-[11px] font-semibold flex items-center gap-1.5 border border-white/10">
                      <Tag className="w-3 h-3 text-cyan-400" />
                      {course.category}
                    </span>
                  </div>

                  {/* কোর্স তথ্য ও কুপন ব্যাজ */}
                  <div className="p-5 space-y-2">
                    <h3 className="font-bold text-slate-800 dark:text-white text-base line-clamp-1">
                      {course.title || "Untitled Course"}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2">
                      {course.description}
                    </p>
                    
                    {/* যদি কোর্সে কুপন যুক্ত থাকে */}
                    {course.appliedCoupon && (
                      <div className="p-2 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-between text-[11px] text-cyan-500 font-bold mt-2">
                        <span>🎟️ Coupon: {course.appliedCoupon.code}</span>
                        <span>-{course.appliedCoupon.discountAmount}{course.appliedCoupon.discountType === 'percentage' ? '%' : '৳'}</span>
                      </div>
                    )}

                    <div className="pt-2 flex items-center justify-between text-xs text-slate-600 dark:text-slate-300 border-t border-slate-100 dark:border-slate-800/80 mt-3">
                      <span className="flex items-center gap-1 font-medium capitalize">
                        <Video className="w-3.5 h-3.5 text-slate-400" />
                        {course.videoSource || 'Media'}
                      </span>
                      <span className="font-extrabold text-emerald-500 flex items-center">
                        {course.price > 0 ? `৳ ${course.price}` : 'FREE'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* এডিট এবং ডিলিট বাটন */}
                <div className="p-4 bg-slate-50 dark:bg-slate-950/50 border-t border-slate-100 dark:border-slate-800/80 grid grid-cols-2 gap-2">
                  <button
                    onClick={() => handleOpenEdit(course)}
                    className="py-2.5 bg-cyan-500/10 hover:bg-cyan-500 text-cyan-500 hover:text-white font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Edit3 className="w-4 h-4" />
                    <span>Edit</span>
                  </button>

                  <button
                    onClick={() => handleDelete(course.id, course.title)}
                    className="py-2.5 bg-rose-500/10 hover:bg-rose-500 text-rose-500 hover:text-white font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                    <span>Delete</span>
                  </button>
                </div>
              </motion.div>
            ))
          ) : (
            <div className="col-span-full text-center py-16 text-slate-400 text-sm bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800">
              এই ক্যাটাগরিতে কোনো কোর্স পাওয়া যায়নি!
            </div>
          )}
        </AnimatePresence>
      </div>

      {/* ৪. কোর্স এডিট করার পপ-আপ মডাল (Tailwind Styled Form Fields) */}
      <AnimatePresence>
        {isEditModalOpen && editingCourse && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm overflow-y-auto">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white dark:bg-slate-900 w-full max-w-lg p-6 sm:p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl space-y-5 my-8"
            >
              <div className="flex justify-between items-center pb-3 border-b border-slate-100 dark:border-slate-800">
                <h3 className="font-extrabold text-slate-800 dark:text-white text-base flex items-center gap-2">
                  <Edit3 className="w-5 h-5 text-cyan-500" />
                  <span>Edit Course Details</span>
                </h3>
                <button
                  onClick={() => setIsEditModalOpen(false)}
                  className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleUpdateCourse} className="space-y-4">
                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-500 dark:text-slate-400 mb-1.5">Course Title</label>
                  <input
                    type="text"
                    required
                    value={editingCourse.title}
                    onChange={(e) => setEditingCourse({ ...editingCourse, title: e.target.value })}
                    className="w-full p-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-800 dark:text-white font-bold focus:outline-none focus:ring-2 focus:ring-cyan-500 transition-all shadow-inner"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] font-bold uppercase text-slate-500 dark:text-slate-400 mb-1.5">Course Type</label>
                    <select
                      value={editingCourse.type}
                      onChange={(e) => setEditingCourse({ ...editingCourse, type: e.target.value })}
                      className="w-full p-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-bold text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-cyan-500 transition-all cursor-pointer shadow-inner"
                    >
                      <option value="free">Free</option>
                      <option value="paid">Paid</option>
                      <option value="live">Live</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold uppercase text-slate-500 dark:text-slate-400 mb-1.5">Price (BDT)</label>
                    <input
                      type="number"
                      value={editingCourse.price}
                      onChange={(e) => setEditingCourse({ ...editingCourse, price: e.target.value })}
                      className="w-full p-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-800 dark:text-white font-bold focus:outline-none focus:ring-2 focus:ring-cyan-500 transition-all shadow-inner"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-500 dark:text-slate-400 mb-1.5">Category</label>
                  <input
                    type="text"
                    value={editingCourse.category}
                    onChange={(e) => setEditingCourse({ ...editingCourse, category: e.target.value })}
                    className="w-full p-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-800 dark:text-white font-bold focus:outline-none focus:ring-2 focus:ring-cyan-500 transition-all shadow-inner"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-500 dark:text-slate-400 mb-1.5">Description</label>
                  <textarea
                    rows={3}
                    value={editingCourse.description}
                    onChange={(e) => setEditingCourse({ ...editingCourse, description: e.target.value })}
                    className="w-full p-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-800 dark:text-white font-medium focus:outline-none focus:ring-2 focus:ring-cyan-500 transition-all shadow-inner"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-500 dark:text-slate-400 mb-1.5">Video URL / Live Link</label>
                  <input
                    type="text"
                    value={editingCourse.videoUrl}
                    onChange={(e) => setEditingCourse({ ...editingCourse, videoUrl: e.target.value })}
                    className="w-full p-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-800 dark:text-white font-mono focus:outline-none focus:ring-2 focus:ring-cyan-500 transition-all shadow-inner"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-500 dark:text-slate-400 mb-1.5">Thumbnail Image URL</label>
                  <input
                    type="text"
                    value={editingCourse.thumbnail}
                    onChange={(e) => setEditingCourse({ ...editingCourse, thumbnail: e.target.value })}
                    className="w-full p-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-800 dark:text-white font-mono focus:outline-none focus:ring-2 focus:ring-cyan-500 transition-all shadow-inner"
                  />
                </div>

                <div className="flex gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => setIsEditModalOpen(false)}
                    className="w-full py-3 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold rounded-xl text-xs cursor-pointer hover:bg-slate-200 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="w-full py-3 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-extrabold rounded-xl text-xs shadow-md cursor-pointer flex items-center justify-center gap-1.5 transition-all"
                  >
                    <Save className="w-4 h-4" /> Save Changes
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}