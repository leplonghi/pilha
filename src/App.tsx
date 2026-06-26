import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { User as FirebaseUser } from 'firebase/auth';
import { GameMode, UserProfile, PowerType, Zone, ChallengeData } from './types';
import { ZONES } from './lib/constants';
import { getDailySeed } from './lib/seed';
import { subscribeAuth, loginWithGoogle, logoutUser, getUserProfile, updateUserProfile, submitScore, createChallenge, getChallenge } from './lib/firebase';
import { sfx } from './lib/audio';

import { Header } from './components/Header';
import { OverlayUI } from './components/OverlayUI';
import { GameCanvas } from './components/GameCanvas';
import { HomeMenu } from './components/HomeMenu';
import { GameOverModal } from './components/GameOverModal';
import { ModesModal } from './components/ModesModal';
import { ShopModal } from './components/ShopModal';
import { LeaderboardModal } from './components/LeaderboardModal';
import { AchievementsModal } from './components/AchievementsModal';
import { ACHIEVEMENTS } from './lib/constants';

export default function App() {
  // Autenticação e Perfil
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);

  // Estados do Jogo
  const [gameState, setGameState] = useState<'menu' | 'playing' | 'gameover'>('menu');
  const [currentMode, setCurrentMode] = useState<GameMode>('classic');
  const [dailySeed] = useState<string>(getDailySeed());
  const [customChallenge, setCustomChallenge] = useState<ChallengeData | null>(null);

  // Estados em Tempo Real da Partida
  const [score, setScore] = useState<number>(0);
  const [combo, setCombo] = useState<number>(0);
  const [isFever, setIsFever] = useState<boolean>(false);
  const [currentZone, setCurrentZone] = useState<Zone>(ZONES[0]);
  const [comboMilestoneText, setComboMilestoneText] = useState<string | null>(null);
  const [zoneFlashText, setZoneFlashText] = useState<string | null>(null);
  const [coinsEarnedSession, setCoinsEarnedSession] = useState<number>(0);

  // Efeito React para interpolação dinâmica de cor de fundo baseada na constante ZONES
  const [bgColors, setBgColors] = useState<[string, string]>(ZONES[0].bgGradient);

  useEffect(() => {
    let animId: number;
    const startColors = [...bgColors] as [string, string];
    const targetColors = currentZone.bgGradient || ZONES[0].bgGradient;

    const parseHex = (hex: string) => {
      const clean = hex.replace('#', '');
      return [
        parseInt(clean.substring(0, 2), 16) || 0,
        parseInt(clean.substring(2, 4), 16) || 0,
        parseInt(clean.substring(4, 6), 16) || 0
      ];
    };

    const c1Start = parseHex(startColors[0]);
    const c1End = parseHex(targetColors[0]);
    const c2Start = parseHex(startColors[1]);
    const c2End = parseHex(targetColors[1]);

    let step = 0;
    const totalSteps = 45; // ~750ms p/ transição macia entre zonas

    const animateTransition = () => {
      step++;
      const t = Math.min(1, step / totalSteps);
      const ease = t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t;

      const r1 = Math.round(c1Start[0] + (c1End[0] - c1Start[0]) * ease);
      const g1 = Math.round(c1Start[1] + (c1End[1] - c1Start[1]) * ease);
      const b1 = Math.round(c1Start[2] + (c1End[2] - c1Start[2]) * ease);

      const r2 = Math.round(c2Start[0] + (c2End[0] - c2Start[0]) * ease);
      const g2 = Math.round(c2Start[1] + (c2End[1] - c2Start[1]) * ease);
      const b2 = Math.round(c2Start[2] + (c2End[2] - c2Start[2]) * ease);

      const next1 = `#${r1.toString(16).padStart(2, '0')}${g1.toString(16).padStart(2, '0')}${b1.toString(16).padStart(2, '0')}`;
      const next2 = `#${r2.toString(16).padStart(2, '0')}${g2.toString(16).padStart(2, '0')}${b2.toString(16).padStart(2, '0')}`;

      setBgColors([next1, next2]);

      if (step < totalSteps) {
        animId = requestAnimationFrame(animateTransition);
      }
    };

    animId = requestAnimationFrame(animateTransition);
    return () => cancelAnimationFrame(animId);
  }, [currentZone]);

  // Poderes
  const [powerMeter, setPowerMeter] = useState<number>(0);
  const [storedPowers, setStoredPowers] = useState<PowerType[]>([]);
  const [activePower, setActivePower] = useState<PowerType | null>(null);

  // Controles Globais
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [lightningTimeRemaining, setLightningTimeRemaining] = useState<number>(60);

  // Modais de UI
  const [showModes, setShowModes] = useState<boolean>(false);
  const [showShop, setShowShop] = useState<boolean>(false);
  const [showLeaderboard, setShowLeaderboard] = useState<boolean>(false);
  const [showAchievements, setShowAchievements] = useState<boolean>(false);

  // Calcular Semente Ativa determinística
  const activeSeed = useMemo(() => {
    if (currentMode === 'daily') return dailySeed;
    if (currentMode === 'challenge' && customChallenge) return customChallenge.seed;
    return `SESSION-${Date.now()}-${Math.random()}`;
  }, [currentMode, dailySeed, customChallenge]);

  // Alvo do amigo no modo desafio
  const friendTargetScore = useMemo(() => {
    if (currentMode === 'challenge' && customChallenge) return customChallenge.creatorScore;
    return null;
  }, [currentMode, customChallenge]);

  // Lidar com Parâmetros de URL para Desafio de Amigo
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const chalId = params.get('challenge');
    if (chalId) {
      getChallenge(chalId).then(data => {
        if (data) {
          setCustomChallenge(data);
          setCurrentMode('challenge');
        }
      });
    }
  }, []);

  // Monitorar Autenticação do Firebase
  useEffect(() => {
    const unsub = subscribeAuth(async (fbUser) => {
      setUser(fbUser);
      if (fbUser) {
        const prof = await getUserProfile(fbUser.uid, fbUser);
        setProfile(prof);
      } else {
        // Modo visitante anônimo mas funcional
        setProfile({
          uid: 'anon',
          displayName: 'Pilhador Anônimo',
          photoURL: '',
          coins: 50,
          highScoreClassic: 0,
          highScoreDaily: 0,
          dailyStreak: 1,
          lastPlayedDate: '',
          unlockedSkins: ['default', 'neon_cyan', 'cyber'],
          equippedSkin: 'default',
          unlockedTrails: ['spark'],
          equippedTrail: 'spark',
          achievements: []
        });
      }
    });
    return unsub;
  }, []);

  // Cronômetro do Modo Relâmpago (60s)
  useEffect(() => {
    if (gameState !== 'playing' || currentMode !== 'lightning' || isPaused) return;
    const interval = setInterval(() => {
      setLightningTimeRemaining(prev => {
        if (prev <= 1) {
          clearInterval(interval);
          handleGameOver(score, Math.floor(score / 3));
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [gameState, currentMode, isPaused, score]);

  // Ações de Login / Logout
  const handleLogin = async () => {
    try {
      const fbUser = await loginWithGoogle();
      const prof = await getUserProfile(fbUser.uid, fbUser);
      setProfile(prof);
    } catch {
      alert("❌ Falha no login com Google. Tente novamente mais tarde.");
    }
  };

  const handleLogout = async () => {
    await logoutUser();
    setUser(null);
  };

  // Áudio Mute
  const handleToggleMute = () => {
    const next = !isMuted;
    setIsMuted(next);
    sfx.setMuted(next);
  };

  // Iniciar Partida
  const handleStartGame = () => {
    setScore(0);
    setCombo(0);
    setIsFever(false);
    setPowerMeter(0);
    setStoredPowers([]);
    setActivePower(null);
    setIsPaused(false);
    setCoinsEarnedSession(0);
    if (currentMode === 'lightning') setLightningTimeRemaining(60);
    setGameState('playing');
  };

  // Atualização em Tempo Real vinda do Canvas
  const handleScoreUpdate = useCallback((newScore: number, newCombo: number, fever: boolean, zone: Zone) => {
    setScore(newScore);
    setCombo(newCombo);
    setIsFever(fever);
    setCurrentZone(zone);
  }, []);

  const handlePowerMeterAdd = useCallback((amt: number) => {
    setPowerMeter(prev => Math.min(100, prev + amt));
  }, []);

  const handleStorePower = useCallback((pow: PowerType) => {
    setStoredPowers(prev => prev.length < 2 ? [...prev, pow] : prev);
  }, []);

  const handleUsePower = (idx: number) => {
    if (activePower || storedPowers.length <= idx) return;
    const pow = storedPowers[idx];
    setActivePower(pow);
    setStoredPowers(prev => prev.filter((_, i) => i !== idx));
  };

  const handleConsumePower = useCallback((pow: PowerType) => {
    // Ação ao ser efetivamente gasto pelo motor
  }, []);

  // Game Over
  const handleGameOver = useCallback(async (finalScore: number, coinsEarned: number) => {
    setCoinsEarnedSession(coinsEarned);
    setGameState('gameover');

    if (!profile) return;

    const nextCoins = profile.coins + coinsEarned;
    const isClassicHighScore = currentMode === 'classic' && finalScore > profile.highScoreClassic;
    const isDailyHighScore = currentMode === 'daily' && finalScore > profile.highScoreDaily;

    const updatedProfile: Partial<UserProfile> = {
      coins: nextCoins
    };

    if (isClassicHighScore) updatedProfile.highScoreClassic = finalScore;
    if (isDailyHighScore) updatedProfile.highScoreDaily = finalScore;

    // Atualizar sequência diária (Streak) e bônus de 7 dias
    const todayStr = new Date().toISOString().split('T')[0];
    let streakBonusCoins = 0;

    if (profile.lastPlayedDate !== todayStr) {
      let nextStreak = profile.dailyStreak || 1;
      if (profile.lastPlayedDate) {
        const d1 = new Date(profile.lastPlayedDate + "T00:00:00Z");
        const d2 = new Date(todayStr + "T00:00:00Z");
        const diffDays = Math.round((d2.getTime() - d1.getTime()) / (1000 * 60 * 60 * 24));

        if (diffDays === 1) {
          nextStreak += 1;
        } else if (diffDays > 1) {
          nextStreak = 1;
        }
      } else {
        nextStreak = 1;
      }

      if (nextStreak > 0 && nextStreak % 7 === 0) {
        streakBonusCoins = 70; // Bônus especial de 7 dias!
      }

      updatedProfile.dailyStreak = nextStreak;
      updatedProfile.lastPlayedDate = todayStr;
    }

    // Verificar metas e conquistas
    const unlockedNow = new Set<string>(profile.achievements);
    let extraBonusCoins = 0;

    ACHIEVEMENTS.forEach(ach => {
      if (!unlockedNow.has(ach.id)) {
        const met = ach.condition({
          height: finalScore,
          combo,
          mode: currentMode,
          totalCoins: nextCoins,
          powersUsed: 0
        });
        if (met) {
          unlockedNow.add(ach.id);
          extraBonusCoins += ach.rewardCoins;
        }
      }
    });

    if (streakBonusCoins > 0) {
      extraBonusCoins += streakBonusCoins;
      setCoinsEarnedSession(coinsEarned + streakBonusCoins);
    }

    if (extraBonusCoins > 0) {
      updatedProfile.coins = nextCoins + extraBonusCoins;
      updatedProfile.achievements = Array.from(unlockedNow);
    }

    setProfile(prev => prev ? { ...prev, ...updatedProfile } : null);

    if (user && profile.uid !== 'anon') {
      await updateUserProfile(user.uid, updatedProfile);
      await submitScore({
        uid: user.uid,
        displayName: profile.displayName,
        photoURL: profile.photoURL,
        score: finalScore,
        mode: currentMode,
        seed: currentMode === 'daily' ? dailySeed : undefined
      });
    }
  }, [profile, currentMode, combo, user, dailySeed]);

  // Loja Cosmética
  const handleBuySkin = async (skinId: string, price: number) => {
    if (!profile || profile.coins < price) return;
    const nextCoins = profile.coins - price;
    const nextUnlocked = [...profile.unlockedSkins, skinId];
    
    setProfile({ ...profile, coins: nextCoins, unlockedSkins: nextUnlocked, equippedSkin: skinId });
    if (user && profile.uid !== 'anon') {
      await updateUserProfile(user.uid, { coins: nextCoins, unlockedSkins: nextUnlocked, equippedSkin: skinId });
    }
  };

  const handleEquipSkin = async (skinId: string) => {
    if (!profile) return;
    setProfile({ ...profile, equippedSkin: skinId });
    if (user && profile.uid !== 'anon') {
      await updateUserProfile(user.uid, { equippedSkin: skinId });
    }
  };

  const handleBuyTrail = async (trailId: string, price: number) => {
    if (!profile || profile.coins < price) return;
    const nextCoins = profile.coins - price;
    const nextUnlocked = [...profile.unlockedTrails, trailId];

    setProfile({ ...profile, coins: nextCoins, unlockedTrails: nextUnlocked, equippedTrail: trailId });
    if (user && profile.uid !== 'anon') {
      await updateUserProfile(user.uid, { coins: nextCoins, unlockedTrails: nextUnlocked, equippedTrail: trailId });
    }
  };

  const handleEquipTrail = async (trailId: string) => {
    if (!profile) return;
    setProfile({ ...profile, equippedTrail: trailId });
    if (user && profile.uid !== 'anon') {
      await updateUserProfile(user.uid, { equippedTrail: trailId });
    }
  };

  // Criar Desafio Viral para Amigo
  const handleCreateFriendChallenge = async () => {
    if (!profile) return;
    try {
      const chalId = await createChallenge({
        creatorUid: profile.uid,
        creatorName: profile.displayName,
        creatorScore: score,
        seed: activeSeed,
        mode: currentMode
      });
      const shareUrl = `${window.location.origin}${window.location.pathname}?challenge=${chalId}`;
      const msg = `🧱 Te desafiei no PILHA! Minha torre tem ${score} blocos 🔥\nDuvido você cruzar minha linha fantasma 😈\nJogue aqui direto: ${shareUrl}`;
      
      if (navigator.share) {
        navigator.share({ title: 'Desafio PILHA', text: msg, url: shareUrl }).catch(() => {});
      } else {
        navigator.clipboard.writeText(msg);
        alert('📋 Link de Desafio copiado p/ a área de transferência! Mande no WhatsApp pro amigo.');
      }
    } catch {
      alert('❌ Erro ao gerar link de desafio no Firestore.');
    }
  };

  return (
    <div
      className="w-full h-screen text-slate-200 flex flex-col overflow-hidden font-sans select-none transition-colors duration-300"
      style={{
        background: `linear-gradient(180deg, ${bgColors[0]}, ${bgColors[1]})`
      }}
    >
      
      {/* Barra de Topo Bento Grid */}
      <Header
        user={user}
        profile={profile}
        currentMode={currentMode}
        isMuted={isMuted}
        onToggleMute={handleToggleMute}
        onOpenShop={() => setShowShop(true)}
        onOpenLeaderboard={() => setShowLeaderboard(true)}
        onOpenModes={() => setShowModes(true)}
        onOpenAchievements={() => setShowAchievements(true)}
        onLogin={handleLogin}
        onLogout={handleLogout}
      />

      {/* Área Principal do Jogo */}
      <main className={`flex-1 relative w-full h-full overflow-hidden flex items-center justify-center ${comboMilestoneText ? 'animate-combo-pulse' : ''}`}>
        
        {/* Canvas Arcade Core */}
        <GameCanvas
          mode={currentMode}
          seed={activeSeed}
          equippedSkin={profile?.equippedSkin ?? 'default'}
          equippedTrail={profile?.equippedTrail ?? 'spark'}
          isPaused={isPaused || gameState !== 'playing'}
          activePower={activePower}
          onClearActivePower={() => setActivePower(null)}
          onScoreUpdate={handleScoreUpdate}
          onComboEvent={setComboMilestoneText}
          onZoneFlash={setZoneFlashText}
          onPowerMeterAdd={handlePowerMeterAdd}
          onStorePower={handleStorePower}
          onGameOver={handleGameOver}
          friendTargetScore={friendTargetScore}
          onConsumePower={handleConsumePower}
        />

        {/* Overlay HUD durante jogo */}
        {gameState === 'playing' && (
          <OverlayUI
            score={score}
            combo={combo}
            isFever={isFever}
            comboMilestoneText={comboMilestoneText}
            currentZone={currentZone}
            zoneFlashText={zoneFlashText}
            powerMeter={powerMeter}
            storedPowers={storedPowers}
            activePower={activePower}
            mode={currentMode}
            lightningTimeRemaining={lightningTimeRemaining}
            isPaused={isPaused}
            onTogglePause={() => setIsPaused(!isPaused)}
            onUsePower={handleUsePower}
            friendTargetScore={friendTargetScore}
          />
        )}

        {/* Menu Principal Home */}
        {gameState === 'menu' && (
          <HomeMenu
            profile={profile}
            currentMode={currentMode}
            onStartGame={handleStartGame}
            onSelectMode={() => setShowModes(true)}
            onOpenShop={() => setShowShop(true)}
            onOpenLeaderboard={() => setShowLeaderboard(true)}
            onOpenAchievements={() => setShowAchievements(true)}
            dailyStreak={profile?.dailyStreak ?? 1}
          />
        )}

        {/* Tela de Fim de Jogo */}
        {gameState === 'gameover' && (
          <GameOverModal
            score={score}
            highScore={currentMode === 'daily' ? (profile?.highScoreDaily ?? 0) : (profile?.highScoreClassic ?? 0)}
            coinsEarned={coinsEarnedSession}
            mode={currentMode}
            friendTargetScore={friendTargetScore}
            friendName={customChallenge?.creatorName ?? null}
            onRestart={handleStartGame}
            onOpenHome={() => setGameState('menu')}
            onCreateFriendChallenge={handleCreateFriendChallenge}
            dailySeed={currentMode === 'daily' ? dailySeed : undefined}
          />
        )}

      </main>

      {/* Modais flutuantes Bento Grid */}
      {showModes && (
        <ModesModal
          currentMode={currentMode}
          onSelectMode={(mode) => { setCurrentMode(mode); setCustomChallenge(null); }}
          onClose={() => setShowModes(false)}
          dailyStreak={profile?.dailyStreak ?? 1}
        />
      )}

      {showShop && (
        <ShopModal
          profile={profile}
          onBuySkin={handleBuySkin}
          onEquipSkin={handleEquipSkin}
          onBuyTrail={handleBuyTrail}
          onEquipTrail={handleEquipTrail}
          onClose={() => setShowShop(false)}
        />
      )}

      {showLeaderboard && (
        <LeaderboardModal
          onClose={() => setShowLeaderboard(false)}
          currentUserId={user?.uid}
        />
      )}

      {showAchievements && (
        <AchievementsModal
          profile={profile}
          onClose={() => setShowAchievements(false)}
        />
      )}

    </div>
  );
}
