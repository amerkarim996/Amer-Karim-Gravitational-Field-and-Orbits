/*
 * The gravitational field, orbits, escape and potential, for a few real bodies.
 * Every number on the page comes from this file, and the tests run this file.
 * Amer Karim - MIT
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.Gravity = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var G = 6.67430e-11;

  var BODIES = {
    earth: { nameAr: 'الأرض', massKg: 5.9722e24, radiusM: 6.371e6, dayS: 86164, dayAr: 'يوم نجمي' },
    moon: { nameAr: 'القمر', massKg: 7.342e22, radiusM: 1.7374e6, dayS: 2360591, dayAr: 'شهر نجمي' },
    mars: { nameAr: 'المريخ', massKg: 6.4171e23, radiusM: 3.3895e6, dayS: 88642, dayAr: 'يوم نجمي' }
  };

  function fail(message) {
    throw new Error(message);
  }

  function body(key) {
    var b = BODIES[key];
    if (!b) fail('الجسم لازم يكون من القائمة: الأرض أو القمر أو المريخ');
    return {
      key: key,
      nameAr: b.nameAr,
      massKg: b.massKg,
      radiusM: b.radiusM,
      dayS: b.dayS,
      dayAr: b.dayAr,
      gm: G * b.massKg
    };
  }

  function list() {
    return Object.keys(BODIES).map(function (k) { return { key: k, nameAr: BODIES[k].nameAr }; });
  }

  function height(value) {
    var h = Number(value);
    if (!isFinite(h) || h < 0) fail('الارتفاع مش ممكن يكون سالب');
    return h;
  }

  /* g = GM / r^2 at a height above the surface. */
  function field(key, heightM) {
    var b = body(key);
    var h = height(heightM);
    var r = b.radiusM + h;
    return { radiusM: r, field: b.gm / (r * r), surfaceField: b.gm / (b.radiusM * b.radiusM) };
  }

  /* A circular orbit at that height: v = sqrt(GM / r), T = 2 pi r / v. */
  function orbit(key, heightM) {
    var b = body(key);
    var h = height(heightM);
    var r = b.radiusM + h;
    var v = Math.sqrt(b.gm / r);
    var period = 2 * Math.PI * r / v;
    return { radiusM: r, speed: v, periodS: period, periodMin: period / 60, periodHours: period / 3600 };
  }

  /* The orbit whose period equals the body's own rotation: it hangs over one point. */
  function stationary(key) {
    var b = body(key);
    if (!(b.dayS > 0)) fail('الجسم لازم يكون له يوم محدد لعمل مدار ثابت');
    var r = Math.cbrt(b.gm * b.dayS * b.dayS / (4 * Math.PI * Math.PI));
    return { radiusM: r, altitudeM: r - b.radiusM, speed: Math.sqrt(b.gm / r), periodS: b.dayS };
  }

  /* Escape speed from that height: sqrt(2 GM / r). */
  function escape(key, heightM) {
    var b = body(key);
    var h = height(heightM);
    var r = b.radiusM + h;
    return { radiusM: r, speed: Math.sqrt(2 * b.gm / r) };
  }

  /* Potential per kilogram, and the energy needed to get from one height to another. */
  function potential(key, heightM, otherHeightM) {
    var b = body(key);
    var h = height(heightM);
    var r = b.radiusM + h;
    var v = -b.gm / r;
    var out = { radiusM: r, potential: v, energyToInfinity: -v };
    if (otherHeightM !== undefined && otherHeightM !== null) {
      var h2 = height(otherHeightM);
      var r2 = b.radiusM + h2;
      out.otherRadiusM = r2;
      out.otherPotential = -b.gm / r2;
      out.energyPerKg = out.otherPotential - v;
    }
    return out;
  }

  /* Kepler's third law between two circular orbits of the same body. */
  function kepler(key, heightA, heightB) {
    var b = body(key);
    var ra = b.radiusM + height(heightA);
    var rb = b.radiusM + height(heightB);
    if (rb <= 0) fail('نصف القطر لازم يكون أكبر من صفر');
    return { ratio: Math.pow(rb / ra, 1.5), radiusA: ra, radiusB: rb };
  }

  return { G: G, bodies: list, body: body, field: field, orbit: orbit, stationary: stationary, escape: escape, potential: potential, kepler: kepler };
});
