// utils.js

// function findClosestWithinRadius(points, location, radius) {
//   let closest = { point: null, dist: Infinity };
//   for (const point of points) {
//     const dx = x(point.values[series.x]) - location[0];
//     const dy = y(point.values[series.y]) - location[1];
//     const dist = dx * dx + dy * dy;
//     if (dist < radius && dist < closest.dist) {
//       closest = { point: point, dist: dist };
//     }
//   }
//   return closest;
// }

function linearFit(points) {
  valid = points.filter(p =>
    Number.isFinite(p.x) &&
    Number.isFinite(p.y) &&
    p.x !== 0 && p.y !== 0
  );

  const n = valid.length;
  if (n >= 2) {
    const sums = valid.reduce((acc, { x, y }) => {
      acc.x += x; 
      acc.y += y; 
      acc.xy += x * y; 
      acc.xx += x * x; 
      return acc;
    }, { x: 0, y: 0, xy: 0, xx: 0 });

    const m = (n * sums.xy - sums.x * sums.y) / (n * sums.xx - sums.x * sums.x);
    const b = (sums.y - m * sums.x) / n;

    return (x) => m * x + b;
  }
}


function exponentialFit(points) {
  const valid = points.filter(p =>
    Number.isFinite(p.x) &&
    Number.isFinite(p.y) &&
    p.x > 0 && p.y > 0
  );

  const n = valid.length;
  if (n >= 2) {
    const sums = valid.reduce((acc, { x, y }) => {
      const logY = Math.log(y);
      acc.x += x;
      acc.logY += logY;
      acc.xLogY += x * logY;
      acc.xx += x * x;
      return acc;
    }, { x: 0, logY: 0, xLogY: 0, xx: 0 });

    const b = (n * sums.xLogY - sums.x * sums.logY) / (n * sums.xx - sums.x * sums.x);
    const a = Math.exp((sums.logY - b * sums.x) / n);

    return (x) => a * Math.exp(b * x);
  }
}


function inverseFit(points) {
  const valid = points.filter(p =>
    Number.isFinite(p.x) &&
    Number.isFinite(p.y) &&
    p.x > 0 && p.y > 0
  );

  const n = valid.length;
  if (n >= 2) {
    const transformed = valid.map(({ x, y }) => ({ z: 1 / x, y }));

    const sums = transformed.reduce((acc, { z, y }) => {
      acc.z += z;
      acc.y += y;
      acc.zy += z * y;
      acc.zz += z * z;
      return acc;
    }, { z: 0, y: 0, zy: 0, zz: 0 });

    const k = sums.zy / sums.zz;

    return (x) => k / x;
  }
}


function logExpFit(points, k = 0.05) {
  const valid = points.filter(p =>
    Number.isFinite(p.x) &&
    Number.isFinite(p.y) &&
    p.x > 0 && p.y > 0
  );

  if (valid.length > 3) {
    const transformed = valid.map(({ x, y }) => ({
      logx: Math.log(x),
      expx: Math.exp(k * x),
      y
    }));

    const X = transformed.map(({ logx, expx }) => [logx, expx, 1]);
    const Y = transformed.map(d => d.y);

    // Solve for [a, b, c] using normal equations: (XᵀX)⁻¹ Xᵀ Y
    const XT = math.transpose(X);
    const XTX = math.multiply(XT, X);
    const XTY = math.multiply(XT, Y);
    const coeffs = math.lusolve(XTX, XTY).map(row => row[0]);

    const [a, b, c] = coeffs;

    console.log(`y = ${a.toFixed(3)}·log(x) + ${b.toFixed(3)}·e^(${k}·x) + ${c.toFixed(3)}`);

    return (x) => a * Math.log(x) + b * Math.exp(k * x) + c;
  }
}