
import { useEffect, useMemo, useState } from "react";
import {
  formatPlanDate,
  getEstimatedCompletionDate,
  getWeeklyPlannedMinutes,
} from "@/utils/planUtils";
import "./Schedule.css";

const WEEKDAYS = [
  { day: 1, label: "Thứ hai" },
  { day: 2, label: "Thứ ba" },
  { day: 3, label: "Thứ tư" },
  { day: 4, label: "Thứ năm" },
  { day: 5, label: "Thứ sáu" },
  { day: 6, label: "Thứ bảy" },
  { day: 0, label: "Chủ nhật" },
];

const getToday = () => {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const createEmptySchedule = () =>
  WEEKDAYS.map(({ day }) => ({
    day,
    durationMinutes: 60,
    enabled: false,
  }));

const formatHours = (minutes) => {
  const hours = minutes / 60;
  return Number.isInteger(hours)
    ? `${hours} giờ`
    : `${Number(hours.toFixed(2))} giờ`;
};


const parseCalendarDate = (value) => {
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, month - 1, day);
};

const toCalendarDateString = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const startOfWeek = (date) => {
  const result = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  result.setDate(result.getDate() - ((result.getDay() + 6) % 7));
  return result;
};

const addCalendarDays = (date, amount) => {
  const result = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  result.setDate(result.getDate() + amount);
  return result;
};

const formatCalendarHeading = (date, mode) => {
  if (mode === "month") {
    return new Intl.DateTimeFormat("vi-VN", {
      month: "long", year: "numeric",
    }).format(date);
  }
  if (mode === "week") {
    const first = startOfWeek(date);
    const last = addCalendarDays(first, 6);
    const format = (item) => new Intl.DateTimeFormat("vi-VN", {
      day: "2-digit", month: "2-digit", year: "numeric",
    }).format(item);
    return `${format(first)} – ${format(last)}`;
  }
  return new Intl.DateTimeFormat("vi-VN", {
    weekday: "long", day: "2-digit", month: "long", year: "numeric",
  }).format(date);
};

const getCalendarDateStatus = ({ dateString, todayString, planned, actualMinutes }) => {
  if (actualMinutes > 0) return "completed";
  if (!planned) return "empty";
  if (dateString === todayString) return "today";
  if (dateString < todayString) return "missed";
  return "planned";
};

