// Holt den neuesten Stand des aktuellen Branches und sagt, was neu ist.
// Aufruf im Projektordner:  node scripts/holen.mjs
// Läuft der Dev-Server schon, lädt er die neuen Dateien selbst nach.
import { execSync } from 'node:child_process';

const sh = (c) => execSync(c, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();

const branch = sh('git rev-parse --abbrev-ref HEAD');
if (sh('git status --porcelain --untracked-files=no')) {
  console.log('Du hast lokale Änderungen an Dateien. Erst sichern oder verwerfen (git stash), dann nochmal.');
  process.exit(1);
}
const vorher = sh('git rev-parse HEAD');
sh(`git pull --ff-only origin ${branch}`);
const nachher = sh('git rev-parse HEAD');

if (vorher === nachher) {
  console.log(`Nichts Neues auf ${branch}.`);
  process.exit(0);
}
console.log(`\nNeu auf ${branch}:\n`);
console.log(sh(`git log --format="%s  (%cr)" ${vorher}..${nachher}`).replace(/^/gm, '  • '));
console.log('\nGeänderte Dateien:\n');
console.log(sh(`git diff --stat ${vorher} ${nachher}`).replace(/^/gm, '  '));

const dateien = sh(`git diff --name-only ${vorher} ${nachher}`).split('\n');
if (dateien.includes('package.json') || dateien.includes('package-lock.json')) {
  console.log('\nPakete haben sich geändert, ich installiere sie …');
  execSync('npm install', { stdio: 'inherit' });
  console.log('Bitte den Dev-Server einmal neu starten (Strg+C, dann npm run dev).');
}
const seiten = dateien.filter((d) => d.startsWith('app/') && /page\.tsx$/.test(d)).map((d) => '/' + d.slice(4, -9).replace(/\/$/, ''));
if (seiten.length) console.log('\nZum Anschauen (localhost:3000):\n' + [...new Set(seiten)].map((s) => '  ' + (s || '/')).join('\n'));
console.log('');
