import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { MotionConfig } from 'motion/react'
import '../shared/styles/global.css'
import { Board } from './Board'
import './board.css'

const root = document.getElementById('root')
if (!root) throw new Error('Board root element is missing')

createRoot(root).render(
  <StrictMode>
    <MotionConfig reducedMotion="user">
      <Board />
    </MotionConfig>
  </StrictMode>,
)
