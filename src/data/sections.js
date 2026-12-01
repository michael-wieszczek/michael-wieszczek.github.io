import {
  User,
  GraduationCap,
  Briefcase,
  Folder,
  Lightbulb,
  Dices,
} from "lucide-react";

export const profile = {
  name: "Hey! I'm Michael",
  tagline: "Software Engineer",
  email: "wmichael.web@gmail.com",
  baseImage: null, // later: "/images/hero/base.png"
};

// Layout knobs, both measured as a % of the square hero area
export const ring = {
  radius: 45, // distance from the center to each bubble's center
  bubbleSize: 20, // bubble diameter
};

// angle: 0 = straight up, positive = clockwise (in degrees)
export const sections = [
  { id: "about", title: "About Me", href: "#about", icon: User, angle: -120, image: null }, //Once finish drawing icons replace icon: User from lucide with personal icons
  { id: "education", title: "Education", href: "#education", icon: GraduationCap, angle: -72, image: null },
  { id: "experience", title: "Experience", href: "#experience", icon: Briefcase, angle: -24, image: null },
  { id: "projects", title: "Projects", href: "#projects", icon: Folder, angle: 24, image: null },
  { id: "facts", title: "Fun Facts", href: "#facts", icon: Lightbulb, angle: 72, image: null },
  { id: "surprise", title: "Surprise Me", href: "#surprise", icon: Dices, angle: 120, image: null },
];