import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AudioContext as GameAudioContext } from './audioContextInstance.js';


const STORAGE_PREFS_KEY = 'httpquest_audio_prefs_v1';

const SOUND_FILES = {
  musica: '/sounds/musica.mp3',
  compra: '/sounds/compra.mp3',
  venda: '/sounds/venda.mp3',
  cassino: '/sounds/cassino.mp3',
  batalha: '/sounds/batalha.mp3',
  jumpscare: '/sounds/jumpscare.mp3',
};


function lerPreferenciasIniciais() {
  try {
    const salvo = localStorage.getItem(STORAGE_PREFS_KEY);
    if (!salvo) return { volume: 0.5, muted: false };
    const parsed = JSON.parse(salvo);
    return {
      volume:
        typeof parsed.volume === 'number'
          ? Math.min(1, Math.max(0, parsed.volume))
          : 0.5,
      muted: Boolean(parsed.muted),
    };
  } catch {
    return { volume: 0.5, muted: false };
  }
}

export function AudioProvider({ children }) {
  const [preferencias, setPreferencias] = useState(lerPreferenciasIniciais);
  const [musicaTocando, setMusicaTocando] = useState(false);
  const bgmRef = useRef(null);

  const volumeEfetivo = preferencias.muted ? 0 : preferencias.volume;

useEffect(() => {
    try {
      localStorage.setItem(STORAGE_PREFS_KEY, JSON.stringify(preferencias));
    } catch {

    }
  }, [preferencias]) ;


useEffect(() => {
    if (bgmRef.current) {
      bgmRef.current.volume = volumeEfetivo;
      bgmRef.current.muted = preferencias.muted;
    }
  }, [volumeEfetivo, preferencias.muted]);

useEffect(() => {
    return () => {
      if (bgmRef.current) {
        bgmRef.current.pause();
        bgmRef.current = null;
      }
    };
  }, []);

const setVolume = useCallback((novoVolume) => {
  const ajustado = Math.min(1, Math.max(0, Number(novoVolume)));
    setPreferencias((prev) => ({
      ...prev,
      volume: Number.isNaN(ajustado) ? prev.volume : ajustado,
      ...(ajustado > 0 && prev.muted ? { muted: false } : {}),
    }));
}, []);

const toggleMute = useCallback(() => {
    setPreferencias((prev) => ({ ...prev, muted: !prev.muted }));
 }, []);

const startMusic = useCallback(async () => {
    if (!bgmRef.current) {
      const audio = new Audio(SOUND_FILES.musica);
      audio.loop = true;
      bgmRef.current = audio;
 }

bgmRef.current.volume = volumeEfetivo;
bgmRef.current.muted = preferencias.muted;

  try {
      await bgmRef.current.play();
      setMusicaTocando(true);
     }catch {
      setMusicaTocando(false);
     }
 }, [volumeEfetivo, preferencias.muted]);


 const stopMusic = useCallback(() => {
   if (bgmRef.current) {
      bgmRef.current.pause();
      bgmRef.current.currentTime = 0;
    }
    setMusicaTocando(false);
 }, []);


const playSfx = useCallback(
  (tipo) => {
    if (preferencias.muted || volumeEfetivo <= 0) return;

   const caminho = SOUND_FILES[tipo];
      if (!caminho) return;

      try {
        const efeito = new Audio(caminho);
        efeito.volume = volumeEfetivo;
        efeito.play().catch(() => {});
      } catch {
        
      }
    },
    [preferencias.muted, volumeEfetivo],
  );


 const valor = useMemo(
    () => ({
      volume: preferencias.volume,
      muted: preferencias.muted,
      musicaTocando,
      setVolume,
      toggleMute,
      startMusic,
      stopMusic,
      playSfx,
    }),
    [
      preferencias.volume,
      preferencias.muted,
      musicaTocando,
      setVolume,
      toggleMute,
      startMusic,
      stopMusic,
      playSfx,
    ],
  );

 return (
    <GameAudioContext.Provider value={valor}>
      {children}
    </GameAudioContext.Provider>
  );
}