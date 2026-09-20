import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
// Tipografías autoalojadas (sin requests a Google Fonts, sin bloqueo de render).
// Archivo trae el eje de ancho (wdth) que usamos en los titulares.
import '@fontsource-variable/archivo/wdth.css'
import '@fontsource-variable/inter/index.css'
import './index.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)