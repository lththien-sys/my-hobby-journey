import { useMemo, useState } from "react";
import { LockKeyhole, Sparkles, X } from "lucide-react";
import { achievementGroups, allAchievements } from "@/data/achievements";
import "./Achievements.css";

const formatUnlockedDate = (value) => {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(date);
};

export default function Achievements({ unlockedAt = {} }) {
  const [selectedBadgeId, setSelectedBadgeId] = useState(null);

  const selectedBadge = useMemo(
    () => allAchievements.find((badge) => badge.id === selectedBadgeId) || null,
    [selectedBadgeId]
  );

  const unlockedCount = allAchievements.filter(
    (badge) => Boolean(unlockedAt[badge.id])
  ).length;

  return (
    <div className="achievements-page">
      <section className="achievements-hero">
        <div className="achievements-hero-icon">
          <Sparkles size={25} />
        </div>
        <div className="achievements-hero-copy">
          <span className="achievements-eyebrow">MY HOBBY JOURNEY · COLLECTION</span>
          <h2>Bộ sưu tập thành tựu</h2>
          <p>Mỗi huy hiệu là một cột mốc trên hành trình khám phá vũ trụ sở thích của bạn.</p>
        </div>
        <div className="achievements-count">
          <strong>{unlockedCount}<span> / {allAchievements.length}</span></strong>
          <small>Huy hiệu đã đạt</small>
        </div>
      </section>

      {achievementGroups.map((group) => {
        const GroupIcon = group.icon;

        return (
          <section className="achievement-group" key={group.id}>
            <div className="achievement-group-heading">
              <div className="achievement-group-symbol">
                <GroupIcon size={20} />
              </div>
              <div>
                <h3>{group.name}</h3>
                <p>{group.description}</p>
              </div>
              <span className="achievement-group-count">
                {group.badges.filter((badge) => unlockedAt[badge.id]).length}/{group.badges.length}
              </span>
            </div>

            <div className="achievement-grid">
              {group.badges.map((badge) => {
                const BadgeIcon = badge.icon;
                const unlocked = Boolean(unlockedAt[badge.id]);

                return (
                  <button
                    type="button"
                    key={badge.id}
                    className={`achievement-card ${unlocked ? "is-unlocked" : "is-locked"}`}
                    onClick={() => setSelectedBadgeId(badge.id)}
                    aria-label={`Xem điều kiện huy hiệu ${badge.name}`}
                  >
                    <span className="achievement-medallion">
                      <BadgeIcon size={29} strokeWidth={1.7} />
                      {!unlocked && <span className="achievement-lock"><LockKeyhole size={12} /></span>}
                    </span>
                    <span className="achievement-name">{badge.name}</span>
                  </button>
                );
              })}
            </div>
          </section>
        );
      })}

      {selectedBadge && (
        <div className="achievement-modal-backdrop" onMouseDown={(event) => {
          if (event.target === event.currentTarget) setSelectedBadgeId(null);
        }}>
          <section
            className="achievement-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="achievement-modal-title"
          >
            <button
              className="achievement-modal-close"
              type="button"
              onClick={() => setSelectedBadgeId(null)}
              aria-label="Đóng"
            >
              <X size={19} />
            </button>
            <div className={`achievement-modal-medallion ${unlockedAt[selectedBadge.id] ? "is-unlocked" : "is-locked"}`}>
              <selectedBadge.icon size={42} strokeWidth={1.6} />
            </div>
            <span className="achievements-eyebrow">{selectedBadge.groupName}</span>
            <h3 id="achievement-modal-title">{selectedBadge.name}</h3>
            <p className="achievement-modal-condition">{selectedBadge.description}</p>
            {unlockedAt[selectedBadge.id] && (
              <p className="achievement-unlocked-date">
                Đã mở khóa ngày {formatUnlockedDate(unlockedAt[selectedBadge.id])}
              </p>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
