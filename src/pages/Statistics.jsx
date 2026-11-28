import { useMemo, useState } from "react";
import {
  Activity,
  Clock3,
  Target,
  ListChecks,
} from "lucide-react";
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";
import "./Statistics.css";

const formatNumber = (value, maximumFractionDigits = 1) =>
  new Intl.NumberFormat("vi-VN", {
    maximumFractionDigits,
  }).format(Number(value) || 0);


const PERIOD_OPTIONS = [
  { id: "day", label: "Ngày" },
  { id: "week", label: "Tuần" },
  { id: "month", label: "Tháng" },
  { id: "year", label: "Năm" },
];

const toLocalDate = (value) => {
  if (!value) return null;
  const [year, month, day] = String(value).slice(0, 10).split("-").map(Number);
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

const startOfWeek = (date) => {
  const result = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const day = result.getDay();
  result.setDate(result.getDate() - ((day + 6) % 7));
  return result;
};

const formatShortDate = (date) =>
  new Intl.DateTimeFormat("vi-VN", { day: "2-digit", month: "2-digit" }).format(date);

const buildPeriodData = (logs, mode) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  let periods = [];

  if (mode === "day") {
    periods = Array.from({ length: 14 }, (_, index) => {
      const date = new Date(today);
      date.setDate(today.getDate() - (13 - index));
      return { key: dateKey(date), label: formatShortDate(date), start: date, end: date };
    });
  } else if (mode === "week") {
    const currentMonday = startOfWeek(today);
    periods = Array.from({ length: 12 }, (_, index) => {
      const start = new Date(currentMonday);
      start.setDate(currentMonday.getDate() - (11 - index) * 7);
      const end = new Date(start);
      end.setDate(start.getDate() + 6);
      return {
        key: dateKey(start),
        label: `${formatShortDate(start)}–${formatShortDate(end)}`,
        start,
        end,
      };
    });
  } else if (mode === "month") {
    periods = Array.from({ length: 12 }, (_, index) => {
      const date = new Date(today.getFullYear(), today.getMonth() - (11 - index), 1);
      const start = new Date(date.getFullYear(), date.getMonth(), 1);
      const end = new Date(date.getFullYear(), date.getMonth() + 1, 0);
      return {
        key: `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`,
        label: new Intl.DateTimeFormat("vi-VN", { month: "short", year: "2-digit" }).format(date),
        start,
        end,
      };
    });
  } else {
    periods = Array.from({ length: 5 }, (_, index) => {
      const year = today.getFullYear() - (4 - index);
      return {
        key: String(year),
        label: String(year),
        start: new Date(year, 0, 1),
        end: new Date(year, 11, 31),
      };
    });
  }

  return periods.map((period) => {
    const minutes = logs.reduce((sum, log) => {
      const date = toLocalDate(log.date);
      if (!date) return sum;
      if (date >= period.start && date <= period.end) {
        return sum + Math.max(0, Number(log.durationMinutes) || 0);
      }
      return sum;
    }, 0);

    return {
      ...period,
      minutes,
      hours: Number((minutes / 60).toFixed(2)),
    };
  });
};

const formatDuration = (minutes) => {
  const safeMinutes = Math.max(0, Math.floor(Number(minutes) || 0));
  const hours = Math.floor(safeMinutes / 60);
  const remainingMinutes = safeMinutes % 60;
  return `${hours} giờ ${remainingMinutes} phút`;
};


const getActivityDateSet = (logs) => {
  const dates = new Set();
  logs.forEach((log) => {
    const date = toLocalDate(log.date);
    if (date && Number(log.durationMinutes) > 0) dates.add(dateKey(date));
  });
  return dates;
};

