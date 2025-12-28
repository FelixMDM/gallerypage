"use client";
import { ChangeEvent, useState } from "react";
import { Task } from "@/utils/indexeddb/db";

import useDB from "@/utils/indexeddb/useDB";

/**
 * I don't know if I want to change this to be a data hook method instead
 *
 * There's probably some benfits there's probably some drawbacks
 * The benefit would be that I don't need to manually refetch the data everytime that the data changes I actually prefer that, I'm not a fan of useState
 */

const AppContainer = () => {
  const [newTaskName, setNewTaskName] = useState<string>("");
  const [editTaskId, setEditTaskId] = useState<number | null>(null);
  const [editTaskName, setEditTaskName] = useState<string>("");

  const { data, loading, error, addTask, deleteTask, updateTask } = useDB({
    DB_NAME: "event-driven",
    STORE_NAME: "event-tasks",
  });

  const handleCreateNewTask = async (taskName: string) => {
    if (taskName.trim()) {
      const newTask: Task = {
        id: Date.now(),
        name: taskName,
        completed: false,
      };

      await addTask(newTask);
      setNewTaskName("");
    }
  };

  const handleToggleTask = async (task: Task) => {
    console.log("Allegedly modifying this task", task);
    const updatedTask: Task = { ...task, completed: !task.completed };
    await updateTask(updatedTask);
  };

  const handleDeleteTask = async (id: number) => {
    await deleteTask(id);

    if (editTaskId === id) {
      setEditTaskId(null);
      setEditTaskName("");
    }
  };

  const handleEditTask = (task: Task) => {
    setEditTaskId(task.id);
    setEditTaskName(task.name);
  };

  const handleSaveEdit = async () => {
    if (editTaskId !== null && editTaskName.trim()) {
      const taskToUpdate = data.find((t) => t.id === editTaskId);
      if (taskToUpdate) {
        const updatedTask: Task = {
          ...taskToUpdate,
          name: editTaskName,
        };
        await updateTask(updatedTask);
      }
      setEditTaskId(null);
      setEditTaskName("");
    }
  };

  const handleCancelEdit = () => {
    setEditTaskId(null);
    setEditTaskName("");
  };

  if (loading) return <div>Loading tasks...</div>;
  if (error) return <div>Error: {error}</div>;

  return (
    <div>
      <h1>Offline DB</h1>
      <div>
        <input
          type="text"
          placeholder="Enter a new task"
          value={newTaskName}
          onChange={(e: ChangeEvent<HTMLInputElement>) => {
            setNewTaskName(e.target?.value);
          }}
          onKeyDown={(e: any) => {
            if (e.key === "Enter") {
              handleCreateNewTask(newTaskName);
            }
          }}
        />
        <button onClick={() => handleCreateNewTask(newTaskName)}>
          Add Task
        </button>
      </div>{" "}
      <div>
        {data.length === 0 ? (
          <p>No Tasks to Show</p>
        ) : (
          <ul>
            {data.map((task) => (
              <li key={task.id}>
                <input
                  type="checkbox"
                  checked={task.completed}
                  onChange={() => handleToggleTask(task)}
                />
                {editTaskId === task.id ? (
                  <input
                    type="text"
                    value={editTaskName}
                    onChange={(e: ChangeEvent<HTMLInputElement>) => {
                      setEditTaskName(e.target?.value);
                    }}
                  />
                ) : (
                  <span
                    style={{
                      textDecoration: task.completed ? "line-through" : "",
                    }}
                  >
                    {task.name}
                  </span>
                )}
                <button onClick={() => handleDeleteTask(task.id)}>
                  Delete
                </button>
                {editTaskId === task.id ? (
                  <>
                    <button onClick={handleSaveEdit}>Save</button>
                    <button onClick={handleCancelEdit}>Cancel</button>
                  </>
                ) : (
                  <button onClick={() => handleEditTask(task)}>Edit</button>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};

export default AppContainer;
