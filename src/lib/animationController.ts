import gsap from 'gsap';

export const animationController = {
  // Animação de entrada suave do menu
  animateMenuEntrance: (containerElement: HTMLElement | null) => {
    if (!containerElement) return;
    gsap.fromTo(
      containerElement,
      { opacity: 0, scale: 0.95, y: 15 },
      { opacity: 1, scale: 1, y: 0, duration: 0.5, ease: 'back.out(1.4)' }
    );
  },

  // Tremor na tela (Screen Shake via CSS Transforms)
  triggerScreenShake: (element: HTMLElement | null, combo: number) => {
    if (!element) return;
    const intensity = Math.min(1.8, 1 + combo * 0.08);
    gsap.killTweensOf(element);
    gsap.fromTo(
      element,
      { x: 0, y: 0, rotation: 0 },
      {
        x: (Math.random() - 0.5) * 16 * intensity,
        y: (Math.random() - 0.5) * 16 * intensity,
        rotation: (Math.random() - 0.5) * 3 * intensity,
        duration: 0.08,
        yoyo: true,
        repeat: 3,
        ease: 'power2.inOut',
        onComplete: () => {
          gsap.to(element, { x: 0, y: 0, rotation: 0, duration: 0.15 });
        }
      }
    );
  },

  // Efeito de feedback de poder ativado na UI
  animatePowerActivation: (element: HTMLElement | null) => {
    if (!element) return;
    gsap.fromTo(
      element,
      { scale: 1.4, filter: 'brightness(2)' },
      { scale: 1, filter: 'brightness(1)', duration: 0.4, ease: 'elastic.out(1, 0.4)' }
    );
  },

  // Animação de acerto perfeito no bloco colocado
  animatePerfectPlacement: (mesh: any) => {
    if (!mesh || !mesh.scale) return;
    gsap.fromTo(
      mesh.scale,
      { x: 1.15, z: 1.15, y: 0.8 },
      { x: 1, z: 1, y: 1, duration: 0.35, ease: 'elastic.out(1.2, 0.5)' }
    );
  },

  // Movimento de câmera Three.js subindo com inércia e Dolly Zoom
  animateCameraClimb: (camera: any, targetY: number, currentBlockCount: number) => {
    if (!camera) return;
    // Dolly Zoom: conforme sobe, recua levemente a distância Z e ajusta FOV
    const targetZ = 12 + Math.min(18, currentBlockCount * 0.25);
    const targetFOV = 45 + Math.min(15, currentBlockCount * 0.3);

    gsap.to(camera.position, {
      y: targetY + 4,
      z: targetZ,
      duration: 0.6,
      ease: 'power2.out'
    });

    if (camera.fov !== undefined) {
      gsap.to(camera, {
        fov: targetFOV,
        duration: 0.6,
        ease: 'power2.out',
        onUpdate: () => {
          camera.updateProjectionMatrix();
        }
      });
    }
  }
};
