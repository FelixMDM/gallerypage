const DB_NAME = "todoApp";
const STORE_NAME = "tasks";

export interface Task {
  id: number;
  name: string;
  completed: boolean;
}

const openDB = (): Promise<IDBDatabase> => {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);

    request.onupgradeneeded = (e: any) => {
      const db = e.target?.result as IDBDatabase;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: "id" });
      }
    };

    request.onerror = (e) => {
      reject("Error opening database");
    };

    request.onsuccess = (e) => {
      resolve((e.target as IDBRequest).result);
    };
  });
};

// Adds a new task
const addTask = async (task: Task): Promise<Task> => {
  const db = await openDB();
  const transaction = db.transaction(STORE_NAME, "readwrite");
  const store = transaction.objectStore(STORE_NAME);
  store.put(task);

  return new Promise((resolve, reject) => {
    transaction.oncomplete = () => resolve(task);
    transaction.onerror = () => reject("Error getting tasks");
  });
};

// Get all tasks
const getAllTasks = async (): Promise<Task[]> => {
  const db = await openDB();
  const transaction = db.transaction(STORE_NAME, "readonly");
  const store = transaction.objectStore(STORE_NAME);
  const request = store.getAll();

  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject("Error getting tasks");
  });
};

// Delete a task
const deleteTask = async (id: number): Promise<void> => {
  const db = await openDB();
  const transaction = db.transaction(STORE_NAME, "readwrite");
  const store = transaction.objectStore(STORE_NAME);
  store.delete(id);

  return new Promise((resolve, reject) => {
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject("Error deleting task");
  });
};

// Update a task
const updateTask = async (task: Task): Promise<Task> => {
  const db = await openDB();
  const transaction = db.transaction(STORE_NAME, "readwrite");
  const store = transaction.objectStore(STORE_NAME);
  store.put(task);

  return new Promise((resolve, reject) => {
    transaction.oncomplete = () => resolve(task);
    transaction.onerror = () => reject("Error updating task");
  });
};

export { addTask, getAllTasks, deleteTask, updateTask };
