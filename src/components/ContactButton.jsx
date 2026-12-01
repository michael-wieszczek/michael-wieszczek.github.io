import { Mail } from "lucide-react";
import { profile } from "../data/sections";
import "./ContactButton.css";

function ContactButton() {
  return (
    <a className="contact" href={`mailto:${profile.email}`}>
      <Mail aria-hidden="true" strokeWidth={1.75} />
      <span>Contact</span>
    </a>
  );
}

export default ContactButton;