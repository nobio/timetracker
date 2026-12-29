const assert = require('node:assert/strict');
const distanceByHour = require('../api/geotrack/distance-by-hour');

describe('hourly tracking distance', () => {
  it('has no segments for an empty track or one point', () => {
    assert.deepEqual(distanceByHour([]), []);
    assert.deepEqual(distanceByHour([{ date: new Date() }]), []);
  });

  it('splits segments at hour boundaries without losing metres to rounding', () => {
    const tracks = [
      { date: new Date('2025-01-01T23:30Z') },
      { date: new Date('2025-01-02T01:30Z'), dist: 101 },
      { date: new Date('2025-01-02T02:00Z'), dist: 10 },
    ];
    assert.deepEqual(distanceByHour(tracks), [
      { hour: '2025-01-01T23:00:00.000Z', metres: 25 },
      { hour: '2025-01-02T00:00:00.000Z', metres: 51 },
      { hour: '2025-01-02T01:00:00.000Z', metres: 35 },
    ]);
  });

  it('counts simultaneous readings and stationary intervals', () => {
    const date = new Date('2025-01-01T10:00Z');
    const result = distanceByHour([
      { date }, { date, dist: 14 }, { date: new Date('2025-01-01T12:00Z'), dist: 0 },
    ]);
    assert.deepEqual(result.map((bucket) => bucket.metres), [14, 0]);
  });
});
