import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.tsx'
import './index.css'
import { SimulationProvider } from './state/SimulationContext.tsx'
import { ToastProvider } from './state/ToastContext.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ToastProvider>
      <SimulationProvider>
        <App />
      </SimulationProvider>
    </ToastProvider>
  </StrictMode>,
)
