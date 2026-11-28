import { useMemo, useState } from "react";
import { Plus, Search, SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { categories } from "@/data/categories";
import HobbyCard from "@/components/hobbies/HobbyCard";
import HobbyDialog from "@/components/hobbies/HobbyDialog";
import "./MyHobbies.css";

export default function MyHobbies({ hobbies, onAdd, onUpdate, onDelete }) {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingHobby, setEditingHobby] = useState(null);

  const groupedHobbies = useMemo(() => {
    const keyword = search.trim().toLocaleLowerCase("vi");
    return categories.map((category) => ({
      ...category,
      items: hobbies.filter((hobby) => {
        const matchesCategory = hobby.categoryId === category.id;
        const matchesSearch = hobby.name.toLocaleLowerCase("vi").includes(keyword);
        const matchesStatus = filter === "all" || hobby.status === filter;
        return matchesCategory && matchesSearch && matchesStatus;
      }),
    })).filter((category) => category.items.length > 0);
  }, [hobbies, search, filter]);

  const visibleCount = groupedHobbies.reduce((sum, category) => sum + category.items.length, 0);
  const openAdd = () => { setEditingHobby(null); setDialogOpen(true); };
  const openEdit = (hobby) => { setEditingHobby(hobby); setDialogOpen(true); };
  const handleSave = (hobby) => hobby.id ? onUpdate(hobby) : onAdd(hobby);
  const handleDelete = (id) => {
    if (window.confirm("Bạn có chắc chắn muốn xóa sở thích này không?")) onDelete(id);
  };

  return (
    <div className="page-content">
      <div className="page-heading">
        <div><h2>Những điều tôi yêu thích</h2>
          <p>Khám phá và quản lý sở thích theo từng lĩnh vực.</p></div>
        <Button className="rose-button" onClick={openAdd}><Plus size={18} />Thêm sở thích</Button>
      </div>
      <div className="hobby-toolbar">
        <div className="search-box"><Search size={18} />
          <Input placeholder="Tìm kiếm sở thích..." value={search}
            onChange={(event) => setSearch(event.target.value)} />
        </div>
        <div className="filter-box"><SlidersHorizontal size={17} />
          <select value={filter} onChange={(event) => setFilter(event.target.value)}>
            <option value="all">Tất cả sở thích</option>
            <option value="active">Đang thực hiện</option>
            <option value="paused">Tạm dừng</option>
            <option value="completed">Hoàn thành</option>
            <option value="not-started">Chưa bắt đầu</option>
          </select>
        </div>
      </div>
      <div className="hobby-category-groups">
        {groupedHobbies.map((category) => (
          <section className="hobby-category-group" key={category.id}>
            <div className="hobby-category-heading">
              <div className="category-large-icon" style={{ backgroundColor: category.color }}>
                {String(categories.findIndex((item) => item.id === category.id) + 1).padStart(2, "0")}
              </div>
              <div><h3>{category.name}</h3><p>{category.description}</p>
                <span>{category.items.length} sở thích</span></div>
            </div>
            <div className="hobby-grid">
              {category.items.map((hobby) => (
                <HobbyCard key={hobby.id} hobby={hobby} onEdit={openEdit} onDelete={handleDelete} />
              ))}
            </div>
          </section>
        ))}
      </div>
      {visibleCount === 0 && (
        <div className="empty-state"><span>♡</span>
          <h3>Chưa tìm thấy sở thích nào</h3>
          <p>Hãy thử thay đổi từ khóa hoặc bộ lọc nhé!</p></div>
      )}
      <HobbyDialog open={dialogOpen} onOpenChange={setDialogOpen}
        editingHobby={editingHobby} onSave={handleSave} />
    </div>
  );
}
