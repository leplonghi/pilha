import { initializeApp } from 'firebase/app';
import { 
  getAuth, 
  GoogleAuthProvider, 
  signInWithPopup, 
  signOut, 
  onAuthStateChanged,
  User as FirebaseUser
} from 'firebase/auth';
import { 
  getFirestore, 
  doc, 
  getDoc, 
  setDoc, 
  updateDoc, 
  collection, 
  addDoc, 
  query, 
  where, 
  orderBy, 
  limit, 
  getDocs,
  serverTimestamp
} from 'firebase/firestore';
import { UserProfile, LeaderboardEntry, ChallengeData, GameMode } from '../types';

// Configuração lida de firebase-applet-config.json injetado ou env
const firebaseConfig = {
  projectId: "doughlabpro-app",
  appId: "1:685833068696:web:ad2f0f8b11407ad19bf0ed",
  apiKey: "AIzaSyBN8E4XVBGoNEWAoLczSQtq-19kred7nTg",
  authDomain: "doughlabpro-app.firebaseapp.com",
  firestoreDatabaseId: "ai-studio-ebda760b-de6d-4be0-b011-b8ae2766d615",
  storageBucket: "doughlabpro-app.firebasestorage.app",
  messagingSenderId: "685833068696"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app, "ai-studio-ebda760b-de6d-4be0-b011-b8ae2766d615");

const googleProvider = new GoogleAuthProvider();

export async function loginWithGoogle(): Promise<FirebaseUser> {
  const result = await signInWithPopup(auth, googleProvider);
  return result.user;
}

export async function logoutUser() {
  await signOut(auth);
}

export function subscribeAuth(callback: (user: FirebaseUser | null) => void) {
  return onAuthStateChanged(auth, callback);
}

// Perfil de usuário no Firestore
export async function getUserProfile(uid: string, user: FirebaseUser): Promise<UserProfile> {
  const userRef = doc(db, 'users', uid);
  const snap = await getDoc(userRef);

  if (snap.exists()) {
    const data = snap.data() as Partial<UserProfile>;
    return {
      uid,
      displayName: data.displayName || user.displayName || 'Pilhador Anônimo',
      photoURL: data.photoURL || user.photoURL || '',
      coins: data.coins ?? 50, // 50 moedas de boas vindas
      highScoreClassic: data.highScoreClassic ?? 0,
      highScoreDaily: data.highScoreDaily ?? 0,
      dailyStreak: data.dailyStreak ?? 1,
      lastPlayedDate: data.lastPlayedDate ?? '',
      unlockedSkins: data.unlockedSkins ?? ['default', 'neon_cyan', 'cyber'],
      equippedSkin: data.equippedSkin ?? 'default',
      unlockedTrails: data.unlockedTrails ?? ['spark'],
      equippedTrail: data.equippedTrail ?? 'spark',
      achievements: data.achievements ?? []
    };
  } else {
    // Cria perfil inicial
    const newProfile: UserProfile = {
      uid,
      displayName: user.displayName || 'Pilhador',
      photoURL: user.photoURL || '',
      coins: 100, // 100 moedas de bônus por criar conta!
      highScoreClassic: 0,
      highScoreDaily: 0,
      dailyStreak: 1,
      lastPlayedDate: new Date().toISOString().split('T')[0],
      unlockedSkins: ['default', 'neon_cyan', 'cyber'],
      equippedSkin: 'default',
      unlockedTrails: ['spark'],
      equippedTrail: 'spark',
      achievements: ['first_login']
    };
    await setDoc(userRef, newProfile);
    return newProfile;
  }
}

export async function updateUserProfile(uid: string, data: Partial<UserProfile>) {
  const userRef = doc(db, 'users', uid);
  await updateDoc(userRef, data);
}

// Placar (Scores)
export async function submitScore(entry: { uid: string; displayName: string; photoURL: string; score: number; mode: GameMode; seed?: string }) {
  const scoresCol = collection(db, 'scores');
  await addDoc(scoresCol, {
    ...entry,
    timestamp: Date.now()
  });

  // Atualiza recorde pessoal no perfil se for maior
  const userRef = doc(db, 'users', entry.uid);
  const snap = await getDoc(userRef);
  if (snap.exists()) {
    const data = snap.data() as UserProfile;
    if (entry.mode === 'classic' && entry.score > (data.highScoreClassic || 0)) {
      await updateDoc(userRef, { highScoreClassic: entry.score });
    }
    if (entry.mode === 'daily' && entry.score > (data.highScoreDaily || 0)) {
      await updateDoc(userRef, { highScoreDaily: entry.score });
    }
  }
}

export async function fetchLeaderboard(mode: GameMode = 'classic', limitCount = 15): Promise<LeaderboardEntry[]> {
  const scoresCol = collection(db, 'scores');
  const q = query(scoresCol, where('mode', '==', mode), orderBy('score', 'desc'), limit(limitCount * 2));
  const snaps = await getDocs(q);

  // Filtrar pontuações repetidas do mesmo usuário para manter top jogadores únicos
  const seenUids = new Set<string>();
  const results: LeaderboardEntry[] = [];

  snaps.forEach(s => {
    const d = s.data() as LeaderboardEntry;
    if (!seenUids.has(d.uid) && results.length < limitCount) {
      seenUids.add(d.uid);
      results.push({ ...d, id: s.id });
    }
  });

  return results;
}

// Desafios de Amigo
export async function createChallenge(data: { creatorUid: string; creatorName: string; creatorScore: number; seed: string; mode: GameMode }): Promise<string> {
  const chalCol = collection(db, 'challenges');
  const docRef = await addDoc(chalCol, {
    ...data,
    createdAt: Date.now()
  });
  return docRef.id;
}

export async function getChallenge(challengeId: string): Promise<ChallengeData | null> {
  const chalRef = doc(db, 'challenges', challengeId);
  const snap = await getDoc(chalRef);
  if (snap.exists()) {
    return { id: snap.id, ...snap.data() } as ChallengeData;
  }
  return null;
}
