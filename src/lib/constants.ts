import { Skin, TrailEffect, Zone, Achievement } from '../types';

export const ZONES: Zone[] = [
  { name: 'NEON', themeColor: '#00F0FF', bgGradient: ['#0A0E1A', '#1A1B35'], speedBonus: 0, hasOscillation: false },
  { name: 'PLASMA', themeColor: '#FF0055', bgGradient: ['#1A0A1E', '#351A2E'], speedBonus: 0.5, hasOscillation: false },
  { name: 'LAVA', themeColor: '#FF7700', bgGradient: ['#1A0A0A', '#3A1510'], speedBonus: 1.0, hasOscillation: true },
  { name: 'TÓXICO', themeColor: '#00FF66', bgGradient: ['#081A0E', '#12351F'], speedBonus: 1.5, hasOscillation: true },
  { name: 'PERIGO', themeColor: '#FFE600', bgGradient: ['#1A180A', '#353012'], speedBonus: 2.0, hasOscillation: true },
  { name: 'LENDA', themeColor: '#B600FF', bgGradient: ['#14081A', '#2E1038'], speedBonus: 2.6, hasOscillation: true }
];

export const SKINS: Skin[] = [
  { id: 'default', name: 'Arcade Padrão', price: 0, color: '#00F0FF', borderColor: '#FFFFFF', pattern: 'solid', unlockedByDefault: true },
  { id: 'neon_cyan', name: 'Neon Ciano', price: 0, color: '#00FFFF', borderColor: '#0088FF', pattern: 'neon', unlockedByDefault: true },
  { id: 'cyber', name: 'Cyber Magenta', price: 0, color: '#FF00AA', borderColor: '#FFAAFF', pattern: 'solid', unlockedByDefault: true },
  { id: 'gold', name: 'Tijolo de Ouro 👑', price: 250, color: '#FFD700', borderColor: '#FFF8DC', pattern: 'gold' },
  { id: 'matrix', name: 'Hacker Matrix 💻', price: 180, color: '#00FF44', borderColor: '#003311', pattern: 'matrix' },
  { id: 'fire', name: 'Chama Infernal 🔥', price: 300, color: '#FF3300', borderColor: '#FFCC00', pattern: 'fire' },
  { id: 'rainbow', name: 'Prisma Arco-Íris 🌈', price: 450, color: '#EE82EE', borderColor: '#00FFFF', pattern: 'rainbow' },
  { id: 'dark_matter', name: 'Matéria Escura 🌌', price: 500, color: '#221133', borderColor: '#AA00FF', pattern: 'solid' }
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
