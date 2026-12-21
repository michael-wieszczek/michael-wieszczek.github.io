import { useEffect, useRef, useState } from "react";
import Background from "./components/Background";
import Hero from "./components/Hero";
import Intro from "./components/Intro";
import SectionPage from "./components/SectionPage";
import { useHashRoute } from "./hooks/useHashRoute";
import { profile, sections } from "./data/sections";

const LEAVE_MS = 700;

function App() {
  const route = useHashRoute();
  const page = sections.find((s) => s.id === route);

  // Direct links to a page skip the intro
  const [entered, setEntered] = useState(Boolean(page));
  const [introGone, setIntroGone] = useState(Boolean(page));
  const mainRef = useRef(null);

  useEffect(() => {
    mainRef.current.inert = !entered;
    document.body.style.overflow = entered ? "" : "hidden";
  }, [entered]);

  // New "page": jump to the top and update the tab title
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    document.title = page
      ? `${page.title} | ${profile.name}`
      : `${profile.name} | Portfolio`;
  }, [page]);

  // Lock scrolling on the hero; subpages scroll normally
  useEffect(() => {
    document.documentElement.classList.toggle("lock-scroll", !page);
    return () => document.documentElement.classList.remove("lock-scroll");
  }, [page]);

  function enter() {
    if (entered) return;
    setEntered(true);
    setTimeout(() => setIntroGone(true), LEAVE_MS);
  }

  return (
    <>
      <Background />
      <main ref={mainRef}>
        {page ? (
          <SectionPage key={page.id} section={page} />
        ) : (
          <Hero entered={entered} />
        )}
      </main>
      {!introGone && <Intro leaving={entered} onEnter={enter} />}
    </>
  );
}

export default App;