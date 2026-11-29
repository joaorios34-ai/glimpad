import { StrictMode, Suspense, lazy } from 'react'
import { createRoot } from 'react-dom/client'
import { registerSW } from 'virtual:pwa-register'
import App from './App'
import './index.css'

// /admin só funciona no próprio PC (o servidor recusa o resto); carrega à parte.
const Admin = lazy(() => import('./screens/Admin'))
const ehAdmin = location.pathname.startsWith('/admin')

if (!ehAdmin) registerSW({ immediate: true })

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {ehAdmin ? <Suspense fallback={null}><Admin /></Suspense> : <App />}
  </StrictMode>,
)
