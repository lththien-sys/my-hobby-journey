
import { useEffect, useMemo, useState } from "react";
import {
  BookHeart,
  Plus,
  Search,
  CalendarDays,
  Heart,
  Pencil,
  Trash2,
  X,
  BookOpen,
  Sparkles,
  Paperclip,
  FileText,
  Image as ImageIcon,
  Video,
  Music,
  Download,
} from "lucide-react";

import {
  saveJournalAttachment,
  getJournalAttachment,
  deleteJournalAttachment,
} from "@/utils/journalStorage";

import "./Journal.css";

const STORAGE_KEY = "my-hobby-journal";

const moodOptions = [
  { value: "excited", label: "Hào hứng", emoji: "🤩" },
  { value: "happy", label: "Vui vẻ", emoji: "😊" },
  { value: "peaceful", label: "Bình yên", emoji: "😌" },
  { value: "motivated", label: "Tràn đầy động lực", emoji: "🌷" },
  { value: "tired", label: "Hơi mệt mỏi", emoji: "🥱" },
  { value: "thoughtful", label: "Suy ngẫm", emoji: "💭" },
];

const getToday = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const createEmptyEntry = () => ({
  id: null,
  hobbyId: "",
  hobbyName: "",
  title: "",
  content: "",
  date: getToday(),
  mood: "happy",
  attachments: [],
});

const formatFileSize = (bytes) => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

const getFileIcon = (type) => {
  if (type?.startsWith("image/")) return ImageIcon;
  if (type?.startsWith("video/")) return Video;
  if (type?.startsWith("audio/")) return Music;
  return FileText;
};

