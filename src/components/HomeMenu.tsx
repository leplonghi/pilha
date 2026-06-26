import React from 'react';
import { GameMode, UserProfile } from '../types';
import { Play, Trophy, Calendar, Zap, Skull, ShoppingBag, Users, Flame, Award } from 'lucide-react';

interface HomeMenuProps {
  profile: UserProfile | null;
  currentMode: GameMode;
  onStartGame: () => void;
  onSelectMode: () => void;
  onOpenShop: () => void;
  onOpenLeaderboard: () => void;
  onOpenAchievements: () => void;
  dailyStreak: number;
}

export const HomeMenu: React.FC<HomeMenuProps> = ({
  profile,
  currentMode,
  onStartGame,
  onSelectMode,
  onOpenShop,
  onOpenLeaderboard,
  onOpenAchievements,
  dailyStreak
}) => {
  return (
    <div className="absolute inset-0 bg-slate-950 flex flex-col items-center justify-between p-6 z-30 select-none overflow-hidden animate-fade-in">
      
      {/* Luzes de Fundo Arcade Decorativas */}
      <div className="absolute top-1/4 -left-20 w-72 h-72 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 -right-20 w-72 h-72 bg-pink-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* Espaçador superior */}
      <div className="w-full flex justify-end" />

      {/* Centro: Logo e Botão BORA */}
      <div className="flex flex-col items-center my-auto z-10 w-full max-w-sm text-center">
        
        {/* Badge superior */}
        <div className="bg-gradient-to-r from-pink-500/20 to-purple-500/20 border border-pink-500/40 px-3 py-1 rounded-full text-pink-300 text-xs font-black tracking-widest uppercase mb-3 animate-pulse shadow-[0_0_15px_rgba(255,0,170,0.3)]">
          ARCADE MOBILE-FIRST
        </div>

        {/* Título Principal */}
        <h1 className="text-7xl sm:text-8xl font-black italic tracking-wider bg-gradient-to-br from-cyan-400 via-pink-500 to-amber-300 bg-clip-text text-transparent drop-shadow-[0_0_35px_rgba(0,240,255,0.6)] animate-bounce">
          PILHA
        </h1>
        
        <p className="text-slate-400 text-sm font-medium mt-1 mb-5 max-w-xs leading-relaxed">
          Empilhe blocos no timing perfeito, entre no fever e suba mais alto que seus amigos.
        </p>

        {/* Contador Visual de Sequência Diária (Streak) */}
        <div className="w-full bg-slate-900/80 border border-slate-800 rounded-2xl p-3 mb-5 shadow-inner">
          <div className="flex items-center justify-between mb-2 px-1">
            <div className="flex items-center gap-1.5">
              <Flame className="w-4 h-4 text-amber-500 fill-amber-500 animate-bounce" />
              <span className="text-xs font-black tracking-wider text-slate-200 uppercase">
                Série Diária
              </span>
            </div>
            <span className="text-xs font-black text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded-md border border-amber-500/20">
              {dailyStreak} {dailyStreak === 1 ? 'Dia' : 'Dias'} 🔥
            </span>
          </div>
          
          <div className="grid grid-cols-7 gap-1.5 pt-1">
            {[1, 2, 3, 4, 5, 6, 7].map((dayNum) => {
              const cycleDay = ((dailyStreak - 1) % 7) + 1;
              const isCompleted = dayNum <= cycleDay;
              const isCurrent = dayNum === cycleDay;
              const isMilestone = dayNum === 7;

              return (
                <div
                  key={dayNum}
                  className={`flex flex-col items-center justify-center py-1.5 px-1 rounded-xl border text-[10px] font-black transition-all ${
                    isCurrent
                      ? 'bg-gradient-to-b from-amber-500/20 to-orange-500/20 border-amber-500 text-amber-300 shadow-[0_0_12px_rgba(245,158,11,0.3)] scale-105'
                      : isCompleted
                      ? 'bg-amber-500/10 border-amber-500/40 text-amber-400'
                      : 'bg-slate-950/60 border-slate-800/80 text-slate-600'
                  }`}
                >
                  <span className="text-[9px] font-mono mb-0.5">D{dayNum}</span>
                  {isMilestone ? (
                    <span className="text-xs">{isCompleted ? '🎁' : '🪙'}</span>
                  ) : isCompleted ? (
                    <Flame className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                  ) : (
                    <span className="text-[11px] font-bold opacity-40">•</span>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Botão Gigante BORA JOGAR */}
        <button
          onClick={onStartGame}
          className="w-full bg-gradient-to-r from-cyan-400 via-blue-500 to-pink-500 hover:from-cyan-300 hover:to-pink-400 text-slate-950 font-black text-2xl py-5 rounded-3xl shadow-[0_0_40px_rgba(0,240,255,0.5)] transition-all transform hover:scale-105 active:scale-95 flex items-center justify-center gap-3 cursor-pointer border-2 border-white/40 group"
        >
          <Play className="w-8 h-8 fill-slate-950 stroke-none group-hover:scale-110 transition-transform" />
          <span className="tracking-wider">BORA JOGAR</span>
        </button>

        {/* Seletor de Modo Rápido */}
        <button
          onClick={onSelectMode}
          className="mt-4 bg-slate-900/90 hover:bg-slate-800 border border-slate-700 px-5 py-3 rounded-2xl w-full flex items-center justify-between text-slate-300 transition-all active:scale-95 shadow-lg cursor-pointer group"
        >
          <div className="flex items-center gap-2.5">
            <span className="text-xl">🕹️</span>
            <div className="flex flex-col text-left">
              <span className="text-[10px] font-mono text-slate-500 uppercase font-bold">Modo Selecionado</span>
              <span className="text-sm font-black text-white capitalize group-hover:text-cyan-300 transition-colors">{currentMode}</span>
            </div>
          </div>
          <span className="text-xs font-bold bg-slate-800 px-3 py-1 rounded-lg border border-slate-700 text-cyan-400">
            Trocar
          </span>
        </button>

      </div>

      {/* Rodapé com Atalhos (Loja, Conquistas, Recorde) */}
      <div className="w-full max-w-sm grid grid-cols-3 gap-2.5 z-10 pt-4 border-t border-slate-900">
        <button
          onClick={onOpenShop}
          className="bg-slate-900/80 hover:bg-slate-800 p-3 rounded-2xl border border-slate-800 flex flex-col items-center gap-1 transition-all active:scale-95 cursor-pointer"
        >
          <ShoppingBag className="w-5 h-5 text-pink-400" />
          <span className="text-[11px] font-black text-slate-300">LOJA</span>
        </button>

        <button
          onClick={onOpenLeaderboard}
          className="bg-slate-900/80 hover:bg-slate-800 p-3 rounded-2xl border border-slate-800 flex flex-col items-center gap-1 transition-all active:scale-95 cursor-pointer"
        >
          <Trophy className="w-5 h-5 text-cyan-400" />
          <span className="text-[11px] font-black text-slate-300">PLACAR</span>
        </button>

        <button
          onClick={onOpenAchievements}
          className="bg-slate-900/80 hover:bg-slate-800 p-3 rounded-2xl border border-slate-800 flex flex-col items-center gap-1 transition-all active:scale-95 cursor-pointer"
        >
          <Award className="w-5 h-5 text-amber-400" />
          <span className="text-[11px] font-black text-slate-300">METAS</span>
        </button>
      </div>

    </div>
  );
};
