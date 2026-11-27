const PORTUGAL_POLYGON: [number, number][] = [
  [-8.84, 41.88], [-8.48, 42.07], [-8.18, 41.87], [-7.25, 41.90],
  [-6.55, 41.75], [-6.28, 41.30], [-6.50, 41.28], [-6.80, 41.10],
  [-7.05, 40.78], [-6.83, 40.62], [-7.00, 40.15], [-6.95, 39.55],
  [-7.30, 39.29], [-7.10, 38.88], [-7.35, 38.45], [-7.45, 38.12],
  [-7.44, 37.53], [-7.44, 37.21], [-7.90, 37.00], [-8.54, 37.14],
  [-9.00, 37.02], [-9.22, 38.40], [-9.44, 38.75], [-9.50, 38.78],
  [-9.38, 39.36], [-9.14, 39.51], [-8.86, 40.15], [-8.75, 40.65],
  [-8.68, 41.14], [-8.83, 41.69], [-8.84, 41.88],
];

export function isInPortugal(lat: number, lng: number): boolean {
  let inside = false;
  for (let i = 0, j = PORTUGAL_POLYGON.length - 1; i < PORTUGAL_POLYGON.length; j = i++) {
    const [xi, yi] = PORTUGAL_POLYGON[i];
    const [xj, yj] = PORTUGAL_POLYGON[j];
    if (yi > lat !== yj > lat && lng < ((xj - xi) * (lat - yi)) / (yj - yi) + xi) {
      inside = !inside;
    }
  }
  return inside;
}

export { PORTUGAL_POLYGON };
