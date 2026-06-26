import React, { useEffect, useState } from 'react';
import { collection, query, where, orderBy, limit, onSnapshot } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { LeaderboardEntry } from '../types';
import { Trophy, Flame, Users, Sparkles } from 'lucide-react';

interface MiniRankingProps {
  currentHighScore?: number;
  onSelectFriendTarget?: (targetScore: number, friendName: string) => void;
}

const FALLBACK_FRIENDS: LeaderboardEntry[] = [
  { uid: 'f1', displayName: 'Lucas (Amigo)', photoURL: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80', score: 145, mode: 'classic', timestamp: Date.now() },
  { uid: 'f2', displayName: 'Beatriz (Amiga)', photoURL: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=100&auto=format&fit=crop&q=80', score: 112, mode: 'classic', timestamp: Date.now() },
  { uid: 'f3', displayName: 'Thiago_Dev', photoURL: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&auto=format&fit=crop&q=80', score: 88, mode: 'classic', timestamp: Date.now() }
];

export const MiniRanking: React.FC<MiniRankingProps> = ({ currentHighScore = 0, onSelectFriendTarget }) => {
  const [topFriends, setTopFriends] = useState<LeaderboardEntry[]>(FALLBACK_FRIENDS);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const scoresCol = collection(db, 'scores');
    const q = query(
      scoresCol,
      where('mode', '==', 'classic'),
      orderBy('score', 'desc'),
      limit(10)
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const seenUids = new Set<string>();
        const results: LeaderboardEntry[] = [];
        snapshot.forEach((docSnap) => {
          const data = docSnap.data() as LeaderboardEntry;
          if (!seenUids.has(data.uid) && results.length < 3) {
            seenUids.add(data.uid);
            results.push({ ...data, id: docSnap.id });
          }
        });

        if (results.length > 0) {
          setTopFriends(results);
        }
        setIsLoading(false);
      },
      (err) => {
        console.warn('MiniRanking snapshot error (using fallback):', err);
        setIsLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  return (
    <div className="w-full max-w-sm mx-auto bg-slate-950/80 border border-slate-800/90 rounded-2xl p-4 backdrop-blur-xl shadow-2xl relative overflow-hidden group">
      <div className="absolute top-0 right-0 w-32 h-32 bg-cyan-500/10 rounded-full blur-2xl pointer-events-none group-hover:bg-pink-500/15 transition-all duration-500" />
      
      <div className="flex items-center justify-between mb-3 border-b border-slate-800/80 pb-2">
        <div className="flex items-center gap-2">
          <div className="p-1.5 bg-amber-500/20 text-amber-400 rounded-lg border border-amber-500/40">
            <Users className="w-4 h-4 animate-pulse" />
          </div>
          <span className="text-xs font-black tracking-wider text-slate-200 uppercase flex items-center gap-1">
            Top Amigos <Sparkles className="w-3 h-3 text-cyan-400" />
          </span>
        </div>
        <span className="text-[10px] font-mono text-cyan-400 bg-cyan-950/60 px-2 py-0.5 rounded-full border border-cyan-800/80 animate-pulse">
          ⚡ AO VIVO
        </span>
      </div>

      <div className="space-y-2">
        {topFriends.map((friend, idx) => {
          const isBeaten = currentHighScore >= friend.score;
          const posColors = ['text-amber-300 border-amber-400/50 bg-amber-950/40', 'text-slate-300 border-slate-400/50 bg-slate-900/40', 'text-amber-600 border-amber-700/50 bg-amber-950/20'];

          return (
            <div
              key={friend.uid || idx}
              onClick={() => onSelectFriendTarget && onSelectFriendTarget(friend.score, friend.displayName)}
              className="flex items-center justify-between p-2 rounded-xl bg-slate-900/60 hover:bg-slate-800/80 border border-slate-800 hover:border-cyan-500/40 transition-all cursor-pointer group/item active:scale-98"
              title={`Desafiar meta de ${friend.displayName}: ${friend.score} blocos`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span className={`w-5 h-5 rounded-md text-[11px] font-black font-mono flex items-center justify-center border ${posColors[idx] || 'text-slate-400 bg-slate-800 border-slate-700'}`}>
                  #{idx + 1}
                </span>

                <div className="w-7 h-7 rounded-full overflow-hidden bg-slate-800 border border-slate-700 flex-shrink-0 relative">
                  {friend.photoURL ? (
                    <img src={friend.photoURL} alt={friend.displayName} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-[10px] font-bold text-slate-300 bg-gradient-to-tr from-purple-600 to-cyan-600">
                      {friend.displayName.slice(0, 2).toUpperCase()}
                    </div>
                  )}
                </div>

                <span className="text-xs font-bold text-slate-200 truncate group-hover/item:text-cyan-300 transition-colors">
                  {friend.displayName}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1 font-black font-mono text-sm tracking-tight text-white">
                  <Trophy className="w-3.5 h-3.5 text-amber-400" />
                  <span>{friend.score}</span>
                </div>
                {isBeaten ? (
                  <span className="text-[9px] font-bold text-emerald-400 bg-emerald-950/80 px-1.5 py-0.5 rounded border border-emerald-800">
                    SUPERADO ✓
                  </span>
                ) : (
                  <span className="text-[9px] font-bold text-pink-400 bg-pink-950/80 px-1.5 py-0.5 rounded border border-pink-800 group-hover/item:bg-pink-600 group-hover/item:text-white transition-all">
                    DESAFIAR
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-3 pt-2 border-t border-slate-900 flex items-center justify-center gap-1.5 text-[10px] text-slate-400 italic">
        <Flame className="w-3 h-3 text-amber-400 fill-amber-400 animate-bounce" />
        <span>Pressione para definir a linha de recorde na partida!</span>
      </div>
    </div>
  );
};
