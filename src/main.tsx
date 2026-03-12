import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './index.css'
import App from './App.tsx'
import { CareDataProvider } from './store/patientStore'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <CareDataProvider>
        <App />
      </CareDataProvider>
    </BrowserRouter>
  </StrictMode>,
)