const buildHabitInsights = (logs) => {
  const activeDates = getActivityDateSet(logs);
  const sortedDates = [...activeDates].sort();
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const todayKey = dateKey(today);
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayKey = dateKey(yesterday);

  let currentStreak = 0;
  let cursor = new Date(today);
  if (!activeDates.has(todayKey)) {
    if (activeDates.has(yesterdayKey)) cursor = yesterday;
    else cursor = null;
  }
  while (cursor && activeDates.has(dateKey(cursor))) {
    currentStreak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }

  let longestStreak = 0;
  let runningStreak = 0;
  let previous = null;
  sortedDates.forEach((key) => {
    const date = toLocalDate(key);
    if (previous) {
      const difference = Math.round((date - previous) / 86400000);
      runningStreak = difference === 1 ? runningStreak + 1 : 1;
    } else {
      runningStreak = 1;
    }
    longestStreak = Math.max(longestStreak, runningStreak);
    previous = date;
  });


  const heatmapStart = new Date(today);
  heatmapStart.setDate(heatmapStart.getDate() - 181);
  heatmapStart.setDate(heatmapStart.getDate() - heatmapStart.getDay());
  const heatmapEnd = new Date(today);
  const heatmap = [];
  for (let date = new Date(heatmapStart); date <= heatmapEnd; date.setDate(date.getDate() + 1)) {
    const key = dateKey(date);
    const minutes = logs.reduce((sum, log) => {
      return String(log.date || "").slice(0, 10) === key
        ? sum + Math.max(0, Number(log.durationMinutes) || 0)
        : sum;
    }, 0);
    heatmap.push({
      key,
      date: new Date(date),
      minutes,
      level: minutes <= 0 ? 0 : minutes < 30 ? 1 : minutes < 60 ? 2 : minutes < 120 ? 3 : 4,
    });
  }

  return {
    totalActiveDays: activeDates.size,
    currentStreak,
    longestStreak,
    heatmap,
  };
};

const formatEstimate = (days) => {
  if (!Number.isFinite(days) || days < 0) return "Chưa đủ dữ liệu";
  if (days === 0) return "Đã đạt mục tiêu";
  if (days < 30) return `Khoảng ${Math.ceil(days)} ngày`;
  if (days < 365) return `Khoảng ${Math.ceil(days / 30)} tháng`;
  return `Khoảng ${(days / 365).toFixed(1)} năm`;
};

