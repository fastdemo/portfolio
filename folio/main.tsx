import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { MotionConfig } from 'motion/react'
import '../shared/styles/global.css'
import { Folio } from './Folio'
import './folio.css'

const root = document.getElementById('root')
if (!root) throw new Error('Folio root element is missing')

createRoot(root).render(
  <StrictMode>
    <MotionConfig reducedMotion="user">
      <Folio />
    </MotionConfig>
  </StrictMode>,
)
