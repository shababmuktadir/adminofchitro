import React, { useState } from 'react';
import { db } from '../config/firebase';
import { collection, addDoc } from 'firebase/firestore';
import { ADMIN_CONFIG } from '../config/adminConfig';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  UploadCloud, 
  Plus, 
  X, 
  DollarSign, 
  Video, 
  CheckCircle2, 
  Tag, 
  Radio 
} from 'lucide-react';

export default function UploadCourse() {
  // ক্যাটাগরি লিস্ট (কনফিগ থেকে লোড হবে এবং নতুন যোগ করা যাবে)
  const [categories, setCategories] = useState(ADMIN_CONFIG.defaultCategories);
  const [newCategory, setNewCategory] = useState('');
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);

  // ফর্মের ডেটা স্টেট
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: ADMIN_CONFIG.defaultCategories[0] || 'Oil Painting',
    type: 'free', // 'free', 'paid', বা 'live'
    price: '',
    videoSource: 'youtube', // 'youtube', 'cloudinary', বা 'live_media'
    videoUrl: '',
    thumbnail: '',
    paymentMethods: ['bKash'], // ডিফল্ট সিলেক্টেড
    liveSchedule: '' // শুধুমাত্র লাইভ ক্লাসের জন্য
  });

  const [loading, setLoading] = useState(false);

  // মাল্টিপল পেমেন্ট মেথড সিলেকশন লজিক
  const togglePaymentMethod = (method) => {
    setFormData((prev) => {
      const exists = prev.paymentMethods.includes(method);
      if (exists) {
        return { ...prev, paymentMethods: prev.paymentMethods.filter((m) => m !== method) };
      } else {
        return { ...prev, paymentMethods: [...prev.paymentMethods, method] };
      }
    });
  };

  // নতুন ক্যাটাগরি যোগ করার ফাংশন
  const handleAddCategory = (e) => {
    e.preventDefault();
    const trimmed = newCategory.trim();
    if (trimmed && !categories.includes(trimmed)) {
      setCategories([...categories, trimmed]);
      setFormData({ ...formData, category: trimmed });
      setNewCategory('');
      setIsCategoryModalOpen(false);
    }
  };

  // ফায়ারস্টোরে কোর্স আপলোড
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await addDoc(collection(db, 'courses'), {
        ...formData,
        price: formData.type === 'free' ? 0 : Number(formData.price || 0),
        isLive: formData.type === 'live',
        createdAt: new Date().toISOString()
      });

      alert('✅ কোর্স সফলভাবে আপলোড হয়েছে!');
      
      // ফর্ম রিসেট
      setFormData({
        title: '',
        description: '',
        category: categories[0],
        type: 'free',
        price: '',
        videoSource: 'youtube',
        videoUrl: '',
        thumbnail: '',
        paymentMethods: ['bKash'],
        liveSchedule: ''
      });
    } catch (err) {
      alert('এরর: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* পেজ হেডার */}
      <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <h2 className="text-xl font-extrabold text-slate-800 dark:text-white flex items-center gap-2">
          <UploadCloud className="w-6 h-6 text-cyan-500" />
          <span>Upload Fine Art Course</span>
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          Add free tutorials, paid masterclasses, or schedule live interactive art sessions.
        </p>
      </div>

      {/* মূল ফর্ম */}
      <form onSubmit={handleSubmit} className="bg-white dark:bg-slate-900 p-6 sm:p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
        
        {/* ১. কোর্স টাইটেল ও বিবরণ */}
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wider mb-2">
              Course Title
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Master Realistic Acrylic Portrait Painting"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="w-full p-3.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-800 dark:text-white placeholder-slate-400 focus:outline-none focus:border-cyan-500 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wider mb-2">
              Description
            </label>
            <textarea
              rows={4}
              required
              placeholder="Detail what students will learn in this art medium..."
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full p-3.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-800 dark:text-white placeholder-slate-400 focus:outline-none focus:border-cyan-500 text-sm"
            />
          </div>
        </div>

        {/* ২. কোর্স টাইপ ও ক্যাটাগরি */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2">
          <div>
            <div className="flex justify-between items-center mb-2">
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wider">
                Art Medium / Category
              </label>
              <button
                type="button"
                onClick={() => setIsCategoryModalOpen(true)}
                className="text-xs text-cyan-500 hover:text-cyan-400 font-bold flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> New
              </button>
            </div>
            <select
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              className="w-full p-3.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-800 dark:text-white focus:outline-none focus:border-cyan-500 text-sm cursor-pointer"
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wider mb-2">
              Course Type
            </label>
            <select
              value={formData.type}
              onChange={(e) => setFormData({ ...formData, type: e.target.value })}
              className="w-full p-3.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-800 dark:text-white focus:outline-none focus:border-cyan-500 text-sm cursor-pointer"
            >
              <option value="free">🎁 Free Course</option>
              <option value="paid">💎 Paid Masterclass</option>
              <option value="live">⚡ Live Workshop Session</option>
            </select>
          </div>
        </div>

        {/* ৩. ডায়নামিক ফিল্ডস (প্রাইস, পেমেন্ট মেথড ও লাইভ শিডিউল) */}
        <AnimatePresence>
          {(formData.type === 'paid' || formData.type === 'live') && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="space-y-6 pt-2 border-t border-slate-100 dark:border-slate-800/80 overflow-hidden"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wider mb-2">
                    Course Fee (BDT)
                  </label>
                  <div className="relative">
                    <DollarSign className="w-5 h-5 text-slate-400 absolute left-3.5 top-3.5" />
                    <input
                      type="number"
                      required
                      placeholder="5000"
                      value={formData.price}
                      onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                      className="w-full pl-11 pr-4 py-3.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-800 dark:text-white focus:outline-none focus:border-cyan-500 text-sm"
                    />
                  </div>
                </div>

                {formData.type === 'live' && (
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wider mb-2">
                      Live Class Schedule
                    </label>
                    <input
                      type="text"
                      placeholder="Every Fri & Sat, 8:00 PM"
                      value={formData.liveSchedule}
                      onChange={(e) => setFormData({ ...formData, liveSchedule: e.target.value })}
                      className="w-full p-3.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-800 dark:text-white focus:outline-none focus:border-cyan-500 text-sm"
                    />
                  </div>
                )}
              </div>

              {/* পেমেন্ট মেথড সিলেকশন */}
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wider mb-3">
                  Accepted Payment Methods
                </label>
                <div className="flex flex-wrap gap-2.5">
                  {ADMIN_CONFIG.paymentMethods.map((method) => {
                    const isSelected = formData.paymentMethods.includes(method);
                    return (
                      <button
                        type="button"
                        key={method}
                        onClick={() => togglePaymentMethod(method)}
                        className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer border ${
                          isSelected
                            ? 'bg-cyan-500/10 border-cyan-500 text-cyan-500 shadow-sm'
                            : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:border-slate-400'
                        }`}
                      >
                        <CheckCircle2 className={`w-4 h-4 ${isSelected ? 'text-cyan-500' : 'text-transparent'}`} />
                        <span>{method}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ৪. ভিডিও সোর্স ও থাম্বনেইল লিংক */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2 border-t border-slate-100 dark:border-slate-800/80">
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wider mb-2">
              Video / Live Media Platform
            </label>
            <div className="relative">
              <Video className="w-5 h-5 text-slate-400 absolute left-3.5 top-3.5" />
              <select
                value={formData.videoSource}
                onChange={(e) => setFormData({ ...formData, videoSource: e.target.value })}
                className="w-full pl-11 pr-4 py-3.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-800 dark:text-white focus:outline-none focus:border-cyan-500 text-sm cursor-pointer"
              >
                <option value="youtube">YouTube Video / Playlist</option>
                <option value="cloudinary">Cloudinary Hosted MP4</option>
                <option value="live_media">Google Meet / Zoom Live Link</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wider mb-2">
              Video URL / Embed Link
            </label>
            <input
              type="text"
              required
              placeholder="https://youtube.com/watch?v=..."
              value={formData.videoUrl}
              onChange={(e) => setFormData({ ...formData, videoUrl: e.target.value })}
              className="w-full p-3.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-800 dark:text-white placeholder-slate-400 focus:outline-none focus:border-cyan-500 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wider mb-2">
            Artwork Thumbnail Image URL
          </label>
          <input
            type="text"
            required
            placeholder="https://res.cloudinary.com/..."
            value={formData.thumbnail}
            onChange={(e) => setFormData({ ...formData, thumbnail: e.target.value })}
            className="w-full p-3.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-800 dark:text-white placeholder-slate-400 focus:outline-none focus:border-cyan-500 text-sm"
          />
        </div>

        {/* সাবমিট বাটন */}
        <button
          type="submit"
          disabled={loading}
          className="w-full py-4 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-extrabold rounded-xl shadow-lg shadow-cyan-500/20 transition-all text-sm uppercase tracking-wider cursor-pointer disabled:opacity-50"
        >
          {loading ? 'Publishing Course...' : 'Publish Course Now'}
        </button>
      </form>

      {/* নতুন ক্যাটাগরি যোগ করার পপ-আপ মডাল */}
      <AnimatePresence>
        {isCategoryModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white dark:bg-slate-900 w-full max-w-sm p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl space-y-4"
            >
              <div className="flex justify-between items-center">
                <h3 className="font-bold text-slate-800 dark:text-white flex items-center gap-2">
                  <Tag className="w-5 h-5 text-cyan-500" />
                  <span>Add Art Medium</span>
                </h3>
                <button
                  type="button"
                  onClick={() => setIsCategoryModalOpen(false)}
                  className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleAddCategory} className="space-y-4">
                <input
                  type="text"
                  required
                  placeholder="e.g. Gouache Painting"
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                  className="w-full p-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-800 dark:text-white focus:outline-none focus:border-cyan-500 text-sm"
                />
                <button
                  type="submit"
                  className="w-full py-3 bg-cyan-500 hover:bg-cyan-600 text-white font-bold rounded-xl text-sm transition-colors cursor-pointer"
                >
                  Add Category
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}