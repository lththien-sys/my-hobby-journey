
import { useEffect, useState } from "react";
import { categories } from "@/data/categories";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";

const emptyForm = {
  name: "",
  categoryId: "",
  description: "",
  targetHours: 500,
  completedHours: 0,
  startDate: new Date().toISOString().slice(0, 10),
  status: "active",
  color: "#D9A3AE"
};

export default function HobbyDialog({
  open,
  onOpenChange,
  editingHobby,
  onSave
}) {
  const [form, setForm] = useState(emptyForm);

  useEffect(() => {
    if (editingHobby) {
      setForm({ ...editingHobby });
    } else {
      setForm({ ...emptyForm });
    }
  }, [editingHobby, open]);

  const updateField = (field, value) => {
    setForm((previous) => ({
      ...previous,
      [field]: value
    }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    if (!form.name.trim() || !form.categoryId) {
      return;
    }

    if (
      Number(form.targetHours) <= 0 ||
      Number(form.completedHours) < 0
    ) {
      alert("Vui lòng kiểm tra lại số giờ.");
      return;
    }

    if (Number(form.completedHours) > Number(form.targetHours)) {
      const confirmOver = window.confirm(
        "Số giờ đã thực hiện lớn hơn mục tiêu. Bạn có muốn tiếp tục?"
      );

      if (!confirmOver) return;
    }

    onSave({
      ...form,
      id: editingHobby?.id,
      targetHours: Number(form.targetHours),
      completedHours: Number(form.completedHours),
      name: form.name.trim()
    });

    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl">
            {editingHobby ? "Chỉnh sửa sở thích" : "Thêm sở thích mới"}
          </DialogTitle>

          <DialogDescription>
            Hãy lưu lại một điều bạn muốn dành thời gian để theo đuổi.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label>Tên sở thích *</Label>
            <Input
              placeholder="Ví dụ: Thiên văn học"
              value={form.name}
              onChange={(e) => updateField("name", e.target.value)}
              required
            />
          </div>

          <div className="space-y-2">
            <Label>Danh mục *</Label>

            <Select
              value={form.categoryId}
              onValueChange={(value) => updateField("categoryId", value)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Chọn danh mục sở thích" />
              </SelectTrigger>

              <SelectContent>
                {categories.map((category) => (
                  <SelectItem key={category.id} value={category.id}>
                    {category.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Mô tả</Label>
            <Textarea
              placeholder="Bạn muốn trải nghiệm hoặc học hỏi điều gì?"
              value={form.description}
              onChange={(e) => updateField("description", e.target.value)}
              rows={3}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label>Mục tiêu (giờ)</Label>
              <Input
                type="number"
                min="1"
                value={form.targetHours}
                onChange={(e) => updateField("targetHours", e.target.value)}
                required
              />
            </div>

            <div className="space-y-2">
              <Label>Đã thực hiện (giờ)</Label>
              <Input
                type="number"
                min="0"
                value={form.completedHours}
                onChange={(e) => updateField("completedHours", e.target.value)}
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label>Ngày bắt đầu</Label>
            <Input
              type="date"
              value={form.startDate}
              onChange={(e) => updateField("startDate", e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label>Trạng thái</Label>

            <Select
              value={form.status}
              onValueChange={(value) => updateField("status", value)}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>

              <SelectContent>
                <SelectItem value="active">Đang thực hiện</SelectItem>
                <SelectItem value="paused">Tạm dừng</SelectItem>
                <SelectItem value="completed">Hoàn thành</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Hủy
            </Button>

            <Button type="submit" className="rose-button">
              {editingHobby ? "Lưu thay đổi" : "Thêm sở thích"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
