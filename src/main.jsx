import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import "./styles/theme.css"
import './index.css'
import App from './App.jsx'
import { initSound, registerSound } from "./utils/sound";

registerSound("hover", "/sounds/hover.mp3");
registerSound("pop", "/sounds/pop.mp3");
registerSound("whoosh", "/sounds/whoosh.mp3");
registerSound("combo", "/sounds/combo.mp3");
initSound();

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
