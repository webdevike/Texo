// The app's texo.app.ts, aliased by the build (cwd = the app).
declare module 'texo:app' {
  const app: import('../app').TexoAppConfig;
  export default app;
}
// The app's base/Assistant.tsx, aliased by the build: the chat the shell falls back to.
declare module 'texo:assistant' {
  const Assistant: (
    props: import('../assistant').AssistantProps,
  ) => import('react').ReactNode;
  export default Assistant;
}
declare module '*.css';
