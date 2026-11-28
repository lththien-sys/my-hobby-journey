
const toLocalDate = (value) => {
  if (!value) return null;

  const [year, month, day] = String(value)
    .slice(0, 10)
    .split("-")
    .map(Number);

  if (!year || !month || !day) return null;

  const date = new Date(year, month - 1, day);

  return Number.isNaN(date.getTime()) ? null : date;
};

const dateKey = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const getActiveDates = (timeLogs) => {
  const dates = new Set();

  timeLogs.forEach((log) => {
    const date = toLocalDate(log.date);

    if (date && Number(log.durationMinutes) > 0) {
      dates.add(dateKey(date));
    }
  });

  return dates;
};

const getStreaks = (activeDates) => {
  const sortedDates = [...activeDates].sort();

  let longestStreak = 0;
  let runningStreak = 0;
  let previousDate = null;

  sortedDates.forEach((key) => {
    const currentDate = toLocalDate(key);

    if (previousDate) {
      const difference = Math.round(
        (currentDate - previousDate) / 86400000
      );

      runningStreak = difference === 1 ? runningStreak + 1 : 1;
    } else {
      runningStreak = 1;
    }

    longestStreak = Math.max(longestStreak, runningStreak);
    previousDate = currentDate;
  });

  return { longestStreak };
};

export const getAchievementEligibility = (
  hobbies = [],
  timeLogs = []
) => {
  const activeDates = getActiveDates(timeLogs);
  const { longestStreak } = getStreaks(activeDates);

  // completedHours bao gồm cả số giờ lịch sử chưa có nhật ký.
  const totalHours = hobbies.reduce(
    (sum, hobby) =>
      sum + Math.max(0, Number(hobby.completedHours) || 0),
    0
  );

  const hobbiesWithActivity = hobbies.filter(
    (hobby) => Number(hobby.completedHours) > 0
  );

  const hobbiesOver100Hours = hobbies.filter(
    (hobby) => Number(hobby.completedHours) > 100
  );

  // Các thành tựu 500 giờ dùng mốc 500 giờ cố định,
  // không phụ thuộc targetHours tùy chỉnh của từng sở thích.
  const hobbiesAt500Hours = hobbies.filter(
    (hobby) => Number(hobby.completedHours) >= 500
  );

  return {
    // Nhóm 1: Khởi nguyên
    "first-activity": timeLogs.some(
      (log) =>
        Number(log.durationMinutes) > 0 &&
        toLocalDate(log.date)
    ),

    "three-active-days": activeDates.size >= 3,
    "ten-active-days": activeDates.size >= 10,

    // Nhóm 2: Tu luyện
    "streak-7": longestStreak >= 7,
    "streak-30": longestStreak >= 30,
    "streak-50": longestStreak >= 50,
    "streak-100": longestStreak >= 100,

    // Nhóm 3: Tích lũy tinh lực
    "hours-10": totalHours >= 10,
    "hours-50": totalHours >= 50,
    "hours-100": totalHours >= 100,
    "hours-250": totalHours >= 250,
    "hours-500": totalHours >= 500,

    // Nhóm 4: Khám phá
    "five-hobbies": hobbiesWithActivity.length >= 5,
    "ten-hobbies-over-100": hobbiesOver100Hours.length >= 10,
    "one-hobby-500": hobbiesAt500Hours.length >= 1,

    // Nhóm 5: Thần thoại
    "three-hobbies-500": hobbiesAt500Hours.length >= 3,
    "universe-500": totalHours >= 500,
  };
};

export const getAchievementCount = (unlockedAt = {}) =>
  Object.keys(unlockedAt).length;
