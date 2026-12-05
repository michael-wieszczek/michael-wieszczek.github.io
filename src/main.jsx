import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import "./styles/theme.css"
import './index.css'
import App from './App.jsx'
import { initSound, registerSound } from "./utils/sound";

registerSound("hover", "/sounds/hover.mp3");
initSound();

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
