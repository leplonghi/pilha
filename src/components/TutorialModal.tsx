import React, { useEffect } from 'react';
import { Zone } from '../types';
import { Sparkles, X, Lightbulb, Zap, ShieldAlert } from 'lucide-react';
import { animationController } from '../lib/animationController';

interface TutorialModalProps {
  zone: Zone | null;
  onClose: () => void;
}

export const TutorialModal: React.FC<TutorialModalProps> = ({ zone, onClose }) => {
  const modalRef = React.useRef<HTMLDivElement>(null);

  useEffect(() => {
    animationController.animateMenuEntrance(modalRef.current);
  }, [zone]);

  if (!zone || !zone.tutorialTip) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fade-in pointer-events-auto select-none">
      <div 
        ref={modalRef}
        className="w-full max-w-md bg-gradient-to-b from-slate-900 via-slate-950 to-slate-900 border-2 border-cyan-400 rounded-3xl p-6 shadow-[0_0_50px_rgba(0,240,255,0.4)] relative overflow-hidden flex flex-col items-center text-center"
      >
        {/* Brilho neon no topo */}
        <div 
          className="absolute -top-24 inset-x-0 h-48 rounded-full opacity-20 blur-3xl pointer-events-none"
          style={{ backgroundColor: zone.themeColor }}
        />

        {/* Botão Fechar */}
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Ícone Contextual */}
        <div 
          className="w-16 h-16 rounded-2xl flex items-center justify-center mb-4 shadow-xl border-2"
          style={{ backgroundColor: `${zone.themeColor}22`, borderColor: zone.themeColor, color: zone.themeColor }}
        >
          <Lightbulb className="w-8 h-8 animate-pulse" />
        </div>

        {/* Badge da Zona */}
        <div className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black tracking-widest bg-slate-800/90 text-white uppercase mb-2 border border-slate-700">
          <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
          <span>Nova Zona Desbloqueada: {zone.name}</span>
        </div>

        {/* Título */}
        <h3 className="text-2xl font-black tracking-tight text-white mb-3">
          DICA CIBERNÉTICA
        </h3>

        {/* Descrição do Tutorial */}
        <p className="text-sm font-medium text-slate-300 leading-relaxed mb-6 px-2 bg-slate-900/60 p-4 rounded-2xl border border-slate-800/80">
          {zone.tutorialTip}
        </p>

        {/* Atributos da Zona */}
        <div className="w-full flex justify-center gap-4 mb-6">
          <div className="flex items-center gap-1 text-xs font-mono font-bold text-amber-300 bg-amber-950/40 px-3 py-1.5 rounded-xl border border-amber-500/30">
            <Zap className="w-4 h-4" />
            <span>Velocidade +{zone.speedBonus}x</span>
          </div>
          {zone.hasOscillation && (
            <div className="flex items-center gap-1 text-xs font-mono font-bold text-orange-400 bg-orange-950/40 px-3 py-1.5 rounded-xl border border-orange-500/30">
              <ShieldAlert className="w-4 h-4" />
              <span>Vento Oscilante</span>
            </div>
          )}
        </div>

        {/* Botão Entendi */}
        <button
          onClick={onClose}
          className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-cyan-500 via-purple-600 to-pink-600 font-black text-white text-base uppercase tracking-wider shadow-[0_0_25px_rgba(255,0,170,0.6)] hover:brightness-110 active:scale-98 transition-all"
        >
          DOMINAR A ZONA 👑
        </button>
      </div>
    </div>
  );
};