function Schedule({ hobbies, plans, timeLogs = [], onSavePlan, onDeletePlan }) {
  const [selectedHobbyId, setSelectedHobbyId] = useState("");
  const [hobbySearch, setHobbySearch] = useState("");
  const [startDate, setStartDate] = useState(getToday());
  const [weeklySchedule, setWeeklySchedule] = useState(createEmptySchedule);
  const [calendarMode, setCalendarMode] = useState("month");
  const [calendarDate, setCalendarDate] = useState(() => parseCalendarDate(getToday()));
  const [selectedCalendarDate, setSelectedCalendarDate] = useState(getToday());

  const selectedHobby = hobbies.find(
    (hobby) => hobby.id === selectedHobbyId
  );

  const selectedPlan = plans.find(
    (plan) => plan.hobbyId === selectedHobbyId
  );

  // Khi chọn sở thích, nạp kế hoạch đã lưu nếu có.
  useEffect(() => {
    if (!selectedHobbyId) return;

    if (selectedPlan) {
      setStartDate(selectedPlan.startDate || getToday());

      setWeeklySchedule(
        WEEKDAYS.map(({ day }) => {
          const session = (selectedPlan.weeklySchedule || []).find(
            (item) => Number(item.day) === day
          );

          return {
            day,
            durationMinutes: session?.durationMinutes || 60,
            enabled: Boolean(session),
          };
        })
      );
    } else {
      setStartDate(getToday());
      setWeeklySchedule(createEmptySchedule());
    }
  }, [selectedHobbyId, plans]);

  const activeSessions = useMemo(
    () =>
      weeklySchedule
        .filter((session) => session.enabled)
        .map(({ day, durationMinutes }) => ({
          day,
          durationMinutes: Number(durationMinutes),
        })),
    [weeklySchedule]
  );

  const weeklyMinutes = getWeeklyPlannedMinutes(activeSessions);

  const estimate = selectedHobby
    ? getEstimatedCompletionDate({
        startDate,
        weeklySchedule: activeSessions,
        completedHours: selectedHobby.completedHours,
        targetHours: selectedHobby.targetHours || 500,
      })
    : { date: null, reason: "no-schedule" };

  const updateSession = (day, changes) => {
    setWeeklySchedule((previous) =>
      previous.map((session) =>
        session.day === day ? { ...session, ...changes } : session
      )
    );
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    if (!selectedHobbyId || !startDate) {
      alert("Vui lòng chọn sở thích và ngày bắt đầu.");
      return;
    }

    if (activeSessions.length === 0) {
      alert("Vui lòng chọn ít nhất một ngày luyện tập.");
      return;
    }

    const invalidDuration = activeSessions.some(
      (session) =>
        !Number.isFinite(session.durationMinutes) ||
        session.durationMinutes <= 0
    );

    if (invalidDuration) {
      alert("Thời lượng mỗi buổi phải lớn hơn 0 phút.");
      return;
    }

    onSavePlan({
      hobbyId: selectedHobbyId,
      startDate,
      weeklySchedule: activeSessions,
      status: "active",
    });

    alert("Đã lưu kế hoạch thành công!");
  };

  const handleDelete = (hobbyId) => {
    if (window.confirm("Bạn có chắc muốn xóa kế hoạch này?")) {
      onDeletePlan(hobbyId);

      if (selectedHobbyId === hobbyId) {
        setSelectedHobbyId("");
      }
    }
  };


  const todayString = getToday();
  const getDayEntries = (dateString) => {
    const date = parseCalendarDate(dateString);
    const weekday = date.getDay();

    const plannedEntries = plans.flatMap((plan) => {
      if (dateString < plan.startDate) return [];
      const hobby = hobbies.find((item) => item.id === plan.hobbyId);
      if (!hobby) return [];
      const session = (plan.weeklySchedule || []).find(
        (item) => Number(item.day) === weekday
      );
      if (!session) return [];
      return [{
        hobbyId: hobby.id,
        hobbyName: hobby.name,
        plannedMinutes: Number(session.durationMinutes) || 0,
      }];
    });

    const actualEntries = timeLogs
      .filter((log) => log.date === dateString)
      .map((log) => {
        const hobby = hobbies.find((item) => item.id === log.hobbyId);
        return {
          hobbyId: log.hobbyId,
          hobbyName: hobby?.name || "Sở thích",
          durationMinutes: Number(log.durationMinutes) || 0,
          activity: log.activity || "Hoạt động cá nhân",
        };
      });

    const actualMinutes = actualEntries.reduce(
      (total, entry) => total + entry.durationMinutes, 0
    );
    const planned = plannedEntries.length > 0;
    const status = getCalendarDateStatus({
      dateString, todayString, planned, actualMinutes,
    });
    return { plannedEntries, actualEntries, actualMinutes, planned, status };
  };

  const calendarDays = (() => {
    if (calendarMode === "day") return [calendarDate];
    if (calendarMode === "week") {
      const first = startOfWeek(calendarDate);
      return Array.from({ length: 7 }, (_, index) => addCalendarDays(first, index));
    }
    const firstOfMonth = new Date(calendarDate.getFullYear(), calendarDate.getMonth(), 1);
    const gridStart = startOfWeek(firstOfMonth);
    return Array.from({ length: 42 }, (_, index) => addCalendarDays(gridStart, index));
  })();

  const moveCalendar = (direction) => {
    let nextDate;

    if (calendarMode === "day") {
      nextDate = addCalendarDays(calendarDate, direction);
    } else if (calendarMode === "week") {
      nextDate = addCalendarDays(calendarDate, direction * 7);
    } else {
      nextDate = new Date(
        calendarDate.getFullYear(),
        calendarDate.getMonth() + direction,
        1
      );
    }

    setCalendarDate(nextDate);
    setSelectedCalendarDate(toCalendarDateString(nextDate));
  };

  const selectedDayDetails = getDayEntries(selectedCalendarDate);

  // Xác định đúng khoảng thời gian đang xem để tổng hợp kế hoạch và thực tế.
  const comparisonPeriod = (() => {
    if (calendarMode === "day") {
      return { start: toCalendarDateString(calendarDate), end: toCalendarDateString(calendarDate) };
    }

    if (calendarMode === "week") {
      const first = startOfWeek(calendarDate);
      return {
        start: toCalendarDateString(first),
        end: toCalendarDateString(addCalendarDays(first, 6)),
      };
    }

    const first = new Date(calendarDate.getFullYear(), calendarDate.getMonth(), 1);
    const last = new Date(calendarDate.getFullYear(), calendarDate.getMonth() + 1, 0);
    return {
      start: toCalendarDateString(first),
      end: toCalendarDateString(last),
    };
  })();

  const comparison = (() => {
    const plannedHobbyIds = new Set(plans.map((plan) => plan.hobbyId));
    const periodLogs = timeLogs.filter(
      (log) =>
        plannedHobbyIds.has(log.hobbyId) &&
        log.date >= comparisonPeriod.start &&
        log.date <= comparisonPeriod.end
    );

    let plannedMinutes = 0;
    let dueSessions = 0;
    let completedSessions = 0;

    plans.forEach((plan) => {
      const hobby = hobbies.find((item) => item.id === plan.hobbyId);
      if (!hobby) return;

      const current = parseCalendarDate(
        comparisonPeriod.start < plan.startDate ? plan.startDate : comparisonPeriod.start
      );
      const end = parseCalendarDate(comparisonPeriod.end);

      for (let date = current; date <= end; date = addCalendarDays(date, 1)) {
        const dateString = toCalendarDateString(date);
        // Chỉ tính buổi đã đến hạn; ngày trong tương lai chưa bị xem là chưa hoàn thành.
        if (dateString > todayString) continue;

        const session = (plan.weeklySchedule || []).find(
          (item) => Number(item.day) === date.getDay()
        );
        if (!session) continue;

        dueSessions += 1;
        plannedMinutes += Number(session.durationMinutes) || 0;

        const hasActualLog = periodLogs.some(
          (log) => log.hobbyId === plan.hobbyId && log.date === dateString &&
            Number(log.durationMinutes) > 0
        );
        if (hasActualLog) completedSessions += 1;
      }
    });

    const actualMinutes = periodLogs.reduce(
      (total, log) => total + (Number(log.durationMinutes) || 0),
      0
    );
    const missedSessions = Math.max(0, dueSessions - completedSessions);
    const completionRate = dueSessions > 0
      ? Math.round((completedSessions / dueSessions) * 100)
      : 0;

    return {
      plannedMinutes,
      actualMinutes,
      dueSessions,
      completedSessions,
      missedSessions,
      completionRate,
      differenceMinutes: actualMinutes - plannedMinutes,
    };
  })();

  const formatComparisonDuration = (minutes) => {
    const safeMinutes = Math.max(0, Math.round(minutes));
    const hours = Math.floor(safeMinutes / 60);
    const remaining = safeMinutes % 60;
    if (hours === 0) return `${remaining} phút`;
    if (remaining === 0) return `${hours} giờ`;
    return `${hours} giờ ${remaining} phút`;
  };

  return (
    <div className="schedule-page">
      <section className="schedule-intro">
        <span className="schedule-eyebrow">MY HOBBY JOURNEY</span>
        <h2>Lập kế hoạch cho điều bạn yêu thích</h2>
        <p>
          Chủ động sắp xếp thời gian mỗi tuần để từng bước tiến gần hơn
          đến mục tiêu 500 giờ.
        </p>
      </section>


      <section className="schedule-calendar-card">
        <div className="schedule-calendar-header">
          <div>
            <span className="schedule-eyebrow">MY HOBBY CALENDAR</span>
            <h3>Lịch luyện tập</h3>
          </div>
          <div className="schedule-calendar-modes">
            {[
              { id: "day", label: "Ngày" },
              { id: "week", label: "Tuần" },
              { id: "month", label: "Tháng" },
            ].map((mode) => (
              <button
                type="button"
                key={mode.id}
                className={calendarMode === mode.id ? "active" : ""}
                onClick={() => setCalendarMode(mode.id)}
              >
                {mode.label}
              </button>
            ))}
          </div>
        </div>

        <div className="schedule-calendar-navigation">
          <button type="button" onClick={() => moveCalendar(-1)} aria-label="Khoảng thời gian trước">‹</button>
          <strong>{formatCalendarHeading(calendarDate, calendarMode)}</strong>
          <button type="button" onClick={() => moveCalendar(1)} aria-label="Khoảng thời gian tiếp theo">›</button>
          <button
            type="button"
            className="schedule-today-button"
            onClick={() => {
              const today = parseCalendarDate(getToday());
              setCalendarDate(today);
              setSelectedCalendarDate(getToday());
            }}
          >
            Hôm nay
          </button>
        </div>

        <div className="schedule-calendar-legend">
          <span><i className="legend-today" />Hôm nay cần luyện tập</span>
          <span><i className="legend-planned" />Dự kiến luyện tập</span>
          <span><i className="legend-completed" />Đã ghi nhận</span>
          <span><i className="legend-missed" />Chưa ghi nhận</span>
        </div>

        {calendarMode !== "day" && (
          <div className="schedule-calendar-weekdays">
            {["Thứ hai", "Thứ ba", "Thứ tư", "Thứ năm", "Thứ sáu", "Thứ bảy", "Chủ nhật"].map((label) => (
              <span key={label}>{label}</span>
            ))}
          </div>
        )}

        <div className={`schedule-calendar-grid mode-${calendarMode}`}>
          {calendarDays.map((date) => {
            const dateString = toCalendarDateString(date);
            const details = getDayEntries(dateString);
            const outsideMonth = calendarMode === "month" &&
              date.getMonth() !== calendarDate.getMonth();

            return (
              <button
                type="button"
                key={dateString}
                className={[
                  "schedule-calendar-day",
                  `status-${details.status}`,
                  outsideMonth ? "outside-month" : "",
                  selectedCalendarDate === dateString ? "is-selected" : "",
                  dateString === todayString ? "is-today" : "",
                ].filter(Boolean).join(" ")}
                onClick={() => setSelectedCalendarDate(dateString)}
              >
                <span className="calendar-day-number">
                  {calendarMode === "day"
                    ? formatCalendarHeading(date, "day")
                    : date.getDate()}
                </span>
                {details.plannedEntries.length > 0 && (
                  <span className="calendar-day-summary">
                    {details.plannedEntries.length} lịch
                  </span>
                )}
                {details.actualMinutes > 0 && (
                  <span className="calendar-day-summary">
                    {formatHours(details.actualMinutes)} thực tế
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <div className="schedule-calendar-details">
          <div className="schedule-calendar-details-heading">
            <h4>Chi tiết ngày {formatPlanDate(selectedCalendarDate)}</h4>
            <span>
              {selectedDayDetails.plannedEntries.length} lịch dự kiến · {formatHours(selectedDayDetails.actualMinutes)} thực tế
            </span>
          </div>

          {selectedDayDetails.plannedEntries.length === 0 &&
          selectedDayDetails.actualEntries.length === 0 ? (
            <p className="schedule-calendar-empty">
              Ngày này không có lịch luyện tập hoặc hoạt động đã ghi nhận.
            </p>
          ) : (
            <div className="schedule-calendar-entry-list">
              {selectedDayDetails.plannedEntries.map((entry) => {
                const actualForHobby = selectedDayDetails.actualEntries
                  .filter((actual) => actual.hobbyId === entry.hobbyId)
                  .reduce((total, actual) => total + actual.durationMinutes, 0);

                return (
                  <article className="schedule-calendar-entry" key={`plan-${entry.hobbyId}`}>
                    <div>
                      <strong>{entry.hobbyName}</strong>
                      <p>Dự kiến: {formatHours(entry.plannedMinutes)}</p>
                    </div>
                    <span>Thực tế: {formatHours(actualForHobby)}</span>
                  </article>
                );
              })}

              {selectedDayDetails.actualEntries
                .filter((actual) => !selectedDayDetails.plannedEntries.some(
                  (planned) => planned.hobbyId === actual.hobbyId
                ))
                .map((actual, index) => (
                  <article className="schedule-calendar-entry actual-only" key={`actual-${actual.hobbyId}-${index}`}>
                    <div>
                      <strong>{actual.hobbyName}</strong>
                      <p>{actual.activity}</p>
                    </div>
                    <span>Thực tế: {formatHours(actual.durationMinutes)}</span>
                  </article>
                ))}
            </div>
          )}
        </div>
      </section>

      <section className="schedule-comparison-card">
        <div className="schedule-comparison-heading">
          <div>
            <span className="schedule-eyebrow">PLAN VS. ACTUAL</span>
            <h3>So sánh kế hoạch và thực tế</h3>
            <p>
              Kỳ đang xem: {formatPlanDate(comparisonPeriod.start)} – {formatPlanDate(comparisonPeriod.end)}
            </p>
          </div>
          <div className="schedule-completion-rate">
            <strong>{comparison.completionRate}%</strong>
            <span>Tỷ lệ hoàn thành buổi đến hạn</span>
          </div>
        </div>

        <div className="schedule-comparison-stats">
          <article className="schedule-comparison-stat">
            <span>Thời lượng dự kiến</span>
            <strong>{formatComparisonDuration(comparison.plannedMinutes)}</strong>
            <small>{comparison.dueSessions} buổi đã đến hạn</small>
          </article>
          <article className="schedule-comparison-stat">
            <span>Thời lượng thực tế</span>
            <strong>{formatComparisonDuration(comparison.actualMinutes)}</strong>
            <small>Gồm nhật ký của các sở thích đã lập kế hoạch</small>
          </article>
          <article className="schedule-comparison-stat">
            <span>Buổi đã thực hiện</span>
            <strong>{comparison.completedSessions}</strong>
            <small>Trong {comparison.dueSessions} buổi đến hạn</small>
          </article>
          <article className="schedule-comparison-stat">
            <span>Buổi chưa ghi nhận</span>
            <strong>{comparison.missedSessions}</strong>
            <small>Chỉ tính lịch trong hôm nay và quá khứ</small>
          </article>
        </div>

        <div className="schedule-comparison-progress">
          <div className="schedule-comparison-progress-track">
            <div style={{ width: `${comparison.completionRate}%` }} />
          </div>
          <p>
            {comparison.differenceMinutes > 0
              ? `Thời gian thực tế nhiều hơn kế hoạch ${formatComparisonDuration(comparison.differenceMinutes)}.`
              : comparison.differenceMinutes < 0
                ? `Thời gian thực tế ít hơn kế hoạch ${formatComparisonDuration(Math.abs(comparison.differenceMinutes))}.`
                : "Thời gian thực tế bằng thời lượng dự kiến."}
          </p>
        </div>

        <small className="schedule-comparison-note">
          Cách tính: một buổi được xem là đã thực hiện khi có ít nhất một nhật ký thời gian của đúng sở thích trong đúng ngày dự kiến. Thời lượng thực tế cộng tất cả nhật ký của các sở thích đã có kế hoạch trong kỳ; các buổi tương lai chưa được tính là bỏ lỡ.
        </small>
      </section>

      <section className="schedule-layout">
        {/* FORM TẠO VÀ CHỈNH SỬA KẾ HOẠCH */}
        <div className="schedule-card">
          <div className="schedule-heading">
            <div>
              <span className="schedule-eyebrow">CREATE YOUR PLAN</span>
              <h3>{selectedPlan ? "Chỉnh sửa kế hoạch" : "Tạo kế hoạch mới"}</h3>
            </div>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="schedule-field">
                <label htmlFor="schedule-hobby">Sở thích</label>

                <input
                    id="schedule-hobby"
                    type="text"
                    list="schedule-hobby-options"
                    value={hobbySearch}
                    onChange={(event) => {
                    const value = event.target.value;
                    setHobbySearch(value);

                    const matchedHobby = hobbies.find(
                        (hobby) =>
                        hobby.name.trim().toLowerCase() ===
                        value.trim().toLowerCase()
                    );

                    setSelectedHobbyId(matchedHobby?.id || "");
                    }}
                    placeholder="Nhập tên sở thích để tìm kiếm..."
                    autoComplete="off"
                    required
                />

                <datalist id="schedule-hobby-options">
                    {hobbies.map((hobby) => (
                    <option key={hobby.id} value={hobby.name} />
                    ))}
                </datalist>

                {!selectedHobbyId && hobbySearch.trim() !== "" && (
                    <small>Vui lòng chọn đúng tên sở thích từ danh sách gợi ý.</small>
                )}
                </div>

            <div className="schedule-field">
              <label htmlFor="schedule-start-date">
                Ngày bắt đầu kế hoạch
              </label>
              <input
                id="schedule-start-date"
                type="date"
                value={startDate}
                onChange={(event) => setStartDate(event.target.value)}
                required
              />
              <small>
                Nếu ngày bắt đầu đã qua, dự báo sẽ tính từ hôm nay.
              </small>
            </div>

            <div className="schedule-week-heading">
              <h4>Lịch luyện tập hằng tuần</h4>
              <p>Chọn ngày và thời lượng dự kiến cho từng buổi.</p>
            </div>

            <div className="schedule-days">
              {WEEKDAYS.map(({ day, label }) => {
                const session = weeklySchedule.find(
                  (item) => item.day === day
                );

                return (
                  <div
                    className={`schedule-day-row ${
                      session?.enabled ? "selected" : ""
                    }`}
                    key={day}
                  >
                    <label className="schedule-day-check">
                      <input
                        type="checkbox"
                        checked={Boolean(session?.enabled)}
                        onChange={(event) =>
                          updateSession(day, {
                            enabled: event.target.checked,
                          })
                        }
                      />
                      <span>{label}</span>
                    </label>

                    <div className="schedule-duration">
                      <input
                        type="number"
                        min="1"
                        step="1"
                        value={session?.durationMinutes ?? 60}
                        disabled={!session?.enabled}
                        onChange={(event) =>
                          updateSession(day, {
                            durationMinutes: event.target.value,
                          })
                        }
                        aria-label={`Thời lượng ${label}`}
                      />
                      <span>phút</span>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="schedule-week-total">
              <span>Tổng thời gian dự kiến mỗi tuần</span>
              <strong>{formatHours(weeklyMinutes)}</strong>
            </div>

            {selectedHobby && (
              <div className="schedule-estimate">
                <span className="schedule-eyebrow">
                  ESTIMATED FINISH DATE
                </span>
                <h4>Ngày dự kiến đạt mục tiêu</h4>

                {estimate.reason === "completed" ? (
                  <strong className="schedule-estimate-date">
                    Bạn đã đạt mục tiêu!
                  </strong>
                ) : estimate.date ? (
                  <>
                    <strong className="schedule-estimate-date">
                      {formatPlanDate(estimate.date)}
                    </strong>
                    <p>
                      Dựa trên {formatHours(weeklyMinutes)} luyện tập mỗi tuần
                      và số giờ đã hoàn thành hiện tại.
                    </p>
                  </>
                ) : (
                  <p>
                    {estimate.reason === "no-schedule"
                      ? "Hãy chọn ít nhất một ngày luyện tập để tính ngày dự kiến."
                      : "Vui lòng kiểm tra ngày bắt đầu và lịch luyện tập."}
                  </p>
                )}
              </div>
            )}

            <button className="schedule-save-button" type="submit">
              {selectedPlan ? "Cập nhật kế hoạch" : "Lưu kế hoạch"}
            </button>
          </form>
        </div>

        {/* DANH SÁCH KẾ HOẠCH ĐÃ LƯU */}
        <div className="schedule-card">
          <div className="schedule-heading">
            <div>
              <span className="schedule-eyebrow">YOUR WEEKLY PLANS</span>
              <h3>Kế hoạch đã tạo</h3>
            </div>
            <span className="schedule-count">
              {plans.length} kế hoạch
            </span>
          </div>

          {plans.length === 0 ? (
            <div className="schedule-empty">
              <span>♡</span>
              <h4>Chưa có kế hoạch nào</h4>
              <p>
                Hãy tạo kế hoạch đầu tiên cho sở thích bạn muốn theo đuổi.
              </p>
            </div>
          ) : (
            <div className="schedule-plan-list">
              {plans.map((plan) => {
                const hobby = hobbies.find(
                  (item) => item.id === plan.hobbyId
                );

                if (!hobby) return null;

                const planMinutes = getWeeklyPlannedMinutes(
                  plan.weeklySchedule
                );

                const planEstimate = getEstimatedCompletionDate({
                  startDate: plan.startDate,
                  weeklySchedule: plan.weeklySchedule,
                  completedHours: hobby.completedHours,
                  targetHours: hobby.targetHours || 500,
                });

                return (
                  <article className="schedule-plan-item" key={plan.id}>
                    <div className="schedule-plan-top">
                      <div>
                        <h4>{hobby.name}</h4>
                        <p>
                          Bắt đầu: {formatPlanDate(plan.startDate)}
                        </p>
                      </div>

                      <button
                        type="button"
                        className="schedule-edit-button"
                        onClick={() => {
                            setSelectedHobbyId(plan.hobbyId);
                            setHobbySearch(hobby?.name || "");
                            }}
                      >
                        Chỉnh sửa
                      </button>
                    </div>

                    <div className="schedule-plan-days">
                      {(plan.weeklySchedule || []).map((session) => {
                        const weekday = WEEKDAYS.find(
                          (item) => item.day === Number(session.day)
                        );

                        return (
                          <span key={session.day}>
                            {weekday?.label}: {session.durationMinutes} phút
                          </span>
                        );
                      })}
                    </div>

                    <div className="schedule-plan-footer">
                      <span>{formatHours(planMinutes)} / tuần</span>
                      <strong>
                        {planEstimate.date
                          ? `Dự kiến: ${formatPlanDate(planEstimate.date)}`
                          : planEstimate.reason === "completed"
                            ? "Đã đạt mục tiêu"
                            : "Chưa đủ dữ liệu dự báo"}
                      </strong>
                    </div>

                    <button
                      type="button"
                      className="schedule-delete-button"
                      onClick={() => handleDelete(plan.hobbyId)}
                    >
                      Xóa kế hoạch
                    </button>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

export default Schedule;
