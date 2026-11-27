const calculateStreaks = (dateStrings) => {
  if (!dateStrings || dateStrings.length === 0) {
    return { currentStreak: 0, longestStreak: 0, totalCheckIns: 0 };
  }

  const uniqueDates = Array.from(new Set(dateStrings)).sort();
  const toUtcDayMs = (str) => {
    const [y, m, d] = str.split('-').map(Number);
    return Date.UTC(y, m - 1, d);
  };
  const ONE_DAY_MS = 24 * 60 * 60 * 1000;

  let longestStreak = 1;
  let running = 1;

  for (let i = 1; i < uniqueDates.length; i++) {
    const diff = toUtcDayMs(uniqueDates[i]) - toUtcDayMs(uniqueDates[i - 1]);
    if (diff === ONE_DAY_MS) {
      running += 1;
      if (running > longestStreak) longestStreak = running;
    } else {
      running = 1;
    }
  }

  const now = new Date();
  const todayStr = now.toISOString().slice(0, 10);
  const yesterdayStr = new Date(Date.now() - ONE_DAY_MS).toISOString().slice(0, 10);

  const lastDate = uniqueDates[uniqueDates.length - 1];
  let currentStreak = 0;

  if (lastDate === todayStr || lastDate === yesterdayStr) {
    currentStreak = 1;
    for (let i = uniqueDates.length - 1; i > 0; i--) {
      const diff = toUtcDayMs(uniqueDates[i]) - toUtcDayMs(uniqueDates[i - 1]);
      if (diff === ONE_DAY_MS) {
        currentStreak += 1;
      } else {
        break;
      }
    }
  }

  return {
    currentStreak,
    longestStreak,
    totalCheckIns: uniqueDates.length
  };
};

module.exports = { calculateStreaks };
