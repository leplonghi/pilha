import React from 'react';
import { UserProfile } from '../types';
import { ACHIEVEMENTS } from '../lib/constants';
import { Award, Check, Lock, X, Coins } from 'lucide-react';

interface AchievementsModalProps {
  profile: UserProfile | null;
  onClose: () => void;
}

export const AchievementsModal: React.FC<AchievementsModalProps> = ({ profile, onClose }) => {
  const unlocked = profile?.achievements ?? [];

  return (
    <div className="absolute inset-0 bg-slate-950/90 backdrop-blur-lg flex items-center justify-center p-4 z-50 animate-fade-in select-none">
      <div className="bg-slate-900 border border-slate-700 rounded-3xl p-6 max-w-lg w-full shadow-2xl flex flex-col relative animate-scale-up max-h-[85vh]">
        
        {/* Cabeçalho */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <Award className="w-6 h-6 text-amber-400" />
            <h2 className="text-xl font-black text-white tracking-wide">CONQUISTAS ARCADE</h2>
          </div>

          <button onClick={onClose} className="p-2 hover:bg-slate-800 rounded-full text-slate-400 hover:text-white transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Progresso Geral */}
        <div className="bg-slate-950 p-3 rounded-2xl border border-slate-800 my-3 flex items-center justify-between text-xs">
          <span className="text-slate-400 font-bold">PROGRESSO TOTAL:</span>
          <span className="text-amber-400 font-black font-mono text-sm">
            {unlocked.length} / {ACHIEVEMENTS.length}
          </span>
        </div>

        {/* Lista */}
        <div className="overflow-y-auto flex-1 flex flex-col gap-2.5 pr-1 my-1">
          {ACHIEVEMENTS.map(ach => {
            const isDone = unlocked.includes(ach.id);
            return (
              <div
                key={ach.id}
                className={`p-4 rounded-2xl border flex items-center justify-between gap-4 transition-all ${isDone ? 'border-amber-500/50 bg-amber-950/20' : 'border-slate-800 bg-slate-950/60 opacity-60'}`}
              >
                <div className="flex items-center gap-3.5">
                  <span className="text-2xl p-2 bg-slate-900 rounded-xl border border-slate-800">
                    {ach.icon}
                  </span>
                  <div className="flex flex-col">
                    <span className={`font-black text-sm ${isDone ? 'text-amber-300' : 'text-slate-300'}`}>
                      {ach.title}
                    </span>
                    <span className="text-xs text-slate-400 mt-0.5 leading-tight">
                      {ach.desc}
                    </span>
                  </div>
                </div>

                <div className="flex flex-col items-end gap-1 shrink-0">
                  <span className="text-[10px] font-black text-amber-400 flex items-center gap-0.5">
                    🪙 +{ach.rewardCoins}
                  </span>
                  {isDone ? (
                    <span className="bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 text-[9px] font-black px-2 py-0.5 rounded-full uppercase">
                      Desbloqueado
                    </span>
                  ) : (
                    <span className="bg-slate-800 text-slate-500 text-[9px] font-bold px-2 py-0.5 rounded-full uppercase flex items-center gap-1">
                      <Lock className="w-2.5 h-2.5" /> Bloqueado
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>

      </div>
    </div>
  );
};
