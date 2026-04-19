import React, { useState, useEffect } from 'react';
import { db } from '../lib/firebase';
import { 
  collection, 
  onSnapshot, 
  query, 
  orderBy,
  doc
} from 'firebase/firestore';
import { Search, Trophy, Download, Award, Star } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import CertificateGenerator from './CertificateGenerator';

interface LeaderboardProps {
  onSecretCode: () => void;
}

export default function Leaderboard({ onSecretCode }: LeaderboardProps) {
  const [contestants, setContestants] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [isPublished, setIsPublished] = useState(false);
  const [loading, setLoading] = useState(true);
  const [selectedContestant, setSelectedContestant] = useState<any>(null);

  const secretCode = '2448766';

  useEffect(() => {
    // Listen to contestants
    const q = query(collection(db, 'contestants'), orderBy('score', 'desc'));
    const unsubscribeContestants = onSnapshot(q, (snapshot) => {
      setContestants(snapshot.docs.map(d => ({ id: d.id, ...d.data() })));
      setLoading(false);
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

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setSearch(val);
    if (val === secretCode) {
      onSecretCode();
    }
  };

  const filteredContestants = contestants.filter(c => 
    c.name?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 md:py-16 font-bengali">
      {/* Header */}
      <div className="text-center mb-12">
        <motion.div 
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="inline-block p-2 bg-white rounded-3xl mb-6 shadow-xl border-2 border-vibrant-teal/10 overflow-hidden"
        >
          <img 
            src="https://iili.io/Bg6zzoN.png" 
            alt="Group Logo" 
            className="w-24 h-24 object-contain"
            referrerPolicy="no-referrer"
          />
        </motion.div>
        <h1 className="text-4xl md:text-5xl font-black mb-4 tracking-tighter leading-tight text-vibrant-dark">
          পদ্য পড়ুন প্লিজ <br className="md:hidden" />
          <span className="text-vibrant-red">সৃজনশীল শিল্প প্রতিযোগিতা</span>
        </h1>
        <p className="text-vibrant-dark/60 text-lg md:text-xl max-w-2xl mx-auto font-medium">
          আমাদের গ্রুপের সেরা শিল্পীদের লিডারবোর্ড এবং সম্মাননা সার্টিফিকেট।
        </p>
      </div>

      {/* Search Bar */}
      <div className="relative mb-12 max-w-xl mx-auto group">
        <div className="absolute inset-y-0 left-5 flex items-center pointer-events-none text-vibrant-dark/40 group-focus-within:text-vibrant-red transition-colors">
          <Search size={22} />
        </div>
        <input 
          type="text" 
          value={search}
          onChange={handleSearchChange}
          placeholder="আপনার নাম বা কোড লিখুন..."
          className="w-full bg-white border-2 border-vibrant-teal/20 py-5 pl-14 pr-6 rounded-3xl text-lg focus:border-vibrant-red focus:ring-4 focus:ring-vibrant-red/10 outline-none transition-all shadow-2xl shadow-vibrant-dark/5"
        />
      </div>

      {/* Leaderboard */}
      <div className="bg-white rounded-[2.5rem] shadow-2xl shadow-vibrant-dark/10 overflow-hidden border-t-8 border-vibrant-teal relative">
        <div className="bg-neutral-50/50 px-8 py-6 border-b border-neutral-100 flex items-center justify-between">
          <div className="flex items-center gap-2 font-black text-vibrant-dark uppercase tracking-wider text-sm">
            <Trophy size={20} className="text-vibrant-yellow" />
            লিডারবোর্ড
          </div>
          <div className="bg-vibrant-dark text-white px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest">
            মোট: {contestants.length} জন
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <tbody className="divide-y divide-neutral-50">
              <AnimatePresence mode="popLayout">
                {filteredContestants.length > 0 ? (
                  filteredContestants.map((c, index) => {
                    const rank = contestants.findIndex(item => item.id === c.id) + 1;
                    return (
                      <motion.tr 
                        layout
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        transition={{ duration: 0.2 }}
                        key={c.id} 
                        className={`group transition-all cursor-default ${rank === 1 ? 'bg-vibrant-red/5' : 'hover:bg-vibrant-teal/5'}`}
                      >
                        <td className="px-8 py-6 w-20">
                          <div className={`w-10 h-10 rounded-full flex items-center justify-center font-black text-lg shadow-sm ${
                            rank === 1 ? 'bg-vibrant-red text-white' :
                            rank === 2 ? 'bg-vibrant-teal text-white' :
                            rank === 3 ? 'bg-vibrant-yellow text-vibrant-dark' :
                            'bg-neutral-100 text-neutral-400'
                          }`}>
                            {rank}
                          </div>
                        </td>
                        <td className="px-4 py-6">
                          <div className="font-black text-xl mb-1 group-hover:text-vibrant-red transition-colors uppercase tracking-tight text-vibrant-dark">
                            {c.name}
                          </div>
                          <div className="flex items-center gap-1 text-[10px] text-vibrant-dark/40 font-black uppercase tracking-widest">
                            <Star size={12} className={`fill-current ${rank <= 3 ? 'text-vibrant-yellow' : 'text-neutral-200'}`} />
                            {rank === 1 ? 'চ্যাম্পিয়ন' : rank === 2 ? 'রানার আপ' : rank === 3 ? 'তৃতীয় স্থান' : 'পার্টিসিপেন্ট'}
                          </div>
                        </td>
                        <td className="px-4 py-6">
                          <div className="flex flex-col items-center">
                            <span className={`text-2xl font-black tabular-nums leading-none ${rank === 1 ? 'text-vibrant-red' : 'text-vibrant-dark'}`}>
                              {c.score}
                            </span>
                            <span className="text-[9px] uppercase tracking-[0.2em] font-black text-vibrant-dark/30 mt-1">
                              points
                            </span>
                          </div>
                        </td>
                        <td className="px-8 py-6 text-right">
                          {isPublished && c.isApproved ? (
                            <button 
                              onClick={() => setSelectedContestant(c)}
                              className="inline-flex items-center gap-2 bg-vibrant-red text-white py-3 px-6 rounded-full font-black text-xs uppercase tracking-widest hover:bg-vibrant-red/90 transition-all active:scale-95 shadow-lg shadow-vibrant-red/20"
                            >
                              <Download size={14} />
                              ডাউনলোড
                            </button>
                          ) : (
                            <span className="text-[10px] bg-neutral-100 text-neutral-400 px-3 py-1 rounded-full font-black uppercase tracking-widest">
                              {isPublished ? 'অপেক্ষমাণ' : 'পাবলিশ হয়নি'}
                            </span>
                          )}
                        </td>
                      </motion.tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan={4} className="px-8 py-20 text-center">
                      {loading ? (
                        <div className="animate-pulse flex flex-col items-center gap-3">
                          <div className="h-4 bg-neutral-200 rounded w-48"></div>
                          <div className="h-4 bg-neutral-200 rounded w-32"></div>
                        </div>
                      ) : (
                        <div className="text-neutral-400">
                          আপনার নাম পাওয়া যায়নি। সঠিক নাম দিয়ে সার্চ করুন।
                        </div>
                      )}
                    </td>
                  </tr>
                )}
              </AnimatePresence>
            </tbody>
          </table>
        </div>
      </div>

      <p className="mt-8 text-center text-neutral-400 text-sm">
        © ২০২৬ পদ্য পড়ুন প্লিজ ফেসবুক গ্রুপ। সর্বস্বত্ব সংরক্ষিত।
      </p>

      {/* Certificate Modal */}
      {selectedContestant && (
        <CertificateGenerator 
          contestant={selectedContestant} 
          onClose={() => setSelectedContestant(null)} 
        />
      )}
    </div>
  );
}
