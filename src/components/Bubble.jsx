import { useEffect, useRef } from "react";
import "./Bubble.css";
import { playSound } from "../utils/sound";

// Spring feel: lower stiffness = slower return, lower damping = more wobble
const STIFFNESS = 10;
const DAMPING = 6.5;

const DRAG_THRESHOLD = 5; // px of movement before it counts as a drag
const FLICK_BOOST = 1.4; // multiplies release speed so flicks feel punchier
const MAX_SPEED = 4500; // px/s cap on fling speed
const VELOCITY_WINDOW_MS = 100; // how far back to measure release speed
const STALE_MS = 120; // if the pointer paused this long, no fling
const REST_DIST = 0.3;
const REST_SPEED = 3;

function estimateVelocity(samples) {
  if (samples.length < 2) return { x: 0, y: 0 };
  const last = samples[samples.length - 1];
  if (performance.now() - last.t > STALE_MS) return { x: 0, y: 0 };

  const first = samples.find((s) => last.t - s.t <= VELOCITY_WINDOW_MS);
  const dt = (last.t - first.t) / 1000;
  if (dt <= 0) return { x: 0, y: 0 };

  return { x: (last.x - first.x) / dt, y: (last.y - first.y) / dt };
}

function Bubble({ section, isActive, isWinner, onActivate, onDeactivate, onSelect }) {
  const Icon = section.icon;
  const ref = useRef(null);
  const pos = useRef({ x: 0, y: 0 });
  const vel = useRef({ x: 0, y: 0 });
  const drag = useRef(null);
  const raf = useRef(0);
  const moved = useRef(false);

  // TOUCH: tap once to highlight, tap again to go
  const activeRef = useRef(false);
  const wasActive = useRef(false);
  const lastType = useRef("mouse");

  useEffect(() => {
    activeRef.current = isActive;
  }, [isActive]);

  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  function render() {
    ref.current.style.translate = `${pos.current.x}px ${pos.current.y}px`;
  }

  function startSpring() {
    cancelAnimationFrame(raf.current);

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      pos.current = { x: 0, y: 0 };
      render();
      ref.current.classList.remove("bubble--moving");
      return;
    }

    let last = performance.now();
    const step = (now) => {
      const dt = Math.min((now - last) / 1000, 1 / 30);
      last = now;
      const p = pos.current;
      const v = vel.current;

      v.x += (-STIFFNESS * p.x - DAMPING * v.x) * dt;
      v.y += (-STIFFNESS * p.y - DAMPING * v.y) * dt;
      p.x += v.x * dt;
      p.y += v.y * dt;

      if (Math.hypot(p.x, p.y) < REST_DIST && Math.hypot(v.x, v.y) < REST_SPEED) {
        p.x = p.y = v.x = v.y = 0;
        render();
        ref.current.classList.remove("bubble--moving");
        return;
      }
      render();
      raf.current = requestAnimationFrame(step);
    };
    raf.current = requestAnimationFrame(step);
  }

  function handlePointerDown(e) {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    lastType.current = e.pointerType; // TOUCH
    wasActive.current = activeRef.current; // TOUCH
    cancelAnimationFrame(raf.current); // grab it even mid-bounce
    moved.current = false;
    vel.current = { x: 0, y: 0 };
    drag.current = {
      id: e.pointerId,
      offsetX: e.clientX - pos.current.x,
      offsetY: e.clientY - pos.current.y,
      downX: e.clientX,
      downY: e.clientY,
      samples: [],
    };
    ref.current.setPointerCapture(e.pointerId);
    ref.current.classList.add("bubble--moving");
  }

  function handlePointerMove(e) {
    const d = drag.current;
    if (!d || e.pointerId !== d.id) return;

    if (!moved.current) {
      const far = Math.hypot(e.clientX - d.downX, e.clientY - d.downY);
      if (far < DRAG_THRESHOLD) return;
      moved.current = true;
      ref.current.classList.add("bubble--dragging");
    }

    const x = e.clientX - d.offsetX;
    const y = e.clientY - d.offsetY;

    const now = performance.now();
    d.samples.push({ x, y, t: now });
    while (d.samples.length > 1 && now - d.samples[0].t > 200) d.samples.shift();

    pos.current = { x, y };
    render();
  }

  function handlePointerUp(e) {
    const d = drag.current;
    if (!d || e.pointerId !== d.id) return;
    drag.current = null;
    ref.current.classList.remove("bubble--dragging");

    if (!moved.current) {
      const away = Math.hypot(pos.current.x, pos.current.y) > 0.5;
      if (away) {
        vel.current = { x: 0, y: 0 };
        startSpring(); // resume the return trip
      } else {
        ref.current.classList.remove("bubble--moving");
      }
      return;
    }

    playSound("whoosh"); // Should play on mobile and browser here

    const v = estimateVelocity(d.samples);
    let vx = v.x * FLICK_BOOST;
    let vy = v.y * FLICK_BOOST;

    const speed = Math.hypot(vx, vy);
    if (speed > MAX_SPEED) {
      vx *= MAX_SPEED / speed;
      vy *= MAX_SPEED / speed;
    }

    vel.current = { x: vx, y: vy };
    startSpring();
  }

  function handleClick(e) {
    const touched = lastType.current !== "mouse"; // TOUCH
    lastType.current = "mouse"; // so a later keyboard Enter isn't mistaken for a tap

    if (moved.current) {
      e.preventDefault(); // it was a drag, not a click
      moved.current = false;
      return;
    }

    // TOUCH: the first tap only highlights, the second tap goes through
    if (touched && !wasActive.current) {
      e.preventDefault();
      onActivate(section.id);
      return;
    }

    playSound("pop");
    if (onSelect?.(section)) e.preventDefault();
  }

  return (
    <span className="bubble-float">
      <a
        ref={ref}
        className={`bubble${isActive ? " bubble--active" : ""}${isWinner ? " bubble--winner" : ""}`}
        href={section.href}
        aria-label={section.title}
        draggable="false"
        onDragStart={(e) => e.preventDefault()}
        onContextMenu={(e) => e.preventDefault()}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onClick={handleClick}
        onMouseEnter={() => onActivate(section.id)}
        onMouseLeave={onDeactivate}
        onFocus={() => onActivate(section.id)}
        onBlur={onDeactivate}
      >
        <Icon aria-hidden="true" strokeWidth={1.75} />
      </a>
    </span>
  );
}

export default Bubble;