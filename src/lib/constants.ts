import { Skin, TrailEffect, Zone, Achievement } from '../types';

export const ZONES: Zone[] = [
  { name: 'NEON', themeColor: '#00F0FF', bgGradient: ['#0A0E1A', '#1A1B35'], speedBonus: 0, hasOscillation: false, tutorialTip: 'Bem-vindo ao topo! Toque no momento exato em que o bloco alinhar para ganhar Combo Perfeito (x2, x4, x8...) e ativar a Febre Neon!' },
  { name: 'PLASMA', themeColor: '#FF0055', bgGradient: ['#1A0A1E', '#351A2E'], speedBonus: 0.5, hasOscillation: false, tutorialTip: 'Velocidade aumentada (+0.5x)! Os blocos deslizam com mais pressão. Mantenha o foco e antecipe o ponto de corte!' },
  { name: 'LAVA', themeColor: '#FF7700', bgGradient: ['#1A0A0A', '#3A1510'], speedBonus: 1.0, hasOscillation: true, tutorialTip: 'Ventos térmicos ativaram a Oscilação! Os blocos agora inclinam enquanto caem. Alinhe o centro de gravidade com cuidado!' },
  { name: 'TÓXICO', themeColor: '#00FF66', bgGradient: ['#081A0E', '#12351F'], speedBonus: 1.5, hasOscillation: true, tutorialTip: 'Ambiente radioativo! Velocidade e inclinação extremas. Ative poderes como Câmera Lenta ou Turbo para estabilizar a torre!' },
  { name: 'PERIGO', themeColor: '#FFE600', bgGradient: ['#1A180A', '#353012'], speedBonus: 2.0, hasOscillation: true, tutorialTip: 'Velocidade crítica (+2.0x)! A janela de acerto perfeito estreitou. Use o poder Sombra para ver o encaixe ideal!' },
  { name: 'LENDA', themeColor: '#B600FF', bgGradient: ['#14081A', '#2E1038'], speedBonus: 2.6, hasOscillation: true, tutorialTip: 'A Zona Suprema! Apenas deuses do fliperama empilham aqui. Os reflexos cibernéticos serão testados ao limite!' }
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
