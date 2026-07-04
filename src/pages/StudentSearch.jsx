import React, { useEffect, useState } from 'react';
import { db } from '../config/firebase'; 
import { collection, onSnapshot, doc, updateDoc, arrayUnion } from 'firebase/firestore';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Search, 
  UserCheck, 
  Mail, 
  Phone, 
  CreditCard, 
  CheckCircle, 
  Clock, 
  X,
  DollarSign,
  Calendar,
  AlertCircle,
  Check
} from 'lucide-react';

export default function StudentSearch() {
  const [students, setStudents] = useState([]);
  const [payments, setPayments] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // ডাটাবেস থেকে রিয়েলটাইম স্টুডেন্ট ও পেমেন্ট ডেটা আনা
    const unsubStudents = onSnapshot(collection(db, "students"), (snap) => {
      setStudents(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    });

    const unsubPayments = onSnapshot(collection(db, "payments"), (snap) => {
      setPayments(snap.docs.map(d => ({ id: d.id, ...d.data() })));
      setLoading(false);
    });

    return () => {
      unsubStudents();
      unsubPayments();
    };
  }, []);

  // সার্চ লজিক
  const filteredStudents = students.filter(student => {
    const query = searchQuery.toLowerCase().trim();
    if (!query) return true;
    const nameMatch = student.displayName?.toLowerCase().includes(query);
    const emailMatch = student.email?.toLowerCase().includes(query);
    const phoneMatch = student.phone?.toLowerCase().includes(query);
    return nameMatch || emailMatch || phoneMatch;
  });

  // স্টুডেন্টের পেমেন্ট হিস্ট্রি বের করা
  const getStudentPayments = (studentId, studentEmail) => {
    return payments.filter(p => 
      p.studentId === studentId || 
      (p.studentEmail && studentEmail && p.studentEmail.toLowerCase() === studentEmail.toLowerCase())
    );
  };

  // =========================================================================
  // ডাইরেক্ট Approve / Reject লজিক
  // =========================================================================
  const handleQuickAction = async (payment, actionStatus) => {
    const isApprove = actionStatus === 'verified';
    const confirmMsg = isApprove 
      ? "Are you sure you want to APPROVE this payment?" 
      : "Are you sure you want to REJECT this payment?";

    if (!window.confirm(confirmMsg)) return;

    try {
      // ১. পেমেন্ট ডকুমেন্টের স্ট্যাটাস আপডেট করা
      const paymentRef = doc(db, "payments", payment.id);
      await updateDoc(paymentRef, {
        status: actionStatus,
        updatedAt: new Date().toISOString()
      });

      // ২. যদি Approve করা হয়, তবে স্টুডেন্ট প্রোফাইলে কোর্স অ্যাড করা
      if (isApprove && payment.courseId) {
        const targetStudent = students.find(s => 
          s.email?.toLowerCase().trim() === payment.studentEmail?.toLowerCase().trim() || s.id === payment.studentId
        );
        
        if (targetStudent) {
          const studentRef = doc(db, "students", targetStudent.id);
          await updateDoc(studentRef, {
            enrolledCourses: arrayUnion(payment.courseId)
          });
          alert("✅ Payment Approved! Course is now added to the student's profile.");
        } else {
          alert("⚠️ Payment Approved, but the student hasn't created an account yet. The course will be added once they sign up with this email.");
        }
      } else if (!isApprove) {
        alert("❌ Payment has been rejected.");
      }
    } catch (err) {
      alert("Error processing action: " + err.message);
    }
  };

  if (loading) {
    return (
      <div className="h-[70vh] flex items-center justify-center text-slate-400">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-cyan-500 mr-3"></div>
        Loading Student Database...
      </div>
    );
  }

  // সিলেক্টেড স্টুডেন্টের পেমেন্টগুলোকে ২ ভাগে ভাগ করা (Pending এবং History)
  let pendingPayments = [];
  let historyPayments = [];
  
  if (selectedStudent) {
    const allPayments = getStudentPayments(selectedStudent.id, selectedStudent.email);
    pendingPayments = allPayments.filter(p => p.status === 'pending');
    historyPayments = allPayments.filter(p => p.status !== 'pending');
  }

  return (
    <div className="space-y-6">
      {/* Search Header */}
      <div className="bg-white dark:bg-slate-900 p-6 sm:p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
        <div>
          <h2 className="text-xl font-extrabold text-slate-800 dark:text-white flex items-center gap-2">
            <Search className="w-6 h-6 text-cyan-500" />
            <span>Student & Payment Verification</span>
          </h2>
        </div>

        <div className="relative max-w-2xl">
          <Search className="w-5 h-5 text-slate-400 absolute left-4 top-4" />
          <input
            type="text"
            placeholder="Search by student email, name or phone number..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-12 pr-4 py-3.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl text-slate-800 dark:text-white placeholder-slate-400 focus:outline-none focus:border-cyan-500 text-sm shadow-inner"
          />
          {searchQuery && (
            <button onClick={() => setSearchQuery('')} className="absolute right-4 top-4 text-slate-400 hover:text-slate-600 dark:hover:text-white">
              <X className="w-5 h-5" />
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Side: Student List */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm h-[600px] flex flex-col overflow-hidden">
          <h3 className="font-bold text-slate-800 dark:text-white text-sm pb-4 border-b border-slate-100 dark:border-slate-800 mb-2">
            Students Found ({filteredStudents.length})
          </h3>
          <div className="flex-1 overflow-y-auto space-y-2 pr-1">
            {filteredStudents.length > 0 ? (
              filteredStudents.map((student) => {
                const isSelected = selectedStudent?.id === student.id;
                // এই স্টুডেন্টের কোনো পেন্ডিং পেমেন্ট আছে কিনা চেক করা
                const hasPending = getStudentPayments(student.id, student.email).some(p => p.status === 'pending');
                
                return (
                  <div
                    key={student.id}
                    onClick={() => setSelectedStudent(student)}
                    className={`p-3.5 rounded-2xl transition-all cursor-pointer flex items-center justify-between border ${
                      isSelected 
                        ? 'bg-cyan-50/50 dark:bg-cyan-500/10 border-cyan-500/30' 
                        : 'border-transparent hover:bg-slate-50 dark:hover:bg-slate-800/50'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-xl bg-slate-200 dark:bg-slate-800 font-bold text-slate-700 dark:text-cyan-400 flex items-center justify-center flex-shrink-0 text-sm relative">
                        {student.displayName ? student.displayName[0].toUpperCase() : 'S'}
                        {hasPending && (
                          <span className="absolute -top-1 -right-1 w-3 h-3 bg-rose-500 border-2 border-white dark:border-slate-900 rounded-full animate-ping"></span>
                        )}
                        {hasPending && (
                          <span className="absolute -top-1 -right-1 w-3 h-3 bg-rose-500 border-2 border-white dark:border-slate-900 rounded-full"></span>
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="font-bold text-sm text-slate-800 dark:text-white truncate">
                          {student.displayName || "Unnamed"}
                        </p>
                        <p className="text-[11px] text-slate-400 truncate">{student.email}</p>
                      </div>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="text-center py-10 text-slate-400 text-xs">কোনো স্টুডেন্ট পাওয়া যায়নি!</div>
            )}
          </div>
        </div>

        {/* Right Side: Selected Student Details & Payment Approval */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 p-6 sm:p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm min-h-[600px] flex flex-col">
          {selectedStudent ? (
            <div className="space-y-6">
              
              {/* Student Header Info */}
              <div className="flex flex-col sm:flex-row items-start justify-between gap-4 p-5 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-cyan-500 to-blue-600 text-white font-black text-xl flex items-center justify-center">
                    {selectedStudent.displayName ? selectedStudent.displayName[0].toUpperCase() : 'S'}
                  </div>
                  <div>
                    <h3 className="text-lg font-black text-slate-800 dark:text-white">
                      {selectedStudent.displayName || "No Name"}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{selectedStudent.email}</p>
                  </div>
                </div>
              </div>

              {/* ======================================================== */}
              {/* SECTION 1: PENDING APPROVALS (যেখানে Approve করতে হবে) */}
              {/* ======================================================== */}
              {pendingPayments.length > 0 && (
                <div className="space-y-3">
                  <h4 className="font-extrabold text-rose-500 text-sm flex items-center gap-2 pb-2 border-b border-rose-500/20">
                    <AlertCircle className="w-5 h-5 animate-pulse" />
                    Pending Payment Approvals ({pendingPayments.length})
                  </h4>
                  
                  <div className="space-y-3">
                    <AnimatePresence>
                      {pendingPayments.map((payment) => (
                        <motion.div
                          key={payment.id}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, scale: 0.95 }}
                          className="p-4 sm:p-5 rounded-2xl bg-rose-50 dark:bg-rose-500/5 border border-rose-200 dark:border-rose-500/20 flex flex-col sm:flex-row justify-between gap-4"
                        >
                          <div>
                            <p className="font-bold text-sm text-slate-800 dark:text-white mb-1">
                              Course: {payment.courseTitle}
                            </p>
                            <div className="grid grid-cols-2 gap-x-6 gap-y-1 text-xs text-slate-600 dark:text-slate-400">
                              <p>Amount: <strong className="text-cyan-600 dark:text-cyan-400">{payment.amount} BDT</strong></p>
                              <p>Method: <strong className="uppercase">{payment.paymentMethod}</strong></p>
                              <p>Sender: <strong>{payment.senderPhone || 'N/A'}</strong></p>
                              <p>TrxID: <strong className="font-mono text-rose-600 dark:text-rose-400">{payment.transactionId}</strong></p>
                            </div>
                          </div>

                          {/* Action Buttons (Approve / Reject) */}
                          <div className="flex sm:flex-col gap-2 justify-center">
                            <button
                              onClick={() => handleQuickAction(payment, 'verified')}
                              className="flex-1 sm:flex-none px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-bold rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20 transition-all"
                            >
                              <Check className="w-4 h-4" /> Approve
                            </button>
                            <button
                              onClick={() => handleQuickAction(payment, 'rejected')}
                              className="flex-1 sm:flex-none px-4 py-2 bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-rose-500 hover:text-white text-xs font-bold rounded-xl flex items-center justify-center gap-2 transition-all"
                            >
                              <X className="w-4 h-4" /> Reject
                            </button>
                          </div>
                        </motion.div>
                      ))}
                    </AnimatePresence>
                  </div>
                </div>
              )}

              {/* ======================================================== */}
              {/* SECTION 2: PAYMENT HISTORY (আগের সব ট্রানজ্যাকশন) */}
              {/* ======================================================== */}
              <div className="space-y-3 pt-4">
                <h4 className="font-extrabold text-slate-800 dark:text-white text-sm flex items-center gap-2 pb-2 border-b border-slate-100 dark:border-slate-800">
                  <CreditCard className="w-5 h-5 text-cyan-500" />
                  Payment History ({historyPayments.length})
                </h4>

                <div className="space-y-3">
                  {historyPayments.length > 0 ? (
                    historyPayments.map((payment) => (
                      <div key={payment.id} className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row justify-between sm:items-center gap-3">
                        <div>
                          <p className="font-bold text-sm text-slate-800 dark:text-white">
                            {payment.courseTitle}
                          </p>
                          <p className="text-[11px] text-slate-400 flex items-center gap-1 mt-1">
                            <Calendar className="w-3 h-3" />
                            Date: {payment.date ? new Date(payment.date).toLocaleDateString() : 'N/A'} • 
                            TrxID: <span className="font-mono">{payment.transactionId}</span>
                          </p>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="font-extrabold text-sm text-slate-800 dark:text-white">
                            ৳ {payment.amount}
                          </span>
                          <span className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase flex items-center gap-1 ${
                            payment.status === 'verified' ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20' :
                            'bg-rose-500/10 text-rose-500 border border-rose-500/20'
                          }`}>
                            {payment.status === 'verified' ? <CheckCircle className="w-3 h-3" /> : <X className="w-3 h-3" />}
                            {payment.status}
                          </span>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-8 text-slate-400 text-xs">
                      No payment history available.
                    </div>
                  )}
                </div>
              </div>

            </div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-center p-8 text-slate-400 space-y-3">
              <div className="w-16 h-16 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-300 dark:text-slate-600">
                <Search className="w-8 h-8" />
              </div>
              <p className="font-semibold text-sm text-slate-600 dark:text-slate-300">Select an Artist to View Payments</p>
              <p className="text-xs max-w-xs">If a student has pending payments, a red dot will appear on their profile picture in the list.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}