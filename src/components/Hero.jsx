import { useEffect, useRef, useState } from "react";
import { Flame } from "lucide-react";
import Bubble from "./Bubble";
import { profile, ring, sections } from "../data/sections";
import "./Hero.css";
import ContactButton from "./ContactButton";
import { playSound } from "../utils/sound";
import SoundToggle from "./SoundToggle";
import { useRoulette } from "../hooks/useRoulette";

function getPosition(angleDeg) {
  const rad = (angleDeg * Math.PI) / 180;
  return {
    left: `${50 + ring.radius * Math.sin(rad)}%`,
    top: `${50 - ring.radius * Math.cos(rad)}%`,
    width: `${ring.bubbleSize}%`,
  };
}

function Hero({ entered }) {
  const [activeId, setActiveId] = useState(null);
  const HOLD_MS = 50;
  const timer = useRef(null);
  const heroRef = useRef(null);
  const [revealed, setRevealed] = useState(false);

  const roulette = useRoulette({
    items: sections,
    triggerId: "surprise",
    onLand: (section) => {
      window.location.hash = section.id;
    },
  });

useEffect(() => {
  if (!entered) return;

  setRevealed(true);

  const observer = new IntersectionObserver(
    ([entry]) => {
      if (entry.intersectionRatio === 0) setRevealed(false);
      else if (entry.intersectionRatio >= 0.2) setRevealed(true);
    },
    { threshold: [0, 0.2] },
  );

  observer.observe(heroRef.current);
  return () => observer.disconnect();
}, [entered]);

  function activate(id) {
    if (roulette.busy) return;
    clearTimeout(timer.current);
    if (id !== activeId) playSound("hover"); //Only working when moving to new bubble. Might want to change to work if leaving and entering same bubble
    setActiveId(id);
  }

  function deactivate() {
    if (roulette.busy) return; // ROULETTE
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setActiveId(null), HOLD_MS);
  }

  // ROULETTE: only the Surprise bubble is handled here
  function handleSelect(section) {
    if (section.id !== "surprise") return false;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return false; // falls back to the instant random pick
    return roulette.start();
  }

  useEffect(() => () => clearTimeout(timer.current), []);

  // Touch: tapping anywhere that isn't a bubble clears the highlight
  useEffect(() => {
    function onPointerDown(e) {
      if (e.pointerType === "mouse") return;
      if (e.target.closest(".bubble")) return;
      if (roulette.busy) return;
      clearTimeout(timer.current);
      setActiveId(null);
    }
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [roulette.busy]);

  const currentId = roulette.litId ?? activeId;
  const active = sections.find((s) => s.id === currentId);

  const images = [
    { id: "base", src: profile.baseImage },
    ...sections.map((s) => ({ id: s.id, src: s.image })),
  ].filter((img) => img.src);

  const shownId = images.some((img) => img.id === currentId) ? currentId : "base"; 

  return (
    <section
      ref={heroRef}
      className={`hero${revealed ? " hero--entered" : ""}${roulette.busy ? " hero--spinning" : ""}`} 
    >
      <SoundToggle />

      {/* ROULETTE: combo marker */}
      {roulette.combo > 0 && (
        <div className="combo" role="status">
          <Flame aria-hidden="true" />
          <span key={roulette.combo} className="combo__count">
            Combo ×{roulette.combo}
          </span>
        </div>
      )}

      <div className="hero__stage">
        <div className="hero__figure">
          {images.length === 0 && <div className="hero__placeholder" />}
          {images.map((img) => (
            <img
              key={img.id}
              className={`hero__img${img.id === shownId ? " is-visible" : ""}`}
              src={img.src}
              alt=""
            />
          ))}
        </div>

        <nav className="hero__nav" aria-label="Main sections">
          <ul>
            {sections.map((section, i) => (
              <li
                key={section.id}
                className="hero__item"
                style={{ ...getPosition(section.angle), "--i": i }}
              >
                <Bubble
                  section={section}
                  isActive={section.id === currentId} 
                  isWinner={section.id === roulette.winnerId} 
                  onActivate={activate}
                  onDeactivate={deactivate}
                  onSelect={handleSelect} 
                />
              </li>
            ))}
          </ul>
        </nav>

        <div className="hero__caption">
          <p
            className="hero__title"
            aria-live={roulette.busy ? "off" : "polite"} 
          >
            {active ? active.title : ""}
          </p>
          <p className="hero__name">{profile.name}</p>
          <p className="hero__tagline">{profile.tagline}</p>
        </div>
      </div>
      <ContactButton />
    </section>
  );
}

export default Hero;