import { useEffect, useRef, useState } from "react";
import { playSound } from "../utils/sound";

const MIN_LOOPS = 2; // full laps before it can stop
const EXTRA_LOOPS = 1; // up to this many additional laps, chosen at random
const FAST_MS = 55; // gap between highlights at full speed
const SLOW_MS = 350; // gap before the final highlight
const DWELL_MS = 900; // how long the winner stays lit
const COMBO_DWELL_MS = 0; // pause after landing on Surprise me before re-spinning
const SURPRISE_ODDS = 1 / 2; // chance each spin lands on Surprise me
const MAX_SEMITONES = 24; // pitch ceiling: two octaves up

const MAJOR = [0, 2, 4, 5, 7, 9, 11];

// step 0 = original pitch, each step is the next note of a major scale
function comboRate(step) {
  const semitones = MAJOR[step % 7] + 12 * Math.floor(step / 7);
  return 2 ** (Math.min(semitones, MAX_SEMITONES) / 12);
}

function pickWinner(count, triggerIndex) {
  if (Math.random() < SURPRISE_ODDS) return triggerIndex;
  const others = [...Array(count).keys()].filter((i) => i !== triggerIndex);
  return others[Math.floor(Math.random() * others.length)];
}

export function useRoulette({ items, triggerId, onLand }) {
  const [litId, setLitId] = useState(null);
  const [winnerId, setWinnerId] = useState(null);
  const [combo, setCombo] = useState(0);
  const timer = useRef(0);
  const running = useRef(false);
  const comboCount = useRef(0);

  useEffect(() => () => clearTimeout(timer.current), []);

  const triggerIndex = items.findIndex((s) => s.id === triggerId);

  function reset() {
    running.current = false;
    comboCount.current = 0;
    setLitId(null);
    setWinnerId(null);
    setCombo(0);
  }

  function land(item) {
    setWinnerId(item.id);

    if (item.id === triggerId) {
      comboCount.current += 1;
      setCombo(comboCount.current);
      playSound("whoosh", {
        rate: comboRate(comboCount.current - 1),
        throttle: false,
      });
      timer.current = setTimeout(() => {
        setWinnerId(null);
        spin(triggerIndex);
      }, COMBO_DWELL_MS);
    } else {
      playSound("pop", { throttle: false });
      timer.current = setTimeout(() => {
        onLand(item);
        reset();
      }, DWELL_MS);
    }
  }
        

  function spin(from) {
    const count = items.length;
    const winnerIndex = pickWinner(count, triggerIndex);
    const loops = MIN_LOOPS + Math.floor(Math.random() * (EXTRA_LOOPS + 1));
    const total = loops * count + ((winnerIndex - from + count) % count);
    let step = 0;

    const tick = () => {
      step += 1;
      const index = (from + step) % count;
      setLitId(items[index].id);
      playSound("hover", { throttle: false, volume: 0.7 });

      if (step < total) {
        const t = step / total;
        timer.current = setTimeout(tick, FAST_MS + (SLOW_MS - FAST_MS) * t ** 3);
      } else {
        land(items[index]);
      }
    };

    timer.current = setTimeout(tick, FAST_MS);
  }

  // Returns true so the caller knows the click has been handled
  function start() {
    if (!running.current) {
      running.current = true;
      comboCount.current = 0;
      setLitId(triggerId);
      spin(triggerIndex);
    }
    return true;
  }

  return { litId, winnerId, combo, busy: litId !== null, start };
}