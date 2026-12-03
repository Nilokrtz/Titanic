import { useContext } from 'react';
import { AudioContext } from '../contexts/audioContextInstance.js';

export function useAudio() {
  const contexto = useContext(AudioContext);
  if (!contexto) {
    throw new Error('useAudio precisa ser utilizado dentro de um AudioProvider.');
  }
  return contexto;
}