import { useEffect, useRef } from "react";
import { ArrowLeft } from "lucide-react";
import { pageContent } from "../content/pages";
import { playSound } from "../utils/sound";
import "./SectionPage.css";

function SectionPage({ section }) {
  const headingRef = useRef(null);
  const Content = pageContent[section.id];

  // Move focus to the heading so screen readers announce the new page
  useEffect(() => {
    headingRef.current?.focus({ preventScroll: true });
  }, []);

  return (
    <article className="page">
      <a
        className="page__back"
        href="#"
        aria-label="Back to home"
        onClick={() => playSound("pop")}
      >
        <ArrowLeft aria-hidden="true" strokeWidth={1.75} />
      </a>

      <div className="page__panel">
        <h1 ref={headingRef} tabIndex={-1} className="page__title">
          {section.title}
        </h1>
        {Content ? <Content /> : <p>Content coming soon.</p>}
      </div>
    </article>
  );
}

export default SectionPage;