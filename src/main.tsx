import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.tsx'
import './index.css'
import { AlarmProvider } from './state/AlarmContext.tsx'
import { SettingsProvider } from './state/SettingsContext.tsx'
import { SimulationProvider } from './state/SimulationContext.tsx'
import { ToastProvider } from './state/ToastContext.tsx'

// L'app gère elle-même le scroll (onglets, verrou des Sheets) : pas de restauration automatique
// au retour arrière, qui ramènerait la page en haut après la fermeture d'une Sheet.
if ('scrollRestoration' in window.history) window.history.scrollRestoration = 'manual'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ToastProvider>
      <SettingsProvider>
      <SimulationProvider>
        <AlarmProvider>
          <App />
        </AlarmProvider>
      </SimulationProvider>
      </SettingsProvider>
    </ToastProvider>
  </StrictMode>,
)