export default function Statistics({ hobbies = [], timeLogs = [] }) {
  const [periodMode, setPeriodMode] = useState("day");
  const habitInsights = useMemo(() => buildHabitInsights(timeLogs), [timeLogs]);

  const goalInsights = useMemo(() => {
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    const recentStart = new Date(now);
    recentStart.setDate(recentStart.getDate() - 29);

    const minutesByHobby = new Map();
    timeLogs.forEach((log) => {
      const date = toLocalDate(log.date);
      if (!date || date < recentStart || date > now) return;
      const minutes = Math.max(0, Number(log.durationMinutes) || 0);
      minutesByHobby.set(
        log.hobbyId,
        (minutesByHobby.get(log.hobbyId) || 0) + minutes
      );
    });

    const items = hobbies.map((hobby) => {
      const completed = Math.max(0, Number(hobby.completedHours) || 0);
      const target = Number(hobby.targetHours) > 0 ? Number(hobby.targetHours) : 500;
      const remaining = Math.max(0, target - completed);
      const recentMinutes = minutesByHobby.get(hobby.id) || 0;
      const estimatedDays = recentMinutes > 0
        ? (remaining * 60) / (recentMinutes / 30)
        : null;

      return {
        ...hobby,
        completed,
        target,
        remaining,
        percentage: target > 0 ? (completed / target) * 100 : 0,
        recentMinutes,
        estimatedDays,
      };
    });

    const completedItems = items.filter((item) => item.remaining <= 0);
    const nearItems = items
      .filter((item) => item.remaining > 0 && item.percentage >= 80)
      .sort((a, b) => a.remaining - b.remaining)
      .slice(0, 5);
    const fastest = [...items]
      .filter((item) => item.recentMinutes > 0)
      .sort((a, b) => b.recentMinutes - a.recentMinutes)[0];

    return {
      items,
      completedItems,
      nearItems,
      fastest,
      totalRemaining: items.reduce((sum, item) => sum + item.remaining, 0),
    };
  }, [hobbies, timeLogs]);

  const periodData = useMemo(
    () => buildPeriodData(timeLogs, periodMode),
    [timeLogs, periodMode]
  );

  const periodSummary = useMemo(() => {
    const totalMinutes = periodData.reduce((sum, item) => sum + item.minutes, 0);
    const activePeriods = periodData.filter((item) => item.minutes > 0).length;
    const bestPeriod = [...periodData].sort((a, b) => b.minutes - a.minutes)[0];
    return {
      totalMinutes,
      activePeriods,
      averageMinutes: periodData.length ? totalMinutes / periodData.length : 0,
      bestPeriod,
    };
  }, [periodData]);

  const statistics = useMemo(() => {
    const totalCompletedHours = hobbies.reduce(
      (sum, hobby) => sum + Number(hobby.completedHours || 0),
      0
    );

    const totalTargetHours = hobbies.reduce(
      (sum, hobby) => sum + Number(hobby.targetHours || 500),
      0
    );

    const completedCount = hobbies.filter((hobby) => {
      const target = Number(hobby.targetHours || 500);
      return target > 0 && Number(hobby.completedHours || 0) >= target;
    }).length;

    // Ưu tiên trạng thái "Đã đạt mục tiêu" để không đếm trùng.
    const activeCount = hobbies.filter((hobby) => {
      const target = Number(hobby.targetHours || 500);
      const isCompleted =
        target > 0 && Number(hobby.completedHours || 0) >= target;
      return hobby.status === "active" && !isCompleted;
    }).length;

    const loggedMinutes = timeLogs.reduce(
      (sum, log) => sum + Math.max(0, Number(log.durationMinutes) || 0),
      0
    );

    const overallPercentage = totalTargetHours > 0
      ? (totalCompletedHours / totalTargetHours) * 100
      : 0;

    const statusData = [
      {
        name: "Đang thực hiện",
        value: activeCount,
        color: "#C77D9A",
      },
      {
        name: "Đã đạt mục tiêu",
        value: completedCount,
        color: "#9BBFA6",
      },
      {
        name: "Chưa bắt đầu",
        value: Math.max(0, hobbies.length - activeCount - completedCount),
        color: "#D8C9E8",
      },
    ].filter((item) => item.value > 0);

    return {
      totalCompletedHours,
      totalTargetHours,
      activeCount,
      completedCount,
      loggedMinutes,
      overallPercentage,
      statusData,
    };
  }, [hobbies, timeLogs]);



  return (
    <div className="statistics-page">
      <section className="statistics-intro">
        <span className="statistics-eyebrow">MY HOBBY JOURNEY · INSIGHTS</span>
        <h2>Bức tranh tổng quan hành trình</h2>
        <p>
          Nhìn lại thời gian bạn đã đầu tư, những sở thích đang theo đuổi
          và chặng đường còn lại để chinh phục mục tiêu.
        </p>
      </section>


      <section className="statistics-panel statistics-period-panel">
        <div className="statistics-period-heading">
          <div>
            <span className="statistics-eyebrow">TIME ACTIVITY</span>
            <h3>Thống kê thời gian theo từng giai đoạn</h3>
            <p>Thời lượng được tổng hợp từ các nhật ký đã ghi trong Time Tracker.</p>
          </div>
          <div className="statistics-period-switch" role="group" aria-label="Chọn giai đoạn thống kê">
            {PERIOD_OPTIONS.map((option) => (
              <button
                key={option.id}
                type="button"
                className={periodMode === option.id ? "active" : ""}
                onClick={() => setPeriodMode(option.id)}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>

        <div className="statistics-period-summary">
          <div>
            <span>Tổng thời gian trong biểu đồ</span>
            <strong>{formatDuration(periodSummary.totalMinutes)}</strong>
          </div>
          <div>
            <span>Số giai đoạn có hoạt động</span>
            <strong>{periodSummary.activePeriods}/{periodData.length}</strong>
          </div>
          <div>
            <span>Trung bình mỗi giai đoạn</span>
            <strong>{formatDuration(periodSummary.averageMinutes)}</strong>
          </div>
          <div>
            <span>Giai đoạn hoạt động nhiều nhất</span>
            <strong>
              {periodSummary.bestPeriod?.minutes > 0
                ? `${periodSummary.bestPeriod.label} · ${formatDuration(periodSummary.bestPeriod.minutes)}`
                : "Chưa có dữ liệu"}
            </strong>
          </div>
        </div>

        <div className="statistics-period-chart">
          {timeLogs.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={periodData} margin={{ top: 12, right: 12, left: 0, bottom: 8 }}>
                <CartesianGrid stroke="#f1e6eb" strokeDasharray="3 3" />
                <XAxis
                  dataKey="label"
                  tick={{ fill: "#927d88", fontSize: 10 }}
                  axisLine={{ stroke: "#eadde3" }}
                  tickLine={false}
                  interval={periodMode === "day" ? 1 : 0}
                  angle={periodMode === "week" ? -18 : 0}
                  textAnchor={periodMode === "week" ? "end" : "middle"}
                  height={periodMode === "week" ? 48 : 32}
                />
                <YAxis
                  tick={{ fill: "#927d88", fontSize: 10 }}
                  axisLine={false}
                  tickLine={false}
                  width={42}
                  label={{ value: "Giờ", angle: -90, position: "insideLeft", fill: "#927d88", fontSize: 10 }}
                />
                <Tooltip
                  formatter={(value) => [`${formatNumber(value)} giờ`, "Thời gian"]}
                  contentStyle={{
                    border: "1px solid #f0e2e8",
                    borderRadius: 10,
                    fontSize: 11,
                  }}
                />
                <Bar dataKey="hours" name="Thời gian" fill="#C77D9A" radius={[6, 6, 0, 0]} maxBarSize={34} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <p className="statistics-empty">Chưa có nhật ký thời gian để hiển thị biểu đồ.</p>
          )}
        </div>
        <p className="statistics-note">
          Phạm vi hiển thị: 14 ngày gần nhất, 12 tuần gần nhất, 12 tháng gần nhất hoặc 5 năm gần nhất.
          Số liệu chỉ phản ánh nhật ký có ngày hợp lệ, không bao gồm số giờ lịch sử chưa có nhật ký.
        </p>
      </section>

      <section className="statistics-panel statistics-habit-panel">
        <div className="statistics-section-heading">
          <div>
            <span className="statistics-eyebrow">HABIT CONSISTENCY</span>
            <h3>Phân tích mức độ duy trì thói quen</h3>
            <p className="statistics-subtitle">Mỗi ngày được tính là một ngày hoạt động khi có ít nhất một nhật ký thời gian hợp lệ.</p>
          </div>
          <Activity size={21} />
        </div>

        <div className="statistics-habit-metrics">
          <article>
            <span>Tổng ngày hoạt động</span>
            <strong>{formatNumber(habitInsights.totalActiveDays, 0)} ngày</strong>
          </article>
          <article>
            <span>Chuỗi hiện tại</span>
            <strong>{formatNumber(habitInsights.currentStreak, 0)} ngày</strong>
          </article>
          <article>
            <span>Chuỗi dài nhất</span>
            <strong>{formatNumber(habitInsights.longestStreak, 0)} ngày</strong>
          </article>
        </div>

        <div className="statistics-heatmap-heading">
          <strong>Lịch sử hoạt động trong khoảng 6 tháng gần nhất</strong>
          <span>Ít hoạt động <i className="heat-level-0" /><i className="heat-level-1" /><i className="heat-level-2" /><i className="heat-level-3" /><i className="heat-level-4" /> Nhiều hoạt động</span>
        </div>
        <div className="statistics-heatmap-scroll">
          <div className="statistics-heatmap">
            {habitInsights.heatmap.map((day) => (
              <div
                key={day.key}
                className={`statistics-heatmap-cell heat-level-${day.level}`}
                title={`${day.key}: ${formatDuration(day.minutes)}`}
                aria-label={`${day.key}: ${formatDuration(day.minutes)}`}
              />
            ))}
          </div>
        </div>
        <p className="statistics-note">
          Chuỗi hiện tại được tính từ hôm nay; nếu hôm nay chưa có hoạt động, hệ thống kiểm tra tiếp từ hôm qua.
          Lịch sử và chuỗi ngày chỉ tính nhật ký Time Tracker, không suy diễn từ số giờ lịch sử.
        </p>
      </section>

      <section className="statistics-panel statistics-goal-panel">
        <div className="statistics-section-heading">
          <div>
            <span className="statistics-eyebrow">500-HOUR MILESTONES</span>
            <h3>Phân tích mục tiêu từng sở thích</h3>
            <p className="statistics-subtitle">Theo dõi tiến độ, thời gian còn thiếu và dự báo dựa trên nhịp ghi nhận trong 30 ngày gần nhất.</p>
          </div>
          <Target size={21} />
        </div>

        <div className="statistics-goal-summary">
          <article>
            <span>Sở thích đã đạt mục tiêu</span>
            <strong>{goalInsights.completedItems.length}</strong>
          </article>
          <article>
            <span>Sở thích gần đạt (từ 80%)</span>
            <strong>{goalInsights.nearItems.length}</strong>
          </article>
          <article>
            <span>Tổng thời gian còn thiếu</span>
            <strong>{formatNumber(goalInsights.totalRemaining)} giờ</strong>
          </article>
          <article>
            <span>Đầu tư nhiều nhất 30 ngày qua</span>
            <strong>{goalInsights.fastest?.name || "Chưa có dữ liệu"}</strong>
          </article>
        </div>

        {goalInsights.nearItems.length > 0 && (
          <div className="statistics-goal-highlight">
            <strong>Sở thích sắp chinh phục mục tiêu</strong>
            {goalInsights.nearItems.map((item) => (
              <div key={item.id}>
                <span>{item.name}</span>
                <b>Còn {formatNumber(item.remaining)} giờ · {formatNumber(item.percentage)}%</b>
              </div>
            ))}
          </div>
        )}

        <div className="statistics-goal-list">
          {goalInsights.items
            .filter((item) => item.percentage > 0)
            .slice()
            .sort((a, b) => b.percentage - a.percentage)
            .map((item) => (
              <div className="statistics-goal-item" key={item.id}>
                <div className="statistics-goal-item-heading">
                  <strong>{item.name}</strong>
                  <b>{item.remaining <= 0 ? "Đã đạt mục tiêu" : `${formatNumber(item.percentage)}%`}</b>
                </div>
                <div className="statistics-mini-track">
                  <div style={{ width: `${Math.min(Math.max(item.percentage, 0), 100)}%` }} />
                </div>
                <div className="statistics-goal-item-meta">
                  <span>{formatNumber(item.completed)} / {formatNumber(item.target)} giờ</span>
                  <span>{item.remaining <= 0 ? "Hoàn thành" : `Còn ${formatNumber(item.remaining)} giờ`}</span>
                  <span>Dự báo: {formatEstimate(item.estimatedDays)}</span>
                </div>
              </div>
            ))}
        </div>

        <p className="statistics-note">
          Dự báo chỉ mang tính tham khảo: hệ thống lấy tổng phút ghi nhận cho từng sở thích trong 30 ngày gần nhất
          để ước tính tốc độ trung bình theo ngày. Nếu chưa có nhật ký trong giai đoạn này, hệ thống không đưa ra ngày dự báo.
          Mục tiêu mặc định là 500 giờ; nếu sở thích có mục tiêu riêng, mục tiêu riêng được ưu tiên.
        </p>
      </section>

      <section className="statistics-two-columns">
        <article className="statistics-panel">
          <div className="statistics-section-heading">
            <div>
              <span className="statistics-eyebrow">HOBBY STATUS</span>
              <h3>Trạng thái sở thích</h3>
            </div>
            <ListChecks size={20} />
          </div>

          {statistics.statusData.length > 0 ? (
            <div className="statistics-status-content">
              <div className="statistics-donut">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={statistics.statusData}
                      dataKey="value"
                      nameKey="name"
                      innerRadius="62%"
                      outerRadius="88%"
                      paddingAngle={3}
                      stroke="none"
                    >
                      {statistics.statusData.map((item) => (
                        <Cell key={item.name} fill={item.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(value, name) => [`${value} sở thích`, name]}
                    />
                  </PieChart>
                </ResponsiveContainer>
                <div className="statistics-donut-center">
                  <strong>{hobbies.length}</strong>
                  <span>sở thích</span>
                </div>
              </div>

              <div className="statistics-status-legend">
                {statistics.statusData.map((item) => (
                  <div className="statistics-legend-row" key={item.name}>
                    <span className="statistics-legend-label">
                      <i style={{ backgroundColor: item.color }} />
                      {item.name}
                    </span>
                    <strong>{item.value}</strong>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <p className="statistics-empty">Chưa có dữ liệu sở thích.</p>
          )}
        </article>

        <article className="statistics-panel">
          <div className="statistics-section-heading">
            <div>
              <span className="statistics-eyebrow">TIME LOG SUMMARY</span>
              <h3>Nhật ký thời gian</h3>
            </div>
            <Clock3 size={20} />
          </div>

          <div className="statistics-log-summary">
            <div>
              <span>Tổng thời gian trong nhật ký</span>
              <strong>{formatDuration(statistics.loggedMinutes)}</strong>
            </div>
            <div>
              <span>Số phiên đã ghi nhận</span>
              <strong>{formatNumber(timeLogs.length, 0)} phiên</strong>
            </div>
          </div>
          <p className="statistics-note">
            Số liệu nhật ký chỉ tính các phiên đã ghi trong Time Tracker.
            Tổng giờ hoàn thành phía trên còn bao gồm dữ liệu lịch sử chưa có nhật ký.
          </p>
        </article>
      </section>


    </div>
  );
}