function Journal({ hobbies = [] }) {
  const [entries, setEntries] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedHobby, setSelectedHobby] = useState("all");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [selectedEntry, setSelectedEntry] = useState(null);
  const [formData, setFormData] = useState(createEmptyEntry);
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [attachmentUrls, setAttachmentUrls] = useState({});
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
  }, [entries]);

  // Tên sở thích: ưu tiên tên đã lưu trong nhật ký,
  // nếu là nhật ký cũ thì tìm từ danh sách sở thích.
  const getHobbyName = (entry) => {
    if (entry.hobbyName?.trim()) return entry.hobbyName;

    const hobby = hobbies.find(
      (item) => String(item.id) === String(entry.hobbyId)
    );

    return hobby?.name || hobby?.title || "Sở thích chưa xác định";
  };

  // Chỉ lấy các sở thích đã có nhật ký để hiển thị trong bộ lọc.
  const hobbiesWithJournal = useMemo(() => {
    const uniqueHobbies = new Map();

    entries.forEach((entry) => {
      const name = getHobbyName(entry);
      const key = String(entry.hobbyId || name);

      if (!uniqueHobbies.has(key)) {
        uniqueHobbies.set(key, {
          id: key,
          name,
        });
      }
    });

    return [...uniqueHobbies.values()].sort((a, b) =>
      a.name.localeCompare(b.name, "vi")
    );
  }, [entries, hobbies]);

  const filteredEntries = useMemo(() => {
    return [...entries]
      .filter((entry) => {
        const keyword = searchTerm.trim().toLowerCase();

        const matchesSearch =
          !keyword ||
          entry.title?.toLowerCase().includes(keyword) ||
          entry.content?.toLowerCase().includes(keyword) ||
          getHobbyName(entry).toLowerCase().includes(keyword);

        const matchesHobby =
          selectedHobby === "all" ||
          String(entry.hobbyId || getHobbyName(entry)) ===
            String(selectedHobby);

        return matchesSearch && matchesHobby;
      })
      .sort((a, b) => (b.date || "").localeCompare(a.date || ""));
  }, [entries, searchTerm, selectedHobby, hobbies]);

  const openCreateForm = () => {
    setEditingId(null);
    setFormData(createEmptyEntry());
    setSelectedFiles([]);
    setShowForm(true);
  };

  const openEditForm = (entry) => {
    setEditingId(entry.id);
    setFormData({
      ...entry,
      hobbyName: getHobbyName(entry),
      attachments: entry.attachments || [],
    });
    setSelectedFiles([]);
    setSelectedEntry(null);
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingId(null);
    setFormData(createEmptyEntry());
    setSelectedFiles([]);
  };

  const handleFileChange = (event) => {
    const files = Array.from(event.target.files || []);

    // Giới hạn mỗi tệp 100 MB để tránh chọn nhầm tệp quá lớn.
    const validFiles = files.filter((file) => {
      if (file.size > 100 * 1024 * 1024) {
        alert(`Tệp "${file.name}" vượt quá giới hạn 100 MB.`);
        return false;
      }

      return true;
    });

    setSelectedFiles((previous) => [...previous, ...validFiles]);

    // Cho phép chọn lại chính tệp vừa chọn.
    event.target.value = "";
  };

  const removeSelectedFile = (index) => {
    setSelectedFiles((previous) =>
      previous.filter((_, fileIndex) => fileIndex !== index)
    );
  };

  const removeExistingAttachment = async (attachment) => {
    const confirmed = window.confirm(
      `Bạn muốn xóa tệp "${attachment.name}" khỏi nhật ký này?`
    );

    if (!confirmed) return;

    try {
      await deleteJournalAttachment(attachment.id);

      setFormData((previous) => ({
        ...previous,
        attachments: previous.attachments.filter(
          (item) => item.id !== attachment.id
        ),
      }));
    } catch (error) {
      console.error("Không thể xóa tệp đính kèm:", error);
      alert("Không thể xóa tệp. Vui lòng thử lại.");
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (isSaving) return;

    if (!formData.title.trim() || !formData.content.trim()) {
      alert("Vui lòng nhập tiêu đề và nội dung nhật ký.");
      return;
    }

    const hobbyName = formData.hobbyName.trim();

    if (!hobbyName) {
      alert("Vui lòng nhập tên sở thích.");
      return;
    }

    setIsSaving(true);

    try {
      const matchedHobby = hobbies.find(
        (hobby) =>
          String(hobby.name || hobby.title || "")
            .trim()
            .toLowerCase() === hobbyName.toLowerCase()
      );

      // Nếu tên được nhập không thuộc danh sách sở thích hiện có,
      // nhật ký vẫn lưu được với một mã sở thích riêng.
      const hobbyId = matchedHobby
        ? matchedHobby.id
        : `custom:${hobbyName.toLowerCase()}`;

      const newAttachments = [];

      for (const file of selectedFiles) {
        const savedAttachment = await saveJournalAttachment(file);
        newAttachments.push(savedAttachment);
      }

      const now = new Date().toISOString();

      const entryData = {
        ...formData,
        hobbyId,
        hobbyName,
        title: formData.title.trim(),
        content: formData.content.trim(),
        attachments: [
          ...(formData.attachments || []),
          ...newAttachments,
        ],
        updatedAt: now,
      };

      if (editingId) {
        setEntries((previous) =>
          previous.map((entry) =>
            entry.id === editingId
              ? {
                  ...entry,
                  ...entryData,
                }
              : entry
          )
        );
      } else {
        const newEntry = {
          ...entryData,
          id: `journal-${crypto.randomUUID()}`,
          createdAt: now,
        };

        setEntries((previous) => [newEntry, ...previous]);
      }

      closeForm();
    } catch (error) {
      console.error("Không thể lưu nhật ký:", error);
      alert(
        "Không thể lưu nhật ký hoặc tệp đính kèm. Vui lòng thử lại."
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (entryId) => {
    const confirmed = window.confirm(
      "Bạn có chắc chắn muốn xóa nhật ký này không?"
    );

    if (!confirmed) return;

    const entryToDelete = entries.find((entry) => entry.id === entryId);

    try {
      for (const attachment of entryToDelete?.attachments || []) {
        await deleteJournalAttachment(attachment.id);
      }
    } catch (error) {
      console.error("Không thể xóa tệp đính kèm:", error);
    }

    setEntries((previous) =>
      previous.filter((entry) => entry.id !== entryId)
    );

    setSelectedEntry(null);
  };

  const formatDate = (dateString) => {
    if (!dateString) return "";

    const [year, month, day] = dateString.split("-");
    return `${day}/${month}/${year}`;
  };

  const getMood = (moodValue) =>
    moodOptions.find((mood) => mood.value === moodValue) ||
    moodOptions[1];

  // Đọc tệp từ IndexedDB để hiển thị hoặc tải xuống.
  useEffect(() => {
    let cancelled = false;
    const createdUrls = [];

    const loadAttachments = async () => {
      if (!selectedEntry?.attachments?.length) {
        setAttachmentUrls({});
        return;
      }

      const urlMap = {};

      for (const attachment of selectedEntry.attachments) {
        try {
          const savedFile = await getJournalAttachment(attachment.id);

          if (savedFile?.blob) {
            const url = URL.createObjectURL(savedFile.blob);
            createdUrls.push(url);
            urlMap[attachment.id] = url;
          }
        } catch (error) {
          console.error("Không thể đọc tệp đính kèm:", error);
        }
      }

      if (!cancelled) {
        setAttachmentUrls(urlMap);
      } else {
        createdUrls.forEach((url) => URL.revokeObjectURL(url));
      }
    };

    loadAttachments();

    return () => {
      cancelled = true;
      createdUrls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [selectedEntry]);

  return (
    <div className="journal-page">
      {/* Tiêu đề */}
      <div className="journal-header">
        <div className="journal-heading">
          <div className="journal-heading-icon">
            <BookHeart size={27} />
          </div>

          <div>
            <h1>Nhật ký sở thích</h1>
            <p>
              Lưu giữ những trải nghiệm, cảm xúc và kỷ niệm
              trên hành trình theo đuổi đam mê.
            </p>
          </div>
        </div>

        <button
          type="button"
          className="journal-create-button"
          onClick={openCreateForm}
        >
          <Plus size={19} />
          <span>Viết nhật ký</span>
        </button>
      </div>

      {/* Thống kê */}
      <section className="journal-summary">
        <div className="journal-summary-card">
          <div className="journal-summary-icon">
            <BookOpen size={23} />
          </div>
          <div>
            <span>Tổng số nhật ký</span>
            <strong>{entries.length}</strong>
          </div>
        </div>

        <div className="journal-summary-card">
          <div className="journal-summary-icon">
            <Heart size={23} />
          </div>
          <div>
            <span>Sở thích đã ghi chép</span>
            <strong>{hobbiesWithJournal.length}</strong>
          </div>
        </div>

        <div className="journal-summary-card">
          <div className="journal-summary-icon">
            <Sparkles size={23} />
          </div>
          <div>
            <span>Nhật ký trong tháng</span>
            <strong>
              {
                entries.filter(
                  (entry) =>
                    (entry.date || "").slice(0, 7) ===
                    getToday().slice(0, 7)
                ).length
              }
            </strong>
          </div>
        </div>
      </section>

      {/* Tìm kiếm và lọc */}
      <section className="journal-toolbar">
        <div className="journal-search">
          <Search size={19} />
          <input
            type="text"
            placeholder="Tìm kiếm nhật ký..."
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
          />
        </div>

        <select
          value={selectedHobby}
          onChange={(event) => setSelectedHobby(event.target.value)}
        >
          <option value="all">Tất cả sở thích đã ghi nhật ký</option>

          {hobbiesWithJournal.map((hobby) => (
            <option key={hobby.id} value={hobby.id}>
              {hobby.name}
            </option>
          ))}
        </select>
      </section>

      {/* Danh sách nhật ký */}
      <section className="journal-list-section">
        <div className="journal-section-heading">
          <h2>Những câu chuyện của tôi</h2>
          <span>{filteredEntries.length} bài viết</span>
        </div>

        {filteredEntries.length === 0 ? (
          <div className="journal-empty">
            <div className="journal-empty-icon">
              <BookHeart size={42} />
            </div>

            <h3>
              {entries.length === 0
                ? "Hành trình viết nhật ký bắt đầu từ đây!"
                : "Không tìm thấy nhật ký phù hợp"}
            </h3>

            <p>
              {entries.length === 0
                ? "Hãy lưu lại những trải nghiệm đầu tiên của bạn."
                : "Thử thay đổi từ khóa hoặc bộ lọc sở thích nhé."}
            </p>

            {entries.length === 0 && (
              <button
                type="button"
                className="journal-create-button"
                onClick={openCreateForm}
              >
                <Plus size={18} />
                Viết nhật ký đầu tiên
              </button>
            )}
          </div>
        ) : (
          <div className="journal-grid">
            {filteredEntries.map((entry) => {
              const mood = getMood(entry.mood);

              return (
                <article
                  className="journal-card"
                  key={entry.id}
                  onClick={() => setSelectedEntry(entry)}
                >
                  <div className="journal-card-top">
                    <span className="journal-card-date">
                      <CalendarDays size={15} />
                      {formatDate(entry.date)}
                    </span>

                    <span className="journal-card-mood">
                      {mood.emoji} {mood.label}
                    </span>
                  </div>

                  <h3>{entry.title}</h3>

                  <span className="journal-card-hobby">
                    <Heart size={14} />
                    {getHobbyName(entry)}
                  </span>

                  <p className="journal-card-content">
                    {entry.content}
                  </p>

                  {entry.attachments?.length > 0 && (
                    <span className="journal-card-attachments">
                      <Paperclip size={14} />
                      {entry.attachments.length} tệp đính kèm
                    </span>
                  )}

                  <div className="journal-card-footer">
                    <span>Đọc nhật ký</span>
                    <BookOpen size={16} />
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Form tạo và chỉnh sửa nhật ký */}
      {showForm && (
        <div className="journal-modal-overlay">
          <form className="journal-form" onSubmit={handleSubmit}>
            <div className="journal-modal-header">
              <div>
                <span>MY HOBBY JOURNEY</span>
                <h2>
                  {editingId ? "Chỉnh sửa nhật ký" : "Viết nhật ký mới"}
                </h2>
              </div>

              <button
                type="button"
                className="journal-close-button"
                onClick={closeForm}
                aria-label="Đóng"
              >
                <X size={21} />
              </button>
            </div>

            <label>
              Tiêu đề nhật ký
              <input
                type="text"
                placeholder="Đặt tên cho câu chuyện của bạn..."
                value={formData.title}
                onChange={(event) =>
                  setFormData({
                    ...formData,
                    title: event.target.value,
                  })
                }
                required
              />
            </label>

            <label>
              Sở thích
              <input
                type="text"
                list="journal-hobby-suggestions"
                placeholder="Nhập tên sở thích..."
                value={formData.hobbyName}
                onChange={(event) =>
                  setFormData({
                    ...formData,
                    hobbyName: event.target.value,
                  })
                }
                required
              />

              <datalist id="journal-hobby-suggestions">
                {hobbies.map((hobby) => (
                  <option
                    key={hobby.id}
                    value={hobby.name || hobby.title || ""}
                  />
                ))}
              </datalist>

              <small className="journal-field-hint">
                Bạn có thể chọn tên được gợi ý hoặc nhập một tên sở thích mới.
              </small>
            </label>

            <div className="journal-form-row">
              <label>
                Ngày trải nghiệm
                <input
                  type="date"
                  value={formData.date}
                  onChange={(event) =>
                    setFormData({
                      ...formData,
                      date: event.target.value,
                    })
                  }
                  required
                />
              </label>

              <label>
                Cảm xúc
                <select
                  value={formData.mood}
                  onChange={(event) =>
                    setFormData({
                      ...formData,
                      mood: event.target.value,
                    })
                  }
                >
                  {moodOptions.map((mood) => (
                    <option key={mood.value} value={mood.value}>
                      {mood.emoji} {mood.label}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <label>
              Nội dung nhật ký
              <textarea
                rows="7"
                placeholder="Hôm nay bạn đã trải nghiệm điều gì? Bạn cảm thấy thế nào? Hãy viết lại câu chuyện của mình..."
                value={formData.content}
                onChange={(event) =>
                  setFormData({
                    ...formData,
                    content: event.target.value,
                  })
                }
                required
              />
            </label>

            {/* Tải tệp đính kèm */}
            <div className="journal-attachment-field">
              <label htmlFor="journal-attachments">
                <Paperclip size={17} />
                Tệp đính kèm
              </label>

              <p>
                Hỗ trợ hình ảnh, video, âm thanh và tài liệu.
                Mỗi tệp tối đa 100 MB.
              </p>

              <input
                id="journal-attachments"
                type="file"
                multiple
                accept="image/*,video/*,audio/*,.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.csv,.zip,.rar"
                onChange={handleFileChange}
              />

              {(formData.attachments?.length > 0 ||
                selectedFiles.length > 0) && (
                <div className="journal-selected-files">
                  {formData.attachments?.map((attachment) => {
                    const FileIcon = getFileIcon(attachment.type);

                    return (
                      <div
                        className="journal-selected-file"
                        key={attachment.id}
                      >
                        <FileIcon size={17} />
                        <span>
                          {attachment.name}
                          <small>
                            {formatFileSize(attachment.size)}
                          </small>
                        </span>

                        <button
                          type="button"
                          onClick={() =>
                            removeExistingAttachment(attachment)
                          }
                          aria-label="Xóa tệp"
                        >
                          <X size={15} />
                        </button>
                      </div>
                    );
                  })}

                  {selectedFiles.map((file, index) => {
                    const FileIcon = getFileIcon(file.type);

                    return (
                      <div
                        className="journal-selected-file"
                        key={`${file.name}-${index}`}
                      >
                        <FileIcon size={17} />
                        <span>
                          {file.name}
                          <small>{formatFileSize(file.size)}</small>
                        </span>

                        <button
                          type="button"
                          onClick={() => removeSelectedFile(index)}
                          aria-label="Bỏ tệp"
                        >
                          <X size={15} />
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="journal-form-actions">
              <button
                type="button"
                className="journal-cancel-button"
                onClick={closeForm}
                disabled={isSaving}
              >
                Hủy
              </button>

              <button
                type="submit"
                className="journal-save-button"
                disabled={isSaving}
              >
                {isSaving
                  ? "Đang lưu..."
                  : editingId
                    ? "Lưu thay đổi"
                    : "Lưu nhật ký"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Chi tiết nhật ký */}
      {selectedEntry && (
        <div
          className="journal-modal-overlay"
          onClick={() => setSelectedEntry(null)}
        >
          <div
            className="journal-detail-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              className="journal-close-button"
              onClick={() => setSelectedEntry(null)}
              aria-label="Đóng"
            >
              <X size={21} />
            </button>

            <span className="journal-detail-date">
              <CalendarDays size={16} />
              {formatDate(selectedEntry.date)}
            </span>

            <h2>{selectedEntry.title}</h2>

            <div className="journal-detail-meta">
              <span>
                <Heart size={15} />
                {getHobbyName(selectedEntry)}
              </span>

              <span>
                {getMood(selectedEntry.mood).emoji}{" "}
                {getMood(selectedEntry.mood).label}
              </span>
            </div>

            <div className="journal-detail-content">
              {selectedEntry.content}
            </div>

            {/* Hiển thị tệp đính kèm */}
            {selectedEntry.attachments?.length > 0 && (
              <div className="journal-detail-attachments">
                <h3>
                  <Paperclip size={17} />
                  Tệp đính kèm
                </h3>

                {selectedEntry.attachments.map((attachment) => {
                  const fileUrl = attachmentUrls[attachment.id];
                  const FileIcon = getFileIcon(attachment.type);

                  return (
                    <div
                      className="journal-detail-file"
                      key={attachment.id}
                    >
                      {attachment.type?.startsWith("image/") &&
                        fileUrl && (
                          <img
                            className="journal-attachment-image"
                            src={fileUrl}
                            alt={attachment.name}
                          />
                        )}

                      {attachment.type?.startsWith("video/") &&
                        fileUrl && (
                          <video
                            className="journal-attachment-video"
                            src={fileUrl}
                            controls
                          />
                        )}

                      {attachment.type?.startsWith("audio/") &&
                        fileUrl && (
                          <audio
                            className="journal-attachment-audio"
                            src={fileUrl}
                            controls
                          />
                        )}

                      <div className="journal-detail-file-info">
                        <FileIcon size={19} />

                        <span>
                          {attachment.name}
                          <small>
                            {formatFileSize(attachment.size)}
                          </small>
                        </span>

                        {fileUrl && (
                          <a
                            href={fileUrl}
                            download={attachment.name}
                            onClick={(event) => event.stopPropagation()}
                            aria-label="Tải tệp"
                          >
                            <Download size={17} />
                          </a>
                        )}

                        {!fileUrl && (
                          <small>Không tìm thấy dữ liệu tệp</small>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            <div className="journal-detail-actions">
              <button
                type="button"
                className="journal-edit-button"
                onClick={() => openEditForm(selectedEntry)}
              >
                <Pencil size={16} />
                Chỉnh sửa
              </button>

              <button
                type="button"
                className="journal-delete-button"
                onClick={() => handleDelete(selectedEntry.id)}
              >
                <Trash2 size={16} />
                Xóa nhật ký
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Journal;
