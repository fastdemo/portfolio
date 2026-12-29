import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { MotionConfig } from 'motion/react'
import '../shared/styles/global.css'
import { Ledger } from './Ledger'
import './ledger.css'

const root = document.getElementById('root')
if (!root) throw new Error('Ledger root element is missing')

createRoot(root).render(
  <StrictMode>
    <MotionConfig reducedMotion="user">
      <Ledger />
    </MotionConfig>
  </StrictMode>,
)
