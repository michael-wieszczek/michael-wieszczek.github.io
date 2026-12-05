import { useState } from "react";
import { Volume2, VolumeX } from "lucide-react";
import { isSoundEnabled, setSoundEnabled } from "../utils/sound";
import "./SoundToggle.css";

function SoundToggle() {
  const [on, setOn] = useState(isSoundEnabled);

  function toggle() {
    const next = !on;
    setSoundEnabled(next);
    setOn(next);
  }

  return (
    <button
      type="button"
      className="sound-toggle"
      onClick={toggle}
      aria-pressed={on}
      aria-label="Sound effects"
    >
      {on ? <Volume2 aria-hidden="true" /> : <VolumeX aria-hidden="true" />}
    </button>
  );
}

export default SoundToggle;