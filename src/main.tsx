import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import QrGeneratorPage from './QrGeneratorPage.tsx'

const isQrGeneratorPage =
  window.location.pathname.replace(/\/+$/, '') === '/qr-generator'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {isQrGeneratorPage ? <QrGeneratorPage /> : <App />}
  </StrictMode>,
)
