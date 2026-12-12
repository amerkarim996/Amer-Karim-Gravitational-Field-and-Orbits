import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import G from '../lib.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(here, '..');
const libSource = readFileSync(path.join(root, 'lib.js'), 'utf8');
const pageSource = readFileSync(path.join(root, 'index.html'), 'utf8');
const near = (got, want, tol) => Math.abs(got - want) <= tol;

test('the field at the Earth surface is 9.82 m/s squared', () => {
  const f = G.field('earth', 0);
  assert.ok(near(f.field, 9.820, 0.002));
  assert.ok(near(f.radiusM, 6.371e6, 1));
});

test('the field falls with height and never reaches zero', () => {
  const low = G.field('earth', 0).field;
  const high = G.field('earth', 4e5).field;
  assert.ok(high < low && high > 0);
  assert.ok(near(low / high, Math.pow((6.371e6 + 4e5) / 6.371e6, 2), 1e-9));
});

test('the Moon and Mars pull less than the Earth', () => {
  assert.ok(near(G.field('moon', 0).field, 1.623, 0.002));
  assert.ok(near(G.field('mars', 0).field, 3.728, 0.002));
});

test('a 400 km orbit goes at 7.67 km/s every 92 minutes', () => {
  const o = G.orbit('earth', 4e5);
  assert.ok(near(o.speed, 7673, 2));
  assert.ok(near(o.periodMin, 92.4, 0.2));
});

test('a higher orbit is slower and longer', () => {
  const low = G.orbit('earth', 4e5);
  const high = G.orbit('earth', 2e6);
  assert.ok(high.speed < low.speed);
  assert.ok(high.periodS > low.periodS);
});

test('the geostationary orbit sits 35793 km up and turns with the Earth', () => {
  const s = G.stationary('earth');
  assert.ok(near(s.altitudeM / 1000, 35793, 15));
  assert.ok(near(s.periodS, 86164, 1));
  assert.ok(near(s.speed, 3075, 5));
});

test('Mars has its own stationary orbit, far lower than the Earth one', () => {
  const s = G.stationary('mars');
  assert.ok(near(s.altitudeM / 1000, 17038, 40));
  assert.ok(s.altitudeM < G.stationary('earth').altitudeM);
});

test('escape from the Earth surface is 11.2 km/s', () => {
  assert.ok(near(G.escape('earth', 0).speed, 11186, 5));
  assert.ok(near(G.escape('moon', 0).speed, 2375, 3));
});

test('escape from the surface is the square root of two times the orbit speed there', () => {
  const v = G.orbit('earth', 0).speed;
  const e = G.escape('earth', 0).speed;
  assert.ok(near(e / v, Math.SQRT2, 1e-12));
});

test('the potential is negative and the climb to 400 km costs 3.7 MJ per kilogram', () => {
  const p = G.potential('earth', 0, 4e5);
  assert.ok(p.potential < 0);
  assert.ok(near(p.energyPerKg / 1e6, 3.696, 0.01));
  assert.ok(near(p.energyToInfinity, G.escape('earth', 0).speed ** 2 / 2, 1e3));
});

test('Kepler gives fifteen and a half for 400 km against geostationary', () => {
  assert.ok(near(G.kepler('earth', 4e5, 35793e3).ratio, 15.543, 0.05));
  assert.ok(near(G.kepler('earth', 4e5, 4e5).ratio, 1, 1e-12));
});

test('every refusal carries its Arabic message', () => {
  assert.throws(() => G.body('venus'), /الجسم لازم يكون من القائمة/);
  assert.throws(() => G.field('earth', -1), /الارتفاع مش ممكن يكون سالب/);
  assert.throws(() => G.orbit('earth', -5), /الارتفاع مش ممكن يكون سالب/);
  assert.throws(() => G.escape('moon', -5), /الارتفاع مش ممكن يكون سالب/);
  assert.throws(() => G.kepler('earth', 0, -1), /الارتفاع مش ممكن يكون سالب/);
});

test('the three bodies are listed with their Arabic names', () => {
  const names = G.bodies().map((b) => b.nameAr);
  assert.deepEqual(names, ['الأرض', 'القمر', 'المريخ']);
});

test('the constants are the defined ones', () => {
  assert.equal(G.G, 6.6743e-11);
  assert.ok(near(G.body('earth').gm, 3.98617e14, 1e10));
});

test('the library works in a bare context with no module object', () => {
  const sandbox = {};
  vm.createContext(sandbox);
  vm.runInContext(libSource, sandbox);
  assert.ok(sandbox.Gravity);
  assert.ok(near(sandbox.Gravity.field('earth', 0).field, 9.820, 0.002));
});

test('the page loads the same library and carries no constants of its own', () => {
  const tags = pageSource.match(/<script src="lib\.js[^"]*"><\/script>/g) || [];
  assert.equal(tags.length, 1);
  ['Gravity.field', 'Gravity.orbit', 'Gravity.stationary', 'Gravity.escape', 'Gravity.potential', 'Gravity.kepler'].forEach((call) => {
    assert.ok(pageSource.includes(call), 'the page must call ' + call);
  });
  assert.ok(!/6\.674|5\.972|7\.342|6\.417/.test(pageSource), 'the page must not carry the constants itself');
});
