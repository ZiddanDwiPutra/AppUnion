/// <reference types="vite/client" />

import type { ZixfiApi } from '../shared/types'

declare global {
  interface Window {
    zixfiApi: ZixfiApi
  }
}
