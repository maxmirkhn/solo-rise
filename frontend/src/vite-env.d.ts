/// <reference types="vite/client" />

// Tell TypeScript about our own environment variables (from .env files)
interface ImportMetaEnv {
  readonly VITE_API_URL?: string; // Android app only: full address of the online site, e.g. https://solo-rise.vercel.app
}
