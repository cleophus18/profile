import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import CertificatesPage from './CertificatesPage.tsx'
import QrGeneratorPage from './QrGeneratorPage.tsx'
import TicTacToePage from './TicTacToePage.tsx'

const currentPath = window.location.pathname.replace(/\/+$/, '') || '/'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {currentPath === '/qr-generator' ? (
      <QrGeneratorPage />
    ) : currentPath === '/certificates' ? (
      <CertificatesPage />
    ) : currentPath === '/tic-tac-toe' ? (
      <TicTacToePage />
    ) : (
      <App />
    )}
  </StrictMode>,
)
