import { readdirSync, readFileSync } from 'node:fs';
import { defineConfig, type Plugin } from 'vite';

const { version, repository } = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8')) as { version: string; repository: string };
/** The game's page on itch.io, if somebody says where that is: https://somebody.itch.io/game, or somebody/game. The workflow does (.github/workflows/publish.yml). */
const at = /^(?:https?:\/\/)?([\w-]+)(?:\.itch\.io)?\/([\w-]+)/.exec(process.env.ITCH_GAME ?? ''), pages = { github: repository, itch: at ? `https://${at[1]}.itch.io/${at[2]}` : '' };
/** Where races are counted for the players who say yes to that (counter/), told by the workflow in the same way: https://zoomies-counter.somebody.workers.dev. Without it the game never asks. */
const teller = /^(?:https:\/\/)?([\w-]+(?:\.[\w-]+)+)\/?$/.exec((process.env.COUNT_URL ?? '').trim());
if (process.env.COUNT_URL?.trim() && !teller) console.warn(`${process.env.GITHUB_ACTIONS ? '::warning::' : ''}COUNT_URL is not an address like https://zoomies-counter.somebody.workers.dev, so this build counts no races.`);

/** Tracks that somebody is still working on (`draft: true` in their TrackDef). A build knows nothing about them, and their code stays at home. */
const DEFS = new URL('./src/track/defs/', import.meta.url), drafts = readdirSync(DEFS).filter((f) => /^[a-z]+(_back)?\.ts$/.test(f) && /\bdraft: true\b/.test(readFileSync(new URL(f, DEFS), 'utf8')));
const leaveOut = (): Plugin => ({ name: 'drafts', apply: 'build', enforce: 'pre', load: (id) => (drafts.some((f) => id.replaceAll('\\', '/').endsWith(`/track/defs/${f}`)) ? 'export const track = null;' : null) });

/** `vite build --mode single`: everything in one HTML file that also works when it is simply double-clicked. */
function oneFile(): Plugin {
  return {
    name: 'one-file', enforce: 'post',
    generateBundle(_o, bundle) {
      const page = Object.values(bundle).find((f) => f.fileName.endsWith('.html')); if (!page || page.type !== 'asset') return;
      let html = String(page.source);
      for (const [name, f] of Object.entries(bundle)) {
        if (f.type === 'chunk') {
          const code = f.code.replace(/<\/script/g, '<\\/script').replace(/__VITE_PRELOAD__\w*/g, 'void 0'), // with one file there is nothing to preload
            tag = new RegExp(`<script[^>]*src="[^"]*${f.fileName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}"[^>]*></script>`);
          if (!tag.test(html)) { this.warn(`${f.fileName} is not used by the page`); continue; }
          html = html.replace(tag, ''); html = html.replace('</body>', () => `<script type="module">${code}</script>\n</body>`); delete bundle[name];
        } else if (f.fileName.endsWith('.css')) {
          html = html.replace(new RegExp(`<link[^>]*href="[^"]*${f.fileName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}"[^>]*>`), () => `<style>${String(f.source)}</style>`); delete bundle[name];
        }
      }
      page.source = html.replace(/<link rel="modulepreload"[^>]*>/g, ''); page.fileName = 'zoomies.html';
    },
  };
}

// The dev server deliberately has HMR off: many tools (screenshots, bots) load pages
// concurrently and must never be reloaded underneath by an unrelated file edit.
export default defineConfig(({ mode, command }) => ({
  base: './',
  define: { __VERSION__: JSON.stringify(version), __PAGES__: JSON.stringify(pages), __COUNT__: JSON.stringify(teller ? `https://${teller[1]}/` : ''), ...(command === 'build' ? { __DRAFTS__: JSON.stringify(drafts) } : {}) },
  plugins: [leaveOut(), ...(mode === 'single' ? [oneFile()] : [])],
  resolve: { dedupe: ['three'] },
  server: {
    port: 5199,
    strictPort: true,
    hmr: false,
    host: '127.0.0.1',
    watch: { ignored: ['**/dist/**', '**/release/**'] }, // Windows does not rename a folder that somebody is watching, and tools/build.mjs --zip has to
  },
  build: {
    target: 'es2022',
    chunkSizeWarningLimit: 9000,
    assetsInlineLimit: 100_000_000,
    ...(mode === 'single' ? { outDir: 'dist', emptyOutDir: false, modulePreload: false, rollupOptions: { output: { inlineDynamicImports: true } } } : { outDir: 'dist/web' }),
  },
}));
