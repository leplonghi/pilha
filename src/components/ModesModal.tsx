import React from 'react';
import { GameMode } from '../types';
import { Trophy, Calendar, Zap, Skull, Users, X, ArrowRight } from 'lucide-react';

interface ModesModalProps {
  currentMode: GameMode;
  onSelectMode: (mode: GameMode) => void;
  onClose: () => void;
  dailyStreak: number;
}

export const ModesModal: React.FC<ModesModalProps> = ({
  currentMode,
  onSelectMode,
  onClose,
  dailyStreak
}) => {
  const modes = [
    {
      id: 'classic' as GameMode,
      name: 'Clássico Endless',
      desc: 'O modo padrão arcade. Empilhe blocos cada vez mais alto, entre no Fever e busque o topo.',
      icon: <Trophy className="w-6 h-6 text-cyan-400" />,
      color: 'border-cyan-500/40 bg-cyan-950/20'
    },
    {
      id: 'daily' as GameMode,
      name: 'Desafio Diário 📅',
      desc: `Torre idêntica para todos hoje! Batida Wordle com sequência de dias (Atual: ${dailyStreak} 🔥).`,
      icon: <Calendar className="w-6 h-6 text-pink-400" />,
      color: 'border-pink-500/40 bg-pink-950/20',
      badge: 'VIRAL'
    },
    {
      id: 'lightning' as GameMode,
      name: 'Relâmpago 60s',
      desc: 'Ritmo frenético! Você tem exatamente 1 minuto para fazer a pontuação máxima possível.',
      icon: <Zap className="w-6 h-6 text-yellow-400" />,
      color: 'border-yellow-500/40 bg-yellow-950/20'
    },
    {
      id: 'survival' as GameMode,
      name: 'Sobrevivência Hardcore',
      desc: 'Sem regeneração de largura no perfeito! Cada deslize permanente. Precisão pura.',
      icon: <Skull className="w-6 h-6 text-red-400" />,
      color: 'border-red-500/40 bg-red-950/20',
      badge: 'HARD'
    }
  ];

  return (
    <div className="absolute inset-0 bg-slate-950/90 backdrop-blur-lg flex items-center justify-center p-4 z-50 animate-fade-in select-none">
      <div className="bg-slate-900 border border-slate-700 rounded-3xl p-6 max-w-lg w-full shadow-2xl flex flex-col relative animate-scale-up">
        
        {/* Cabeçalho */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <span className="text-2xl">🕹️</span>
            <h2 className="text-xl font-black text-white tracking-wide">SELECIONAR MODO</h2>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-slate-800 rounded-full text-slate-400 hover:text-white transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Lista de Modos */}
        <div className="flex flex-col gap-3 my-4 overflow-y-auto max-h-[65vh] pr-1">
          {modes.map(m => {
            const isSelected = currentMode === m.id;
            return (
              <div
                key={m.id}
                onClick={() => { onSelectMode(m.id); onClose(); }}
                className={`p-4 rounded-2xl border-2 transition-all cursor-pointer flex items-center justify-between gap-4 ${isSelected ? 'border-cyan-400 bg-slate-800 shadow-[0_0_20px_rgba(0,240,255,0.2)] scale-[1.02]' : `${m.color} hover:bg-slate-800/80`}`}
              >
                <div className="flex items-center gap-3.5">
                  <div className="p-3 bg-slate-900 rounded-xl border border-slate-800 shadow-inner">
                    {m.icon}
                  </div>
                  <div className="flex flex-col">
                    <div className="flex items-center gap-2">
                      <span className="font-black text-white text-base">{m.name}</span>
                      {m.badge && (
                        <span className={`text-[10px] font-black px-2 py-0.5 rounded ${m.badge === 'VIRAL' ? 'bg-pink-500 text-white animate-pulse' : 'bg-red-500 text-white'}`}>
                          {m.badge}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-400 mt-1 leading-relaxed max-w-xs sm:max-w-sm">
                      {m.desc}
                    </p>
                  </div>
                </div>

                <div className={`p-2 rounded-full ${isSelected ? 'bg-cyan-400 text-slate-950' : 'bg-slate-800 text-slate-400 group-hover:text-white'}`}>
                  <ArrowRight className="w-4 h-4" />
                </div>
              </div>
            );
          })}
        </div>

        <div className="text-center text-xs text-slate-500 pt-2 border-t border-slate-800">
          💡 Dica: No modo Diário, seus amigos jogam exatamente a mesma física de blocos!
        </div>

      </div>
    </div>
  );
};
