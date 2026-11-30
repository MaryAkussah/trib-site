import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import './index.css'
import App, { type Page } from './App.tsx'

const root = document.getElementById('root')!
const page = (root.dataset.page as Page) || 'home'
const app = (
  <StrictMode>
    <App page={page} />
  </StrictMode>
)

// Production pages are pre-rendered (scripts/prerender.mjs) — hydrate them; dev renders fresh.
if (root.hasChildNodes()) hydrateRoot(root, app)
else createRoot(root).render(app)
