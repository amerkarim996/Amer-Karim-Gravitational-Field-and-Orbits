# Amer Karim · Gravitational Field and Orbits

Field strength, orbital speed and period, the stationary orbit, escape speed, potential and Kepler's third law, for the Earth, the Moon and Mars. In Arabic.

**Live:** https://amerkarim996.github.io/Amer-Karim-Gravitational-Field-and-Orbits/

## What it does

Pick a body and a height, and the same two numbers drive every card.

1. **The field.** `g = GM/r²` at the surface plus the height, beside the surface value and the fraction that is left.
2. **A circular orbit.** `v = √(GM/r)` and `T = 2πr/v`, in km/s and in minutes and hours.
3. **The stationary orbit.** The radius whose period equals the body's own rotation, solved from `r = ∛(GM T² / 4π²)`. For the Earth that is 35793 km up, matching the textbook 36000 km; Mars gets its own, far lower.
4. **Escape and potential.** `√(2GM/r)` at that height, the potential `−GM/r` per kilogram, and the work needed to climb from one height to another. Escape from the surface comes out as exactly √2 times the surface orbit speed, which is the check that the two formulas agree.
5. **Kepler.** `(r₂/r₁)^1.5` between the two heights, with the radius ratio beside it so the exponent can be seen at work.

Heights are in kilometres on the page and in metres inside the library. A body that is not in the list, and a negative height, are refused in Arabic.

## The library

`lib.js` is a UMD module: the page loads it with a `<script>` tag and the tests import the same file.

```js
Gravity.field('earth', 0).field              // 9.820 m/s²
Gravity.orbit('earth', 4e5).speed            // 7673 m/s
Gravity.stationary('earth').altitudeM        // about 3.58e7 m
Gravity.escape('earth', 0).speed             // 11186 m/s
Gravity.potential('earth', 0, 4e5).energyPerKg  // about 3.7 MJ/kg
Gravity.kepler('earth', 4e5, 35793e3).ratio  // about 15.5
```

## Tests

```bash
npm test
```

Sixteen tests with the built-in `node:test` runner: the surface field, the inverse square fall with height, the Moon and Mars, the 400 km orbit, a higher orbit being slower, the geostationary altitude, speed and period, the Martian stationary orbit, escape from the Earth and the Moon, escape being √2 times the surface orbit, the potential and the climb to 400 km, Kepler's ratio and its 1 for equal radii, five refusals with their Arabic messages, the three bodies and their names, the constants, the library in a bare `vm` context, and the page loading that same library without carrying the constants itself.

CI runs the suite on Node 18, 20 and 22 on every push.

MIT © Amer Karim
