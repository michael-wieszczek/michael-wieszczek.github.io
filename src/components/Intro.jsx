import { profile } from "../data/sections";
import "./Intro.css";

function Intro({ leaving, onEnter }) {
  return (
    <button
      type="button"
      className={`intro${leaving ? " intro--leaving" : ""}`}
      onClick={onEnter}
      autoFocus
    >
      <span className="intro__title">Hi, I’m Michael</span>
      <span className="intro__hint">Click for more</span>
    </button>
  );
}

export default Intro;