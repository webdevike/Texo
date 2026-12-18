// The app's texo.app.ts, aliased by the build (cwd = the app).
declare module 'texo:app' {
  const app: import('../app').TexoAppConfig
  export default app
}
declare module '*.css'
