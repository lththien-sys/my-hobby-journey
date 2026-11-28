
import {
  LayoutDashboard,
  Heart,
  CalendarDays,
  Timer,
  TrendingUp,
  BookHeart,
  Trophy,
  ChartNoAxesCombined,
  Settings,
  Sparkles,
  Flower2,
  ChevronLeft,
  ChevronRight,
  Wallet,
  Library,
} from "lucide-react";

const menuItems = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "hobbies", label: "Sở thích của tôi", icon: Heart },
  { id: "schedule", label: "Lịch cá nhân", icon: CalendarDays },
  { id: "tracker", label: "Theo dõi thời gian", icon: Timer },
  { id: "progress", label: "Tiến độ", icon: TrendingUp },
  { id: "journal", label: "Nhật ký", icon: BookHeart },
  { id: "expenses", label: "Quản lý chi phí", icon: Wallet },
  { id: "library", label: "Thư viện khám phá", icon: Library },
  { id: "achievements", label: "Thành tựu", icon: Trophy },
];

export default function Sidebar({
  activePage,
  onNavigate,
  collapsed,
  onToggle,
}) {
  return (
    <aside className={`sidebar ${collapsed ? "sidebar-collapsed" : ""}`}>
      <div className="sidebar-brand">
        <div className="brand-icon">
          <Flower2 size={25} />
        </div>

        {!collapsed && (
          <div className="brand-text">
            <h2>My Hobby</h2>
            <span>JOURNEY</span>
          </div>
        )}
      </div>

      {!collapsed && (
        <p className="sidebar-caption">YOUR PERSONAL SPACE</p>
      )}

      <nav className="sidebar-menu">
        {menuItems.map((item) => {
          const Icon = item.icon;

          return (
            <button
              key={item.id}
              className={`sidebar-link ${
                activePage === item.id ? "active" : ""
              }`}
              onClick={() => onNavigate(item.id)}
              title={collapsed ? item.label : ""}
            >
              <Icon size={19} strokeWidth={1.8} />
              {!collapsed && <span>{item.label}</span>}
            </button>
          );
        })}
      </nav>

      <div className="sidebar-bottom">
        {!collapsed && (
          <div className="sidebar-quote">
            <Sparkles size={18} />
            <p>
              Enjoy the little things.
              <br />
              Every hour matters.
            </p>
          </div>
        )}

        <button
          className="sidebar-link"
          onClick={() => onNavigate("settings")}
        >
          <Settings size={19} />
          {!collapsed && <span>Cài đặt</span>}
        </button>

        <button className="collapse-button" onClick={onToggle}>
          {collapsed ? (
            <ChevronRight size={18} />
          ) : (
            <ChevronLeft size={18} />
          )}
          {!collapsed && <span>Thu gọn menu</span>}
        </button>
      </div>
    </aside>
  );
}
