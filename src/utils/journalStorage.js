
const DB_NAME = "my-hobby-journey-db";
const STORE_NAME = "journal-attachments";
const DB_VERSION = 1;

const openJournalDB = () => {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const database = request.result;

      if (!database.objectStoreNames.contains(STORE_NAME)) {
        database.createObjectStore(STORE_NAME, {
          keyPath: "id",
        });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
};

export const saveJournalAttachment = async (file) => {
  const database = await openJournalDB();

  const attachment = {
    id: crypto.randomUUID(),
    name: file.name,
    type: file.type || "application/octet-stream",
    size: file.size,
    blob: file,
  };

  return new Promise((resolve, reject) => {
    const transaction = database.transaction(
      STORE_NAME,
      "readwrite"
    );

    transaction.objectStore(STORE_NAME).put(attachment);

    transaction.oncomplete = () => {
      database.close();
      resolve({
        id: attachment.id,
        name: attachment.name,
        type: attachment.type,
        size: attachment.size,
      });
    };

    transaction.onerror = () => {
      database.close();
      reject(transaction.error);
    };
  });
};

export const getJournalAttachment = async (id) => {
  const database = await openJournalDB();

  return new Promise((resolve, reject) => {
    const transaction = database.transaction(
      STORE_NAME,
      "readonly"
    );

    const request = transaction.objectStore(STORE_NAME).get(id);

    request.onsuccess = () => {
      const result = request.result;
      database.close();
      resolve(result || null);
    };

    request.onerror = () => {
      database.close();
      reject(request.error);
    };
  });
};

export const deleteJournalAttachment = async (id) => {
  const database = await openJournalDB();

  return new Promise((resolve, reject) => {
    const transaction = database.transaction(
      STORE_NAME,
      "readwrite"
    );

    transaction.objectStore(STORE_NAME).delete(id);

    transaction.oncomplete = () => {
      database.close();
      resolve();
    };

    transaction.onerror = () => {
      database.close();
      reject(transaction.error);
    };
  });
};
