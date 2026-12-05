import { useEffect, useRef, useState } from "react";
import Bubble from "./Bubble";
import { profile, ring, sections } from "../data/sections";
import "./Hero.css";
import ContactButton from "./ContactButton";
import { playSound } from "../utils/sound";
import SoundToggle from "./SoundToggle";

function getPosition(angleDeg) {
  const rad = (angleDeg * Math.PI) / 180;
  return {
    left: `${50 + ring.radius * Math.sin(rad)}%`,
    top: `${50 - ring.radius * Math.cos(rad)}%`,
    width: `${ring.bubbleSize}%`,
  };
}

function Hero() {
  const [activeId, setActiveId] = useState(null);
  const HOLD_MS = 50;
  const timer = useRef(null);

  function activate(id) {
    clearTimeout(timer.current);
    if (id !== activeId) playSound("hover"); //Only working when moving to new bubble. Might want to change to work if leaving and entering same bubble
    setActiveId(id);
  }

  function deactivate() {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setActiveId(null), HOLD_MS);
  }

useEffect(() => () => clearTimeout(timer.current), []);
  const active = sections.find((s) => s.id === activeId);

  const images = [
    { id: "base", src: profile.baseImage },
    ...sections.map((s) => ({ id: s.id, src: s.image })),
  ].filter((img) => img.src);

  const shownId = images.some((img) => img.id === activeId) ? activeId : "base";

  return (
    <section className="hero">
      <SoundToggle />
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
            {sections.map((section) => (
              <li
                key={section.id}
                className="hero__item"
                style={getPosition(section.angle)}
              >
                <Bubble
                  section={section}
                  isActive={section.id === activeId}
                  onActivate={activate}
                  onDeactivate={deactivate}
                />
              </li>
            ))}
          </ul>
        </nav>

        <div className="hero__caption">
          <p className="hero__title" aria-live="polite">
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