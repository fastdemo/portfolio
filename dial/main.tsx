import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { MotionConfig } from 'motion/react'
import '../shared/styles/global.css'
import { Dial } from './Dial'
import './dial.css'

const root = document.getElementById('root')
if (!root) throw new Error('Dial root element is missing')

createRoot(root).render(
  <StrictMode>
    <MotionConfig reducedMotion="user">
      <Dial />
    </MotionConfig>
  </StrictMode>,
)
