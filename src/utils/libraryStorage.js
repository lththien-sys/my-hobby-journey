const DB_NAME = "my-hobby-journey-db";
const STORE_NAME = "library-attachments";
const DB_VERSION = 2;

function openLibraryDB() {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === "undefined") {
      reject(new Error("Trình duyệt không hỗ trợ IndexedDB."));
      return;
    }
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: "id" });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error("Không thể mở thư viện tệp."));
  });
}

export async function saveLibraryAttachment(id, file) {
  const db = await openLibraryDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, "readwrite");
    transaction.objectStore(STORE_NAME).put({
      id,
      name: file.name,
      type: file.type || "application/octet-stream",
      size: file.size,
      blob: file,
      updatedAt: new Date().toISOString(),
    });
    transaction.oncomplete = () => { db.close(); resolve(id); };
    transaction.onerror = () => { db.close(); reject(transaction.error || new Error("Không thể lưu tệp.")); };
    transaction.onabort = () => { db.close(); reject(transaction.error || new Error("Lưu tệp đã bị hủy.")); };
  });
}

export async function getLibraryAttachment(id) {
  if (!id) return null;
  const db = await openLibraryDB();
  return new Promise((resolve, reject) => {
    const request = db.transaction(STORE_NAME, "readonly").objectStore(STORE_NAME).get(id);
    request.onsuccess = () => { db.close(); resolve(request.result || null); };
    request.onerror = () => { db.close(); reject(request.error || new Error("Không thể đọc tệp.")); };
  });
}

export async function deleteLibraryAttachment(id) {
  if (!id) return;
  const db = await openLibraryDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, "readwrite");
    transaction.objectStore(STORE_NAME).delete(id);
    transaction.oncomplete = () => { db.close(); resolve(); };
    transaction.onerror = () => { db.close(); reject(transaction.error || new Error("Không thể xóa tệp.")); };
  });
}
