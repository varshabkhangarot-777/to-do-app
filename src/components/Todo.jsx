import React, { useState, useEffect } from "react";
import { db, auth } from "../firebase";
import { onAuthStateChanged } from "firebase/auth";

import {
  collection,
  addDoc,
  getDocs,
  deleteDoc,
  doc,
  updateDoc,
} from "firebase/firestore";

import {
  DragDropContext,
  Droppable,
  Draggable,
} from "@hello-pangea/dnd";
function Todo() {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState("Medium");
  const [dueDate, setDueDate] = useState("");
  const [tasks, setTasks] = useState([]);
  const [taskList, setTaskList] = useState("");
  const [selectedList, setSelectedList] = useState("Personal");
  const [taskLists, setTaskLists] = useState(["Personal"]);

  const fetchTasks = async () => {
    try {
      const querySnapshot = await getDocs(collection(db, "tasks"));

      const taskList = [];

      querySnapshot.forEach((document) => {
        const data = document.data();

        if (data.userId === auth.currentUser?.uid) {
          taskList.push({
            id: document.id,
            ...data,
          });
        }
      });

      taskList.sort((a, b) => b.createdAt - a.createdAt);

      setTasks(taskList);
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        fetchTasks();
      }
    });

    return () => unsubscribe();
  }, []);

  const addTask = async () => {
    if (!title.trim()) {
      alert("Task title required");
      return;
    }

    try {
      await addDoc(collection(db, "tasks"), {
        title,
        description,
        priority,
        dueDate,
        taskList: selectedList,
        status: "Todo",
        userId: auth.currentUser?.uid,
        createdAt: Date.now(),
      });

      setTitle("");
      setDescription("");
      setPriority("Medium");
      setDueDate("");

      fetchTasks();

      alert("Task Added Successfully");
    } catch (error) {
      console.log(error);
      alert(error.message);
    }
  };

  const deleteTask = async (id) => {
    try {
      await deleteDoc(doc(db, "tasks", id));
      fetchTasks();
    } catch (error) {
      console.log(error);
    }
  };
  const updatePriority = async (id, newPriority) => {
    try {
      await updateDoc(doc(db, "tasks", id), {
        priority: newPriority,
      });

      fetchTasks();
    } catch (error) {
      console.log(error);
    }
  };
  const updateStatus = async (id, status) => {
    try {
      await updateDoc(doc(db, "tasks", id), {
        status: status,
      });

      fetchTasks();
    } catch (error) {
      console.log(error);
    }
  };
  const onDragEnd = async (result) => {
    if (!result.destination) return;

    const taskId = result.draggableId;
    const newPriority = result.destination.droppableId;

    try {
      await updateDoc(doc(db, "tasks", taskId), {
       priority: newPriority,
      });

      fetchTasks();
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <div
      style={{
        maxWidth: "900px",
        margin: "30px auto",
        padding: "20px",
        fontFamily: "Arial, sans-serif",
      }}
    >
      <h1
        style={{
          textAlign: "center",
          color: "#2563eb",
        }}
      >
        Todo Dashboard
      </h1>

      <div
        style={{
          background: "#f8fafc",
          padding: "20px",
          borderRadius: "12px",
          boxShadow: "0 2px 10px rgba(0,0,0,0.1)",
        }}
      ><h3>Task Lists</h3>

        <input
          type="text"
          placeholder="Create Task List"
          value={taskList}
          onChange={(e) => setTaskList(e.target.value)}
          style={{
            width: "100%",
            padding: "10px",
            marginBottom: "10px",
            borderRadius: "8px",
          }}
        />

        <button
          onClick={() => {
            if (taskList.trim()) {
              setTaskLists([...taskLists, taskList]);
              setTaskList("");
            }
          }}
        >
          Create List
        </button>

        <select
          value={selectedList}
          onChange={(e) => setSelectedList(e.target.value)}
          style={{
            width: "100%",
            padding: "10px",
            marginTop: "10px",
            marginBottom: "10px",
            borderRadius: "8px",
          }}
        >
          {taskLists.map((list, index) => (
            <option key={index} value={list}>
              {list}
            </option>
          ))}
        </select>
        <input
          type="text"
          placeholder="Task Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          style={{
            width: "100%",
            padding: "10px",
            marginBottom: "10px",
            borderRadius: "8px",
          }}
        />

        <textarea
          placeholder="Task Description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          style={{
            width: "100%",
            padding: "10px",
            marginBottom: "10px",
            borderRadius: "8px",
          }}
        />

        <select
          value={priority}
          onChange={(e) => setPriority(e.target.value)}
          style={{
            width: "100%",
            padding: "10px",
            marginBottom: "10px",
            borderRadius: "8px",
          }}
        >
          <option>High</option>
          <option>Medium</option>
          <option>Low</option>
        </select>

        <input
          type="date"
          value={dueDate}
          onChange={(e) => setDueDate(e.target.value)}
          style={{
            width: "100%",
            padding: "10px",
            marginBottom: "10px",
            borderRadius: "8px",
          }}
        />

        <button
          onClick={addTask}
          style={{
            width: "100%",
            padding: "12px",
            backgroundColor: "#2563eb",
            color: "white",
            border: "none",
            borderRadius: "8px",
            cursor: "pointer",
            fontSize: "16px",
          }}
        >
          Add Task
        </button>
      </div>
      <h2 style={{ textAlign: "center", marginTop: "30px" }}>
        Task Board
      </h2>

      <DragDropContext onDragEnd={onDragEnd}>
        <div
          style={{
            display: "flex",
            gap: "20px",
            marginTop: "20px",
          }}
        >
          {["High", "Medium", "Low"].map((status) => (
            <Droppable key={status} droppableId={status}>
              {(provided) => (
                <div
                  ref={provided.innerRef}
                  {...provided.droppableProps}
                  style={{
                    flex: 1,
                    minHeight: "500px",
                    background: "#f8fafc",
                    padding: "15px",
                    borderRadius: "12px",
                  }}
                >
                  <h3 style={{ textAlign: "center" }}>{status}</h3>

                  {tasks
                    .filter(
                      (task) =>
                        task.priority=== status &&
                        task.taskList === selectedList
                    )
                    .map((task, index) => (
                      <Draggable
                        key={task.id}
                        draggableId={task.id}
                        index={index}
                      >
                        {(provided) => (
                          <div
                            ref={provided.innerRef}
                            {...provided.draggableProps}
                            {...provided.dragHandleProps}
                            style={{
                              background: "white",
                              border: "1px solid #ddd",
                              borderRadius: "12px",
                              padding: "15px",
                              marginBottom: "10px",
                              ...provided.draggableProps.style,
                            }}
                          >
                            <h4>{task.title}</h4>

                            <p>{task.description}</p>

                            <p>
                              <strong>Task List:</strong> {task.taskList}
                            </p>

                            <p>
                              <strong>Priority:</strong> {task.priority}
                            </p>

                            <p>
                              <strong>Due Date:</strong> {task.dueDate}
                            </p>
                            <button
                              onClick={() => deleteTask(task.id)}
                              style={{
                                background: "#dc2626",
                                color: "white",
                                border: "none",
                                padding: "8px 12px",
                                borderRadius: "6px",
                                cursor: "pointer",
                              }}
                            >
                              Delete
                            </button>
                            <select
                              value={task.priority}
                              onChange={async (e) => {
                                await updateDoc(doc(db, "tasks", task.id), {
                                  priority: e.target.value,
                                });

                                fetchTasks();
                              }}
                            >
                              <option value="High">High</option>
                              <option value="Medium">Medium</option>
                              <option value="Low">Low</option>
                            </select>
                          </div>
                        )}
                      </Draggable>
                    ))}

                  {provided.placeholder}
                </div>
              )}
            </Droppable>
          ))}
        </div>
      </DragDropContext>
    </div>
  );
}

export default Todo;