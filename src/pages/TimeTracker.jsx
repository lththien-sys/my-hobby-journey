
import { useEffect, useState } from "react";
import { formatDuration } from "@/utils/timeLogUtils";
import "./TimeTracker.css";

const getToday = () => {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const formatClock = (seconds) => {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const remainingSeconds = seconds % 60;

  return [hours, minutes, remainingSeconds]
    .map((value) => String(value).padStart(2, "0"))
    .join(":");
};

function TimeTracker({ hobbies, timeLogs, onAddTimeLog, onDeleteTimeLog }) {
  const activeHobbies = hobbies.filter(
    (hobby) => hobby.status === "active"
  );

  const [selectedHobbyId, setSelectedHobbyId] = useState(
    activeHobbies[0]?.id || ""
  );

  const [activity, setActivity] = useState("");
  const [notes, setNotes] = useState("");
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [isRunning, setIsRunning] = useState(false);

  const [manualHobbyId, setManualHobbyId] = useState(
    activeHobbies[0]?.id || hobbies[0]?.id || ""
  );
  const [manualDate, setManualDate] = useState(getToday());
  const [manualDuration, setManualDuration] = useState("");
  const [manualActivity, setManualActivity] = useState("");
  const [manualNotes, setManualNotes] = useState("");

  useEffect(() => {
    if (!isRunning) return;

    const interval = setInterval(() => {
      setElapsedSeconds((previous) => previous + 1);
    }, 1000);

    return () => clearInterval(interval);
  }, [isRunning]);

  // Tự cập nhật lựa chọn khi danh sách sở thích active thay đổi.
  useEffect(() => {
    const selectionIsActive = activeHobbies.some(
      (hobby) => hobby.id === selectedHobbyId
    );
    if (!selectionIsActive) {
      setSelectedHobbyId(activeHobbies[0]?.id || "");
    }
  }, [activeHobbies, selectedHobbyId]);

  const selectedHobby = activeHobbies.find(
    (hobby) => hobby.id === selectedHobbyId
  );

  const handleStart = () => {
    if (!selectedHobbyId) {
      alert("Vui lòng chọn một sở thích trước khi bắt đầu.");
      return;
    }

    setIsRunning(true);
  };

  const handlePause = () => {
    setIsRunning(false);
  };

  const handleResume = () => {
    if (selectedHobbyId) {
      setIsRunning(true);
    }
  };

  const handleFinish = () => {
    if (!selectedHobbyId || elapsedSeconds <= 0) {
      alert("Bạn chưa có thời gian luyện tập để lưu.");
      return;
    }

    const durationMinutes = Math.max(
      1,
      Math.round(elapsedSeconds / 60)
    );

    onAddTimeLog({
      hobbyId: selectedHobbyId,
      date: getToday(),
      durationMinutes,
      activity: activity.trim() || "Phiên luyện tập",
      notes: notes.trim(),
    });

    setIsRunning(false);
    setElapsedSeconds(0);
    setActivity("");
    setNotes("");

    alert("Đã lưu nhật ký thời gian!");
  };

  const handleManualSubmit = (event) => {
    event.preventDefault();

    const duration = Number(manualDuration);

    if (!manualHobbyId || !manualDate || !Number.isFinite(duration) || duration <= 0) {
      alert("Vui lòng kiểm tra sở thích, ngày và thời lượng.");
      return;
    }

    onAddTimeLog({
      hobbyId: manualHobbyId,
      date: manualDate,
      durationMinutes: duration,
      activity: manualActivity.trim() || "Hoạt động cá nhân",
      notes: manualNotes.trim(),
    });

    setManualDuration("");
    setManualActivity("");
    setManualNotes("");

    alert("Đã thêm nhật ký thành công!");
  };

  const sortedLogs = [...timeLogs].sort((a, b) => {
    const dateComparison = String(b.date).localeCompare(String(a.date));

    if (dateComparison !== 0) return dateComparison;

    return String(b.createdAt || "").localeCompare(
      String(a.createdAt || "")
    );
  });

  const totalLoggedMinutes = timeLogs.reduce(
    (total, log) => total + Number(log.durationMinutes || 0),
    0
  );


  const hobbyProgress = hobbies
    .filter((hobby) => Number(hobby.completedHours || 0) > 0)
    .map((hobby) => {
    const completedHours = Number(hobby.completedHours || 0);
    const targetHours = Number(hobby.targetHours || 500);

    const percentage =
      targetHours > 0
        ? Number(((completedHours / targetHours) * 100).toFixed(1))
        : 0;

    const remainingHours = Math.max(
      0,
      Number((targetHours - completedHours).toFixed(2))
    );

    return {
      ...hobby,
      completedHours,
      targetHours,
      percentage,
      remainingHours,
    };
  });


  return (
    <div className="time-tracker-page">
      <section className="tracker-intro">
        <div>
          <p className="tracker-eyebrow">MY HOBBY JOURNEY</p>
          <h2>Theo dõi thời gian</h2>
          <p>
            Mỗi phút dành cho sở thích là một bước tiến trên hành trình
            phát triển bản thân.
          </p>
        </div>
      </section>

      <section className="tracker-stats">
        <div className="tracker-stat-card">
          <span>Tổng thời gian đã ghi</span>
          <strong>{formatDuration(totalLoggedMinutes)}</strong>
        </div>

        <div className="tracker-stat-card">
          <span>Số phiên đã ghi nhận</span>
          <strong>{timeLogs.length}</strong>
        </div>

        <div className="tracker-stat-card">
          <span>Sở thích đang thực hiện</span>
          <strong>{activeHobbies.length}</strong>
        </div>
      </section>

      
      <section className="tracker-main-card">
        <div className="tracker-section-heading">
          <div>
            <span className="tracker-eyebrow">MY HOBBY PROGRESS</span>
            <h3>Tiến độ từng sở thích</h3>
          </div>
          <span>{hobbyProgress.length} sở thích có tiến độ</span>
        </div>

        <div className="hobby-progress-list">
          {hobbyProgress.length > 0 ? hobbyProgress.map((hobby) => (
            <article className="hobby-progress-item" key={hobby.id}>
              <div className="hobby-progress-heading">
                <div>
                  <h4>{hobby.name}</h4>
                  <p>
                    {hobby.completedHours} / {hobby.targetHours} giờ
                  </p>
                </div>

                <strong>{hobby.percentage}%</strong>
              </div>

              <div
                className="hobby-progress-track"
                role="progressbar"
                aria-valuenow={hobby.completedHours}
                aria-valuemin={0}
                aria-valuemax={hobby.targetHours}
                aria-label={`Tiến độ ${hobby.name}`}
              >
                <div
                  className="hobby-progress-fill"
                  style={{
                    width: `${Math.min(hobby.percentage, 100)}%`,
                  }}
                />
              </div>

              <div className="hobby-progress-footer">
                {hobby.remainingHours > 0 ? (
                  <span>Còn {hobby.remainingHours} giờ để đạt mục tiêu</span>
                ) : (
                  <span className="hobby-goal-completed">
                    Đã hoàn thành mục tiêu!
                  </span>
                )}

                {hobby.percentage > 100 && (
                  <span className="hobby-over-goal">
                    Vượt mục tiêu {hobby.percentage - 100}%
                  </span>
                )}
              </div>
            </article>
          )) : (
            <div className="empty-time-logs">
              <p>Chưa có sở thích nào được ghi nhận thời gian.</p>
              <small>Khi có thời gian hoàn thành lớn hơn 0, tiến độ sẽ hiển thị tại đây.</small>
            </div>
          )}
        </div>
      </section>


      <section className="tracker-main-card">
        <div className="tracker-section-heading">
          <div>
            <span className="tracker-eyebrow">FOCUS TIME</span>
            <h3>Đồng hồ tập trung</h3>
          </div>
          <span className={isRunning ? "timer-status running" : "timer-status"}>
            {isRunning ? "Đang ghi thời gian" : "Đang tạm dừng"}
          </span>
        </div>

        <div className="tracker-form-group">
          <label>Chọn sở thích</label>
          <select
            value={selectedHobbyId}
            onChange={(event) => setSelectedHobbyId(event.target.value)}
            disabled={isRunning}
          >
            <option value="">-- Chọn sở thích đang thực hiện --</option>
            {activeHobbies.map((hobby) => (
              <option key={hobby.id} value={hobby.id}>
                {hobby.name}
              </option>
            ))}
          </select>
        </div>

        {activeHobbies.length === 0 && (
          <p className="selected-hobby-note">
            Hiện chưa có sở thích nào ở trạng thái “Đang thực hiện”.
            Hãy cập nhật trạng thái trong trang Sở thích của tôi.
          </p>
        )}

        {selectedHobby && (
          <p className="selected-hobby-note">
            Bạn đang dành thời gian cho: <strong>{selectedHobby.name}</strong>
          </p>
        )}

        <div className="timer-display">
          {formatClock(elapsedSeconds)}
        </div>

        <div className="timer-actions">
          {!isRunning && elapsedSeconds === 0 && (
            <button className="timer-button primary" onClick={handleStart} disabled={!selectedHobbyId}>
              Bắt đầu
            </button>
          )}

          {isRunning && (
            <button className="timer-button secondary" onClick={handlePause}>
              Tạm dừng
            </button>
          )}

          {!isRunning && elapsedSeconds > 0 && (
            <button className="timer-button primary" onClick={handleResume}>
              Tiếp tục
            </button>
          )}

          {elapsedSeconds > 0 && (
            <button className="timer-button finish" onClick={handleFinish}>
              Kết thúc và lưu
            </button>
          )}
        </div>

        <div className="tracker-form-group">
          <label>Nội dung hoạt động (không bắt buộc)</label>
          <input
            value={activity}
            onChange={(event) => setActivity(event.target.value)}
            placeholder="Ví dụ: Tìm hiểu về các hành tinh..."
          />
        </div>

        <div className="tracker-form-group">
          <label>Ghi chú (không bắt buộc)</label>
          <textarea
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
            placeholder="Ghi lại những điều bạn đã học hoặc trải nghiệm..."
            rows="3"
          />
        </div>
      </section>

      <section className="tracker-main-card">
        <div className="tracker-section-heading">
          <div>
            <span className="tracker-eyebrow">MANUAL ENTRY</span>
            <h3>Ghi thời gian thủ công</h3>
          </div>
        </div>

        <form onSubmit={handleManualSubmit} className="manual-log-form">
          <div className="tracker-form-group">
            <label>Sở thích</label>
            <select
              value={manualHobbyId}
              onChange={(event) => setManualHobbyId(event.target.value)}
              required
            >
              <option value="">-- Chọn sở thích --</option>
              {hobbies.map((hobby) => (
                <option key={hobby.id} value={hobby.id}>
                  {hobby.name}
                </option>
              ))}
            </select>
          </div>

          <div className="tracker-form-group">
            <label>Ngày thực hiện</label>
            <input
              type="date"
              value={manualDate}
              onChange={(event) => setManualDate(event.target.value)}
              required
            />
          </div>

          <div className="tracker-form-group">
            <label>Thời lượng (phút)</label>
            <input
              type="number"
              min="1"
              step="1"
              value={manualDuration}
              onChange={(event) => setManualDuration(event.target.value)}
              placeholder="Ví dụ: 60"
              required
            />
          </div>

          <div className="tracker-form-group">
            <label>Nội dung hoạt động</label>
            <input
              value={manualActivity}
              onChange={(event) => setManualActivity(event.target.value)}
              placeholder="Bạn đã thực hiện hoạt động gì?"
            />
          </div>

          <div className="tracker-form-group">
            <label>Ghi chú</label>
            <textarea
              value={manualNotes}
              onChange={(event) => setManualNotes(event.target.value)}
              placeholder="Ghi chú thêm..."
              rows="3"
            />
          </div>

          <button className="timer-button primary" type="submit">
            Lưu thời gian
          </button>
        </form>
      </section>

      <section className="tracker-main-card">
        <div className="tracker-section-heading">
          <div>
            <span className="tracker-eyebrow">ACTIVITY HISTORY</span>
            <h3>Nhật ký thời gian</h3>
          </div>
          <span>{timeLogs.length} phiên</span>
        </div>

        {sortedLogs.length === 0 ? (
          <div className="empty-time-logs">
            <span>♡</span>
            <p>Bạn chưa có nhật ký thời gian nào.</p>
            <small>Hãy bắt đầu ghi lại những giờ phút dành cho sở thích!</small>
          </div>
        ) : (
          <div className="time-log-list">
            {sortedLogs.map((log) => {
              const hobby = hobbies.find(
                (item) => item.id === log.hobbyId
              );

              return (
                <article className="time-log-item" key={log.id}>
                  <div className="time-log-content">
                    <h4>{hobby?.name || "Sở thích không còn tồn tại"}</h4>
                    <p>{log.activity || "Hoạt động cá nhân"}</p>
                    <small>
                      {log.date} · {formatDuration(log.durationMinutes)}
                    </small>
                    {log.notes && <p className="time-log-notes">{log.notes}</p>}
                  </div>

                  <button
                    className="delete-log-button"
                    type="button"
                    onClick={() => {
                      if (window.confirm("Bạn có chắc muốn xóa nhật ký này?")) {
                        onDeleteTimeLog(log.id);
                      }
                    }}
                  >
                    Xóa
                  </button>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

export default TimeTracker;
