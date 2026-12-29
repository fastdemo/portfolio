/// <reference types="vite/client" />

declare module 'virtual:main-drafts' {
  const drafts: import('./content').DraftEntry[]
  export default drafts
}
