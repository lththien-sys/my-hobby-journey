import { useEffect, useMemo, useRef, useState } from "react";
import {
  Library as LibraryIcon, Plus, Search, Link as LinkIcon, FileText, Video,
  Image as ImageIcon, BookOpen, Lightbulb, Wrench, FlaskConical, GraduationCap,
  Heart, HeartOff, CheckCircle2, Circle, Pencil, Trash2, ExternalLink,
  Download, Eye, X, Upload, FolderOpen, Filter, File, Star,
} from "lucide-react";
import {
  saveLibraryAttachment,
  getLibraryAttachment,
  deleteLibraryAttachment,
} from "@/utils/libraryStorage";
import "./Library.css";

const STORAGE_KEY = "my-hobby-library";
const MAX_FILE_SIZE = 100 * 1024 * 1024;

export const libraryCategories = [
  { id: "knowledge", name: "Kiến thức", icon: BookOpen },
  { id: "tutorial", name: "Hướng dẫn", icon: GraduationCap },
  { id: "research", name: "Nghiên cứu", icon: FlaskConical },
  { id: "inspiration", name: "Cảm hứng", icon: Lightbulb },
  { id: "tools", name: "Công cụ", icon: Wrench },
];

const resourceTypes = [
  { id: "article", name: "Bài viết", icon: FileText },
  { id: "video", name: "Video", icon: Video },
  { id: "document", name: "Tài liệu", icon: FileText },
  { id: "image", name: "Hình ảnh", icon: ImageIcon },
  { id: "website", name: "Website", icon: LinkIcon },
  { id: "other", name: "Khác", icon: File },
];

const today = () => new Date().toISOString().slice(0, 10);
const makeId = () => globalThis.crypto?.randomUUID?.() || `resource-${Date.now()}-${Math.random().toString(16).slice(2)}`;
const emptyForm = () => ({
  title: "", url: "", hobbyId: "", type: "article", category: "knowledge",
  notes: "", isFavorite: false, isExplored: false,
});
const formatSize = (bytes = 0) => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};
const getType = (id) => resourceTypes.find((item) => item.id === id) || resourceTypes[5];
const getCategory = (id) => libraryCategories.find((item) => item.id === id) || libraryCategories[0];

