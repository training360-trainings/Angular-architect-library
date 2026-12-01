// Környezet-ellenőrzés a képzés előtt: npm run check-env
import { execSync } from 'node:child_process';

const MIN_NODE = [22, 22, 3]; // ng-zorro-antd 22 követelménye (vagy 24.15+)
const results = [];

function check(name, fn, { warnOnly = false } = {}) {
  try {
    const detail = fn();
    results.push({ ok: true, name, detail });
  } catch (error) {
    results.push({ ok: false, warnOnly, name, detail: error.message.split('\n')[0] });
  }
}

function run(command) {
  return execSync(command, { stdio: ['ignore', 'pipe', 'pipe'], timeout: 15000 })
    .toString()
    .trim();
}

check('Node.js verzió', () => {
  const version = process.versions.node.split('.').map(Number);
  const ok =
    version[0] >= 24 ||
    (version[0] === MIN_NODE[0] &&
      (version[1] > MIN_NODE[1] || (version[1] === MIN_NODE[1] && version[2] >= MIN_NODE[2])));
  if (!ok) {
    throw new Error(`${process.version} – legalább 22.22.3 vagy 24.15 kell`);
  }
  return process.version;
});

check('npm', () => run('npm --version'));
check('git', () => run('git --version'));
check('npm registry', () => {
  const registry = run('npm config get registry');
  run('npm ping');
  return registry;
});
// Céges registry mögött ez mutatja meg, hogy a szükséges külső csomagok elérhetők-e.
// (A @cherryapp/ds nem az npmjs-ről jön, hanem a képzésen indított helyi Verdaccióból.)
check('ng-zorro-antd a registryből', () => `ng-zorro-antd ${run('npm view ng-zorro-antd version')}`);

for (const { ok, warnOnly, name, detail } of results) {
  console.log(`${ok ? '✔' : warnOnly ? '⚠' : '✘'} ${name}: ${detail}`);
}

const failed = results.filter((r) => !r.ok && !r.warnOnly);
if (failed.length) {
  console.log(`\n${failed.length} hiba. Részletek: a fő README „Telepítés” része.`);
  process.exit(1);
}
console.log('\nMinden rendben, mehet a képzés!');
