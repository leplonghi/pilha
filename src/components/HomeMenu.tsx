import React from 'react';
import { GameMode, UserProfile } from '../types';
import { Play, Trophy, ShoppingBag, Flame, Award, Layers, Sliders } from 'lucide-react';
import { MiniRanking } from './MiniRanking';

interface HomeMenuProps {
  profile: UserProfile | null;
  currentMode: GameMode;
  onStartGame: () => void;
  onSelectMode: () => void;
  onOpenShop: () => void;
  onOpenLeaderboard: () => void;
  onOpenAchievements: () => void;
  dailyStreak: number;
  onSelectFriendTarget?: (score: number, name: string) => void;
}

export const HomeMenu: React.FC<HomeMenuProps> = ({
  profile,
  currentMode,
  onStartGame,
  onSelectMode,
  onOpenShop,
  onOpenLeaderboard,
  onOpenAchievements,
  dailyStreak,
  onSelectFriendTarget
}) => {
  return (
    <div className="absolute inset-0 bg-[#0c0e12] flex flex-col items-center justify-between p-6 z-30 select-none overflow-y-auto overflow-x-hidden animate-fade-in">
      
      {/* Luzes arquitetônicas sutis em cinza e titânio */}
      <div className="absolute top-0 right-1/4 w-96 h-96 bg-slate-800/15 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-10 left-10 w-80 h-80 bg-sky-900/10 rounded-full blur-[100px] pointer-events-none" />

      {/* Cabeçalho minimalista de status da estrutura */}
      <div className="w-full max-w-sm flex items-center justify-between z-10 text-[11px] font-mono text-slate-400 border-b border-slate-800/80 pb-3 mt-2">
        <div className="flex items-center gap-1.5">
          <Layers className="w-3.5 h-3.5 text-sky-400" />
          <span>SISTEMA 3D DÍNAMO</span>
        </div>
        <div className="flex items-center gap-1 text-amber-400 font-bold bg-amber-950/40 px-2 py-0.5 rounded border border-amber-500/20">
          <Flame className="w-3 h-3 fill-amber-400" />
          <span>SÉRIE: {dailyStreak}D</span>
        </div>
      </div>

      {/* Bloco Central: Marcação Editorial e CTA Principal */}
      <div className="flex flex-col items-center my-auto z-10 w-full max-w-sm text-center py-6">
        
        <div className="text-[10px] font-mono tracking-[0.25em] uppercase text-slate-400 mb-2 font-semibold">
          ENGENHARIA DE PRECISÃO
        </div>

        {/* Título Principal Editorial */}
        <h1 className="text-6xl sm:text-7xl font-black tracking-tight text-slate-100 mb-2">
          TORRE <span className="font-light italic text-sky-400">3D</span>
        </h1>
        
        <p className="text-slate-400 text-xs font-normal mb-6 max-w-[280px] leading-relaxed mx-auto">
          Equilíbrio gravitacional. Empilhe monólitos com sincronia absoluta e supere a marca de seus pares.
        </p>

        {/* Mini-Ranking Social (Apenas top 3 amigos) */}
        <div className="w-full mb-6 text-left">
          <MiniRanking 
            currentHighScore={profile?.highScore || 0} 
            onSelectFriendTarget={onSelectFriendTarget}
          />
        </div>

        {/* Botão Principal Arquitetônico */}
        <button
          onClick={onStartGame}
          className="w-full bg-slate-100 hover:bg-white text-slate-950 font-bold text-lg tracking-wider py-4 rounded-xl shadow-[0_10px_30px_rgba(255,255,255,0.1)] transition-all transform hover:-translate-y-0.5 active:translate-y-0 flex items-center justify-center gap-3 cursor-pointer border border-slate-300 group"
        >
          <Play className="w-5 h-5 fill-slate-950 stroke-none group-hover:scale-110 transition-transform" />
          <span>INICIAR CONSTRUÇÃO</span>
        </button>

        {/* Seletor de Modo Sóbrio */}
        <button
          onClick={onSelectMode}
          className="mt-3 bg-slate-900/80 hover:bg-slate-800/90 border border-slate-800 px-4 py-2.5 rounded-xl w-full flex items-center justify-between text-slate-300 transition-all active:scale-98 cursor-pointer group"
        >
          <div className="flex items-center gap-2">
            <Sliders className="w-4 h-4 text-slate-400" />
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-mono text-slate-500 uppercase font-bold">Modo:</span>
              <span className="text-xs font-bold text-slate-200 capitalize group-hover:text-sky-300 transition-colors">{currentMode}</span>
            </div>
          </div>
          <span className="text-[10px] font-mono font-bold bg-slate-800/80 px-2.5 py-1 rounded text-sky-400 border border-slate-700/60">
            ALTERAR
          </span>
        </button>

      </div>

      {/* Rodapé Estrutural */}
      <div className="w-full max-w-sm grid grid-cols-3 gap-2 z-10 pt-4 border-t border-slate-900 mb-2">
        <button
          onClick={onOpenShop}
          className="bg-slate-900/60 hover:bg-slate-800/80 p-3 rounded-xl border border-slate-800/80 flex flex-col items-center gap-1.5 transition-all active:scale-95 cursor-pointer"
        >
          <ShoppingBag className="w-4 h-4 text-slate-300" />
          <span className="text-[10px] font-mono font-bold tracking-wider text-slate-400">MATERIAIS</span>
        </button>

        <button
          onClick={onOpenLeaderboard}
          className="bg-slate-900/60 hover:bg-slate-800/80 p-3 rounded-xl border border-slate-800/80 flex flex-col items-center gap-1.5 transition-all active:scale-95 cursor-pointer"
        >
          <Trophy className="w-4 h-4 text-amber-400" />
          <span className="text-[10px] font-mono font-bold tracking-wider text-slate-400">REGISTROS</span>
        </button>

        <button
          onClick={onOpenAchievements}
          className="bg-slate-900/60 hover:bg-slate-800/80 p-3 rounded-xl border border-slate-800/80 flex flex-col items-center gap-1.5 transition-all active:scale-95 cursor-pointer"
        >
          <Award className="w-4 h-4 text-sky-400" />
          <span className="text-[10px] font-mono font-bold tracking-wider text-slate-400">MARCOS</span>
        </button>
      </div>

    </div>
  );
};

