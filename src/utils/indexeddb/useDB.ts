import { useCallback, useEffect, useState } from "react";

export interface Task {
  id: number;
  name: string;
  completed: boolean;
}

const useDB = ({
  DB_NAME,
  STORE_NAME,
}: {
  DB_NAME: string;
  STORE_NAME: string;
}) => {
  const [data, setData] = useState<Task[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>("");

  // Init database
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

  // Fetching utility
  const fetchTask = useCallback(async (): Promise<void> => {
    try {
      setLoading(true);
      const db = await openDB();
      const transaction = db.transaction(STORE_NAME, "readonly");
      const store = transaction.objectStore(STORE_NAME);
      const request = store.getAll();

      return new Promise((resolve, reject) => {
        request.onsuccess = () => {
          setData(request.result);
          setError(null);
          resolve();
        };
        request.onerror = () => {
          setError("Error fetching tasks");
          reject("Error fetching tasks");
        };
        transaction.oncomplete = () => setLoading(false);
      });
    } catch (error) {
      setError(error as string);
      setLoading(false);
    }
  }, [DB_NAME, STORE_NAME]);

  // Fetch on mount
  useEffect(() => {
    fetchTask();
  }, [fetchTask]);

  // Add a task
  const addTask = async (task: Task): Promise<void> => {
    const db = await openDB();
    const transaction = db.transaction(STORE_NAME, "readwrite");
    const store = transaction.objectStore(STORE_NAME);
    store.put(task);

    return new Promise((resolve, reject) => {
      transaction.oncomplete = async () => {
        await fetchTask();
        resolve();
      };
      transaction.onerror = () => reject("Error adding task");
    });
  };

  // Delete a task
  const deleteTask = async (id: number): Promise<void> => {
    const db = await openDB();
    const transaction = db.transaction(STORE_NAME, "readwrite");
    const store = transaction.objectStore(STORE_NAME);
    store.delete(id);

    return new Promise((resolve, reject) => {
      transaction.oncomplete = async () => {
        await fetchTask();
        resolve();
      };
      transaction.onerror = () => reject("Error deleting task");
    });
  };

  // Update a task
  const updateTask = async (task: Task): Promise<void> => {
    const db = await openDB();
    const transaction = db.transaction(STORE_NAME, "readwrite");
    const store = transaction.objectStore(STORE_NAME);
    store.put(task);

    return new Promise((resolve, reject) => {
      transaction.oncomplete = async () => {
        await fetchTask();
        resolve();
      };
      transaction.onerror = () => reject("Error updating task");
    });
  };

  return { data, loading, error, addTask, deleteTask, updateTask };
};

export default useDB;
