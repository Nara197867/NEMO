import React, { useState, useEffect } from 'react';
import { db, auth } from '../firebase';
import { collection, query, where, onSnapshot, orderBy, addDoc, serverTimestamp, deleteDoc, doc } from 'firebase/firestore';
import { GalleryItem } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { Image as ImageIcon, Sparkles, X, Clock, Thermometer, Loader2, Trash2 } from 'lucide-react';
import { describeMarineImage } from '../services/geminiService';
import ReactMarkdown from 'react-markdown';
import { translations, Language } from '../translations';

interface GalleryProps {
  language: Language;
}

export const Gallery: React.FC<GalleryProps> = ({ language }) => {
  const t = translations[language];
  const [items, setItems] = useState<GalleryItem[]>([]);
  const [selected, setSelected] = useState<GalleryItem | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const [itemToDelete, setItemToDelete] = useState<string | null>(null);

  useEffect(() => {
    const userId = auth.currentUser?.uid || 'pilot-sarah';

    const q = query(
      collection(db, 'gallery'),
      where('userId', '==', userId),
      orderBy('timestamp', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const newItems = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as GalleryItem[];
      setItems(newItems);
    }, (error) => {
      console.error("Gallery Error:", error);
    });

    return () => unsubscribe();
  }, []);

  const handleAnalyze = async (item: GalleryItem) => {
    if (item.description || isAnalyzing) return;
    
    setIsAnalyzing(true);
    try {
      const description = await describeMarineImage(item.imageUrl);
      // Update Firestore with description if needed, or just show locally
      // For this demo, we'll just update the local state if we were using a real backend
      // But since we want persistence, we'd update the doc:
      // await updateDoc(doc(db, 'gallery', item.id), { description });
      setSelected({ ...item, description });
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'gallery', id));
      if (selected?.id === id) setSelected(null);
      setItemToDelete(null);
    } catch (err) {
      console.error("Delete Error:", err);
    }
  };

  return (
    <div className="w-full max-w-6xl mx-auto p-6">
      <div className="flex items-center gap-3 mb-8">
        <div className="p-3 bg-emerald-500/10 rounded-2xl border border-emerald-500/20">
          <ImageIcon className="text-emerald-600 w-6 h-6" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-[#1AABE4]">{t.galleryTitle}</h2>
          <p className="text-slate-400 text-sm">{t.gallerySubtitle}</p>
        </div>
      </div>

      {items.length === 0 ? (
        <div className="bg-white rounded-[2.5rem] border border-slate-200 p-20 text-center shadow-xl shadow-blue-900/5">
          <ImageIcon className="w-16 h-16 text-slate-200 mx-auto mb-4" />
          <p className="text-slate-400 font-medium italic">{t.noPhotos}</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {items.map((item) => (
            <motion.div
              key={item.id}
              whileHover={{ scale: 1.02 }}
              onClick={() => setSelected(item)}
              className="aspect-square bg-white rounded-2xl border border-slate-200 overflow-hidden cursor-pointer group relative shadow-sm"
            >
              <img 
                src={item.imageUrl} 
                alt="Captured" 
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-[#002b4e]/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-4">
                <Sparkles className="text-white w-8 h-8 drop-shadow-lg" />
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setItemToDelete(item.id);
                  }}
                  className="p-3 bg-red-500/80 hover:bg-red-500 rounded-full text-white transition-all shadow-lg"
                >
                  <Trash2 className="w-6 h-6" />
                </button>
              </div>
              <div className="absolute bottom-2 right-2 px-2 py-1 bg-white/90 backdrop-blur-md rounded-lg text-[10px] text-[#1AABE4]/70 flex items-center gap-1 border border-slate-200">
                <Thermometer className="w-3 h-3" />
                {item.temperature}°C
              </div>
            </motion.div>
          ))}
        </div>
      )}

      <AnimatePresence>
        {selected && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#002b4e]/40 backdrop-blur-md"
            onClick={() => setSelected(null)}
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="bg-white border border-slate-200 rounded-[2.5rem] overflow-hidden max-w-4xl w-full max-h-[90vh] flex flex-col md:flex-row shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="md:w-1/2 bg-slate-50 flex items-center justify-center relative">
                <img 
                  src={selected.imageUrl} 
                  alt="Full view" 
                  className="max-w-full max-h-full object-contain"
                  referrerPolicy="no-referrer"
                />
                <button 
                  onClick={() => setSelected(null)}
                  className="absolute top-4 left-4 p-2 bg-white/80 rounded-full text-[#1AABE4] hover:bg-white transition-colors md:hidden shadow-lg"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="md:w-1/2 p-8 flex flex-col overflow-y-auto">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-2 text-slate-400 text-sm font-medium">
                    <Clock className="w-4 h-4" />
                    {selected.timestamp?.toDate().toLocaleString() || 'Just now'}
                  </div>
                  <div className="flex items-center gap-4">
                    <button 
                      onClick={() => setItemToDelete(selected.id)}
                      className="p-2 text-slate-300 hover:text-red-500 transition-colors"
                      title="Delete Photo"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                    <button 
                      onClick={() => setSelected(null)}
                      className="hidden md:block p-2 text-slate-300 hover:text-[#1AABE4] transition-colors"
                    >
                      <X className="w-6 h-6" />
                    </button>
                  </div>
                </div>

                <div className="flex items-center gap-3 mb-8">
                  <div className="p-3 bg-blue-500/5 rounded-xl border border-blue-500/10">
                    <Thermometer className="text-blue-600 w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs text-slate-400 uppercase font-bold tracking-widest">{t.sensorReading}</p>
                    <p className="text-xl font-mono text-[#1AABE4]">{selected.temperature}°C</p>
                  </div>
                </div>

                <div className="flex-1">
                  {!selected.description ? (
                    <div className="h-full flex flex-col items-center justify-center text-center space-y-4 py-12">
                      <div className="p-4 bg-emerald-500/5 rounded-full border border-emerald-500/10">
                        <Sparkles className="text-emerald-600 w-10 h-10" />
                      </div>
                      <div>
                        <h4 className="text-[#1AABE4] font-bold text-lg">{t.aiAnalysis}</h4>
                        <p className="text-slate-400 text-sm max-w-xs mx-auto">
                          {t.aiAnalysisDesc}
                        </p>
                      </div>
                      <button
                        disabled={isAnalyzing}
                        onClick={() => handleAnalyze(selected)}
                        className="px-6 py-3 bg-[#002b4e] hover:bg-[#003d6b] disabled:bg-[#002b4e]/50 text-white rounded-2xl font-bold transition-all flex items-center gap-2 shadow-lg shadow-blue-900/20"
                      >
                        {isAnalyzing ? (
                          <>
                            <Loader2 className="w-5 h-5 animate-spin" />
                            {t.analyzing}
                          </>
                        ) : (
                          <>
                            <Sparkles className="w-5 h-5" />
                            {t.analyzeWithAi}
                          </>
                        )}
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <div className="flex items-center gap-2 text-emerald-600 font-bold uppercase tracking-widest text-xs">
                        <Sparkles className="w-4 h-4" />
                        AI Insights
                      </div>
                      <div className="prose prose-sm max-w-none">
                        <div className="text-slate-600 leading-relaxed bg-slate-50 p-6 rounded-2xl border border-slate-100">
                          <ReactMarkdown>{selected.description}</ReactMarkdown>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {itemToDelete && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-[#002b4e]/60 backdrop-blur-sm"
            onClick={() => setItemToDelete(null)}
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="bg-white border border-slate-200 rounded-[2rem] p-8 max-w-sm w-full text-center space-y-6 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="w-16 h-16 bg-red-500/10 rounded-full flex items-center justify-center mx-auto border border-red-500/20">
                <Trash2 className="text-red-500 w-8 h-8" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-[#1AABE4] mb-2">{t.deletePhoto}</h3>
                <p className="text-slate-400 text-sm">{t.deleteConfirm}</p>
              </div>
              <div className="flex gap-3">
                <button
                  onClick={() => setItemToDelete(null)}
                  className="flex-1 px-6 py-3 bg-slate-100 hover:bg-slate-200 text-[#1AABE4] rounded-2xl font-bold transition-all"
                >
                  {t.cancel}
                </button>
                <button
                  onClick={() => handleDelete(itemToDelete)}
                  className="flex-1 px-6 py-3 bg-red-500 hover:bg-red-600 text-white rounded-2xl font-bold transition-all shadow-lg shadow-red-500/20"
                >
                  {t.delete}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
