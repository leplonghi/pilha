import React, { useEffect } from 'react';
import confetti from 'canvas-confetti';
import { GameMode } from '../types';
import { Trophy, RotateCcw, Share2, Users, Flame, Coins, Home } from 'lucide-react';

interface GameOverModalProps {
  score: number;
  highScore: number;
  coinsEarned: number;
  mode: GameMode;
  friendTargetScore: number | null;
  friendName: string | null;
  onRestart: () => void;
  onOpenHome: () => void;
  onCreateFriendChallenge: () => void;
  dailySeed?: string;
}

export const GameOverModal: React.FC<GameOverModalProps> = ({
  score,
  highScore,
  coinsEarned,
  mode,
  friendTargetScore,
  friendName,
  onRestart,
  onOpenHome,
  onCreateFriendChallenge,
  dailySeed
}) => {
  const isNewRecord = score >= highScore && score > 0;
  const beatFriend = friendTargetScore !== null && score > friendTargetScore;

  useEffect(() => {
    if (isNewRecord || beatFriend || score >= 50) {
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#00F0FF', '#FF0055', '#FFD700', '#00FF66']
      });
    }
  }, [isNewRecord, beatFriend, score]);

  const handleShare = () => {
    const modeName = mode === 'daily' ? `Diário (${dailySeed})` : mode === 'lightning' ? 'Relâmpago 60s' : mode === 'survival' ? 'Sobrevivência Hardcore' : 'Clássico';
    const text = `🧱 Fiz ${score} blocos no PILHA [${modeName}]! 🔥\nDuvido você passar minha torre 😈\nJogue no Google AI Studio: ${window.location.href}`;
    
    if (navigator.share) {
      navigator.share({
        title: 'Recorde no PILHA',
        text: text,
        url: window.location.href
      }).catch(() => {});
    } else {
      navigator.clipboard.writeText(text);
      alert('📋 Mensagem de desafio copiada para a área de transferência! Cole no WhatsApp ou Discord.');
    }
  };

  return (
    <div className="absolute inset-0 bg-slate-950/90 backdrop-blur-lg flex items-center justify-center p-4 z-50 animate-fade-in select-none">
      <div className="bg-slate-900 border-2 border-cyan-500/50 rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-[0_0_50px_rgba(0,240,255,0.25)] flex flex-col items-center text-center relative overflow-hidden animate-scale-up">
        
        {/* Faixa decorativa superior */}
        <div className="absolute top-0 inset-x-0 h-2 bg-gradient-to-r from-cyan-400 via-pink-500 to-amber-400" />

        {/* Status principal */}
        {beatFriend ? (
          <div className="bg-gradient-to-r from-purple-600 to-pink-600 text-white font-black px-4 py-1.5 rounded-full text-sm mb-4 shadow-lg animate-bounce flex items-center gap-1.5">
            <span>😈 PASSOU O MANO ({friendName || 'Amigo'})!</span>
          </div>
        ) : isNewRecord ? (
          <div className="bg-gradient-to-r from-amber-500 to-yellow-400 text-slate-950 font-black px-4 py-1.5 rounded-full text-sm mb-4 shadow-lg animate-bounce flex items-center gap-1.5">
            <span>👑 NOVO RECORDE PESSOAL!</span>
          </div>
        ) : (
          <span className="text-xs font-mono font-bold text-slate-400 uppercase tracking-widest mb-2">
            FIM DE JOGO • {mode.toUpperCase()}
          </span>
        )}

        {/* Pontuação Final */}
        <div className="my-2">
          <div className="text-7xl sm:text-8xl font-black tracking-tighter bg-gradient-to-b from-white to-slate-300 bg-clip-text text-transparent drop-shadow-md">
            {score}
          </div>
          <span className="text-sm font-bold text-cyan-400">BLOCOS EMPILHADOS</span>
        </div>

        {/* Moedas Ganhas */}
        <div className="flex items-center gap-2 bg-amber-950/60 border border-amber-500/40 px-4 py-2 rounded-2xl my-4">
          <span className="text-xl">🪙</span>
          <span className="text-amber-300 font-bold text-sm">+{coinsEarned} moedas ganhas</span>
        </div>

        {/* Estatísticas de Comparação */}
        <div className="w-full grid grid-cols-2 gap-3 mb-6 bg-slate-950/70 p-3 rounded-2xl border border-slate-800 text-xs">
          <div className="flex flex-col">
            <span className="text-slate-500 font-medium">RECORDE</span>
            <span className="text-lg font-bold text-white font-mono">{highScore}</span>
          </div>
          <div className="flex flex-col border-l border-slate-800 pl-3">
            <span className="text-slate-500 font-medium">MODO</span>
            <span className="text-lg font-bold text-cyan-300 capitalize">{mode}</span>
          </div>
        </div>

        {/* Ações Primárias */}
        <div className="w-full flex flex-col gap-2.5">
          <button
            onClick={onRestart}
            className="w-full bg-gradient-to-r from-cyan-400 to-blue-500 hover:from-cyan-300 hover:to-blue-400 text-slate-950 font-black py-4 rounded-2xl shadow-[0_0_20px_rgba(0,240,255,0.4)] transition-all flex items-center justify-center gap-2 text-lg active:scale-95 cursor-pointer"
          >
            <RotateCcw className="w-6 h-6 stroke-[3]" />
            <span>JOGAR DE NOVO</span>
          </button>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              onClick={handleShare}
              className="bg-slate-800 hover:bg-slate-700 text-white font-bold py-3 rounded-2xl border border-slate-600 transition-all flex items-center justify-center gap-1.5 text-sm active:scale-95 cursor-pointer"
            >
              <Share2 className="w-4 h-4 text-cyan-400" />
              <span>Zuar Amigos</span>
            </button>

            <button
              onClick={onCreateFriendChallenge}
              className="bg-pink-950/80 hover:bg-pink-900/80 text-pink-300 font-bold py-3 rounded-2xl border border-pink-500/40 transition-all flex items-center justify-center gap-1.5 text-sm active:scale-95 cursor-pointer"
            >
              <Users className="w-4 h-4 text-pink-400" />
              <span>Criar Desafio</span>
            </button>
          </div>

          <button
            onClick={onOpenHome}
            className="mt-1 text-xs text-slate-400 hover:text-white py-2 flex items-center justify-center gap-1 transition-colors cursor-pointer"
          >
            <Home className="w-3.5 h-3.5" />
            <span>Voltar ao Menu Principal</span>
          </button>
        </div>

      </div>
    </div>
  );
};
