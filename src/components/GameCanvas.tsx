import React, { useRef, useEffect, useCallback } from 'react';
import { GameMode, Block, Particle, FloatingText, SpecialBlockType, PowerType, Zone } from '../types';
import { ZONES, SKINS, TRAILS } from '../lib/constants';
import { SeededPRNG } from '../lib/seed';
import { sfx } from '../lib/audio';
import { calculateLogarithmicSpeed, calculateLogarithmicPerfectWindow } from '../lib/difficulty';

interface FallingSlice {
  x: number;
  y: number;
  width: number;
  height: number;
  color: string;
  vx: number;
  vy: number;
  angle: number;
  va: number;
}

interface GameCanvasProps {
  mode: GameMode;
  seed: string;
  equippedSkin: string;
  equippedTrail: string;
  isPaused: boolean;
  activePower: PowerType | null;
  onClearActivePower: () => void;
  onScoreUpdate: (score: number, combo: number, isFever: boolean, zone: Zone) => void;
  onComboEvent: (text: string | null) => void;
  onZoneFlash: (zoneName: string | null) => void;
  onPowerMeterAdd: (amount: number) => void;
  onStorePower: (power: PowerType) => void;
  onGameOver: (finalScore: number, coinsEarned: number) => void;
  friendTargetScore: number | null;
  onConsumePower: (power: PowerType) => void;
}

