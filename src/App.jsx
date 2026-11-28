
import { useEffect, useRef, useState } from "react";

import Sidebar from "@/components/layout/Sidebar";
import Header from "@/components/layout/Header";

import Dashboard from "@/pages/Dashboard";
import MyHobbies from "@/pages/MyHobbies";
import TimeTracker from "@/pages/TimeTracker";
import Schedule from "@/pages/Schedule";
import Statistics from "@/pages/Statistics";
import Achievements from "@/pages/Achievements";
import Journal from "@/pages/Journal";
import { allAchievements } from "@/data/achievements";
import { getAchievementEligibility } from "@/utils/achievementUtils";
import Expense from "@/pages/Expense";
import Library from "@/pages/Library";
import { initialHobbies } from "@/data/initialHobbies";
import { initialTimeLogs } from "@/data/initialTimeLogs";
import { initialPlans } from "@/data/initialPlans";

import "./App.css";
import "./AchievementToast.css";

const pageInfo = {
  dashboard: {
    title: "Dashboard",
    subtitle: "Tổng quan hành trình phát triển sở thích của bạn."
  },
  hobbies: {
    title: "Sở thích của tôi",
    subtitle: "Quản lý những điều bạn yêu thích."
  },
  schedule: {
    title: "Lịch cá nhân",
    subtitle: "Sắp xếp thời gian cho những điều bạn yêu thích."
  },
  tracker: {
    title: "Theo dõi thời gian",
    subtitle: "Ghi lại từng giờ bạn dành cho sở thích."
  },
  progress: {
    title: "Tiến độ",
    subtitle: "Theo dõi hành trình chinh phục mục tiêu."
  },
  journal: {
    title: "Nhật ký",
    subtitle: "Lưu giữ những trải nghiệm đáng nhớ."
  },
  expenses: {
    title: "Quản lý chi phí",
    subtitle: "Theo dõi các khoản đầu tư cho sở thích của bạn."
  },
  library: {
    title: "Thư viện khám phá",
    subtitle: "Lưu giữ nguồn tri thức và cảm hứng cho những sở thích của bạn."
  },
  achievements: {
    title: "Thành tựu",
    subtitle: "Ghi nhận từng cột mốc bạn đạt được."
  },
  reports: {
    title: "Báo cáo",
    subtitle: "Nhìn lại hành trình của bạn."
  },
  settings: {
    title: "Cài đặt",
    subtitle: "Tùy chỉnh không gian cá nhân."
  }
};

