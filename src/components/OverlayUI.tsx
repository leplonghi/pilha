import React from 'react';
import { GameMode, PowerType, Zone } from '../types';
import { Play, Pause, RotateCcw, Flame, Sparkles, Zap, Shield, Maximize2, Clock, Magnet, Target, AlignCenter, Coins, Wind, Eye } from 'lucide-react';

interface OverlayUIProps {
  score: number;
  combo: number;
  isFever: boolean;
  comboMilestoneText: string | null;
  currentZone: Zone;
  zoneFlashText: string | null;
  powerMeter: number; // 0 a 100
  storedPowers: PowerType[];
  activePower: PowerType | null;
  mode: GameMode;
  lightningTimeRemaining: number; // em segundos
  isPaused: boolean;
  onTogglePause: () => void;
  onUsePower: (index: number) => void;
  friendTargetScore: number | null;
}

export const OverlayUI: React.FC<OverlayUIProps> = ({
  score,
  combo,
  isFever,
  comboMilestoneText,
  currentZone,
  zoneFlashText,
  powerMeter,
  storedPowers,
  activePower,
  mode,
  lightningTimeRemaining,
  isPaused,
  onTogglePause,
  onUsePower,
  friendTargetScore
}) => {
  const getPowerIcon = (power: PowerType) => {
    switch (power) {
      case 'slow': return <Clock className="w-5 h-5 text-blue-400" />;
      case 'magnet': return <Magnet className="w-5 h-5 text-red-400" />;
      case 'widen': return <Maximize2 className="w-5 h-5 text-emerald-400" />;
      case 'shield': return <Shield className="w-5 h-5 text-amber-400" />;
      case 'double': return <Zap className="w-5 h-5 text-yellow-300" />;
      case 'freeze': return <Sparkles className="w-5 h-5 text-cyan-300" />;
      case 'laser': return <Target className="w-5 h-5 text-rose-400 animate-pulse" />;
      case 'align': return <AlignCenter className="w-5 h-5 text-purple-400" />;
      case 'midas': return <Coins className="w-5 h-5 text-amber-300 animate-spin" />;
      case 'turbo': return <Wind className="w-5 h-5 text-cyan-400 animate-bounce" />;
      case 'sombra': return <Eye className="w-5 h-5 text-emerald-300" />;
    }
  };

  const getPowerName = (power: PowerType) => {
    switch (power) {
      case 'slow': return 'Câmera Lenta';
      case 'magnet': return 'Ímã Perfeito';
      case 'widen': return 'Alargão +40px';
      case 'shield': return 'Escudo Fatal';
      case 'double': return 'Dobrão 2x Pontos';
      case 'freeze': return 'Congelar no Ar';
      case 'laser': return 'Guia Laser';
      case 'align': return 'Alinhador Central';
      case 'midas': return 'Toque de Midas';
      case 'turbo': return 'Turbo -30% Queda';
      case 'sombra': return 'Guia Sombra';
    }
  };

  return (
    <div className={`absolute inset-0 pointer-events-none flex flex-col justify-between p-4 overflow-hidden select-none z-10 ${comboMilestoneText ? 'animate-combo-pulse' : ''}`}>
      {/* Moldura Fever animada pulsante */}
      {isFever && (
        <div className="absolute inset-0 pointer-events-none border-[6px] border-amber-500/80 animate-pulse shadow-[inset_0_0_30px_rgba(245,158,11,0.6)] z-0" />
      )}

      {/* Topo: Pontuação Gigante, Combo e Temporizador */}
      <div className="w-full flex justify-between items-start pt-2 relative z-10">
        <div className="flex flex-col">
          {/* Pontuação */}
          <div className="flex items-baseline gap-2">
            <span className={`text-6xl sm:text-7xl font-black italic tracking-tighter ${isFever ? 'text-amber-400 drop-shadow-[0_0_15px_rgba(245,158,11,0.8)] animate-bounce' : 'text-white drop-shadow-[0_4px_8px_rgba(0,0,0,0.8)]'}`}>
              {score}
            </span>
            <span className="text-xs font-mono font-bold text-slate-400 uppercase tracking-widest">
              BLOCS
            </span>
          </div>

          {/* Banner de Combo */}
          {combo >= 2 && (
            <div className="flex items-center gap-1 mt-1 bg-gradient-to-r from-cyan-500/80 to-pink-500/80 px-3 py-0.5 rounded-full w-max shadow-lg border border-white/20 animate-pulse">
              <Flame className="w-4 h-4 text-amber-300 fill-amber-300" />
              <span className="text-sm font-black text-white tracking-wider">COMBO {combo}x</span>
            </div>
          )}

          {/* Alvo do Amigo */}
          {friendTargetScore && score <= friendTargetScore && (
            <div className="mt-1 text-[11px] font-bold text-pink-400 bg-slate-900/80 px-2 py-0.5 rounded border border-pink-500/30">
              🎯 Meta Amigo: {friendTargetScore}
            </div>
          )}
        </div>

        {/* Modo Relâmpago cronômetro ou Botão Pause */}
        <div className="flex items-center gap-2 pointer-events-auto">
          {mode === 'lightning' && (
            <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-mono text-lg font-bold shadow-lg ${lightningTimeRemaining <= 10 ? 'bg-red-600 text-white animate-ping' : 'bg-slate-900/90 text-amber-400 border border-amber-500/40'}`}>
              <Clock className="w-5 h-5" />
              <span>{Math.max(0, lightningTimeRemaining)}s</span>
            </div>
          )}

          <button 
            onClick={onTogglePause}
            className="p-2 bg-slate-900/80 hover:bg-slate-800 text-slate-200 rounded-xl border border-slate-700 backdrop-blur shadow-lg transition-all active:scale-95"
          >
            {isPaused ? <Play className="w-5 h-5 text-cyan-400 fill-cyan-400" /> : <Pause className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Centro: Gritos de Combo e Troca de Zona Piscando */}
      <div className="absolute inset-x-0 top-1/3 flex flex-col items-center justify-center pointer-events-none">
        {comboMilestoneText && (
          <div className="text-4xl sm:text-5xl font-black italic tracking-widest text-amber-300 drop-shadow-[0_0_20px_rgba(255,180,0,1)] animate-[ping_0.6s_ease-out_1]">
            {comboMilestoneText}
          </div>
        )}

        {zoneFlashText && (
          <div className="mt-4 text-3xl font-black tracking-widest text-cyan-300 bg-slate-950/90 px-6 py-2 rounded-2xl border-2 border-cyan-400 shadow-[0_0_25px_rgba(0,240,255,0.8)] animate-[bounce_1s_infinite]">
            ZONA: {zoneFlashText}
          </div>
        )}

        {activePower && (
          <div className="mt-2 text-sm font-bold bg-pink-600 text-white px-4 py-1 rounded-full animate-pulse shadow-lg">
            ⚡ {getPowerName(activePower)} ATIVO!
          </div>
        )}
      </div>

      {/* Rodapé: Barra de Poder e Botões de Poder Guardado */}
      <div className="w-full flex items-end justify-between pb-2 pointer-events-auto">
        {/* Barra de Progresso de Poder */}
        <div className="flex flex-col gap-1 w-36 sm:w-48 bg-slate-950/80 p-2 rounded-2xl border border-slate-800 shadow-xl backdrop-blur">
          <div className="flex justify-between items-center text-[10px] font-bold text-slate-400">
            <span>BARRA DE PODER</span>
            <span className="text-cyan-400">{Math.floor(powerMeter)}%</span>
          </div>
          <div className="w-full h-2.5 bg-slate-900 rounded-full overflow-hidden border border-slate-800">
            <div 
              className="h-full bg-gradient-to-r from-cyan-500 via-purple-500 to-pink-500 transition-all duration-300 shadow-[0_0_10px_rgba(255,0,170,0.8)]"
              style={{ width: `${Math.min(100, powerMeter)}%` }}
            />
          </div>
        </div>

        {/* Poderes Guardados (Até 2) */}
        <div className="flex items-center gap-2">
          {storedPowers.length === 0 ? (
            <div className="text-xs font-mono text-slate-500 bg-slate-950/60 px-3 py-2 rounded-xl border border-slate-800/80 italic">
              Faça perfeitos p/ poder
            </div>
          ) : (
            storedPowers.map((pow, idx) => (
              <button
                key={`${pow}-${idx}`}
                onClick={() => onUsePower(idx)}
                className="group relative bg-slate-900 hover:bg-slate-800 p-3 rounded-2xl border-2 border-cyan-400 shadow-[0_0_15px_rgba(0,240,255,0.4)] flex flex-col items-center justify-center transition-all hover:scale-105 active:scale-95 animate-power-juice"
                title={`Usar ${getPowerName(pow)}`}
              >
                {getPowerIcon(pow)}
                <span className="text-[9px] font-bold text-white mt-1 uppercase max-w-[60px] truncate">
                  {getPowerName(pow)}
                </span>
                <span className="absolute -top-1 -right-1 bg-pink-500 text-white text-[10px] font-black w-4 h-4 rounded-full flex items-center justify-center animate-ping">
                  !
                </span>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
