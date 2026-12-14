import { defineConfig } from 'vite';

// The Agentation feedback toolbar is a development aid only.
// It is injected while running `npm run dev` and never included in `npm run build`.
const agentationDevOnly = {
  name: 'agentation-dev-only',
  apply: 'serve',
  transformIndexHtml() {
    return [{ tag: 'script', attrs: { type: 'module', src: '/agentation.jsx' }, injectTo: 'body' }];
  },
};

export default defineConfig({
  plugins: [agentationDevOnly],
});
