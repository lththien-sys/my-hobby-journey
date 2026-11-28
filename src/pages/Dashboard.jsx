import { useMemo } from "react";
import { Heart, Clock, Target, Trophy, Sparkles, ArrowRight } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { categories } from "@/data/categories";

export default function Dashboard({ hobbies = [], onNavigate }) {
  const activeHobbies = useMemo(
    () => hobbies.filter((hobby) => hobby.status === "active"),
    [hobbies]
  );

  const stats = useMemo(() => ({
    totalHours: hobbies.reduce((sum, hobby) => sum + Number(hobby.completedHours || 0), 0),
    totalTarget: hobbies.reduce((sum, hobby) => sum + Number(hobby.targetHours || 500), 0),
    completed: hobbies.filter((hobby) =>
      Number(hobby.completedHours || 0) >= Number(hobby.targetHours || 500)
    ).length,
    totalHobbies: activeHobbies.length,
  }), [hobbies, activeHobbies]);

  const categoryStats = useMemo(() => categories.map((category) => {
    const items = hobbies.filter((hobby) => hobby.categoryId === category.id);
    return {
      ...category,
      count: items.length,
      totalHours: items.reduce((sum, hobby) => sum + Number(hobby.completedHours || 0), 0),
    };
  }), [hobbies]);

  const formatNumber = (value) =>
    new Intl.NumberFormat("vi-VN", { maximumFractionDigits: 2 }).format(Number(value) || 0);

  return (
    <div className="page-content">
      <section className="welcome-banner">
        <div>
          <span className="welcome-label"><Sparkles size={15} /> YOUR BEAUTIFUL JOURNEY</span>
          <h2>Xin chào, hôm nay bạn muốn khám phá điều gì?</h2>
          <p>Hãy dành một chút thời gian mỗi ngày cho những điều bạn yêu thích.</p>
        </div>
        <div className="welcome-decoration">♡</div>
      </section>

      <section className="stats-grid">
        <Card className="stat-card"><CardContent className="p-5">
          <div className="stat-icon pink"><Heart size={21} /></div>
          <p>Tổng sở thích đang thực hiện</p><h3>{stats.totalHobbies}</h3>
          <span>Đang thực hiện trong hành trình</span>
        </CardContent></Card>
        <Card className="stat-card"><CardContent className="p-5">
          <div className="stat-icon lavender"><Clock size={21} /></div>
          <p>Tổng giờ đã thực hiện</p><h3>{formatNumber(stats.totalHours)} giờ</h3>
          <span>Tổng thời gian tích lũy ở tất cả sở thích</span>
        </CardContent></Card>
        <Card className="stat-card"><CardContent className="p-5">
          <div className="stat-icon beige"><Target size={21} /></div>
          <p>Tổng mục tiêu</p><h3>{formatNumber(stats.totalTarget)} giờ</h3>
          <span>Cộng mục tiêu của từng sở thích</span>
        </CardContent></Card>
        <Card className="stat-card"><CardContent className="p-5">
          <div className="stat-icon green"><Trophy size={21} /></div>
          <p>Đã đạt mục tiêu</p><h3>{stats.completed}</h3>
          <span>Sở thích hoàn thành mục tiêu</span>
        </CardContent></Card>
      </section>

      <section className="dashboard-section">
        <div className="section-heading">
          <div><h2>Hành trình sở thích của tôi</h2>
            <p>Những sở thích bạn đang lựa chọn thực hiện.</p></div>
          <Button variant="ghost" onClick={() => onNavigate("hobbies")}>
            Xem tất cả <ArrowRight size={16} />
          </Button>
        </div>

        <div className="dashboard-hobby-grid">
          {activeHobbies.map((hobby) => {
            const category = categories.find((item) => item.id === hobby.categoryId);
            const hours = Number(hobby.completedHours || 0);
            const target = Number(hobby.targetHours || 500);
            const percentage = target > 0 ? Math.min(100, hours / target * 100) : 0;
            return (
              <Card key={hobby.id} className="dashboard-hobby-card">
                <CardContent className="p-5">
                  <div className="dashboard-hobby-title">
                    <div className="hobby-color-icon" style={{ backgroundColor: hobby.color }}>
                      <Heart size={19} />
                    </div>
                    <div><h3>{hobby.name}</h3><span>{category?.name}</span></div>
                  </div>
                  <div className="progress-heading">
                    <span>Tiến độ</span><strong>{percentage.toFixed(1)}%</strong>
                  </div>
                  <Progress value={percentage} />
                  <div className="dashboard-hours">
                    <strong>{formatNumber(hours)} giờ</strong>
                    <span>/ {formatNumber(target)} giờ</span>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
        {activeHobbies.length === 0 && (
          <div className="empty-state">Hãy chọn một sở thích và chuyển trạng thái sang “Đang thực hiện” nhé!</div>
        )}
      </section>

      <section className="dashboard-section">
        <div className="section-heading"><div>
          <h2>Thống kê theo nhóm sở thích</h2>
          <p>Tổng hợp thời gian đã đầu tư vào từng lĩnh vực.</p>
        </div></div>
        <div className="category-grid">
          {categoryStats.map((category) => (
            <div className="category-tile" key={category.id}>
              <div className="category-tile-icon" style={{ backgroundColor: category.color }}>
                <Sparkles size={20} />
              </div>
              <div><h4>{category.name}</h4><span>{category.count} sở thích</span>
                <p>{formatNumber(category.totalHours)} giờ tích lũy</p></div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
