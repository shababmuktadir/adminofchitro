import React, { useEffect, useState } from 'react';
import { db } from '../config/firebase';
import { collection, onSnapshot, deleteDoc, doc } from 'firebase/firestore';
import { motion, AnimatePresence } from 'framer-motion';
import { Users, Trash2, Mail, UserCheck, ShieldAlert } from 'lucide-react';

export default function ManageStudents() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onSnapshot(collection(db, "students"), (snap) => {
      setStudents(snap.docs.map(d => ({ id: d.id, ...d.data() })));
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  const handleDeleteStudent = async (id, name) => {
    if (window.confirm(`আপনি কি নিশ্চিতভাবে "${name || 'এই স্টুডেন্ট'}" এর অ্যাকাউন্ট ডিলিট করতে চান?`)) {
      try {
        await deleteDoc(doc(db, "students", id));
      } catch (err) {
        alert("এরর: " + err.message);
      }
    }
  };

  if (loading) {
    return (
      <div className="h-[70vh] flex items-center justify-center text-slate-400">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-cyan-500 mr-3"></div>
        Loading Registered Artists...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* হেডার */}
      <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm flex justify-between items-center">
        <div>
          <h2 className="text-xl font-extrabold text-slate-800 dark:text-white flex items-center gap-2">
            <Users className="w-6 h-6 text-cyan-500" />
            <span>Registered Artists & Students</span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Manage student database and account removals.
          </p>
        </div>
        <span className="px-4 py-2 bg-cyan-500/10 text-cyan-500 font-bold rounded-2xl text-xs border border-cyan-500/20">
          Total: {students.length}
        </span>
      </div>

      {/* স্টুডেন্ট লিস্ট টেবিল */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
          <AnimatePresence mode="popLayout">
            {students.length > 0 ? (
              students.map((student) => (
                <motion.div
                  key={student.id}
                  layout
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="p-5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
                >
                  <div className="flex items-center gap-4">
                    {/* অবতার */}
                    <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-cyan-500/20 to-blue-500/20 border border-cyan-500/30 text-cyan-500 dark:text-cyan-400 font-extrabold text-lg flex items-center justify-center flex-shrink-0 shadow-sm">
                      {student.displayName ? student.displayName[0].toUpperCase() : 'S'}
                    </div>

                    <div>
                      <h4 className="font-bold text-slate-800 dark:text-white text-base flex items-center gap-2">
                        <span>{student.displayName || "Anonymous Artist"}</span>
                        <UserCheck className="w-4 h-4 text-emerald-500 inline" />
                      </h4>
                      <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5 mt-0.5">
                        <Mail className="w-3.5 h-3.5" />
                        {student.email}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 w-full sm:w-auto justify-end border-t sm:border-0 pt-3 sm:pt-0 border-slate-100 dark:border-slate-800">
                    <span className="text-[10px] font-semibold text-slate-400 bg-slate-100 dark:bg-slate-800 px-3 py-1.5 rounded-xl uppercase tracking-wider">
                      ID: {student.id.slice(0, 8)}...
                    </span>

                    <button
                      onClick={() => handleDeleteStudent(student.id, student.displayName)}
                      className="px-4 py-2 bg-rose-500/10 hover:bg-rose-500 text-rose-500 hover:text-white font-bold rounded-xl text-xs transition-colors flex items-center gap-1.5 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Remove</span>
                    </button>
                  </div>
                </motion.div>
              ))
            ) : (
              <div className="text-center py-16 text-slate-400 text-sm">
                কোনো স্টুডেন্ট পাওয়া যায়নি!
              </div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}