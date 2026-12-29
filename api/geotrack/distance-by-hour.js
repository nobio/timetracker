const hourMs = 60 * 60 * 1000;

// Tracks are sorted by date. Each point carries the metres since the previous one.
module.exports = (tracks) => {
  const hours = new Map();
  for (let i = 1; i < tracks.length; i++) {
    const start = tracks[i - 1].date.getTime();
    const end = tracks[i].date.getTime();
    const { dist } = tracks[i];
    let counted = 0;
    let hour = Math.floor(start / hourMs) * hourMs;
    do {
      // Assume constant speed between samples. Round cumulative distance so
      // the buckets add up to the original segment, even across midnight.
      const next = hour + hourMs;
      const travelled = next >= end ? dist : Math.round(dist * (next - start) / (end - start));
      hours.set(hour, (hours.get(hour) || 0) + travelled - counted);
      counted = travelled;
      hour = next;
    } while (hour < end);
  }
  return Array.from(hours, ([time, metres]) => ({ hour: new Date(time).toISOString(), metres }));
};
