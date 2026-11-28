
import { Bell, Search, Sparkles } from "lucide-react";

export default function Header({ title, subtitle }) {
  const today = new Date().toLocaleDateString("vi-VN", {
    weekday: "long",
    day: "2-digit",
    month: "2-digit",
    year: "numeric"
  });

  return (
    <header className="top-header">
      <div className="header-title">
        <h1>{title}</h1>
        <p>{subtitle}</p>
      </div>

      <div className="header-actions">
        <div className="header-date">
          <Sparkles size={15} />
          <span>{today}</span>
        </div>

        <button className="header-icon" title="Tìm kiếm">
          <Search size={19} />
        </button>

        <button className="header-icon notification-button" title="Thông báo">
          <Bell size={19} />
          <span className="notification-dot" />
        </button>

        <div className="user-avatar">A</div>
      </div>
    </header>
  );
}
