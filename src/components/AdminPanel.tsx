import React, { useState, useEffect } from 'react';
import { db } from '../lib/firebase';
import { 
  collection, 
  addDoc, 
  deleteDoc, 
  doc, 
  onSnapshot, 
  query, 
  orderBy,
  updateDoc,
  serverTimestamp,
  getDoc,
  setDoc
} from 'firebase/firestore';
import { Trash2, LogOut, CheckCircle2, XCircle, Plus, ShieldCheck, Edit3, Save, X } from 'lucide-react';

export default function AdminPanel() {
  const [contestants, setContestants] = useState<any[]>([]);
  const [name, setName] = useState('');
  const [score, setScore] = useState('');
  const [isPublished, setIsPublished] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editScore, setEditScore] = useState('');

  useEffect(() => {
    // Listen to contestants
    const q = query(collection(db, 'contestants'), orderBy('score', 'desc'));
    const unsubscribeContestants = onSnapshot(q, (snapshot) => {
      setContestants(snapshot.docs.map(d => ({ id: d.id, ...d.data() })));
    });

    // Listen to settings
    const unsubscribeSettings = onSnapshot(doc(db, 'settings', 'global'), (doc) => {
      if (doc.exists()) {
        setIsPublished(doc.data().certificatesPublished);
      }
    });

    return () => {
      unsubscribeContestants();
      unsubscribeSettings();
    };
  }, []);

  const addContestant = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !score) return;
    
    try {
      await addDoc(collection(db, 'contestants'), {
        name,
        score: parseInt(score),
        isApproved: false,
        createdAt: serverTimestamp()
      });
      setName('');
      setScore('');
    } catch (error) {
      console.error("Add failed", error);
    }
  };

  const deleteContestant = async (id: string) => {
    if (!confirm('আপনি কি এই প্রতিযোগীকে মুছে ফেলতে চান?')) return;
    try {
      await deleteDoc(doc(db, 'contestants', id));
    } catch (error) {
      console.error("Delete failed", error);
    }
  };

  const toggleApprove = async (id: string, currentStatus: boolean) => {
    try {
      await updateDoc(doc(db, 'contestants', id), {
        isApproved: !currentStatus
      });
    } catch (error) {
      console.error("Approve toggle failed", error);
    }
  };

  const startEdit = (c: any) => {
    setEditingId(c.id);
    setEditName(c.name);
    setEditScore(c.score.toString());
  };

  const saveEdit = async (id: string) => {
    try {
      await updateDoc(doc(db, 'contestants', id), {
        name: editName,
        score: parseInt(editScore)
      });
      setEditingId(null);
    } catch (error) {
      console.error("Edit failed", error);
    }
  };

  const togglePublish = async () => {
    try {
      const settingsRef = doc(db, 'settings', 'global');
      const docSnap = await getDoc(settingsRef);
      
      if (!docSnap.exists()) {
        await setDoc(settingsRef, { certificatesPublished: true, updatedAt: serverTimestamp() });
      } else {
        await updateDoc(settingsRef, { 
          certificatesPublished: !isPublished,
          updatedAt: serverTimestamp()
        });
      }
    } catch (error) {
      console.error("Toggle failed", error);
    }
  };

  return (
    <div className="max-w-5xl mx-auto p-6 font-bengali">
      <div className="flex items-center justify-between mb-12">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center text-vibrant-dark shadow-lg border border-neutral-100 overflow-hidden p-1">
            <img 
              src="https://iili.io/Bg6zzoN.png" 
              alt="Logo" 
              className="w-full h-full object-contain"
              referrerPolicy="no-referrer"
            />
          </div>
          <div>
            <h1 className="text-3xl font-black uppercase tracking-tighter text-vibrant-dark leading-none">কন্ট্রোল সেন্টার</h1>
            <p className="text-[10px] uppercase font-black tracking-[0.3em] text-vibrant-teal mt-1">Admin Dashboard</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Entry Form */}
        <div className="lg:col-span-1">
          <div className="bg-vibrant-dark p-8 rounded-[2.5rem] shadow-2xl border-2 border-vibrant-teal sticky top-6 text-white">
            <h2 className="text-lg font-black mb-6 flex items-center gap-2 text-vibrant-teal uppercase tracking-widest">
              <Plus size={20} />
              নতুন নাম এন্ট্রি
            </h2>
            <form onSubmit={addContestant} className="space-y-5">
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-white/40 ml-1">প্রতিযোগীর নাম</label>
                <input 
                  type="text" 
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full p-4 bg-white/5 border border-white/10 rounded-2xl focus:border-vibrant-teal focus:ring-4 focus:ring-vibrant-teal/10 outline-none transition-all text-sm"
                  placeholder="নাম লিখুন"
                />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-white/40 ml-1">প্রাপ্ত স্কোর</label>
                <input 
                  type="number" 
                  value={score}
                  onChange={(e) => setScore(e.target.value)}
                  className="w-full p-4 bg-white/5 border border-white/10 rounded-2xl focus:border-vibrant-teal focus:ring-4 focus:ring-vibrant-teal/10 outline-none transition-all text-sm"
                  placeholder="স্কোর"
                />
              </div>
              <button 
                type="submit"
                className="w-full bg-vibrant-teal text-vibrant-dark py-4 rounded-2xl font-black uppercase tracking-widest hover:bg-vibrant-teal/90 transition-all shadow-xl shadow-vibrant-teal/10 active:scale-95"
              >
                যুক্ত করুন
              </button>
            </form>

            <div className="mt-10 pt-8 border-t border-white/10">
              <div className="flex items-center gap-2 mb-4">
                <div className={`w-3 h-3 rounded-full animate-pulse ${isPublished ? 'bg-vibrant-teal' : 'bg-vibrant-red'}`}></div>
                <h3 className="font-black text-xs uppercase tracking-widest text-vibrant-yellow">গ্লোবাল পাবলিশ</h3>
              </div>
              <p className="text-[10px] text-white/40 mb-6 leading-relaxed uppercase font-bold tracking-wider">
                এটি অন করলে অনুমোদিত (Approved) সার্টিফিকেটগুলো ডাউনলোড করা যাবে।
              </p>
              <button 
                onClick={togglePublish}
                className={`w-full py-5 rounded-2xl font-black uppercase tracking-widest text-xs flex items-center justify-center gap-3 transition-all shadow-xl active:scale-95 ${
                  isPublished 
                    ? 'bg-vibrant-red text-white shadow-vibrant-red/20' 
                    : 'bg-vibrant-yellow text-vibrant-dark shadow-vibrant-yellow/10'
                }`}
              >
                {isPublished ? (
                  <><XCircle size={20} /> আনডু (Undo Publish)</>
                ) : (
                  <><CheckCircle2 size={20} /> পাবলিশ (Active Now)</>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Contestant List */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-[2.5rem] shadow-xl border-2 border-vibrant-dark/5 overflow-hidden">
            <div className="p-8 border-b border-neutral-100 bg-neutral-50/50 flex items-center justify-between">
              <h2 className="text-xl font-black text-vibrant-dark uppercase tracking-tight italic">প্রতিযোগী তালিকা</h2>
              <span className="bg-vibrant-dark text-white text-[10px] font-black px-4 py-1 rounded-full uppercase tracking-widest">
                count: {contestants.length}
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-neutral-100/50 text-vibrant-dark/40 text-[10px] uppercase font-black tracking-widest">
                  <tr>
                    <th className="px-6 py-5">নাম ও স্কোর</th>
                    <th className="px-6 py-5 text-center">অনুমোদন</th>
                    <th className="px-6 py-5 text-right">অ্যাকশন</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-50 text-sm">
                  {contestants.map((c) => (
                    <tr key={c.id} className="hover:bg-neutral-50 transition-colors group">
                      <td className="px-6 py-5">
                        {editingId === c.id ? (
                          <div className="space-y-2">
                            <input 
                              value={editName}
                              onChange={(e) => setEditName(e.target.value)}
                              className="w-full p-2 border rounded-lg text-sm"
                            />
                            <input 
                              type="number"
                              value={editScore}
                              onChange={(e) => setEditScore(e.target.value)}
                              className="w-full p-2 border rounded-lg text-sm"
                            />
                          </div>
                        ) : (
                          <div>
                            <div className="font-black text-vibrant-dark uppercase tracking-tight">{c.name}</div>
                            <span className="text-[10px] bg-vibrant-teal/10 text-vibrant-teal px-2 py-0.5 rounded font-black mt-1 inline-block">POINTS: {c.score}</span>
                          </div>
                        )}
                      </td>
                      <td className="px-6 py-5 text-center">
                        <button 
                          onClick={() => toggleApprove(c.id, c.isApproved)}
                          className={`p-3 rounded-2xl transition-all ${
                            c.isApproved 
                              ? 'bg-vibrant-teal text-white shadow-lg shadow-vibrant-teal/20' 
                              : 'bg-neutral-100 text-neutral-300 border border-neutral-200'
                          }`}
                        >
                          {c.isApproved ? <CheckCircle2 size={24} /> : <XCircle size={24} />}
                          <span className="text-[8px] font-black block mt-1 uppercase">
                            {c.isApproved ? 'Approved' : 'Pending'}
                          </span>
                        </button>
                      </td>
                      <td className="px-6 py-5 text-right">
                        <div className="flex items-center justify-end gap-2">
                          {editingId === c.id ? (
                            <>
                              <button 
                                onClick={() => saveEdit(c.id)}
                                className="text-green-600 hover:bg-green-50 p-2 rounded-xl"
                              >
                                <Save size={18} />
                              </button>
                              <button 
                                onClick={() => setEditingId(null)}
                                className="text-neutral-400 hover:bg-neutral-100 p-2 rounded-xl"
                              >
                                <X size={18} />
                              </button>
                            </>
                          ) : (
                            <>
                              <button 
                                onClick={() => startEdit(c)}
                                className="text-blue-500 hover:bg-blue-50 p-2 rounded-xl"
                              >
                                <Edit3 size={18} />
                              </button>
                              <button 
                                onClick={() => deleteContestant(c.id)}
                                className="text-neutral-300 hover:text-vibrant-red transition-all p-2 hover:bg-vibrant-red/10 rounded-xl"
                              >
                                <Trash2 size={16} />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                  {contestants.length === 0 && (
                    <tr>
                      <td colSpan={3} className="px-8 py-20 text-center text-vibrant-dark/30 font-black uppercase tracking-widest text-xs">
                        শূন্য তালিকা - লিডারবোর্ড খালি
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
 }
