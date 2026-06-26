import React, { useState } from 'react';
import { UserProfile } from '../types';
import { SKINS, TRAILS } from '../lib/constants';
import { ShoppingBag, Sparkles, Check, Lock, X, Coins } from 'lucide-react';

interface ShopModalProps {
  profile: UserProfile | null;
  onBuySkin: (skinId: string, price: number) => void;
  onEquipSkin: (skinId: string) => void;
  onBuyTrail: (trailId: string, price: number) => void;
  onEquipTrail: (trailId: string) => void;
  onClose: () => void;
}

export const ShopModal: React.FC<ShopModalProps> = ({
  profile,
  onBuySkin,
  onEquipSkin,
  onBuyTrail,
  onEquipTrail,
  onClose
}) => {
  const [activeTab, setActiveTab] = useState<'skins' | 'trails'>('skins');
  const coins = profile?.coins ?? 0;
  const unlockedSkins = profile?.unlockedSkins ?? ['default', 'neon_cyan', 'cyber'];
  const equippedSkin = profile?.equippedSkin ?? 'default';
  const unlockedTrails = profile?.unlockedTrails ?? ['spark'];
  const equippedTrail = profile?.equippedTrail ?? 'spark';

  return (
    <div className="absolute inset-0 bg-slate-950/90 backdrop-blur-lg flex items-center justify-center p-4 z-50 animate-fade-in select-none">
      <div className="bg-slate-900 border border-slate-700 rounded-3xl p-6 max-w-xl w-full shadow-2xl flex flex-col relative animate-scale-up max-h-[85vh]">
        
        {/* Cabeçalho */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-6 h-6 text-pink-400" />
            <h2 className="text-xl font-black text-white tracking-wide">LOJA COSMÉTICA</h2>
          </div>

          <div className="flex items-center gap-3">
            <div className="bg-amber-950/80 border border-amber-500/50 px-3 py-1 rounded-full flex items-center gap-1.5 text-amber-300 font-black text-sm shadow">
              <span className="text-base">🪙</span>
              <span>{coins}</span>
            </div>

            <button onClick={onClose} className="p-2 hover:bg-slate-800 rounded-full text-slate-400 hover:text-white transition-colors">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Guias */}
        <div className="flex gap-2 my-4 bg-slate-950 p-1.5 rounded-2xl border border-slate-800">
          <button
            onClick={() => setActiveTab('skins')}
            className={`flex-1 py-2.5 rounded-xl font-black text-xs transition-all flex items-center justify-center gap-1.5 ${activeTab === 'skins' ? 'bg-gradient-to-r from-cyan-500 to-blue-500 text-slate-950 shadow-md' : 'text-slate-400 hover:text-white'}`}
          >
            <span>🧱 Peles de Bloco</span>
          </button>
          <button
            onClick={() => setActiveTab('trails')}
            className={`flex-1 py-2.5 rounded-xl font-black text-xs transition-all flex items-center justify-center gap-1.5 ${activeTab === 'trails' ? 'bg-gradient-to-r from-pink-500 to-purple-500 text-white shadow-md' : 'text-slate-400 hover:text-white'}`}
          >
            <Sparkles className="w-4 h-4" />
            <span>Rastros & Partículas</span>
          </button>
        </div>

        {/* Conteúdo */}
        <div className="overflow-y-auto pr-1 flex-1 grid grid-cols-1 sm:grid-cols-2 gap-3 my-2">
          {activeTab === 'skins' ? (
            SKINS.map(skin => {
              const isUnlocked = unlockedSkins.includes(skin.id);
              const isEquipped = equippedSkin === skin.id;
              const canAfford = coins >= skin.price;

              return (
                <div 
                  key={skin.id}
                  className={`p-4 rounded-2xl border flex items-center justify-between transition-all ${isEquipped ? 'border-cyan-400 bg-cyan-950/20 shadow-[0_0_15px_rgba(0,240,255,0.15)]' : 'border-slate-800 bg-slate-950/60 hover:border-slate-700'}`}
                >
                  <div className="flex items-center gap-3">
                    {/* Preview da Skin */}
                    <div 
                      className="w-10 h-7 rounded-md border-2 shadow-inner"
                      style={{ backgroundColor: skin.color, borderColor: skin.borderColor }}
                    />
                    <div className="flex flex-col">
                      <span className="font-bold text-white text-sm">{skin.name}</span>
                      <span className="text-[10px] text-slate-400 uppercase font-mono">{skin.pattern || 'solid'}</span>
                    </div>
                  </div>

                  <div>
                    {isEquipped ? (
                      <span className="bg-cyan-500/20 border border-cyan-400 text-cyan-300 text-[10px] font-black px-2.5 py-1 rounded-full uppercase flex items-center gap-1">
                        <Check className="w-3 h-3" /> Equipado
                      </span>
                    ) : isUnlocked ? (
                      <button
                        onClick={() => onEquipSkin(skin.id)}
                        className="bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold px-3 py-1 rounded-lg transition-colors cursor-pointer"
                      >
                        Equipar
                      </button>
                    ) : (
                      <button
                        onClick={() => canAfford && onBuySkin(skin.id, skin.price)}
                        disabled={!canAfford}
                        className={`text-xs font-bold px-3 py-1 rounded-lg flex items-center gap-1 transition-all ${canAfford ? 'bg-amber-500 hover:bg-amber-400 text-slate-950 shadow cursor-pointer' : 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700'}`}
                      >
                        <Lock className="w-3 h-3" />
                        <span>🪙 {skin.price}</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          ) : (
            TRAILS.map(trail => {
              const isUnlocked = unlockedTrails.includes(trail.id);
              const isEquipped = equippedTrail === trail.id;
              const canAfford = coins >= trail.price;

              return (
                <div 
                  key={trail.id}
                  className={`p-4 rounded-2xl border flex items-center justify-between transition-all ${isEquipped ? 'border-pink-400 bg-pink-950/20 shadow-[0_0_15px_rgba(255,0,170,0.15)]' : 'border-slate-800 bg-slate-950/60 hover:border-slate-700'}`}
                >
                  <div className="flex items-center gap-3">
                    <div 
                      className="w-8 h-8 rounded-full flex items-center justify-center font-bold text-lg border border-slate-700 bg-slate-900 shadow"
                      style={{ color: trail.color }}
                    >
                      {trail.type === 'spark' ? '⚡' : trail.type === 'star' ? '⭐' : trail.type === 'smoke' ? '💨' : trail.type === 'heart' ? '💖' : '👾'}
                    </div>
                    <div className="flex flex-col">
                      <span className="font-bold text-white text-sm">{trail.name}</span>
                      <span className="text-[10px] text-slate-400 uppercase font-mono">Efeito {trail.type}</span>
                    </div>
                  </div>

                  <div>
                    {isEquipped ? (
                      <span className="bg-pink-500/20 border border-pink-400 text-pink-300 text-[10px] font-black px-2.5 py-1 rounded-full uppercase flex items-center gap-1">
                        <Check className="w-3 h-3" /> Equipado
                      </span>
                    ) : isUnlocked ? (
                      <button
                        onClick={() => onEquipTrail(trail.id)}
                        className="bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold px-3 py-1 rounded-lg transition-colors cursor-pointer"
                      >
                        Equipar
                      </button>
                    ) : (
                      <button
                        onClick={() => canAfford && onBuyTrail(trail.id, trail.price)}
                        disabled={!canAfford}
                        className={`text-xs font-bold px-3 py-1 rounded-lg flex items-center gap-1 transition-all ${canAfford ? 'bg-amber-500 hover:bg-amber-400 text-slate-950 shadow cursor-pointer' : 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700'}`}
                      >
                        <Lock className="w-3 h-3" />
                        <span>🪙 {trail.price}</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>

        <div className="text-center text-[11px] text-slate-400 pt-3 border-t border-slate-800">
          🛡️ Compromisso Ético: 100% dos itens cosméticos ganha jogando. Zero Pay-to-Win.
        </div>

      </div>
    </div>
  );
};
