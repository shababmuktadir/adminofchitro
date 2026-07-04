import React, { createContext, useContext, useEffect, useState } from 'react';
import { auth } from '../config/firebase';
import { 
  onAuthStateChanged, 
  signInWithEmailAndPassword, 
  signOut 
} from 'firebase/auth';
import { ADMIN_CONFIG } from '../config/adminConfig';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);

  // অ্যাডমিন ভেরিফিকেশন লজিক
  const checkIsAdmin = (user) => {
    if (!user) return false;
    
    // adminConfig.js থেকে চেক করা হচ্ছে ইউজার অ্যাডমিন লিস্টে আছে কিনা
    const matchedAdmin = ADMIN_CONFIG.allowedAdmins.find(
      (admin) => admin.email === user.email && admin.uid === user.uid
    );

    return !!matchedAdmin;
  };

  // ইমেইল ও পাসওয়ার্ড দিয়ে লগইন ফাংশন
  const login = async (email, password) => {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;
    
    // লগইনের সময়ই চেক করা হবে সে আসল অ্যাডমিন কিনা
    if (!checkIsAdmin(user)) {
      await signOut(auth);
      throw new Error("অ্যাক্সেস ডিনাইড! আপনি এই প্যানেলের অনুমোদিত অ্যাডমিন নন।");
    }
    
    return user;
  };

  // লগআউট ফাংশন
  const logout = () => {
    return signOut(auth);
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
      if (user) {
        setIsAdmin(checkIsAdmin(user));
      } else {
        setIsAdmin(false);
      }
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const value = {
    currentUser,
    isAdmin,
    login,
    logout,
    loading
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);