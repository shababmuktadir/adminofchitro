import React, { useState, useEffect } from 'react';
import { db } from '../config/firebase';
import { collection, onSnapshot, query, where, doc, setDoc } from 'firebase/firestore';
import { motion } from 'framer-motion';
import { 
  Mail, 
  Send, 
  Video, 
  Calendar, 
  MessageSquare, 
  AlertCircle, 
  CheckCircle2, 
  BookOpen,
  Link as LinkIcon,
  Save
} from 'lucide-react';

export default function SendEmail() {
  const [liveCourses, setLiveCourses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [savingUrl, setSavingUrl] = useState(false);
  const [statusMsg, setStatusMsg] = useState({ type: '', text: '' });
  const [scriptUrl, setScriptUrl] = useState('');

  const [formData, setFormData] = useState({
    courseName: '',
    meetingLink: '',
    classTime: '',
    message: 'আজকের সেশনটি অত্যন্ত গুরুত্বপূর্ণ, সবাই সময়মতো জয়েন করবেন।'
  });

  useEffect(() => {
    // ১. ডেটাবেস থেকে সেভ করা Google Apps Script URL রিয়েলটাইমে লোড করা
    const urlDocRef = doc(db, "settings", "emailConfig");
    const unsubUrl = onSnapshot(urlDocRef, (docSnap) => {
      if (docSnap.exists() && docSnap.data().scriptUrl) {
        setScriptUrl(docSnap.data().scriptUrl);
      }
    });

    // ২. শুধুমাত্র লাইভ কোর্সগুলো ডেটাবেস থেকে লোড করা
    const q = query(collection(db, "courses"), where("type", "==", "live"));
    const unsubCourses = onSnapshot(q, (snap) => {
      const coursesData = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      setLiveCourses(coursesData);
      if (coursesData.length > 0 && !formData.courseName) {
        setFormData(prev => ({ ...prev, courseName: coursesData[0].title }));
      }
    });

    return () => {
      unsubUrl();
      unsubCourses();
    };
  }, []);

  // ফায়ারবেস ডেটাবেসে URL স্থায়ীভাবে সেভ বা আপডেট করার ফাংশন
  const handleSaveScriptUrl = async () => {
    if (!scriptUrl.trim()) {
      setStatusMsg({ type: 'error', text: 'দয়া করে একটি ভ্যালিড Google Apps Script URL ইনপুট দিন!' });
      return;
    }
    setSavingUrl(true);
    setStatusMsg({ type: '', text: '' });

    try {
      // ডেটাবেসের 'settings' কালেকশনের 'emailConfig' ডকুমেন্টে সেভ রাখা হচ্ছে
      await setDoc(doc(db, "settings", "emailConfig"), {
        scriptUrl: scriptUrl.trim(),
        updatedAt: new Date().toISOString()
      }, { merge: true });

      setStatusMsg({ type: 'success', text: '✅ Google Apps Script URL ডেটাবেসে স্থায়ীভাবে সেভ হয়েছে!' });
    } catch (err) {
      setStatusMsg({ type: 'error', text: 'URL সেভ করতে সমস্যা হয়েছে: ' + err.message });
    } finally {
      setSavingUrl(false);
    }
  };

  const handleSendEmail = async (e) => {
    e.preventDefault();
    setStatusMsg({ type: '', text: '' });

    if (!scriptUrl) {
      setStatusMsg({ type: 'error', text: 'দয়া করে আগে Google Apps Script Web App URL টি দিয়ে Save করুন!' });
      return;
    }

    setLoading(true);

    try {
      // Google Apps Script-এ POST রিকোয়েস্ট পাঠানো হচ্ছে
      const response = await fetch(scriptUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'text/plain;charset=utf-8', // CORS বাইপাস করার জন্য
        },
        body: JSON.stringify(formData)
      });

      const result = await response.json();

      if (result.success) {
        setStatusMsg({ type: 'success', text: `✅ ${result.message}` });
        setFormData(prev => ({ ...prev, meetingLink: '', classTime: '' }));
      } else {
        setStatusMsg({ type: 'error', text: 'ব্যর্থ হয়েছে: ' + result.error });
      }
    } catch (err) {
      setStatusMsg({ type: 'error', text: 'নেটওয়ার্ক এরর! স্ক্রিপ্ট ইউআরএল বা শিট পারমিশন চেক করুন।' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* হেডার */}
      <div className="bg-white dark:bg-slate-900 p-6 sm:p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <h2 className="text-xl font-extrabold text-slate-800 dark:text-white flex items-center gap-2">
          <Mail className="w-6 h-6 text-cyan-500" />
          <span>Broadcast Live Workshop Invitations</span>
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          Send beautifully formatted Google Meet or Zoom class links directly to enrolled students' Gmail accounts.
        </p>
      </div>

      {/* ডেটাবেসে সেভ থাকার Apps Script URL কনফিগারেশন বক্স */}
      <div className="bg-gradient-to-r from-cyan-500/10 to-blue-500/10 p-5 sm:p-6 rounded-3xl border border-cyan-500/20 space-y-3">
        <div className="flex justify-between items-center">
          <label className="text-xs font-extrabold text-cyan-600 dark:text-cyan-400 uppercase tracking-wider flex items-center gap-1.5">
            <LinkIcon className="w-3.5 h-3.5" /> Google Apps Script Web App URL (Cloud Saved)
          </label>
          <span className="text-[10px] font-bold bg-emerald-500/10 text-emerald-500 px-2.5 py-0.5 rounded-full border border-emerald-500/20">
            {scriptUrl ? "🟢 Loaded from Database" : "🔴 Not Configured"}
          </span>
        </div>

        <div className="flex flex-col sm:flex-row gap-2">
          <input
            type="text"
            placeholder="https://script.google.com/macros/s/AKfycb.../exec"
            value={scriptUrl}
            onChange={(e) => setScriptUrl(e.target.value)}
            className="flex-1 p-3.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-mono text-slate-800 dark:text-white focus:outline-none focus:border-cyan-500 shadow-inner"
          />
          <button
            type="button"
            onClick={handleSaveScriptUrl}
            disabled={savingUrl}
            className="px-6 py-3.5 bg-cyan-500 hover:bg-cyan-600 text-white font-bold rounded-xl text-xs transition-all shadow-md flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50 flex-shrink-0"
          >
            {savingUrl ? (
              <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
            ) : (
              <Save className="w-4 h-4" />
            )}
            <span>{savingUrl ? "Saving..." : "Save URL"}</span>
          </button>
        </div>
        <p className="text-[11px] text-slate-500 dark:text-slate-400">
          💡 এখানে URL পেস্ট করে <strong>Save URL</strong> দিলে তা ফায়ারবেস ডেটাবেসে স্থায়ীভাবে জমা হয়ে থাকবে। পরবর্তীতে আপনি বা অন্য অ্যাডমিন যেকোনো ডিভাইস থেকে এটি ব্যবহার ও এডিট করতে পারবেন।
        </p>
      </div>

      {/* স্ট্যাটাস মেসেজ */}
      {statusMsg.text && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className={`p-4 rounded-2xl border flex items-center gap-3 text-xs font-bold ${
            statusMsg.type === 'success'
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-500'
              : 'bg-rose-500/10 border-rose-500/30 text-rose-500'
          }`}
        >
          {statusMsg.type === 'success' ? <CheckCircle2 className="w-5 h-5 flex-shrink-0" /> : <AlertCircle className="w-5 h-5 flex-shrink-0" />}
          <span>{statusMsg.text}</span>
        </motion.div>
      )}

      {/* ইমেইল ব্রডকাস্ট ফর্ম */}
      <form onSubmit={handleSendEmail} className="bg-white dark:bg-slate-900 p-6 sm:p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
        
        {/* ১. লাইভ কোর্স সিলেকশন */}
        <div>
          <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wider mb-2 flex items-center gap-1.5">
            <BookOpen className="w-4 h-4 text-cyan-500" /> Select Live Course / Workshop
          </label>
          <select
            value={formData.courseName}
            onChange={(e) => setFormData({ ...formData, courseName: e.target.value })}
            className="w-full p-3.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-800 dark:text-white focus:outline-none focus:border-cyan-500 text-sm font-bold cursor-pointer"
          >
            {liveCourses.length > 0 ? (
              liveCourses.map(course => (
                <option key={course.id} value={course.title}>{course.title}</option>
              ))
            ) : (
              <option value="">কোনো লাইভ কোর্স পাওয়া যায়নি (আগে আপলোড করুন)</option>
            )}
            <option value="All Artists General Meetup">🌟 All Artists General Workshop Session</option>
          </select>
        </div>

        {/* ২. তারিখ ও সময় এবং জুম লিংক */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <Calendar className="w-4 h-4 text-cyan-500" /> Live Class Date & Time
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Tonight at 8:30 PM (Saturday)"
              value={formData.classTime}
              onChange={(e) => setFormData({ ...formData, classTime: e.target.value })}
              className="w-full p-3.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-800 dark:text-white placeholder-slate-400 focus:outline-none focus:border-cyan-500 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <Video className="w-4 h-4 text-cyan-500" /> Zoom / Google Meet Link
            </label>
            <input
              type="url"
              required
              placeholder="https://zoom.us/j/123456789..."
              value={formData.meetingLink}
              onChange={(e) => setFormData({ ...formData, meetingLink: e.target.value })}
              className="w-full p-3.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-800 dark:text-white placeholder-slate-400 focus:outline-none focus:border-cyan-500 text-sm"
            />
          </div>
        </div>

        {/* ৩. বার্তা বা নোটস */}
        <div>
          <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wider mb-2 flex items-center gap-1.5">
            <MessageSquare className="w-4 h-4 text-cyan-500" /> Special Note / Message for Students
          </label>
          <textarea
            rows={4}
            required
            value={formData.message}
            onChange={(e) => setFormData({ ...formData, message: e.target.value })}
            className="w-full p-3.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-800 dark:text-white placeholder-slate-400 focus:outline-none focus:border-cyan-500 text-sm"
          />
        </div>

        {/* সেন্ড বাটন */}
        <button
          type="submit"
          disabled={loading || !formData.courseName || !scriptUrl}
          className="w-full py-4 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-extrabold rounded-xl shadow-lg shadow-cyan-500/20 transition-all text-sm uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
        >
          {loading ? (
            <>
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              <span>Broadcasting Emails via Apps Script...</span>
            </>
          ) : (
            <>
              <Send className="w-4 h-4" />
              <span>Broadcast Live Invitation Email</span>
            </>
          )}
        </button>
      </form>
    </div>
  );
}