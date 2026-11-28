
import { Pencil, Trash2, Clock, ArrowUpRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { categories } from "@/data/categories";

export default function HobbyCard({ hobby, onEdit, onDelete }) {
  const category = categories.find(
    (item) => item.id === hobby.categoryId
  );

  const percentage = hobby.targetHours > 0
    ? Math.min(
        100,
        (hobby.completedHours / hobby.targetHours) * 100
      )
    : 0;

  const formatNumber = (number) =>
    new Intl.NumberFormat("vi-VN").format(number);

  return (
    <Card className="hobby-card">
      <CardContent className="p-5">
        <div className="hobby-card-top">
          <div
            className="hobby-color-icon"
            style={{ backgroundColor: hobby.color }}
          >
            <ArrowUpRight size={21} />
          </div>

          <div className="hobby-actions">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => onEdit(hobby)}
              title="Chỉnh sửa"
            >
              <Pencil size={17} />
            </Button>

            <Button
              variant="ghost"
              size="icon"
              onClick={() => onDelete(hobby.id)}
              title="Xóa"
            >
              <Trash2 size={17} />
            </Button>
          </div>
        </div>

        <h3 className="hobby-name">{hobby.name}</h3>

        <Badge variant="secondary" className="category-badge">
          {category?.name || "Chưa phân loại"}
        </Badge>

        <p className="hobby-description">
          {hobby.description || "Chưa có mô tả cho sở thích này."}
        </p>

        <div className="progress-heading">
          <span>Tiến độ mục tiêu</span>
          <strong>{percentage.toFixed(1)}%</strong>
        </div>

        <Progress value={percentage} className="hobby-progress" />

        <div className="hobby-hours">
          <div>
            <Clock size={15} />
            <span>Đã thực hiện</span>
          </div>

          <strong>
            {formatNumber(hobby.completedHours)} /{" "}
            {formatNumber(hobby.targetHours)} giờ
          </strong>
        </div>

        <div className="hobby-status">
          <span
            className={`status-dot ${
              hobby.status === "completed" ? "completed" :
              hobby.status === "paused" ? "paused" : ""
            }`}
          />

          {hobby.status === "active"
          ? "Đang thực hiện"
          : hobby.status === "not-started"
            ? "Chưa thực hiện"
            : "Tạm dừng"}
        </div>
      </CardContent>
    </Card>
  );
}
