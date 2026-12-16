import { useEffect, useRef } from "react";
import "./Bubble.css";

// Spring feel: higher stiffness = snappier, lower damping = more wobble
const STIFFNESS = 170;
const DAMPING = 11;

const DRAG_THRESHOLD = 5; // px of movement before it counts as a drag
const MAX_PULL = 3; // furthest it can be pulled, in bubble widths (soft limit)
const MAX_SPEED = 1800; // px/s cap on fling speed
const REST_DIST = 0.3;
const REST_SPEED = 3;

function softLimit(x, y, max) {
  const dist = Math.hypot(x, y);
  if (dist <= max) return [x, y];
  const k = (max + (dist - max) * 0.25) / dist;
  return [x * k, y * k];
}

function Bubble({ section, isActive, onActivate, onDeactivate }) {
  const Icon = section.icon;
  const ref = useRef(null);
  const pos = useRef({ x: 0, y: 0 });
  const vel = useRef({ x: 0, y: 0 });
  const drag = useRef(null);
  const raf = useRef(0);
  const moved = useRef(false);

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
    cancelAnimationFrame(raf.current); // grab it even mid-bounce
    moved.current = false;
    vel.current = { x: 0, y: 0 };
    drag.current = {
      id: e.pointerId,
      offsetX: e.clientX - pos.current.x,
      offsetY: e.clientY - pos.current.y,
      downX: e.clientX,
      downY: e.clientY,
      lastX: pos.current.x,
      lastY: pos.current.y,
      lastT: performance.now(),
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

    const max = ref.current.offsetWidth * MAX_PULL;
    const [x, y] = softLimit(e.clientX - d.offsetX, e.clientY - d.offsetY, max);

    const now = performance.now();
    const dt = (now - d.lastT) / 1000;
    if (dt > 0) {
      vel.current.x = 0.6 * vel.current.x + 0.4 * ((x - d.lastX) / dt);
      vel.current.y = 0.6 * vel.current.y + 0.4 * ((y - d.lastY) / dt);
    }
    d.lastX = x;
    d.lastY = y;
    d.lastT = now;

    pos.current = { x, y };
    render();
  }

  function handlePointerUp(e) {
    const d = drag.current;
    if (!d || e.pointerId !== d.id) return;
    drag.current = null;
    ref.current.classList.remove("bubble--dragging");

    if (!moved.current) {
      ref.current.classList.remove("bubble--moving");
      return;
    }

    // If the pointer paused before release, don't fling
    if (performance.now() - d.lastT > 80) vel.current = { x: 0, y: 0 };

    const speed = Math.hypot(vel.current.x, vel.current.y);
    if (speed > MAX_SPEED) {
      vel.current.x *= MAX_SPEED / speed;
      vel.current.y *= MAX_SPEED / speed;
    }
    startSpring();
  }

  function handleClick(e) {
    if (moved.current) {
      e.preventDefault(); // it was a drag, not a click
      moved.current = false;
    }
  }

  return (
    <a
      ref={ref}
      className={`bubble${isActive ? " bubble--active" : ""}`}
      href={section.href}
      aria-label={section.title}
      draggable="false"
      onDragStart={(e) => e.preventDefault()}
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
  );
}

export default Bubble;