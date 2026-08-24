import { useEffect, useState } from 'react';
import { useReducedMotion } from './useReducedMotion';

/**
 * Types and deletes each word in `words` on a loop for the hero.
 * Under reduced motion it just shows the first word, statically.
 *
 * Returns { text, done } — `done` lets the caller freeze the caret when
 * a single-word list finishes.
 */
export function useTypewriter(
  words,
  { typeSpeed = 72, deleteSpeed = 38, holdTime = 1500, startDelay = 350 } = {}
) {
  const reduced = useReducedMotion();
  const [text, setText] = useState('');
  const [index, setIndex] = useState(0);
  const [phase, setPhase] = useState('idle'); // idle | typing | holding | deleting

  // Kick things off after a short delay so the hero settles first.
  useEffect(() => {
    if (reduced || !words.length) return;
    const t = setTimeout(() => setPhase('typing'), startDelay);
    return () => clearTimeout(t);
  }, [reduced, words.length, startDelay]);

  useEffect(() => {
    if (reduced || phase === 'idle' || !words.length) return;
    const current = words[index % words.length];
    let timer;

    if (phase === 'typing') {
      if (text.length < current.length) {
        timer = setTimeout(() => setText(current.slice(0, text.length + 1)), typeSpeed);
      } else {
        timer = setTimeout(() => setPhase('holding'), holdTime);
      }
    } else if (phase === 'holding') {
      // A single-word list has nothing to cycle to — stop and keep it.
      if (words.length === 1) return;
      timer = setTimeout(() => setPhase('deleting'), 120);
    } else if (phase === 'deleting') {
      if (text.length > 0) {
        timer = setTimeout(() => setText(current.slice(0, text.length - 1)), deleteSpeed);
      } else {
        setIndex((i) => (i + 1) % words.length);
        setPhase('typing');
      }
    }

    return () => clearTimeout(timer);
  }, [text, phase, index, words, typeSpeed, deleteSpeed, holdTime, reduced]);

  if (reduced) {
    return { text: words[0] || '', done: true };
  }

  const done = words.length === 1 && phase === 'holding';
  return { text, done };
}