function App() {
  const [activePage, setActivePage] = useState("dashboard");
  const [collapsed, setCollapsed] = useState(false);
  const [unlockedBadges, setUnlockedBadges] = useState(() => {
    try {
      const saved = localStorage.getItem("my-hobby-achievements");
      const parsed = saved ? JSON.parse(saved) : {};
      return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : {};
    } catch (error) {
      console.error("Không thể đọc dữ liệu huy hiệu:", error);
      return {};
    }
  });
  const [achievementToast, setAchievementToast] = useState(null);
  const achievementsInitialized = useRef(false);
  const unlockedBadgesRef = useRef(unlockedBadges);
  const toastTimer = useRef(null);

  // Điều hướng cũ "categories" được chuyển về trang Sở thích của tôi.
  const handleNavigate = (pageId) => {
    setActivePage(pageId === "categories" ? "hobbies" : pageId);
  };


  const [timeLogs, setTimeLogs] = useState(() => {
    try {
      const saved = localStorage.getItem("my-hobby-time-logs");

      if (!saved) {
        return initialTimeLogs;
      }

      const parsedLogs = JSON.parse(saved);

      return Array.isArray(parsedLogs)
        ? parsedLogs
        : initialTimeLogs;
    } catch (error) {
      console.error("Không thể đọc nhật ký thời gian:", error);
      return initialTimeLogs;
    }
  });


  // Dữ liệu kế hoạch được lưu độc lập với nhật ký thời gian.
  const [plans, setPlans] = useState(() => {
    try {
      const saved = localStorage.getItem("my-hobby-plans");

      if (!saved) return initialPlans;

      const parsedPlans = JSON.parse(saved);
      return Array.isArray(parsedPlans) ? parsedPlans : initialPlans;
    } catch (error) {
      console.error("Không thể đọc dữ liệu kế hoạch:", error);
      return initialPlans;
    }
  });

  const [hobbies, setHobbies] = useState(() => {
    try {
      const saved = localStorage.getItem("my-hobby-journey");

      if (!saved) {
        return initialHobbies;
      }

      const savedHobbies = JSON.parse(saved);

      if (!Array.isArray(savedHobbies)) {
        return initialHobbies;
      }

      // Chuẩn hóa tên để nhận diện sở thích trùng nhau
      const normalizeName = (name) =>
        String(name || "")
          .trim()
          .normalize("NFC")
          .toLowerCase();

      // Giữ nguyên toàn bộ dữ liệu đã có
      const mergedHobbies = [...savedHobbies];

      // Bổ sung những sở thích chưa có
      initialHobbies.forEach((newHobby) => {
        const alreadyExists = savedHobbies.some(
          (oldHobby) =>
            normalizeName(oldHobby.name) ===
            normalizeName(newHobby.name)
        );

        if (!alreadyExists) {
          mergedHobbies.push(newHobby);
        }
      });

      // Trả về danh sách sở thích sau khi hợp nhất
      return mergedHobbies;

    } catch (error) {
      console.error("Không thể đọc dữ liệu sở thích:", error);
      return initialHobbies;
    }
  });



  useEffect(() => {
    localStorage.setItem(
      "my-hobby-journey",
      JSON.stringify(hobbies)
    );
  }, [hobbies]);

  useEffect(() => {
    localStorage.setItem(
      "my-hobby-time-logs",
      JSON.stringify(timeLogs)
    );
  }, [timeLogs]);

  useEffect(() => {
    localStorage.setItem("my-hobby-plans", JSON.stringify(plans));
  }, [plans]);

  // Tự động xét huy hiệu mỗi khi số giờ hoặc nhật ký thay đổi.
  // Nếu dữ liệu bị sửa/xóa khiến không còn đủ điều kiện, huy hiệu sẽ chuyển về trạng thái chưa mở khóa.
  useEffect(() => {
    const eligibility = getAchievementEligibility(hobbies, timeLogs);
    const previous = unlockedBadgesRef.current;
    const next = {};
    const newlyUnlocked = [];
    const now = new Date().toISOString();

    allAchievements.forEach((badge) => {
      if (!eligibility[badge.id]) return;

      if (previous[badge.id]) {
        next[badge.id] = previous[badge.id];
      } else {
        next[badge.id] = now;
        if (achievementsInitialized.current) newlyUnlocked.push(badge);
      }
    });

    unlockedBadgesRef.current = next;
    setUnlockedBadges(next);

    // Lần tính đầu tiên chỉ đồng bộ các huy hiệu đã đủ điều kiện,
    // không hiện thông báo hàng loạt cho dữ liệu đã có từ trước.
    if (achievementsInitialized.current && newlyUnlocked.length > 0) {
      setAchievementToast(newlyUnlocked[0]);
    }
    achievementsInitialized.current = true;
  }, [hobbies, timeLogs]);

  useEffect(() => {
    localStorage.setItem("my-hobby-achievements", JSON.stringify(unlockedBadges));
  }, [unlockedBadges]);

  useEffect(() => {
    if (!achievementToast) return undefined;

    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setAchievementToast(null), 6500);

    return () => {
      if (toastTimer.current) clearTimeout(toastTimer.current);
    };
  }, [achievementToast]);

  const addHobby = (hobby) => {
    setHobbies((previous) => [
      ...previous,
      {
        ...hobby,
        id: crypto.randomUUID()
      }
    ]);
  };

  const updateHobby = (updatedHobby) => {
    setHobbies((previous) =>
      previous.map((item) =>
        item.id === updatedHobby.id ? updatedHobby : item
      )
    );
  };

  const deleteHobby = (id) => {
    setHobbies((previous) =>
      previous.filter((item) => item.id !== id)
    );

    // Xóa luôn kế hoạch gắn với sở thích đã xóa.
    setPlans((previous) =>
      previous.filter((item) => item.hobbyId !== id)
    );
  };

  // Mỗi sở thích có tối đa một kế hoạch hiện hành.
  // Lưu kế hoạch mới cho cùng sở thích sẽ cập nhật kế hoạch cũ.
  const savePlan = (planData) => {
    if (!planData.hobbyId || !planData.startDate) return;

    const now = new Date().toISOString();

    setPlans((previous) => {
      const existingPlan = previous.find(
        (item) => item.hobbyId === planData.hobbyId
      );

      if (existingPlan) {
        return previous.map((item) =>
          item.hobbyId === planData.hobbyId
            ? { ...item, ...planData, id: item.id, updatedAt: now }
            : item
        );
      }

      return [
        ...previous,
        {
          ...planData,
          id: crypto.randomUUID(),
          status: planData.status || "active",
          createdAt: now,
          updatedAt: now,
        },
      ];
    });
  };

  const deletePlan = (hobbyId) => {
    setPlans((previous) =>
      previous.filter((item) => item.hobbyId !== hobbyId)
    );
  };


  // Cập nhật số giờ của sở thích theo thay đổi nhật ký.
  // Số giờ cũ được giữ nguyên; chỉ cộng/trừ thời lượng nhật ký mới.
  const applyTimeLogChanges = (changes) => {
    setHobbies((previous) =>
      previous.map((hobby) => {
        const deltaMinutes = changes[hobby.id] || 0;

        if (deltaMinutes === 0) {
          return hobby;
        }

        const nextHours = Math.max(
          0,
          Number(hobby.completedHours || 0) + deltaMinutes / 60
        );

        const shouldActivate = deltaMinutes > 0;

        return {
          ...hobby,
          completedHours: Number(nextHours.toFixed(2)),
          ...(shouldActivate
            ? {
                status: "active",
                startDate: hobby.startDate || new Date().toISOString().slice(0, 10),
              }
            : {}),
        };
      })
    );
  };

  // Thêm nhật ký
  const addTimeLog = (logData) => {
    const durationMinutes = Number(logData.durationMinutes);

    if (!logData.hobbyId || !logData.date || durationMinutes <= 0) {
      return;
    }

    const now = new Date().toISOString();

    const newLog = {
      ...logData,
      id: crypto.randomUUID(),
      durationMinutes,
      activity: String(logData.activity || "").trim(),
      notes: String(logData.notes || "").trim(),
      createdAt: now,
      updatedAt: now,
    };

    setTimeLogs((previous) => [...previous, newLog]);

    applyTimeLogChanges({
      [newLog.hobbyId]: durationMinutes,
    });
  };

  // Sửa nhật ký
  const updateTimeLog = (updatedLog) => {
    const oldLog = timeLogs.find(
      (log) => log.id === updatedLog.id
    );

    if (!oldLog) return;

    const newDuration = Number(updatedLog.durationMinutes);

    if (
      !updatedLog.hobbyId ||
      !updatedLog.date ||
      newDuration <= 0
    ) {
      return;
    }

    const changes = {};

    changes[oldLog.hobbyId] =
      (changes[oldLog.hobbyId] || 0) -
      Number(oldLog.durationMinutes || 0);

    changes[updatedLog.hobbyId] =
      (changes[updatedLog.hobbyId] || 0) +
      newDuration;

    setTimeLogs((previous) =>
      previous.map((log) =>
        log.id === updatedLog.id
          ? {
              ...updatedLog,
              durationMinutes: newDuration,
              updatedAt: new Date().toISOString(),
            }
          : log
      )
    );

    applyTimeLogChanges(changes);
  };

  // Xóa nhật ký
  const deleteTimeLog = (id) => {
    const log = timeLogs.find((item) => item.id === id);

    if (!log) return;

    setTimeLogs((previous) =>
      previous.filter((item) => item.id !== id)
    );

    applyTimeLogChanges({
      [log.hobbyId]: -Number(log.durationMinutes || 0),
    });
  };


  const page = pageInfo[activePage];

  const renderPage = () => {
    switch (activePage) {
      case "dashboard":
        return (
          <Dashboard
            hobbies={hobbies}
            onNavigate={handleNavigate}
          />
        );

      case "hobbies":
        return (
          <MyHobbies
            hobbies={hobbies}
            onAdd={addHobby}
            onUpdate={updateHobby}
            onDelete={deleteHobby}
          />
        );

      case "tracker":
        return (<TimeTracker
          hobbies={hobbies}
          timeLogs={timeLogs}
          onAddTimeLog={addTimeLog}
          onDeleteTimeLog={deleteTimeLog}
        />);

        case "schedule":
          return (
            <Schedule
              hobbies={hobbies}
              plans={plans}
              timeLogs={timeLogs}
              onSavePlan={savePlan}
              onDeletePlan={deletePlan}
            />
          );

      case "progress":
        return <Statistics hobbies={hobbies} timeLogs={timeLogs} />;

      case "achievements":
        return <Achievements unlockedAt={unlockedBadges} />;

      case "journal":
        return <Journal hobbies={hobbies} timeLogs={timeLogs} />;
        
      case "expenses":
        return <Expense hobbies={hobbies} />;

      case "library":
        return <Library hobbies={hobbies} />;
        
      default:
        return (
          <div className="coming-soon">
            <div>♡</div>
            <h2>{page?.title || "Đang phát triển"}</h2>
            <p>
              Không gian này sẽ được xây dựng trong những bước tiếp theo.
            </p>
          </div>
        );
    }
  };

  return (
    <div className="app-layout">
      <Sidebar
        activePage={activePage}
        onNavigate={handleNavigate}
        collapsed={collapsed}
        onToggle={() => setCollapsed(!collapsed)}
      />

      <main className="main-layout">
        <Header
          title={page?.title}
          subtitle={page?.subtitle}
        />

        {renderPage()}
      </main>

      {achievementToast && (
        <div className="achievement-unlock-toast" role="status" aria-live="polite">
          <div className="achievement-unlock-toast-icon">✦</div>
          <div className="achievement-unlock-toast-copy">
            <strong>Huy hiệu mới đã được mở khóa!</strong>
            <span>{achievementToast.name}</span>
          </div>
          <button
            type="button"
            aria-label="Đóng thông báo"
            onClick={() => setAchievementToast(null)}
          >
            ×
          </button>
        </div>
      )}
    </div>
  );
}

export default App;
