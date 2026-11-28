
/**
 * Tổng hợp thống kê theo từng nhóm sở thích.
 */
export const getCategoryStatistics = (hobbies, categories) => {
  return categories.map((category) => {
    const categoryHobbies = hobbies.filter(
      (hobby) => hobby.categoryId === category.id
    );

    const totalHours = categoryHobbies.reduce(
      (total, hobby) =>
        total + Number(hobby.completedHours || 0),
      0
    );

    const hobbiesWithProgress = categoryHobbies.filter(
      (hobby) => Number(hobby.completedHours || 0) > 0
    );

    return {
      id: category.id,
      name: category.name,
      totalHours,
      hobbyCount: categoryHobbies.length,
      hobbiesWithProgress: hobbiesWithProgress.length,
    };
  });
};

/**
 * Đếm số sở thích đã đạt mục tiêu.
 */
export const getCompletedGoalCount = (hobbies) => {
  return hobbies.filter((hobby) => {
    const completedHours = Number(hobby.completedHours || 0);
    const targetHours = Number(hobby.targetHours || 500);

    return completedHours >= targetHours;
  }).length;
};

/**
 * Tính tổng số giờ của nhật ký mới.
 */
export const getLoggedHours = (timeLogs) => {
  const totalMinutes = timeLogs.reduce(
    (total, log) =>
      total + Number(log.durationMinutes || 0),
    0
  );

  return Number((totalMinutes / 60).toFixed(2));
};
