
// Các hàm hỗ trợ tính toán kế hoạch luyện tập.
// Ngày được xử lý theo giờ địa phương để tránh lệch ngày do múi giờ UTC.

const parseLocalDate = (dateString) => {
  if (!dateString || typeof dateString !== "string") return null;

  const match = dateString.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return null;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(year, month - 1, day);

  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return null;
  }

  date.setHours(0, 0, 0, 0);
  return date;
};

const toLocalDateString = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

// Tính số phút còn thiếu để đạt mục tiêu.
export const getRemainingMinutes = (
  completedHours,
  targetHours = 500
) => {
  const completed = Math.max(0, Number(completedHours) || 0);
  const target = Math.max(0, Number(targetHours) || 0);

  return Math.max(0, Math.ceil((target - completed) * 60));
};

// Tính tổng số phút dự kiến luyện tập trong một tuần.
export const getWeeklyPlannedMinutes = (weeklySchedule = []) => {
  if (!Array.isArray(weeklySchedule)) return 0;

  return weeklySchedule.reduce((total, session) => {
    const day = Number(session?.day);
    const duration = Number(session?.durationMinutes);

    if (
      Number.isInteger(day) &&
      day >= 0 &&
      day <= 6 &&
      Number.isFinite(duration) &&
      duration > 0
    ) {
      return total + duration;
    }

    return total;
  }, 0);
};

/**
 * Tính ngày dự kiến đạt mục tiêu.
 *
 * weeklySchedule:
 * [
 *   { day: 1, durationMinutes: 60 },
 *   { day: 3, durationMinutes: 90 }
 * ]
 *
 * Quy ước:
 * 0 = Chủ nhật
 * 1 = Thứ hai
 * 2 = Thứ ba
 * 3 = Thứ tư
 * 4 = Thứ năm
 * 5 = Thứ sáu
 * 6 = Thứ bảy
 */

export const getEstimatedCompletionDate = ({
  startDate,
  weeklySchedule = [],
  completedHours = 0,
  targetHours = 500,
  today = new Date(),
}) => {
  const remainingMinutes = getRemainingMinutes(
    completedHours,
    targetHours
  );

  if (remainingMinutes <= 0) {
    return { date: null, reason: "completed" };
  }

  const plannedWeeklyMinutes =
    getWeeklyPlannedMinutes(weeklySchedule);

  if (plannedWeeklyMinutes <= 0) {
    return { date: null, reason: "no-schedule" };
  }

  const parsedStartDate = parseLocalDate(startDate);

  if (!parsedStartDate) {
    return { date: null, reason: "invalid-start-date" };
  }

  const todayDate = new Date(
    today.getFullYear(),
    today.getMonth(),
    today.getDate()
  );

  // Nếu ngày bắt đầu đã qua, dự báo từ hôm nay.
  // Nếu ngày bắt đầu ở tương lai, dự báo từ ngày đó.
  const cursor = new Date(
    Math.max(parsedStartDate.getTime(), todayDate.getTime())
  );

  const sessionsByDay = new Map();

  weeklySchedule.forEach((session) => {
    const day = Number(session?.day);
    const duration = Number(session?.durationMinutes);

    if (
      Number.isInteger(day) &&
      day >= 0 &&
      day <= 6 &&
      Number.isFinite(duration) &&
      duration > 0
    ) {
      sessionsByDay.set(
        day,
        (sessionsByDay.get(day) || 0) + duration
      );
    }
  });

  let accumulatedMinutes = 0;

  // Giới hạn tìm kiếm tối đa 100 năm.
  const maxDaysToSearch = 365 * 100;

  for (let index = 0; index < maxDaysToSearch; index += 1) {
    const sessionMinutes =
      sessionsByDay.get(cursor.getDay()) || 0;

    if (sessionMinutes > 0) {
      accumulatedMinutes += sessionMinutes;

      if (accumulatedMinutes >= remainingMinutes) {
        return {
          date: toLocalDateString(cursor),
          reason: "estimated",
        };
      }
    }

    cursor.setDate(cursor.getDate() + 1);
  }

  return { date: null, reason: "out-of-range" };
};

// Chuyển ngày YYYY-MM-DD thành DD/MM/YYYY.
export const formatPlanDate = (dateString) => {
  const date = parseLocalDate(dateString);

  if (!date) return "";

  return new Intl.DateTimeFormat("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(date);
};
