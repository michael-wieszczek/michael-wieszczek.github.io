const lorem =
  "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.";

function Placeholder({ name }) {
  return (
    <>
      <p>This is the {name} page. Placeholder text while working on design.</p>
      <h2>A subheading</h2>
      {Array.from({ length: 6 }, (_, i) => (
        <p key={i}>{lorem}</p>
      ))}
    </>
  );
}

// One entry per section id from data/sections.js
export const pageContent = {
  about: () => <Placeholder name="About me" />,
  education: () => <Placeholder name="Education" />,
  experience: () => <Placeholder name="Experience" />,
  projects: () => <Placeholder name="Projects" />,
  facts: () => <Placeholder name="Fun facts" />,
};