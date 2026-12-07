import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AudioContext as GameAudioContext } from './audioContextInstance.js';


const STORAGE_PREFS_KEY = 'httpquest_audio_prefs_v1';

const MUSIC_FILES = {
  padrao: '/sounds/musica.mp3',
  batalha: '/sounds/batalha.mp3',
  cassino: '/sounds/musica_cassino.mp3',
};

const SOUND_FILES = {
  musica: '/sounds/musica.mp3',
  compra: '/sounds/compra.mp3',
  venda: '/sounds/venda.mp3',
  cassino: '/sounds/cassino.mp3',
  batalha: '/sounds/batalha.mp3',
  jumpscare: '/sounds/jumpscare.mp3',
  dano: '/sounds/dano.mp3',
  acerto: '/sounds/acerto.mp3',
  morte: '/sounds/morte.mp3',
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

function tocarFallbackSintetico(tipo, volumeEfetivo) {
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx || volumeEfetivo <= 0) return;

  try {
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const agora = ctx.currentTime;

    osc.connect(gain);
    gain.connect(ctx.destination);

    if (tipo === 'compra') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(523.25, agora);
      osc.frequency.setValueAtTime(659.25, agora + 0.08);
      gain.gain.setValueAtTime(volumeEfetivo * 0.25, agora);
      gain.gain.exponentialRampToValueAtTime(0.001, agora + 0.22);
      osc.start(agora);
      osc.stop(agora + 0.23);
    } else if (tipo === 'venda') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(659.25, agora);
      osc.frequency.setValueAtTime(783.99, agora + 0.07);
      gain.gain.setValueAtTime(volumeEfetivo * 0.22, agora);
      gain.gain.exponentialRampToValueAtTime(0.001, agora + 0.2);
      osc.start(agora);
      osc.stop(agora + 0.21);
    } else if (tipo === 'cassino') {
      osc.type = 'square';
      osc.frequency.setValueAtTime(340, agora);
      osc.frequency.linearRampToValueAtTime(680, agora + 0.25);
      gain.gain.setValueAtTime(volumeEfetivo * 0.15, agora);
      gain.gain.exponentialRampToValueAtTime(0.001, agora + 0.28);
      osc.start(agora);
      osc.stop(agora + 0.3);
    } else if (tipo === 'batalha') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(190, agora);
      osc.frequency.exponentialRampToValueAtTime(95, agora + 0.18);
      gain.gain.setValueAtTime(volumeEfetivo * 0.22, agora);
      gain.gain.exponentialRampToValueAtTime(0.001, agora + 0.2);
      osc.start(agora);
      osc.stop(agora + 0.21);
    } else if (tipo === 'dano') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(280, agora);
      osc.frequency.exponentialRampToValueAtTime(110, agora + 0.18);
      gain.gain.setValueAtTime(volumeEfetivo * 0.3, agora);
      gain.gain.exponentialRampToValueAtTime(0.001, agora + 0.2);
      osc.start(agora);
      osc.stop(agora + 0.21);
    } else if (tipo === 'acerto') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(523.25, agora);
      osc.frequency.setValueAtTime(783.99, agora + 0.08);
      gain.gain.setValueAtTime(volumeEfetivo * 0.22, agora);
      gain.gain.exponentialRampToValueAtTime(0.001, agora + 0.22);
      osc.start(agora);
      osc.stop(agora + 0.23);
    } else if (tipo === 'morte') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(220, agora);
      osc.frequency.linearRampToValueAtTime(140, agora + 0.2);
      osc.frequency.linearRampToValueAtTime(70, agora + 0.55);
      gain.gain.setValueAtTime(volumeEfetivo * 0.28, agora);
      gain.gain.exponentialRampToValueAtTime(0.001, agora + 0.6);
      osc.start(agora);
      osc.stop(agora + 0.62);
    } else if (tipo === 'jumpscare') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(160, agora);
      osc.frequency.linearRampToValueAtTime(860, agora + 0.12);
      osc.frequency.linearRampToValueAtTime(120, agora + 0.42);
      gain.gain.setValueAtTime(volumeEfetivo * 0.38, agora);
      gain.gain.exponentialRampToValueAtTime(0.001, agora + 0.45);
      osc.start(agora);
      osc.stop(agora + 0.46);
    } else {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(440, agora);
      gain.gain.setValueAtTime(volumeEfetivo * 0.2, agora);
      gain.gain.exponentialRampToValueAtTime(0.001, agora + 0.15);
      osc.start(agora);
      osc.stop(agora + 0.16);
    }

    osc.onended = () => {
      ctx.close().catch(() => { });
    };
  } catch {
        return;
  }
}
export function AudioProvider({ children }) {
  const [preferencias, setPreferencias] = useState(lerPreferenciasIniciais);
  const [musicaTocando, setMusicaTocando] = useState(false);
  const bgmRef = useRef(null);
  const faixaAtualRef = useRef('padrao');
  const musicaTocandoRef = useRef(false);

  const volumeEfetivo = preferencias.muted ? 0 : preferencias.volume;
  const volumeRef = useRef(volumeEfetivo);
  const mutedRef = useRef(preferencias.muted);

  useEffect(() => {
    volumeRef.current = volumeEfetivo;
    mutedRef.current = preferencias.muted;
  }, [volumeEfetivo, preferencias.muted]);

  useEffect(() => {
    musicaTocandoRef.current = musicaTocando;
  }, [musicaTocando]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_PREFS_KEY, JSON.stringify(preferencias));
    } catch {
       return;
    }
  }, [preferencias]);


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

  const criarAudioMusica = useCallback((faixa) => {
    const chave = MUSIC_FILES[faixa] ? faixa : 'padrao';
    const audio = new Audio(MUSIC_FILES[chave]);
    audio.loop = true;
    audio.volume = volumeRef.current;
    audio.muted = mutedRef.current;

    if (chave !== 'padrao') {
      audio.addEventListener(
        'error',
        () => {
          audio.src = MUSIC_FILES.padrao;
          audio.load();
          if (musicaTocandoRef.current) {
            audio.play().catch(() => {});
          }
        },
        { once: true },
      );
    }

    return audio;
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

  const startMusic = useCallback(async (faixaOpcional) => {
    const faixaDesejada = faixaOpcional && MUSIC_FILES[faixaOpcional]
      ? faixaOpcional
      : faixaAtualRef.current;

    if (!bgmRef.current || faixaDesejada !== faixaAtualRef.current) {
      if (bgmRef.current) {
        bgmRef.current.pause();
      }
      faixaAtualRef.current = faixaDesejada;
      bgmRef.current = criarAudioMusica(faixaDesejada);
    }

    bgmRef.current.volume = volumeRef.current;
    bgmRef.current.muted = mutedRef.current;

    try {
      await bgmRef.current.play();
      setMusicaTocando(true);
    } catch {
      setMusicaTocando(false);
    }
  }, [criarAudioMusica]);

  const trocarMusica = useCallback(async (faixa = 'padrao') => {
    const chave = MUSIC_FILES[faixa] ? faixa : 'padrao';
    if (chave === faixaAtualRef.current && bgmRef.current) {
      return;
    }

    const estavaTocando = musicaTocandoRef.current;
    if (bgmRef.current) {
      bgmRef.current.pause();
    }

    faixaAtualRef.current = chave;
    bgmRef.current = criarAudioMusica(chave);

    if (estavaTocando) {
      try {
        await bgmRef.current.play();
        setMusicaTocando(true);
      } catch {
        setMusicaTocando(false);
      }
    }
  }, [criarAudioMusica]);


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
      if (!caminho) {
        tocarFallbackSintetico(tipo, volumeEfetivo)
        return;
      }

      try {
        const efeito = new Audio(caminho);
        efeito.volume = volumeEfetivo;
        efeito.addEventListener(
          'error',
          () => tocarFallbackSintetico(tipo, volumeEfetivo),
          {once: true},
        );
      
        efeito.play().catch(() => {
          tocarFallbackSintetico(tipo, volumeEfetivo)
        });
      } catch {
        tocarFallbackSintetico(tipo, volumeEfetivo);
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
      trocarMusica,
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
      trocarMusica,
      playSfx,
    ],
  );

  return (
    <GameAudioContext.Provider value={valor}>
      {children}
    </GameAudioContext.Provider>
  );
}