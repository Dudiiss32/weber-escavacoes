import { StrictMode, Suspense, lazy } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import './styles/global.css'

// O painel administrativo fica em um chunk separado: visitantes não baixam esse código.
const Admin = lazy(() => import('./admin/Admin'))
const ehAdmin = window.location.pathname.startsWith('/admin')

createRoot(document.getElementById('root') as HTMLElement).render(
  <StrictMode>
    {ehAdmin ? (
      <Suspense fallback={null}>
        <Admin />
      </Suspense>
    ) : (
      <App />
    )}
  </StrictMode>,
)