function Library({ hobbies = [] }) {
  const [resources, setResources] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
      return Array.isArray(saved) ? saved : [];
    } catch { return []; }
  });
  const [form, setForm] = useState(emptyForm);
  const [selectedFile, setSelectedFile] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState("");
  const [hobbyFilter, setHobbyFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [notice, setNotice] = useState("");
  const fileInputRef = useRef(null);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(resources));
  }, [resources]);

  const filteredResources = useMemo(() => {
    const keyword = search.trim().toLocaleLowerCase("vi");
    return resources.filter((item) => {
      const matchesSearch = !keyword || [item.title, item.notes, item.fileName, item.url]
        .some((value) => String(value || "").toLocaleLowerCase("vi").includes(keyword));
      const matchesHobby = hobbyFilter === "all" || String(item.hobbyId || "") === hobbyFilter;
      const matchesType = typeFilter === "all" || item.type === typeFilter;
      const matchesCategory = categoryFilter === "all" || item.category === categoryFilter;
      const matchesStatus = statusFilter === "all"
        || (statusFilter === "favorite" && item.isFavorite)
        || (statusFilter === "explored" && item.isExplored)
        || (statusFilter === "unexplored" && !item.isExplored);
      return matchesSearch && matchesHobby && matchesType && matchesCategory && matchesStatus;
    }).sort((a, b) => {
      if (Boolean(a.isFavorite) !== Boolean(b.isFavorite)) return Number(b.isFavorite) - Number(a.isFavorite);
      return String(b.updatedAt || b.createdAt || "").localeCompare(String(a.updatedAt || a.createdAt || ""));
    });
  }, [resources, search, hobbyFilter, typeFilter, categoryFilter, statusFilter]);

  const stats = useMemo(() => ({
    total: resources.length,
    favorites: resources.filter((item) => item.isFavorite).length,
    explored: resources.filter((item) => item.isExplored).length,
    attached: resources.filter((item) => item.attachmentId).length,
  }), [resources]);

  const openCreate = () => {
    setEditingId(null); setForm(emptyForm()); setSelectedFile(null); setShowForm(true); setNotice("");
  };
  const openEdit = (item) => {
    setEditingId(item.id);
    setForm({
      title: item.title || "", url: item.url || "", hobbyId: item.hobbyId || "",
      type: item.type || "article", category: item.category || "knowledge",
      notes: item.notes || "", isFavorite: Boolean(item.isFavorite), isExplored: Boolean(item.isExplored),
    });
    setSelectedFile(null); setShowForm(true); setNotice("");
  };
  const closeForm = () => { setShowForm(false); setEditingId(null); setSelectedFile(null); setForm(emptyForm()); };

  const handleFileChange = (event) => {
    const file = event.target.files?.[0] || null;
    if (file && file.size > MAX_FILE_SIZE) {
      alert("Tệp vượt quá giới hạn 100 MB. Vui lòng chọn tệp nhỏ hơn.");
      event.target.value = ""; setSelectedFile(null); return;
    }
    setSelectedFile(file);
    if (file && !form.title.trim()) {
      setForm((previous) => ({ ...previous, title: file.name.replace(/\.[^.]+$/, "") }));
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!form.title.trim()) { alert("Vui lòng nhập tên tài nguyên."); return; }
    const normalizedUrl = form.url.trim();
    if (normalizedUrl) {
      try {
        const parsed = new URL(normalizedUrl);
        if (!["http:", "https:"].includes(parsed.protocol)) throw new Error("invalid protocol");
      } catch {
        alert("Đường dẫn chưa hợp lệ. Hãy nhập URL bắt đầu bằng https:// hoặc http://.");
        return;
      }
    }
    if (!normalizedUrl && !selectedFile && !(editingId && resources.find((item) => item.id === editingId)?.attachmentId)) {
      alert("Vui lòng thêm đường dẫn hoặc tải lên một tệp."); return;
    }

    const now = new Date().toISOString();
    const oldItem = editingId ? resources.find((item) => item.id === editingId) : null;
    const resourceId = editingId || makeId();
    let attachmentId = oldItem?.attachmentId || null;
    let fileName = oldItem?.fileName || "";
    let fileType = oldItem?.fileType || "";
    let fileSize = oldItem?.fileSize || 0;

    try {
      if (selectedFile) {
        attachmentId = `library-file-${resourceId}`;
        await saveLibraryAttachment(attachmentId, selectedFile);
        fileName = selectedFile.name; fileType = selectedFile.type; fileSize = selectedFile.size;
        if (oldItem?.attachmentId && oldItem.attachmentId !== attachmentId) {
          await deleteLibraryAttachment(oldItem.attachmentId).catch(() => {});
        }
      }
      const hobby = hobbies.find((item) => String(item.id) === String(form.hobbyId));
      const nextItem = {
        id: resourceId, title: form.title.trim(), url: normalizedUrl,
        hobbyId: form.hobbyId || "", hobbyName: hobby?.name || hobby?.title || "",
        type: form.type, category: form.category, notes: form.notes.trim(),
        isFavorite: Boolean(form.isFavorite), isExplored: Boolean(form.isExplored),
        attachmentId, fileName, fileType, fileSize,
        createdAt: oldItem?.createdAt || now, updatedAt: now,
        exploredAt: form.isExplored ? (oldItem?.exploredAt || now) : null,
      };
      setResources((previous) => editingId
        ? previous.map((item) => item.id === editingId ? nextItem : item)
        : [nextItem, ...previous]);
      closeForm();
    } catch (error) {
      console.error("Không thể lưu tài nguyên:", error);
      alert("Không thể lưu tệp đính kèm. Bạn hãy thử lại hoặc chọn tệp khác.");
    }
  };

  const toggleResourceFlag = (id, field) => {
    setResources((previous) => previous.map((item) => {
      if (item.id !== id) return item;
      const nextValue = !item[field];
      return {
        ...item, [field]: nextValue,
        ...(field === "isExplored" ? { exploredAt: nextValue ? new Date().toISOString() : null } : {}),
        updatedAt: new Date().toISOString(),
      };
    }));
  };

  const handleDelete = async (item) => {
    if (!window.confirm(`Bạn có chắc muốn xóa “${item.title}” khỏi thư viện?`)) return;
    setResources((previous) => previous.filter((resource) => resource.id !== item.id));
    if (item.attachmentId) await deleteLibraryAttachment(item.attachmentId).catch(console.error);
  };

  const openAttachment = async (item, download = false) => {
    try {
      const stored = await getLibraryAttachment(item.attachmentId);
      if (!stored?.blob) { alert("Không tìm thấy tệp trong bộ nhớ trình duyệt."); return; }
      const blobUrl = URL.createObjectURL(stored.blob);
      if (download) {
        const anchor = document.createElement("a");
        anchor.href = blobUrl; anchor.download = stored.name || item.fileName || "tai-lieu";
        document.body.appendChild(anchor); anchor.click(); anchor.remove();
        setTimeout(() => URL.revokeObjectURL(blobUrl), 30000);
      } else {
        const opened = window.open(blobUrl, "_blank", "noopener,noreferrer");
        if (!opened) setNotice("Trình duyệt đã chặn cửa sổ xem tệp. Hãy dùng nút Tải xuống.");
        setTimeout(() => URL.revokeObjectURL(blobUrl), 60000);
      }
    } catch (error) {
      console.error("Không thể mở tệp:", error);
      alert("Không thể mở tệp đính kèm.");
    }
  };

  const clearFilters = () => {
    setSearch(""); setHobbyFilter("all"); setTypeFilter("all");
    setCategoryFilter("all"); setStatusFilter("all");
  };

  return (
    <div className="library-page">
      <div className="library-header">
        <div className="library-heading">
          <div className="library-heading-icon"><LibraryIcon size={27} /></div>
          <div><h1>Thư viện khám phá</h1><p>Lưu giữ những nguồn tri thức và cảm hứng trên hành trình theo đuổi sở thích.</p></div>
        </div>
        <button className="library-primary-button" type="button" onClick={openCreate}><Plus size={18} /> Thêm tài nguyên</button>
      </div>

      <section className="library-stats">
        <div className="library-stat-card"><span>Tổng tài nguyên</span><strong>{stats.total}</strong><LibraryIcon size={21} /></div>
        <div className="library-stat-card"><span>Yêu thích</span><strong>{stats.favorites}</strong><Heart size={21} /></div>
        <div className="library-stat-card"><span>Đã khám phá</span><strong>{stats.explored}</strong><CheckCircle2 size={21} /></div>
        <div className="library-stat-card"><span>Có tệp đính kèm</span><strong>{stats.attached}</strong><FolderOpen size={21} /></div>
      </section>

      {notice && <div className="library-notice" role="status">{notice}<button type="button" onClick={() => setNotice("")} aria-label="Đóng">×</button></div>}

      <section className="library-content-panel">
        <div className="library-panel-heading"><div><h2>Kho tài nguyên của tôi</h2><p>Tìm kiếm, phân loại và tiếp tục khám phá những nội dung đã lưu.</p></div><span>{filteredResources.length} kết quả</span></div>
        <div className="library-filters">
          <label className="library-search"><Search size={17} /><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Tìm tên, ghi chú, đường dẫn..." /></label>
          <label className="library-select-wrap"><Filter size={15} /><select value={hobbyFilter} onChange={(e) => setHobbyFilter(e.target.value)}><option value="all">Tất cả sở thích</option>{hobbies.map((hobby) => <option key={hobby.id} value={hobby.id}>{hobby.name || hobby.title}</option>)}</select></label>
          <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}><option value="all">Tất cả loại tài nguyên</option>{resourceTypes.map((type) => <option key={type.id} value={type.id}>{type.name}</option>)}</select>
          <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}><option value="all">Tất cả danh mục</option>{libraryCategories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}</select>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}><option value="all">Mọi trạng thái</option><option value="favorite">Yêu thích</option><option value="explored">Đã khám phá</option><option value="unexplored">Chưa khám phá</option></select>
          <button className="library-clear-button" type="button" onClick={clearFilters}>Xóa lọc</button>
        </div>

        {filteredResources.length === 0 ? (
          <div className="library-empty"><div><LibraryIcon size={38} /></div><h3>{resources.length ? "Không tìm thấy tài nguyên phù hợp" : "Thư viện của bạn đang trống"}</h3><p>{resources.length ? "Hãy thử thay đổi từ khóa hoặc bộ lọc." : "Lưu bài viết, video, tài liệu hoặc những nguồn cảm hứng đầu tiên của bạn."}</p>{resources.length ? <button type="button" className="library-secondary-button" onClick={clearFilters}>Xóa bộ lọc</button> : <button type="button" className="library-primary-button" onClick={openCreate}><Plus size={17} /> Thêm tài nguyên đầu tiên</button>}</div>
        ) : (
          <div className="library-grid">
            {filteredResources.map((item) => {
              const TypeIcon = getType(item.type).icon;
              const CategoryIcon = getCategory(item.category).icon;
              const hobby = hobbies.find((entry) => String(entry.id) === String(item.hobbyId));
              return (
                <article className={`library-resource-card ${item.isExplored ? "is-explored" : ""}`} key={item.id}>
                  <div className="library-card-top"><div className="library-resource-type"><TypeIcon size={16} /><span>{getType(item.type).name}</span></div><button type="button" className={`library-favorite-button ${item.isFavorite ? "active" : ""}`} onClick={() => toggleResourceFlag(item.id, "isFavorite")} title={item.isFavorite ? "Bỏ yêu thích" : "Đánh dấu yêu thích"}>{item.isFavorite ? <Heart size={18} fill="currentColor" /> : <Heart size={18} />}</button></div>
                  <h3>{item.title}</h3>
                  <div className="library-card-tags"><span><CategoryIcon size={13} />{getCategory(item.category).name}</span>{(hobby?.name || hobby?.title || item.hobbyName) && <span>{hobby?.name || hobby?.title || item.hobbyName}</span>}</div>
                  {item.notes && <p className="library-card-notes">{item.notes}</p>}
                  {item.fileName && <div className="library-file-chip"><FileText size={15} /><span title={item.fileName}>{item.fileName}</span><small>{formatSize(item.fileSize)}</small></div>}
                  {item.url && <a className="library-url" href={item.url} target="_blank" rel="noopener noreferrer"><LinkIcon size={14} />{item.url}</a>}
                  <div className="library-card-footer">
                    <button type="button" className={`library-explored-button ${item.isExplored ? "done" : ""}`} onClick={() => toggleResourceFlag(item.id, "isExplored")}>{item.isExplored ? <CheckCircle2 size={15} /> : <Circle size={15} />}{item.isExplored ? "Đã khám phá" : "Chưa khám phá"}</button>
                    <div className="library-card-actions">
                      {item.attachmentId && <button type="button" title="Xem tệp" onClick={() => openAttachment(item)}><Eye size={16} /></button>}
                      {item.attachmentId && <button type="button" title="Tải tệp" onClick={() => openAttachment(item, true)}><Download size={16} /></button>}
                      {item.url && <a href={item.url} target="_blank" rel="noopener noreferrer" title="Mở đường dẫn"><ExternalLink size={16} /></a>}
                      <button type="button" title="Chỉnh sửa" onClick={() => openEdit(item)}><Pencil size={16} /></button>
                      <button type="button" title="Xóa" onClick={() => handleDelete(item)}><Trash2 size={16} /></button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {showForm && (
        <div className="library-modal-overlay" onMouseDown={(event) => { if (event.target === event.currentTarget) closeForm(); }}>
          <form className="library-modal" onSubmit={handleSubmit}>
            <div className="library-modal-header"><div><span>MY HOBBY JOURNEY</span><h2>{editingId ? "Chỉnh sửa tài nguyên" : "Thêm tài nguyên mới"}</h2></div><button type="button" className="library-close-button" onClick={closeForm}><X size={20} /></button></div>
            <label>Tên tài nguyên *<input autoFocus value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Ví dụ: Hướng dẫn quan sát bầu trời đêm" required /></label>
            <label>Đường dẫn trực tuyến<input type="url" value={form.url} onChange={(e) => setForm({ ...form, url: e.target.value })} placeholder="https://..." /></label>
            <div className="library-form-row">
              <label>Sở thích liên quan<select value={form.hobbyId} onChange={(e) => setForm({ ...form, hobbyId: e.target.value })}><option value="">-- Chưa liên kết --</option>{hobbies.map((hobby) => <option key={hobby.id} value={hobby.id}>{hobby.name || hobby.title}</option>)}</select></label>
              <label>Loại tài nguyên<select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>{resourceTypes.map((type) => <option key={type.id} value={type.id}>{type.name}</option>)}</select></label>
            </div>
            <label>Danh mục<select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>{libraryCategories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}</select></label>
            <div className="library-upload-area" onClick={() => fileInputRef.current?.click()} role="button" tabIndex={0} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") fileInputRef.current?.click(); }}><Upload size={23} /><strong>{selectedFile ? selectedFile.name : "Tải tệp từ máy tính"}</strong><span>{selectedFile ? formatSize(selectedFile.size) : "PDF, DOCX, PPTX, hình ảnh, video và các định dạng khác · tối đa 100 MB"}</span><input ref={fileInputRef} type="file" onChange={handleFileChange} /></div>
            {editingId && resources.find((item) => item.id === editingId)?.fileName && !selectedFile && <p className="library-existing-file">Tệp hiện tại: {resources.find((item) => item.id === editingId)?.fileName}. Chọn tệp mới nếu muốn thay thế.</p>}
            <label>Ghi chú cá nhân<textarea rows="3" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="Ghi lại nội dung quan trọng, điều muốn học hoặc ý tưởng..." /></label>
            <div className="library-form-checks"><label><input type="checkbox" checked={form.isFavorite} onChange={(e) => setForm({ ...form, isFavorite: e.target.checked })} /> Đánh dấu yêu thích</label><label><input type="checkbox" checked={form.isExplored} onChange={(e) => setForm({ ...form, isExplored: e.target.checked })} /> Đã khám phá tài nguyên này</label></div>
            <div className="library-modal-actions"><button type="button" className="library-cancel-button" onClick={closeForm}>Hủy</button><button type="submit" className="library-primary-button">{editingId ? "Lưu thay đổi" : "Lưu vào thư viện"}</button></div>
          </form>
        </div>
      )}
    </div>
  );
}

export default Library;
