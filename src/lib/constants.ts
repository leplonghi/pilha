import { Skin, TrailEffect, Zone, Achievement } from '../types';

export const ZONES: Zone[] = [
  { name: 'CONCRETO', themeColor: '#94a3b8', bgGradient: ['#0d0f12', '#181b20'], speedBonus: 0, hasOscillation: false, tutorialTip: 'Fundação Estrutural: Toque no exato alinhamento geométrico para encaixe perfeito. Seqüências perfeitas multiplicam a pontuação.' },
  { name: 'TITÂNIO', themeColor: '#38bdf8', bgGradient: ['#0f141d', '#1e293b'], speedBonus: 0.4, hasOscillation: false, tutorialTip: 'Estrutura Metálica (+0.4x): A velocidade de deslocamento horizontal aumenta. Mantenha a simetria de carga para evitar colapso.' },
  { name: 'ÔNYX', themeColor: '#f43f5e', bgGradient: ['#140b10', '#2a1219'], speedBonus: 0.8, hasOscillation: true, tutorialTip: 'Tensão Dinâmica: Forças eólicas provocam oscilação pendular nos blocos. Alinhe o centro de gravidade no ápice do movimento.' },
  { name: 'LATÃO', themeColor: '#fbbf24', bgGradient: ['#14120b', '#2a2412'], speedBonus: 1.3, hasOscillation: true, tutorialTip: 'Liga Nobre (+1.3x): Janela de corte milimétrica. Utilize Câmera Lenta ou Alinhador para manter o prumo da torre.' },
  { name: 'COBRE', themeColor: '#fb923c', bgGradient: ['#16100b', '#301d10'], speedBonus: 1.8, hasOscillation: true, tutorialTip: 'Patina Estrutural (+1.8x): Inércia crítica. O Guia Sombra projeta a tolerância estrutural exata antes do toque.' },
  { name: 'MÁRMORE', themeColor: '#a855f7', bgGradient: ['#110d16', '#22182c'], speedBonus: 2.4, hasOscillation: true, tutorialTip: 'Ápice Monolítico: O limite da engenharia humana. Precisão absoluta exigida para desafiar a gravidade.' }
];

export const SKINS: Skin[] = [
  { id: 'default', name: 'Concreto Aparente', price: 0, color: '#94a3b8', borderColor: '#f8fafc', pattern: 'solid', unlockedByDefault: true },
  { id: 'neon_cyan', name: 'Aço Escovado', price: 0, color: '#38bdf8', borderColor: '#bae6fd', pattern: 'neon', unlockedByDefault: true },
  { id: 'cyber', name: 'Ônyx Polido', price: 0, color: '#f43f5e', borderColor: '#fecdd3', pattern: 'solid', unlockedByDefault: true },
  { id: 'gold', name: 'Latão Imperial 🏛️', price: 250, color: '#fbbf24', borderColor: '#fef3c7', pattern: 'gold' },
  { id: 'matrix', name: 'Mármore de Carrara 🗿', price: 180, color: '#e2e8f0', borderColor: '#ffffff', pattern: 'matrix' },
  { id: 'fire', name: 'Cobre Corten 🧱', price: 300, color: '#ea580c', borderColor: '#ffedd5', pattern: 'fire' },
  { id: 'rainbow', name: 'Vidro Estrutural 💎', price: 450, color: '#a855f7', borderColor: '#f3e8ff', pattern: 'rainbow' },
  { id: 'dark_matter', name: 'Grafite Puro 📐', price: 500, color: '#334155', borderColor: '#cbd5e1', pattern: 'solid' }
];

export const TRAILS: TrailEffect[] = [
  { id: 'spark', name: 'Faíscas Elétricas ⚡', price: 0, color: '#FFDD00', type: 'spark', unlockedByDefault: true },
  { id: 'star', name: 'Estrelas Douradas ⭐', price: 150, color: '#FFE600', type: 'star' },
  { id: 'smoke', name: 'Fumaça Cyberpunk 💨', price: 200, color: '#FF00AA', type: 'smoke' },
  { id: 'heart', name: 'Corações Amigos 💖', price: 320, color: '#FF3366', type: 'heart' },
  { id: 'pixel', name: '8-Bit Retro 👾', price: 400, color: '#00FF66', type: 'pixel' }
];

export const ACHIEVEMENTS: Achievement[] = [
  {
    id: 'first_login',
    title: 'Recruta do Pilha',
    desc: 'Faça login com sua conta Google',
    icon: '🚀',
    rewardCoins: 50,
    condition: () => true
  },
  {
    id: 'height_25',
    title: 'Edifício Alto',
    desc: 'Empilhe 25 blocos em uma única partida',
    icon: '🏢',
    rewardCoins: 40,
    condition: (s) => s.height >= 25
  },
  {
    id: 'height_50',
    title: 'Arranha-Céu Mito',
    desc: 'Alcance a incrível altura de 50 blocos',
    icon: '🏙️',
    rewardCoins: 100,
    condition: (s) => s.height >= 50
  },
  {
    id: 'height_100',
    title: 'Deus da Gravidade 👑',
    desc: 'Chegue na impressionante altura de 100 blocos',
    icon: '👑',
    rewardCoins: 300,
    condition: (s) => s.height >= 100
  },
  {
    id: 'combo_8',
    title: 'Combo Monstro 🔥',
    desc: 'Faça uma sequência de 8 Encaixes Perfeitos',
    icon: '🔥',
    rewardCoins: 60,
    condition: (s) => s.combo >= 8
  },
  {
    id: 'combo_15',
    title: 'Mestre do Alinhamento',
    desc: 'Faça 15 Encaixes Perfeitos seguidos',
    icon: '⚡',
    rewardCoins: 150,
    condition: (s) => s.combo >= 15
  },
  {
    id: 'rich_guy',
    title: 'Magnata Arcade',
    desc: 'Acumule mais de 500 moedas no total',
    icon: '💰',
    rewardCoins: 100,
    condition: (s) => s.totalCoins >= 500
  }
];
