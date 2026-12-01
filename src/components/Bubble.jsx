import "./Bubble.css";

function Bubble({ section, isActive, onActivate, onDeactivate }) {
  const Icon = section.icon;

  return (
    <a
      className={`bubble${isActive ? " bubble--active" : ""}`}
      href={section.href}
      aria-label={section.title}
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