export const GameCanvas: React.FC<GameCanvasProps> = ({
  mode,
  seed,
  equippedSkin,
  equippedTrail,
  isPaused,
  activePower,
  onClearActivePower,
  onScoreUpdate,
  onComboEvent,
  onZoneFlash,
  onPowerMeterAdd,
  onStorePower,
  onGameOver,
  friendTargetScore,
  onConsumePower
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Manteve referências mutáveis para o loop de 60fps sem disparar re-renders React
  const stateRef = useRef({
    score: 0,
    combo: 0,
    isFever: false,
    gameOver: false,
    blocks: [] as Block[],
    currentBlock: null as Block | null,
    fallingSlices: [] as FallingSlice[],
    particles: [] as Particle[],
    floatingTexts: [] as FloatingText[],
    cameraY: 0,
    targetCameraY: 0,
    shakeTimer: 0,
    placedCount: 0,
    zoneIndex: 0,
    prng: new SeededPRNG(seed),
    canvasWidth: 400,
    canvasHeight: 700,
    maxBlockWidth: 220,
    blockHeight: 34,
    slowDropsLeft: 0,
    freezeTimer: 0,
    doubleTimer: 0,
    powerMeter: 0
  });

  // Auxiliar para pegar cor da skin
  const getSkinConfig = useCallback(() => {
    return SKINS.find(s => s.id === equippedSkin) || SKINS[0];
  }, [equippedSkin]);

  // Auxiliar para pegar config do rastro
  const getTrailConfig = useCallback(() => {
    return TRAILS.find(t => t.id === equippedTrail) || TRAILS[0];
  }, [equippedTrail]);

  // Spawnar novo bloco em movimento
  const spawnNextBlock = useCallback(() => {
    const s = stateRef.current;
    const topBlock = s.blocks[s.blocks.length - 1];
    if (!topBlock) return;

    const nextPlacedCount = s.placedCount + 1;
    const newZoneIdx = Math.floor(nextPlacedCount / 10) % ZONES.length;

    // Se mudou de zona
    if (newZoneIdx !== s.zoneIndex && nextPlacedCount > 1) {
      s.zoneIndex = newZoneIdx;
      onZoneFlash(ZONES[newZoneIdx].name);
      sfx.playGoldOrMilestone();
      setTimeout(() => onZoneFlash(null), 2000);
    }

    const currentZone = ZONES[s.zoneIndex];

    // Escolher tipo especial determinístico
    let special: SpecialBlockType = 'normal';
    const roll = s.prng.next();
    if (s.zoneIndex >= 3) {
      if (roll < 0.08) special = 'dourado';
      else if (roll < 0.14) special = 'gelo';
      else if (roll < 0.19) special = 'elastico';
      else if (roll < 0.24) special = 'bomba';
      else if (roll < 0.28) special = 'fantasma';
      else if (roll < 0.31) special = 'mini';
    } else if (s.zoneIndex >= 1) {
      if (roll < 0.08) special = 'dourado';
    }

    let width = topBlock.width;
    if (special === 'mini') {
      width = Math.max(40, topBlock.width * 0.45);
    }

    // Velocidade (escalonamento logarítmico suave)
    let baseSpeed = calculateLogarithmicSpeed(s.score, s.placedCount, currentZone.speedBonus);
    if (special === 'gelo') baseSpeed *= 1.35;

    // Começar da esquerda ou direita alternado
    const startLeft = nextPlacedCount % 2 === 0;
    const initialX = startLeft ? 10 : s.canvasWidth - width - 10;
    const vx = startLeft ? baseSpeed : -baseSpeed;

    s.currentBlock = {
      x: initialX,
      y: topBlock.y - s.blockHeight,
      width,
      height: s.blockHeight,
      color: special === 'dourado' ? '#FFD700' : special === 'gelo' ? '#A0EEEE' : special === 'bomba' ? '#FF3333' : special === 'elastico' ? '#FF8833' : getSkinConfig().color,
      special,
      vx,
      oscillationAngle: currentZone.hasOscillation ? s.prng.next() * Math.PI * 2 : undefined,
      isPlaced: false,
      alpha: special === 'fantasma' ? 0.3 : 1
    };
  }, [getSkinConfig, onZoneFlash]);

  // Inicializar Partida
  const initGame = useCallback(() => {
    const s = stateRef.current;
    s.score = 0;
    s.combo = 0;
    s.isFever = false;
    s.gameOver = false;
    s.placedCount = 0;
    s.zoneIndex = 0;
    s.cameraY = 0;
    s.targetCameraY = 0;
    s.fallingSlices = [];
    s.particles = [];
    s.floatingTexts = [];
    s.slowDropsLeft = 0;
    s.freezeTimer = 0;
    s.doubleTimer = 0;
    s.powerMeter = 0;
    s.prng = new SeededPRNG(seed);

    const baseWidth = Math.min(s.maxBlockWidth, s.canvasWidth * 0.65);
    const baseX = (s.canvasWidth - baseWidth) / 2;
    const baseY = s.canvasHeight - 120;

    // Bloco fundação
    const baseBlock: Block = {
      x: baseX,
      y: baseY,
      width: baseWidth,
      height: s.blockHeight,
      color: getSkinConfig().color,
      special: 'normal',
      vx: 0,
      isPlaced: true
    };

    s.blocks = [baseBlock];
    spawnNextBlock();
    onScoreUpdate(0, 0, false, ZONES[0]);
  }, [seed, getSkinConfig, spawnNextBlock, onScoreUpdate]);

  // Efeito ao trocar Semente (Reinício)
  useEffect(() => {
    initGame();
  }, [seed, initGame]);

  // Monitorar redimensionamento
  useEffect(() => {
    const handleResize = () => {
      if (canvasRef.current && canvasRef.current.parentElement) {
        const rect = canvasRef.current.parentElement.getBoundingClientRect();
        canvasRef.current.width = rect.width;
        canvasRef.current.height = rect.height;
        stateRef.current.canvasWidth = rect.width;
        stateRef.current.canvasHeight = rect.height;
        stateRef.current.maxBlockWidth = Math.min(240, rect.width * 0.7);
      }
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Lidar com Poder Ativado pela UI
  useEffect(() => {
    if (!activePower) return;
    const s = stateRef.current;
    sfx.playPowerup();

    if (activePower === 'slow') {
      s.slowDropsLeft = 3;
    } else if (activePower === 'freeze') {
      s.freezeTimer = 90; // ~1.5s
    } else if (activePower === 'double') {
      s.doubleTimer = 600; // 10s
    } else if (activePower === 'widen') {
      const top = s.blocks[s.blocks.length - 1];
      if (top && s.currentBlock) {
        const extra = 40;
        top.width = Math.min(s.canvasWidth * 0.85, top.width + extra);
        top.x = Math.max(10, Math.min(s.canvasWidth - top.width - 10, top.x - extra / 2));
        s.currentBlock.width = Math.min(top.width, s.currentBlock.width + extra);
      }
      onConsumePower('widen');
      onClearActivePower();
    }

    // slow, freeze e double são limpos no drop ou tempo
  }, [activePower, onConsumePower, onClearActivePower]);

  // Criar Partículas
  const spawnParticles = (x: number, y: number, color: string, count: number) => {
    const s = stateRef.current;
    const trail = getTrailConfig();
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 6 + 2;
      s.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 2,
        size: Math.random() * 6 + 3,
        color: trail.color || color,
        life: 0,
        maxLife: Math.random() * 25 + 15,
        type: trail.type === 'star' ? 'star' : trail.type === 'smoke' ? 'smoke' : 'spark'
      });
    }
  };

  // Criar Texto Flutuante
  const spawnText = (text: string, x: number, y: number, color: string, size = 20) => {
    stateRef.current.floatingTexts.push({
      id: Math.random().toString(),
      text,
      x,
      y,
      color,
      size,
      life: 45
    });
  };

  // Ação de Soltar Bloco (Drop)
  const handleDrop = useCallback(() => {
    const s = stateRef.current;
    if (s.gameOver || !s.currentBlock || isPaused) return;

    const curr = s.currentBlock;
    const top = s.blocks[s.blocks.length - 1];
    if (!top) return;

    // Se freeze ativo, limpa
    if (s.freezeTimer > 0) {
      s.freezeTimer = 0;
      onConsumePower('freeze');
      onClearActivePower();
    }

    // Se slow ativo, gasta 1
    if (s.slowDropsLeft > 0) {
      s.slowDropsLeft--;
      if (s.slowDropsLeft <= 0 && activePower === 'slow') {
        onConsumePower('slow');
        onClearActivePower();
      }
    }

    let diff = Math.abs(curr.x - top.x);
    let perfectWindow = calculateLogarithmicPerfectWindow(s.score, s.placedCount);

    // Se Ímã ativo
    if (activePower === 'magnet') {
      diff = 0;
      onConsumePower('magnet');
      onClearActivePower();
    }

    const isDouble = s.doubleTimer > 0;

    // ENCAIXE PERFEITO
    if (diff <= perfectWindow) {
      curr.x = top.x; // Snap magnético no timing
      s.combo++;

      // Gritos de combo
      if (s.combo === 3) { onComboEvent("MANDOU BEM"); sfx.playComboMilestone(); }
      else if (s.combo === 5) { onComboEvent("INSANO 🔥"); sfx.playComboMilestone(); s.isFever = true; sfx.startFeverLoop(); }
      else if (s.combo === 8) { onComboEvent("MONSTRO 🔥"); sfx.playComboMilestone(); }
      else if (s.combo === 12) { onComboEvent("LENDÁRIO 👑"); sfx.playComboMilestone(); }
      else if (s.combo === 20) { onComboEvent("DEUS DO PILHA 👑"); sfx.playComboMilestone(); }
      setTimeout(() => onComboEvent(null), 1400);

      // Pontuação
      let pts = s.isFever ? (1 + s.combo) * 2 : (1 + s.combo);
      if (curr.special === 'dourado') pts += 5;
      if (curr.special === 'mini') s.combo += 3;
      if (isDouble) pts *= 2;

      s.score += pts;
      s.placedCount++;

      // Regen de largura no perfeito
      if (mode !== 'survival') {
        const regen = curr.special === 'dourado' ? s.maxBlockWidth : 6;
        curr.width = Math.min(s.maxBlockWidth, curr.width + regen);
      }

      // Encher barra de poder (+25%)
      s.powerMeter += 25;
      onPowerMeterAdd(25);
      if (s.powerMeter >= 100) {
        s.powerMeter = 0;
        const allPowers: PowerType[] = ['slow', 'magnet', 'widen', 'shield', 'double', 'freeze'];
        const randomPow = s.prng.pick(allPowers);
        onStorePower(randomPow);
        spawnText("PODER GANHO!", curr.x + curr.width / 2, curr.y, '#FF00AA', 24);
      }

      // Marcos comemorados (25, 50, 100)
      if (s.placedCount === 25 || s.placedCount === 50 || s.placedCount === 100) {
        spawnText(`${s.placedCount}! MITO 👑`, curr.x + curr.width / 2, curr.y - 20, '#FFD700', 32);
        s.shakeTimer = 18;
        sfx.playGoldOrMilestone();
      } else {
        spawnText(`+${pts} PERFEITO!`, curr.x + curr.width / 2, curr.y, '#00F0FF', 22);
        s.shakeTimer = 8;
        sfx.playPerfect(s.combo);
      }

      spawnParticles(curr.x + curr.width / 2, curr.y + curr.height, '#00F0FF', 25);
      curr.isPlaced = true;
      s.blocks.push(curr);
      spawnNextBlock();
      onScoreUpdate(s.score, s.combo, s.isFever, ZONES[s.zoneIndex]);

    } else {
      // ENCAIXE FATIADO OU ERRO FATAL
      s.combo = 0;
      if (s.isFever) {
        s.isFever = false;
        sfx.stopFeverLoop();
      }

      const overlapStart = Math.max(curr.x, top.x);
      const overlapEnd = Math.min(curr.x + curr.width, top.x + top.width);
      let overlapWidth = overlapEnd - overlapStart;

      // ERRO FATAL (ZERO OVERLAP)
      if (overlapWidth <= 0) {
        if (activePower === 'shield') {
          // Escudo salva a vida!
          overlapWidth = Math.max(40, top.width * 0.6);
          curr.x = top.x + (top.width - overlapWidth) / 2;
          curr.width = overlapWidth;
          spawnText("ESCUDO ATIVADO! 🛡️", curr.x + curr.width / 2, curr.y, '#FFAA00', 26);
          sfx.playPowerup();
          s.shakeTimer = 15;
          onConsumePower('shield');
          onClearActivePower();

          curr.isPlaced = true;
          s.blocks.push(curr);
          s.placedCount++;
          s.score += isDouble ? 2 : 1;
          spawnNextBlock();
          onScoreUpdate(s.score, 0, false, ZONES[s.zoneIndex]);
        } else {
          // GAME OVER REAL!
          s.gameOver = true;
          s.shakeTimer = 25;
          sfx.playGameOver();

          // Criar pedaço caindo da torre inteira do bloco que errou
          s.fallingSlices.push({
            x: curr.x,
            y: curr.y,
            width: curr.width,
            height: curr.height,
            color: curr.color,
            vx: curr.vx > 0 ? 3 : -3,
            vy: -4,
            angle: 0,
            va: curr.vx > 0 ? 0.08 : -0.08
          });

          const coinsEarned = Math.floor(s.score / 3);
          onGameOver(s.score, coinsEarned);
        }
        return;
      }

      // ENCAIXE NORMAL COM FATIADA
      let pts = isDouble ? 2 : 1;

      // Bloco Bomba explode se não for perfeito!
      if (curr.special === 'bomba') {
        const bombDmg = 30;
        overlapWidth = Math.max(30, overlapWidth - bombDmg);
        s.shakeTimer = 20;
        sfx.playBomb();
        spawnText("💥 BOMBA -30px!", curr.x + overlapWidth / 2, curr.y, '#FF2222', 24);
        spawnParticles(curr.x + overlapWidth / 2, curr.y, '#FF2222', 30);
      } else if (curr.special === 'elastico') {
        overlapWidth = Math.min(s.maxBlockWidth, overlapWidth + 10);
        spawnText("QUICOU +10px!", curr.x + overlapWidth / 2, curr.y, '#FF8833', 20);
      } else {
        spawnText(`+${pts}`, overlapStart + overlapWidth / 2, curr.y, '#FFFFFF', 18);
        sfx.playSlice();
      }

      // Criar pedaço fatiado caindo
      if (curr.x < top.x) {
        // Excesso na esquerda
        s.fallingSlices.push({
          x: curr.x,
          y: curr.y,
          width: top.x - curr.x,
          height: curr.height,
          color: curr.color,
          vx: -3,
          vy: -2,
          angle: 0,
          va: -0.06
        });
      } else {
        // Excesso na direita
        s.fallingSlices.push({
          x: overlapEnd,
          y: curr.y,
          width: (curr.x + curr.width) - overlapEnd,
          height: curr.height,
          color: curr.color,
          vx: 3,
          vy: -2,
          angle: 0,
          va: 0.06
        });
      }

      curr.x = overlapStart;
      curr.width = overlapWidth;
      curr.isPlaced = true;
      s.score += pts;
      s.placedCount++;
      s.blocks.push(curr);
      spawnNextBlock();
      onScoreUpdate(s.score, 0, false, ZONES[s.zoneIndex]);
    }
  }, [isPaused, activePower, mode, onComboEvent, onPowerMeterAdd, onStorePower, onScoreUpdate, onConsumePower, onClearActivePower, onGameOver, spawnNextBlock]);

  // Controles de Toque e Teclado
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.code === 'ArrowDown' || e.code === 'Enter') {
        e.preventDefault();
        handleDrop();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleDrop]);

  // Loop de Animação 60 FPS
  useEffect(() => {
    let animId: number;

    const renderLoop = () => {
      const s = stateRef.current;
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const currentZone = ZONES[s.zoneIndex] || ZONES[0];

      // 1. Atualizar Física do Bloco em Movimento
      if (!isPaused && !s.gameOver && s.currentBlock) {
        const curr = s.currentBlock;
        
        // Se congela no ar
        if (s.freezeTimer > 0) {
          s.freezeTimer--;
          if (s.freezeTimer <= 0 && activePower === 'freeze') {
            onConsumePower('freeze');
            onClearActivePower();
          }
        } else {
          let speedMult = 1;
          if (s.slowDropsLeft > 0) speedMult = 0.35; // Câmera lenta!

          curr.x += curr.vx * speedMult;

          // Bater nas paredes
          if (curr.x <= 10) {
            curr.x = 10;
            curr.vx = -curr.vx;
          } else if (curr.x + curr.width >= s.canvasWidth - 10) {
            curr.x = s.canvasWidth - curr.width - 10;
            curr.vx = -curr.vx;
          }

          // Oscilação vertical em zonas avançadas
          if (curr.oscillationAngle !== undefined) {
            curr.oscillationAngle += 0.05 * speedMult;
            const top = s.blocks[s.blocks.length - 1];
            if (top) {
              curr.y = top.y - s.blockHeight + Math.sin(curr.oscillationAngle) * 6;
            }
          }

          // Pisca fantasma
          if (curr.special === 'fantasma') {
            curr.alpha = 0.25 + (Math.sin(Date.now() * 0.008) + 1) * 0.35;
          }
        }

        // Dobrão cronômetro
        if (s.doubleTimer > 0) {
          s.doubleTimer--;
          if (s.doubleTimer <= 0 && activePower === 'double') {
            onConsumePower('double');
            onClearActivePower();
          }
        }
      }

      // 2. Atualizar Câmera e Tremida (Screen Shake)
      const targetBlockIdx = Math.max(0, s.blocks.length - 4);
      s.targetCameraY = targetBlockIdx * s.blockHeight;
      s.cameraY += (s.targetCameraY - s.cameraY) * 0.1;

      let shakeX = 0;
      let shakeY = 0;
      if (s.shakeTimer > 0) {
        s.shakeTimer--;
        shakeX = (Math.random() * 8 - 4) * (s.shakeTimer / 25);
        shakeY = (Math.random() * 8 - 4) * (s.shakeTimer / 25);
      }

      // 3. Limpar Canvas para revelar o fundo dinâmico interpolado do React App
      ctx.clearRect(0, 0, s.canvasWidth, s.canvasHeight);

      // Grade sutil de fundo estilo Bento Grid
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.03)';
      ctx.lineWidth = 1;
      const gridSize = 40;
      for (let x = 0; x < s.canvasWidth; x += gridSize) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, s.canvasHeight); ctx.stroke();
      }
      for (let y = (s.cameraY % gridSize); y < s.canvasHeight; y += gridSize) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(s.canvasWidth, y); ctx.stroke();
      }

      ctx.save();
      ctx.translate(shakeX, shakeY + s.cameraY);

      // Linha Alvo do Amigo
      if (friendTargetScore && friendTargetScore > 0) {
        const friendY = s.canvasHeight - 120 - friendTargetScore * s.blockHeight;
        ctx.strokeStyle = '#FF00AA';
        ctx.lineWidth = 2;
        ctx.setLineDash([8, 4]);
        ctx.beginPath();
        ctx.moveTo(0, friendY);
        ctx.lineTo(s.canvasWidth, friendY);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = '#FF00AA';
        ctx.font = 'bold 11px monospace';
        ctx.fillText(`🎯 RECORDE DO AMIGO (${friendTargetScore})`, 15, friendY - 6);
      }

      // 4. Renderizar Blocos Empilhados
      s.blocks.forEach((b, idx) => {
        // Otimização culling
        if (b.y + s.cameraY > s.canvasHeight + 50 || b.y + s.cameraY < -100) return;

        ctx.fillStyle = b.color;
        
        // Efeito de brilho neon na torre colocada
        if (s.isFever) {
          ctx.shadowColor = '#FFB400';
          ctx.shadowBlur = 12;
        } else {
          ctx.shadowColor = 'rgba(0,0,0,0.5)';
          ctx.shadowBlur = 6;
        }

        // Desenhar tijolo com cantos arredondados Bento Grid
        ctx.beginPath();
        ctx.roundRect(b.x, b.y, b.width, b.height - 2, 6);
        ctx.fill();

        ctx.shadowBlur = 0; // reset

        // Borda reflexo superior
        ctx.fillStyle = 'rgba(255,255,255,0.25)';
        ctx.fillRect(b.x + 4, b.y + 2, b.width - 8, 3);

        // Ícone se for especial na torre
        if (b.special === 'dourado') {
          ctx.fillStyle = '#000'; ctx.font = '14px sans-serif'; ctx.fillText('👑', b.x + b.width/2 - 7, b.y + 21);
        } else if (b.special === 'gelo') {
          ctx.fillStyle = '#000'; ctx.font = '14px sans-serif'; ctx.fillText('❄️', b.x + b.width/2 - 7, b.y + 21);
        }
      });

      // 5. Renderizar Bloco Atual em Movimento
      if (s.currentBlock) {
        const cb = s.currentBlock;
        ctx.save();
        ctx.globalAlpha = cb.alpha ?? 1;

        // Rastro fantasma visual
        if (Math.abs(cb.vx) > 3) {
          ctx.fillStyle = cb.color;
          ctx.globalAlpha = 0.15;
          ctx.fillRect(cb.x - cb.vx * 2, cb.y, cb.width, cb.height - 2);
          ctx.globalAlpha = cb.alpha ?? 1;
        }

        ctx.fillStyle = cb.color;
        ctx.shadowColor = cb.color;
        ctx.shadowBlur = 15;
        ctx.beginPath();
        ctx.roundRect(cb.x, cb.y, cb.width, cb.height - 2, 6);
        ctx.fill();
        ctx.shadowBlur = 0;

        // Borda de reflexo
        ctx.fillStyle = 'rgba(255,255,255,0.35)';
        ctx.fillRect(cb.x + 4, cb.y + 2, cb.width - 8, 4);

        if (cb.special === 'bomba') {
          ctx.font = '16px sans-serif'; ctx.fillText('💣', cb.x + cb.width/2 - 8, cb.y + 22);
        } else if (cb.special === 'dourado') {
          ctx.font = '16px sans-serif'; ctx.fillText('👑', cb.x + cb.width/2 - 8, cb.y + 22);
        } else if (cb.special === 'gelo') {
          ctx.font = '16px sans-serif'; ctx.fillText('❄️', cb.x + cb.width/2 - 8, cb.y + 22);
        }

        ctx.restore();
      }

      // 6. Atualizar e Renderizar Pedaços Fatiados Caindo
      for (let i = s.fallingSlices.length - 1; i >= 0; i--) {
        const fs = s.fallingSlices[i];
        if (!isPaused) {
          fs.x += fs.vx;
          fs.y += fs.vy;
          fs.vy += 0.5; // gravidade
          fs.angle += fs.va;
        }

        ctx.save();
        ctx.translate(fs.x + fs.width / 2, fs.y + fs.height / 2);
        ctx.rotate(fs.angle);
        ctx.fillStyle = fs.color;
        ctx.fillRect(-fs.width / 2, -fs.height / 2, fs.width, fs.height);
        ctx.restore();

        // Remove se saiu da tela
        if (fs.y + s.cameraY > s.canvasHeight + 200) {
          s.fallingSlices.splice(i, 1);
        }
      }

      // 7. Atualizar e Renderizar Partículas
      for (let i = s.particles.length - 1; i >= 0; i--) {
        const p = s.particles[i];
        if (!isPaused) {
          p.x += p.vx;
          p.y += p.vy;
          p.vy += 0.2;
          p.life++;
        }

        ctx.fillStyle = p.color;
        ctx.globalAlpha = Math.max(0, 1 - (p.life / p.maxLife));
        ctx.beginPath();
        if (p.type === 'star') {
          ctx.arc(p.x, p.y, p.size * (1 - p.life/p.maxLife), 0, Math.PI * 2);
        } else {
          ctx.fillRect(p.x, p.y, p.size, p.size);
        }
        ctx.fill();

        if (p.life >= p.maxLife) {
          s.particles.splice(i, 1);
        }
      }
      ctx.globalAlpha = 1;

      // 8. Textos Flutuantes
      for (let i = s.floatingTexts.length - 1; i >= 0; i--) {
        const ft = s.floatingTexts[i];
        if (!isPaused) {
          ft.y -= 1.5;
          ft.life--;
        }

        ctx.fillStyle = ft.color;
        ctx.globalAlpha = Math.max(0, ft.life / 45);
        ctx.font = `900 italic ${ft.size}px sans-serif`;
        ctx.textAlign = 'center';
        ctx.shadowColor = 'rgba(0,0,0,0.8)';
        ctx.shadowBlur = 4;
        ctx.fillText(ft.text, ft.x, ft.y);

        if (ft.life <= 0) {
          s.floatingTexts.splice(i, 1);
        }
      }
      ctx.globalAlpha = 1;
      ctx.shadowBlur = 0;

      ctx.restore(); // Restaura câmera translation

      animId = requestAnimationFrame(renderLoop);
    };

    animId = requestAnimationFrame(renderLoop);
    return () => cancelAnimationFrame(animId);
  }, [isPaused, activePower, friendTargetScore, onConsumePower, onClearActivePower]);

  return (
    <div className="w-full h-full relative overflow-hidden bg-transparent flex items-center justify-center cursor-pointer select-none" onPointerDown={handleDrop}>
      <canvas
        ref={canvasRef}
        className="w-full h-full block touch-manipulation"
      />
    </div>
  );
};
