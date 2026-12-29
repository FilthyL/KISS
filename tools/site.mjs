// Collects the files the app is made of into _site/. That folder is both what
// GitHub Pages serves and what goes inside the Android app.
import { cpSync, mkdirSync, rmSync } from 'node:fs';

process.chdir(new URL('..', import.meta.url).pathname);
rmSync('_site', { recursive: true, force: true });
mkdirSync('_site');
for (const f of ['index.html', 'manifest.webmanifest', 'sw.js', '.nojekyll', 'css', 'fonts', 'icons', 'js']) cpSync(f, `_site/${f}`, { recursive: true });
