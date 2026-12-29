import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { MotionConfig } from 'motion/react'
import '../shared/styles/global.css'
import { Lens } from './Lens'
import './lens.css'

const root = document.getElementById('root')
if (!root) throw new Error('Lens root element is missing')

createRoot(root).render(
  <StrictMode>
    <MotionConfig reducedMotion="user">
      <Lens />
    </MotionConfig>
  </StrictMode>,
)
