import "./HobbyProgress.css";

import {
  getProgressPercentage,
  getRemainingHours,
} from "@/utils/timeLogUtils";

function HobbyProgress({ hobby }) {
  const completedHours = Number(hobby.completedHours || 0);
  const targetHours = Number(hobby.targetHours || 500);

  const percentage = getProgressPercentage(
    completedHours,
    targetHours
  );

  const remainingHours = getRemainingHours(
    completedHours,
    targetHours
  );

  return (
    <div className="hobby-progress">
      <div className="hobby-progress-header">
        <div>
          <h4>{hobby.name}</h4>
          <span>
            {completedHours.toLocaleString("vi-VN")} /{" "}
            {targetHours.toLocaleString("vi-VN")} giờ
          </span>
        </div>

        <strong>{percentage}%</strong>
      </div>

      <div
        className="hobby-progress-track"
        role="progressbar"
        aria-valuenow={Math.min(percentage, 100)}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={`Tiến độ ${hobby.name}`}
      >
        <div
          className="hobby-progress-fill"
          style={{
            width: `${Math.min(percentage, 100)}%`,
          }}
        />
      </div>

      <div className="hobby-progress-footer">
        {percentage >= 100 ? (
          <span>Đã đạt mục tiêu 500 giờ!</span>
        ) : (
          <span>Còn {remainingHours.toLocaleString("vi-VN")} giờ</span>
        )}

        {percentage > 100 && (
          <span>Vượt mục tiêu {percentage - 100}%</span>
        )}
      </div>
    </div>
  );
}

export default HobbyProgress;
