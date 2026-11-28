
/**
 * Tính tổng số phút đã ghi nhận cho một sở thích.
 */
export const getTotalMinutes = (timeLogs, hobbyId) => {
  return timeLogs
    .filter((log) => log.hobbyId === hobbyId)
    .reduce(
      (total, log) => total + Number(log.durationMinutes || 0),
      0
    );
};

/**
 * Chuyển phút thành giờ.
 */
export const minutesToHours = (minutes) => {
  return Number((minutes / 60).toFixed(2));
};

/**
 * Tính tổng số giờ đã thực hiện.
 */
export const getTotalHours = (timeLogs, hobbyId) => {
  return minutesToHours(getTotalMinutes(timeLogs, hobbyId));
};

/**
 * Tính tỷ lệ hoàn thành mục tiêu.
 * Cho phép vượt quá 100%.
 */
export const getProgressPercentage = (completedHours, targetHours) => {
  if (!targetHours || targetHours <= 0) {
    return 0;
  }

  return Math.round((completedHours / targetHours) * 100);
};

/**
 * Định dạng số phút thành giờ và phút.
 */
export const formatDuration = (totalMinutes) => {
  const minutes = Math.max(0, Math.floor(Number(totalMinutes) || 0));

  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;

  return `${hours} giờ ${remainingMinutes} phút`;
};


/**
 * Tính tổng số giờ của tất cả sở thích.
 * Sử dụng completedHours để bảo toàn giờ lịch sử.
 */
export const getAllCompletedHours = (hobbies) => {
  return hobbies.reduce(
    (total, hobby) =>
      total + Number(hobby.completedHours || 0),
    0
  );
};

/**
 * Đếm số sở thích đã có thời gian tích lũy.
 */
export const getHobbiesWithProgress = (hobbies) => {
  return hobbies.filter(
    (hobby) => Number(hobby.completedHours || 0) > 0
  );
};

/**
 * Tính số giờ còn lại để đạt mục tiêu.
 */
export const getRemainingHours = (completedHours, targetHours) => {
  return Math.max(
    0,
    Number(targetHours || 0) - Number(completedHours || 0)
  );
};
