import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '../shared/styles/global.css'
import { Hub } from './Hub'
import './hub.css'

const root = document.getElementById('root')
if (!root) throw new Error('Hub root element is missing')

createRoot(root).render(
  <StrictMode>
    <Hub />
  </StrictMode>,
)
