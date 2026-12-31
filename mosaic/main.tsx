import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { MotionConfig } from 'motion/react'
import '../shared/styles/global.css'
import { Mosaic } from './Mosaic'
import './mosaic.css'

const root = document.getElementById('root')
if (!root) throw new Error('Mosaic root element is missing')

createRoot(root).render(
  <StrictMode>
    <MotionConfig reducedMotion="user">
      <Mosaic />
    </MotionConfig>
  </StrictMode>,
)
