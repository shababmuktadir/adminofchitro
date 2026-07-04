import React, { useEffect, useState } from 'react';
import { db } from '../config/firebase';
import { collection, addDoc, onSnapshot, deleteDoc, doc } from 'firebase/firestore';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Image as ImageIcon, 
  Plus, 
  Trash2, 
  Tag, 
  Sparkles, 
  CheckCircle2, 
  AlertCircle 
} from 'lucide-react';

export default function ManageArtworks() {
  const [artworks, setArtworks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // ফর্মের ডেটা স্টেট
  const [formData, setFormData] = useState({
    title: '',
    imageUrl: '',
    category: 'Oil Painting',
    description: ''
  });

  // ডিফল্ট ক্যাটাগরি লিস্ট
  const categories = [
    "Oil Painting",
    "Acrylic Painting",
    "Watercolor",
    "Charcoal Drawing",
    "Calligraphy",
    "Digital Art",
    "Pastel & Sketch"
  ];

  useEffect(() => {
    // ডেটাবেসের 'artworks' কালেকশন থেকে রিয়েলটাইমে ডেটা আনা
    const unsub = onSnapshot(collection(db, "artworks"), (snap) => {
      const data = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      setArtworks(data);
      setLoading(false);
    });
    return () => unsub();
  }, []);

  // নতুন আর্টওয়ার্ক ডেটাবেসে সেভ করার ফাংশন
  const handleAddArtwork = async (e) => {
    e.preventDefault();
    if (!formData.title || !formData.imageUrl) {
      alert("দয়া করে আর্টওয়ার্কের টাইটেল এবং ছবির ইউআরএল দিন!");
      return;
    }

    setSaving(true);
    try {
      await addDoc(collection(db, "artworks"), {
        title: formData.title.trim(),
        imageUrl: formData.imageUrl.trim(),
        category: formData.category,
        description: formData.description.trim(),
        createdAt: new Date().toISOString()
      });

      // ফর্ম রিসেট
      setFormData({ title: '', imageUrl: '', category: 'Oil Painting', description: '' });
      alert("🎉 আর্টওয়ার্ক সফলভাবে ডেটাবেসে আপলোড হয়েছে!");
    } catch (err) {
      alert("আপলোড এরর: " + err.message);
    } finally {
      setSaving(false);
    }
  };

  // আর্টওয়ার্ক ডিলিট করার ফাংশন
  const handleDelete = async (id, title) => {
    if (window.confirm(`আপনি কি নিশ্চিতভাবে "${title}" আর্টওয়ার্কটি ডিলিট করতে চান?`)) {
      try {
        await deleteDoc(doc(db, "artworks", id));
      } catch (err) {
        alert("ডিলিট করতে সমস্যা হয়েছে: " + err.message);
      }
    }
  };

  return (
    <div className="space-y-8 select-none">
      
      {/* হেডার */}
      <div className="bg-white dark:bg-slate-900 p-6 sm:p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <h2 className="text-xl font-extrabold text-slate-800 dark:text-white flex items-center gap-2">
          <ImageIcon className="w-6 h-6 text-cyan-500" />
          <span>Artwork Gallery Management</span>
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          Upload and organize portfolio artworks by categories to showcase on the main website.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* বাম পাশে: আপলোড ফর্ম */}
        <div className="bg-white dark:bg-slate-900 p-6 sm:p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm h-fit">
          <h3 className="font-extrabold text-slate-800 dark:text-white text-base mb-4 flex items-center gap-2">
            <Plus className="w-5 h-5 text-cyan-500" />
            <span>Add New Artwork</span>
          </h3>

          <form onSubmit={handleAddArtwork} className="space-y-4">
            <div>
              <label className="block text-[11px] font-bold uppercase text-slate-400 mb-1">Artwork Title *</label>
              <input
                type="text"
                required
                placeholder="e.g. Sunset Over Padma"
                value={formData.title}
                onChange={e => setFormData({ ...formData, title: e.target.value })}
                className="w-full p-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-bold text-slate-800 dark:text-white focus:outline-none focus:border-cyan-500"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase text-slate-400 mb-1">Image Direct URL *</label>
              <input
                type="url"
                required
                placeholder="https://i.ibb.co/.../image.png"
                value={formData.imageUrl}
                onChange={e => setFormData({ ...formData, imageUrl: e.target.value })}
                className="w-full p-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-mono text-cyan-500 focus:outline-none focus:border-cyan-500"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase text-slate-400 mb-1">Select Category *</label>
              <select
                value={formData.category}
                onChange={e => setFormData({ ...formData, category: e.target.value })}
                className="w-full p-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-bold text-slate-800 dark:text-white focus:outline-none focus:border-cyan-500 cursor-pointer"
              >
                {categories.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase text-slate-400 mb-1">Short Description (Optional)</label>
              <textarea
                rows={3}
                placeholder="Brief details about medium, canvas size or inspiration..."
                value={formData.description}
                onChange={e => setFormData({ ...formData, description: e.target.value })}
                className="w-full p-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-800 dark:text-white focus:outline-none focus:border-cyan-500"
              />
            </div>

            <button
              type="submit"
              disabled={saving}
              className="w-full py-3.5 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-extrabold rounded-xl text-xs uppercase tracking-wider shadow-lg shadow-cyan-500/20 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {saving ? "Uploading..." : "Save Artwork To Database"}
            </button>
          </form>
        </div>

        {/* ডান পাশে: আপলোড করা আর্টওয়ার্ক লিস্ট */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="font-extrabold text-slate-800 dark:text-white text-base">
              Uploaded Artworks ({artworks.length})
            </h3>
          </div>

          {loading ? (
            <div className="py-20 text-center text-slate-400 text-xs">Loading artworks...</div>
          ) : artworks.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <AnimatePresence>
                {artworks.map(art => (
                  <motion.div
                    key={art.id}
                    layout
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-3 flex gap-3.5 items-center justify-between group shadow-sm"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <img
                        src={art.imageUrl}
                        alt={art.title}
                        className="w-16 h-16 rounded-xl object-cover border border-slate-200 dark:border-slate-800 flex-shrink-0"
                      />
                      <div className="min-w-0">
                        <span className="text-[10px] font-extrabold text-cyan-500 uppercase block truncate">{art.category}</span>
                        <h4 className="font-bold text-sm text-slate-800 dark:text-white truncate">{art.title}</h4>
                        <p className="text-[11px] text-slate-400 truncate">{art.description || "No description"}</p>
                      </div>
                    </div>

                    <button
                      onClick={() => handleDelete(art.id, art.title)}
                      className="p-2 rounded-xl bg-rose-500/10 text-rose-500 hover:bg-rose-500 hover:text-white transition-all cursor-pointer flex-shrink-0"
                      title="Delete Artwork"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          ) : (
            <div className="py-20 text-center bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 text-slate-400 text-xs">
              ডেটাবেসে কোনো আর্টওয়ার্ক পাওয়া যায়নি! বাম পাশের ফর্ম থেকে নতুন ছবি আপলোড করুন।
            </div>
          )}
        </div>

      </div>
    </div>
  );
}