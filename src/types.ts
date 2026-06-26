export type GameMode = 'classic' | 'daily' | 'lightning' | 'survival' | 'challenge';

export type SpecialBlockType = 'normal' | 'dourado' | 'gelo' | 'elastico' | 'bomba' | 'fantasma' | 'mini';

export type PowerType = 'slow' | 'magnet' | 'widen' | 'shield' | 'double' | 'freeze' | 'laser' | 'align' | 'midas' | 'turbo' | 'sombra';

export interface StoredPower {
  id: string;
  type: PowerType;
}

export interface Block {
  x: number;
  y: number;
  width: number;
  height: number;
  color: string;
  special: SpecialBlockType;
  vx: number;
  oscillationAngle?: number;
  isPlaced: boolean;
  alpha?: number;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  life: number;
  maxLife: number;
  type?: 'spark' | 'star' | 'smoke';
}

export interface FloatingText {
  id: string;
  text: string;
  x: number;
  y: number;
  color: string;
  size: number;
  life: number;
}

export interface Zone {
  name: string;
  themeColor: string;
  bgGradient: [string, string];
  speedBonus: number;
  hasOscillation: boolean;
  tutorialTip?: string;
}

export interface Skin {
  id: string;
  name: string;
  price: number;
  color: string;
  borderColor: string;
  pattern?: 'solid' | 'gradient' | 'neon' | 'matrix' | 'gold' | 'rainbow' | 'fire';
  unlockedByDefault?: boolean;
}

export interface TrailEffect {
  id: string;
  name: string;
  price: number;
  color: string;
  type: 'spark' | 'star' | 'smoke' | 'pixel' | 'heart';
  unlockedByDefault?: boolean;
}

export interface UserProfile {
  uid: string;
  displayName: string;
  photoURL: string;
  coins: number;
  highScoreClassic: number;
  highScoreDaily: number;
  dailyStreak: number;
  lastPlayedDate: string;
  unlockedSkins: string[];
  equippedSkin: string;
  unlockedTrails: string[];
  equippedTrail: string;
  achievements: string[];
}

export interface LeaderboardEntry {
  id?: string;
  uid: string;
  displayName: string;
  photoURL: string;
  score: number;
  mode: GameMode;
  seed?: string;
  timestamp: number;
}

export interface ChallengeData {
  id?: string;
  creatorUid: string;
  creatorName: string;
  creatorScore: number;
  seed: string;
  mode: GameMode;
  createdAt: number;
}

export interface Achievement {
  id: string;
  title: string;
  desc: string;
  icon: string;
  rewardCoins: number;
  condition: (stats: { height: number; combo: number; mode: GameMode; totalCoins: number; powersUsed: number }) => boolean;
}
