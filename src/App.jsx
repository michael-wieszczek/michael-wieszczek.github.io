import { useEffect, useRef, useState } from "react";
import Background from "./components/Background";
import Hero from "./components/Hero";
import Intro from "./components/Intro";

const LEAVE_MS = 700;

// avoids playing intro if navigating directly to subpage from link
function hasDeepLink() { 
  return window.location.hash.length > 1;
}

function App() {
  const [entered, setEntered] = useState(hasDeepLink);
  const [introGone, setIntroGone] = useState(hasDeepLink);
  const mainRef = useRef(null);

  useEffect(() => {
    mainRef.current.inert = !entered;
    document.body.style.overflow = entered ? "" : "hidden";
  }, [entered]);

  function enter() {
    if (entered) return;
    setEntered(true);
    setTimeout(() => setIntroGone(true), LEAVE_MS);
  }

  return (
    <>
      <Background />
      <main ref={mainRef}>
        <Hero entered={entered} />
      </main>
      {!introGone && <Intro leaving={entered} onEnter={enter} />}
    </>
  );
}

export default App;