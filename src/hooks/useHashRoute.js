import { useEffect, useState } from "react";
import { sections } from "../data/sections";

function readHash() {
  return window.location.hash.replace(/^#/, "");
}

// "Surprise me" has no page of its own: it picks a random real section.
function resolve(raw) {
  if (raw === "surprise") {
    const others = sections.filter((s) => s.id !== "surprise");
    const pick = others[Math.floor(Math.random() * others.length)];
    window.history.replaceState(null, "", `#${pick.id}`);
    return pick.id;
  }
  return raw;
}

export function useHashRoute() {
  const [route, setRoute] = useState(() => resolve(readHash()));

  useEffect(() => {
    const onChange = () => setRoute(resolve(readHash()));
    window.addEventListener("hashchange", onChange);
    return () => window.removeEventListener("hashchange", onChange);
  }, []);

  return route;
}