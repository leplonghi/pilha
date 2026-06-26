import React, { useState, useEffect } from 'react';
import { LeaderboardEntry, GameMode } from '../types';
import { fetchLeaderboard } from '../lib/firebase';
import { Trophy, Calendar, Zap, Skull, RefreshCw, X, Crown, Medal } from 'lucide-react';

interface LeaderboardModalProps {
  onClose: () => void;
  currentUserId?: string;
}

export const LeaderboardModal: React.FC<LeaderboardModalProps> = ({ onClose, currentUserId }) => {
  const [tab, setTab] = useState<GameMode>('classic');
  const [scores, setScores] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  const loadScores = async (mode: GameMode) => {
    setLoading(true);
    try {
      const res = await fetchLeaderboard(mode, 15);
      setScores(res);
    } catch {
      setScores([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadScores(tab);
  }, [tab]);

  const getRankBadge = (index: number) => {
    if (index === 0) return <Crown className="w-5 h-5 text-yellow-400 fill-yellow-400 animate-bounce" />;
    if (index === 1) return <Medal className="w-5 h-5 text-slate-300" />;
    if (index === 2) return <Medal className="w-5 h-5 text-amber-600" />;
    return <span className="font-mono text-xs font-bold text-slate-500 w-5 text-center">#{index + 1}</span>;
  };

  return (
    <div className="absolute inset-0 bg-slate-950/90 backdrop-blur-lg flex items-center justify-center p-4 z-50 animate-fade-in select-none">
      <div className="bg-slate-900 border border-slate-700 rounded-3xl p-6 max-w-lg w-full shadow-2xl flex flex-col relative animate-scale-up max-h-[85vh]">
        
        {/* Cabeçalho */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <Trophy className="w-6 h-6 text-cyan-400" />
            <h2 className="text-xl font-black text-white tracking-wide">RANKING ONLINE</h2>
          </div>

          <div className="flex items-center gap-2">
            <button 
              onClick={() => loadScores(tab)} 
              className="p-2 hover:bg-slate-800 rounded-lg text-cyan-400 transition-colors"
              title="Atualizar"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
            <button onClick={onClose} className="p-2 hover:bg-slate-800 rounded-full text-slate-400 hover:text-white transition-colors">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Abas */}
        <div className="grid grid-cols-4 gap-1.5 my-3 bg-slate-950 p-1 rounded-2xl border border-slate-800 text-xs font-bold">
          <button
            onClick={() => setTab('classic')}
            className={`py-2 rounded-xl transition-all ${tab === 'classic' ? 'bg-cyan-500 text-slate-950 shadow' : 'text-slate-400 hover:text-white'}`}
          >
            Clássico
          </button>
          <button
            onClick={() => setTab('daily')}
            className={`py-2 rounded-xl transition-all ${tab === 'daily' ? 'bg-pink-500 text-white shadow' : 'text-slate-400 hover:text-white'}`}
          >
            Diário
          </button>
          <button
            onClick={() => setTab('lightning')}
            className={`py-2 rounded-xl transition-all ${tab === 'lightning' ? 'bg-yellow-400 text-slate-950 shadow' : 'text-slate-400 hover:text-white'}`}
          >
            Relâmpago
          </button>
          <button
            onClick={() => setTab('survival')}
            className={`py-2 rounded-xl transition-all ${tab === 'survival' ? 'bg-red-500 text-white shadow' : 'text-slate-400 hover:text-white'}`}
          >
            Hardcore
          </button>
        </div>

        {/* Tabela de Liderança */}
        <div className="overflow-y-auto flex-1 flex flex-col gap-2 my-2 pr-1">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-16 text-slate-500 font-mono text-sm gap-3">
              <RefreshCw className="w-8 h-8 animate-spin text-cyan-400" />
              <span>Sincronizando com Firestore...</span>
            </div>
          ) : scores.length === 0 ? (
            <div className="text-center py-16 text-slate-500 font-mono text-sm">
              Nenhuma pontuação neste modo ainda. Seja o primeiro a subir a torre!
            </div>
          ) : (
            scores.map((item, idx) => {
              const isMe = currentUserId && item.uid === currentUserId;
              return (
                <div
                  key={item.id || idx}
                  className={`p-3 rounded-2xl border flex items-center justify-between transition-all ${isMe ? 'border-cyan-400 bg-cyan-950/40 shadow-[0_0_15px_rgba(0,240,255,0.2)] font-bold scale-[1.01]' : 'border-slate-800 bg-slate-950/60'}`}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-6 flex justify-center">
                      {getRankBadge(idx)}
                    </div>
                    
                    <img 
                      src={item.photoURL || `https://api.dicebear.com/7.x/bottts/svg?seed=${item.displayName}`} 
                      alt="Avatar" 
                      className="w-8 h-8 rounded-full border border-slate-700 bg-slate-800 object-cover"
                    />

                    <div className="flex flex-col">
                      <span className={`text-sm ${isMe ? 'text-cyan-300 font-black' : 'text-white'}`}>
                        {item.displayName} {isMe ? '(Você)' : ''}
                      </span>
                      <span className="text-[10px] text-slate-500 font-mono">
                        {new Date(item.timestamp).toLocaleDateString()}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-baseline gap-1 bg-slate-900 px-3 py-1 rounded-xl border border-slate-800">
                    <span className="text-lg font-black text-amber-400 font-mono">{item.score}</span>
                    <span className="text-[9px] font-bold text-slate-400 uppercase">blocs</span>
                  </div>
                </div>
              );
            })
          )}
        </div>

        <div className="text-center text-[10px] text-slate-500 pt-3 border-t border-slate-800 uppercase tracking-wider font-mono">
          ☁️ Conectado ao Firebase Database
        </div>

      </div>
    </div>
  );
};
