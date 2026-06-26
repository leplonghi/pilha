import React from 'react';
import { User as FirebaseUser } from 'firebase/auth';
import { UserProfile, GameMode } from '../types';
import { Trophy, ShoppingBag, Volume2, VolumeX, Flame, LogIn, LogOut, Award } from 'lucide-react';

interface HeaderProps {
  user: FirebaseUser | null;
  profile: UserProfile | null;
  currentMode: GameMode;
  isMuted: boolean;
  onToggleMute: () => void;
  onOpenShop: () => void;
  onOpenLeaderboard: () => void;
  onOpenModes: () => void;
  onOpenAchievements: () => void;
  onLogin: () => void;
  onLogout: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  user,
  profile,
  currentMode,
  isMuted,
  onToggleMute,
  onOpenShop,
  onOpenLeaderboard,
  onOpenModes,
  onOpenAchievements,
  onLogin,
  onLogout
}) => {
  const getModeLabel = (mode: GameMode) => {
    switch (mode) {
      case 'classic': return '🕹️ Clássico';
      case 'daily': return '📅 Diário';
      case 'lightning': return '⚡ Relâmpago';
      case 'survival': return '💀 Sobrevivência';
      case 'challenge': return '⚔️ Desafio Amigo';
    }
  };

  return (
    <header className="w-full bg-slate-950/80 backdrop-blur-md border-b border-cyan-500/20 px-3 py-2 flex items-center justify-between z-20 select-none sticky top-0 shadow-lg shadow-cyan-950/30">
      {/* Logo e Seletor de Modo */}
      <div className="flex items-center gap-2">
        <h1 className="text-2xl font-black italic tracking-wider bg-gradient-to-r from-cyan-400 via-pink-500 to-amber-400 bg-clip-text text-transparent drop-shadow-[0_0_10px_rgba(0,240,255,0.5)] cursor-pointer" onClick={onOpenModes}>
          PILHA
        </h1>
        
        <button 
          onClick={onOpenModes}
          className="bg-slate-900 hover:bg-slate-800 text-cyan-300 text-xs font-bold px-2.5 py-1 rounded-full border border-cyan-500/30 flex items-center gap-1 transition-all active:scale-95"
          title="Trocar Modo de Jogo"
        >
          <span>{getModeLabel(currentMode)}</span>
        </button>
      </div>

      {/* Ações centrais e direitas */}
      <div className="flex items-center gap-1.5 sm:gap-2">
        {/* Moedas */}
        <button 
          onClick={onOpenShop}
          className="bg-amber-950/60 border border-amber-500/40 px-2.5 py-1 rounded-full flex items-center gap-1.5 text-amber-300 text-xs font-bold shadow-[0_0_8px_rgba(245,158,11,0.2)] hover:bg-amber-900/50 transition-all active:scale-95"
          title="Loja de Cosméticos"
        >
          <span className="text-base">🪙</span>
          <span>{profile?.coins ?? 0}</span>
        </button>

        {/* Botão Placar */}
        <button 
          onClick={onOpenLeaderboard}
          className="p-1.5 bg-slate-900 hover:bg-slate-800 text-cyan-400 rounded-lg border border-cyan-500/30 transition-all active:scale-95"
          title="Ranking Online"
        >
          <Trophy className="w-4 h-4" />
        </button>

        {/* Botão Loja */}
        <button 
          onClick={onOpenShop}
          className="p-1.5 bg-slate-900 hover:bg-slate-800 text-pink-400 rounded-lg border border-pink-500/30 transition-all active:scale-95 relative"
          title="Loja de Skins e Rastros"
        >
          <ShoppingBag className="w-4 h-4" />
        </button>

        {/* Conquistas */}
        <button 
          onClick={onOpenAchievements}
          className="p-1.5 bg-slate-900 hover:bg-slate-800 text-amber-400 rounded-lg border border-amber-500/30 transition-all active:scale-95 hidden sm:block"
          title="Conquistas"
        >
          <Award className="w-4 h-4" />
        </button>

        {/* Áudio Mute/Unmute */}
        <button 
          onClick={onToggleMute}
          className="p-1.5 bg-slate-900 hover:bg-slate-800 text-slate-300 rounded-lg border border-slate-700 transition-all active:scale-95"
          title={isMuted ? "Ligar Som" : "Desligar Som"}
        >
          {isMuted ? <VolumeX className="w-4 h-4 text-red-400" /> : <Volume2 className="w-4 h-4 text-cyan-400" />}
        </button>

        {/* Login com Google / Perfil */}
        {user ? (
          <div className="flex items-center gap-1 pl-1 border-l border-slate-800">
            <img 
              src={profile?.photoURL || user.photoURL || 'https://api.dicebear.com/7.x/bottts/svg?seed=PILHA'} 
              alt="Avatar" 
              className="w-7 h-7 rounded-full border-2 border-cyan-400 object-cover"
            />
            <button 
              onClick={onLogout}
              className="p-1 hover:bg-red-950/50 text-slate-400 hover:text-red-400 rounded transition-colors"
              title="Sair da Conta Google"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        ) : (
          <button 
            onClick={onLogin}
            className="bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white text-xs font-bold px-2.5 py-1 rounded-lg flex items-center gap-1 shadow-md transition-all active:scale-95"
          >
            <LogIn className="w-3.5 h-3.5" />
            <span className="hidden xs:inline">Login</span>
          </button>
        )}
      </div>
    </header>
  );
};
