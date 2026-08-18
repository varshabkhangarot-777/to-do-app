import React, { useState, useEffect } from "react";
import { db, auth } from "../firebase";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { useNavigate } from "react-router-dom";
import {
  FaTrash,
  FaPlus,
  FaSignOutAlt,
  FaFolder,
  FaTasks,
  FaRegCalendarAlt,
  FaSpinner,
} from "react-icons/fa";
import "./Todo.css";

import {
  collection,
  addDoc,
  getDocs,
  deleteDoc,
  doc,
  updateDoc,
  query,
  where,
} from "firebase/firestore";

import {
  DragDropContext,
  Droppable,
  Draggable,
} from "@hello-pangea/dnd";

function Todo() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState("Medium");
  const [dueDate, setDueDate] = useState("");
  const [tasks, setTasks] = useState([]);
  const [taskList, setTaskList] = useState("");
  const [selectedList, setSelectedList] = useState("Personal");
  const [taskLists, setTaskLists] = useState([
    { id: "default-personal", title: "Personal" },
  ]);

  // Interactive Hover States
  const [hoveredTrashId, setHoveredTrashId] = useState(null);
  const [hoveredTaskId, setHoveredTaskId] = useState(null);
  const [isLogoutHovered, setIsLogoutHovered] = useState(false);
  const [isCreateBtnHovered, setIsCreateBtnHovered] = useState(false);
  const [isAddTaskBtnHovered, setIsAddTaskBtnHovered] = useState(false);
  const [showTooltip, setShowTooltip] = useState(false);

  // Deletion Modal & Loading States
  const [listToDelete, setListToDelete] = useState(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [deletingListId, setDeletingListId] = useState(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      if (currentUser) {
        setUser(currentUser);
        fetchTasks(currentUser.uid);
        fetchTaskLists(currentUser.uid);
      } else {
        setUser(null);
        setTasks([]);
        setTaskLists([{ id: "default-personal", title: "Personal" }]);
        navigate("/login");
      }
    });

    return () => unsubscribe();
  }, [navigate]);

  const fetchTasks = async (uid) => {
    try {
      const querySnapshot = await getDocs(collection(db, "tasks"));
      const userTasks = [];

      querySnapshot.forEach((document) => {
        const data = document.data();
        if (data.userId === uid) {
          userTasks.push({
            id: document.id,
            ...data,
          });
        }
      });

      userTasks.sort((a, b) => b.createdAt - a.createdAt);
      setTasks(userTasks);
    } catch (error) {
      console.error("Error fetching tasks:", error);
    }
  };

  const fetchTaskLists = async (uid) => {
    try {
      const q = query(
        collection(db, "taskLists"),
        where("userId", "==", uid)
      );
      const querySnapshot = await getDocs(q);
      const lists = [{ id: "default-personal", title: "Personal" }];

      querySnapshot.forEach((docSnapshot) => {
        const data = docSnapshot.data();
        if (data.title && !lists.some((item) => item.title === data.title)) {
          lists.push({
            id: docSnapshot.id,
            title: data.title,
          });
        }
      });
      setTaskLists(lists);
    } catch (error) {
      console.error("Error fetching task lists:", error);
    }
  };

  const addTask = async () => {
    if (!user) {
      alert("Please log in first!");
      navigate("/login");
      return;
    }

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
        userId: user.uid,
        createdAt: Date.now(),
      });

      setTitle("");
      setDescription("");
      setPriority("Medium");
      setDueDate("");

      fetchTasks(user.uid);
      alert("Task Added Successfully");
    } catch (error) {
      console.error("Error adding task:", error);
      alert(error.message);
    }
  };

  const handleCreateList = async () => {
    if (!user) {
      alert("Please log in first!");
      navigate("/login");
      return;
    }

    if (!taskList.trim()) {
      alert("Please enter a list name");
      return;
    }

    try {
      const docRef = await addDoc(collection(db, "taskLists"), {
        title: taskList.trim(),
        userId: user.uid,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      });

      if (!taskLists.some((item) => item.title === taskList.trim())) {
        setTaskLists((prev) => [
          ...prev,
          { id: docRef.id, title: taskList.trim() },
        ]);
      }
      setSelectedList(taskList.trim());
      setTaskList("");

      alert("Task List Created Successfully");
    } catch (error) {
      console.error("Error creating list:", error);
      alert(error.message);
    }
  };

  // 1. Open Delete Modal Workflow
  const openDeleteModal = (e, list) => {
    e.stopPropagation();
    e.preventDefault();

    if (list.title === "Personal" || list.id === "default-personal") {
      alert("Default 'Personal' list cannot be deleted.");
      return;
    }

    const hasTasks = tasks.some((task) => task.taskList === list.title);
    if (hasTasks) {
      alert("This list contains tasks. Please delete or move tasks first.");
      return;
    }

    setListToDelete(list);
    setIsDeleteModalOpen(true);
  };

  // 2. Production Ready Deletion Handler
  const confirmDeleteTaskList = async () => {
    if (!listToDelete || deletingListId) return;

    const listToRemove = listToDelete;
    const targetId = listToRemove.id;
    const previousTaskLists = [...taskLists];
    const previousSelected = selectedList;

    setDeletingListId(targetId);

    // Calculate next active workspace fallback immediately
    const remainingLists = previousTaskLists.filter((item) => item.id !== targetId);
    let nextSelectedList = previousSelected;

    if (previousSelected === listToRemove.title) {
      nextSelectedList = remainingLists.length > 0 ? remainingLists[0].title : "";
    }

    // Optimistic UI updates
    setTaskLists(remainingLists);
    if (previousSelected === listToRemove.title) {
      setSelectedList(nextSelectedList);
    }

    setIsDeleteModalOpen(false);
    setListToDelete(null);

    try {
      await deleteDoc(doc(db, "taskLists", targetId));
      alert(`Workspace "${listToRemove.title}" deleted successfully.`);
    } catch (error) {
      console.error("Delete List Error:", error);
      alert("Failed to delete workspace: " + (error.message || "Permission denied or network issue."));

      // Rollback UI states on failure
      setTaskLists(previousTaskLists);
      setSelectedList(previousSelected);
    } finally {
      setDeletingListId(null);
    }
  };

  const deleteTask = async (id) => {
    try {
      await deleteDoc(doc(db, "tasks", id));
      if (user) fetchTasks(user.uid);
    } catch (error) {
      console.error("Error deleting task:", error);
    }
  };

  const editTask = async (task) => {
    const newTitle = prompt("Edit Task Title", task.title);
    if (!newTitle || newTitle.trim() === "") return;

    try {
      await updateDoc(doc(db, "tasks", task.id), {
        title: newTitle,
      });

      if (user) fetchTasks(user.uid);
      alert("Task Updated Successfully");
    } catch (error) {
      console.error("Error editing task:", error);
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

      if (user) fetchTasks(user.uid);
    } catch (error) {
      console.error("Drag end update error:", error);
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      navigate("/login");
    } catch (error) {
      console.error("Logout Error:", error);
    }
  };

  const getUserInitials = (email) => {
    if (!email) return "U";
    const username = email.split("@")[0];
    const cleanStr = username.replace(/[^a-zA-Z]/g, "");
    if (cleanStr.length >= 2) {
      return cleanStr.substring(0, 2).toUpperCase();
    } else if (cleanStr.length === 1) {
      return (cleanStr[0] + "U").toUpperCase();
    }
    return "TU";
  };

  const getPriorityStyle = (p) => {
    switch (p.toLowerCase()) {
      case "high":
        return { bg: "#FEF2F2", color: "#EF4444", border: "#FCA5A5" };
      case "medium":
        return { bg: "#FFFBEB", color: "#F59E0B", border: "#FDE68A" };
      case "low":
        return { bg: "#ECFDF5", color: "#10B981", border: "#A7F3D0" };
      default:
        return { bg: "#F1F5F9", color: "#64748B", border: "#E2E8F0" };
    }
  };

  return (
    <div style={styles.appContainer}>
      {/* Top Navbar */}
      <nav style={styles.navbar}>
        <div style={styles.navInner}>
          <div style={styles.brandGroup}>
            <div style={styles.brandIconWrapper}>
              <FaTasks size={16} color="#FFFFFF" />
            </div>
            <h2 style={styles.brandTitle}>TaskFlow Pro</h2>
          </div>

          <div style={styles.navRightGroup}>
            <div
              style={{ position: "relative" }}
              onMouseEnter={() => setShowTooltip(true)}
              onMouseLeave={() => setShowTooltip(false)}
            >
              <div style={styles.avatarGroup}>
                <div style={styles.avatarCircle}>
                  {getUserInitials(user?.email)}
                </div>
                <span style={styles.avatarNameText}>
                  {user?.email ? user.email.split("@")[0] : "User"}
                </span>
              </div>

              {showTooltip && (
                <div style={styles.userTooltip}>
                  {user?.email || "User Profile"}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={handleLogout}
              onMouseEnter={() => setIsLogoutHovered(true)}
              onMouseLeave={() => setIsLogoutHovered(false)}
              style={{
                ...styles.logoutBtn,
                borderColor: isLogoutHovered ? "#EF4444" : "#E2E8F0",
                color: isLogoutHovered ? "#EF4444" : "#64748B",
                backgroundColor: isLogoutHovered ? "#FEF2F2" : "#FFFFFF",
              }}
            >
              <FaSignOutAlt size={13} style={{ marginRight: "6px" }} />
              Logout
            </button>
          </div>
        </div>
      </nav>

      {/* Main Content Layout */}
      <main style={styles.mainLayout}>
        <div style={styles.controlsGrid}>
          {/* Workspace Management Card */}
          <div style={styles.card}>
            <div style={styles.cardHeader}>
              <div style={styles.headerIconBox}>
                <FaFolder size={16} color="#2563EB" />
              </div>
              <div>
                <h3 style={styles.cardTitle}>Workspace Management</h3>
                <p style={styles.cardSubtitle}>
                  Create and manage workspaces
                </p>
              </div>
            </div>

            <div style={styles.formGroupRow}>
              <input
                type="text"
                placeholder="New Workspace Name..."
                value={taskList}
                onChange={(e) => setTaskList(e.target.value)}
                style={styles.inputField}
              />
              <button
                type="button"
                onClick={handleCreateList}
                onMouseEnter={() => setIsCreateBtnHovered(true)}
                onMouseLeave={() => setIsCreateBtnHovered(false)}
                style={{
                  ...styles.primaryBtn,
                  backgroundColor: isCreateBtnHovered ? "#1D4ED8" : "#2563EB",
                }}
              >
                <FaPlus size={12} style={{ marginRight: "6px" }} />
                Create List
              </button>
            </div>

            <div style={{ marginTop: "20px" }}>
              <label style={styles.inputLabel}>Select Active Workspace</label>

              <div style={styles.workspaceContainer}>
                {taskLists.map((list) => {
                  const isSelected = selectedList === list.title;
                  const isTrashHovered = hoveredTrashId === list.id;
                  const isCurrentlyDeleting = deletingListId === list.id;

                  return (
                    <div
                      key={list.id}
                      onClick={() => setSelectedList(list.title)}
                      style={{
                        ...styles.workspaceRow,
                        backgroundColor: isSelected ? "#EFF6FF" : "#FFFFFF",
                        borderColor: isSelected ? "#BFDBFE" : "#F1F5F9",
                        opacity: isCurrentlyDeleting ? 0.6 : 1,
                        pointerEvents: isCurrentlyDeleting ? "none" : "auto",
                      }}
                    >
                      <span
                        style={{
                          fontSize: "14px",
                          fontWeight: isSelected ? "600" : "500",
                          color: isSelected ? "#2563EB" : "#0F172A",
                          letterSpacing: "-0.01em",
                        }}
                      >
                        {list.title}
                      </span>

                      {list.title !== "Personal" && (
                        <div>
                          {isCurrentlyDeleting ? (
                            <FaSpinner size={14} className="spin-loader" style={{ color: "#2563EB" }} />
                          ) : (
                            <FaTrash
                              size={14}
                              onClick={(e) => openDeleteModal(e, list)}
                              onMouseEnter={() => setHoveredTrashId(list.id)}
                              onMouseLeave={() => setHoveredTrashId(null)}
                              style={{
                                color: isTrashHovered ? "#DC2626" : "#EF4444",
                                cursor: "pointer",
                                transform: isTrashHovered ? "scale(1.15)" : "scale(1)",
                                transition: "all 0.15s ease",
                              }}
                              title="Delete Workspace"
                            />
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Create New Task Card */}
          <div style={styles.card}>
            <div style={styles.cardHeader}>
              <div style={styles.headerIconBox}>
                <FaPlus size={16} color="#2563EB" />
              </div>
              <div>
                <h3 style={styles.cardTitle}>Create New Task</h3>
                <p style={styles.cardSubtitle}>
                  Add a task to your workspace
                </p>
              </div>
            </div>

            <div style={styles.formGroup}>
              <input
                type="text"
                placeholder="Task Title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                style={styles.inputField}
              />
            </div>

            <div style={styles.formGroup}>
              <textarea
                placeholder="Task Description..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                style={{ ...styles.inputField, minHeight: "80px", resize: "vertical" }}
                rows="3"
              />
            </div>

            <div style={styles.formRow}>
              <div style={{ flex: 1 }}>
                <label style={styles.inputLabel}>Priority</label>
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value)}
                  style={styles.selectField}
                >
                  <option value="High">High</option>
                  <option value="Medium">Medium</option>
                  <option value="Low">Low</option>
                </select>
              </div>

              <div style={{ flex: 1 }}>
                <label style={styles.inputLabel}>Due Date</label>
                <input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  style={styles.inputField}
                />
              </div>
            </div>

            <button
              type="button"
              onClick={addTask}
              onMouseEnter={() => setIsAddTaskBtnHovered(true)}
              onMouseLeave={() => setIsAddTaskBtnHovered(false)}
              style={{
                ...styles.primaryBtn,
                width: "100%",
                marginTop: "16px",
                padding: "12px",
                backgroundColor: isAddTaskBtnHovered ? "#1D4ED8" : "#2563EB",
              }}
            >
              + Add Task
            </button>
          </div>
        </div>

        {/* Workspace Banner */}
        <div style={styles.boardBanner}>
          <div>
            <h2 style={styles.boardTitle}>Task Board</h2>
            <p style={styles.boardSubtitle}>
              Organize and track items across active columns
            </p>
          </div>
          <div style={styles.workspaceBadge}>
            <span style={styles.badgeDot} />
            Workspace: <strong>{selectedList || "None"}</strong>
          </div>
        </div>

        {/* Kanban Board Grid */}
        <DragDropContext onDragEnd={onDragEnd}>
          <div style={styles.kanbanGrid}>
            {["High", "Medium", "Low"].map((status) => {
              const priorityTheme = getPriorityStyle(status);

              return (
                <Droppable key={status} droppableId={status}>
                  {(provided) => (
                    <div
                      ref={provided.innerRef}
                      {...provided.droppableProps}
                      style={styles.kanbanColumn}
                    >
                      <div style={styles.columnHeader}>
                        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                          <span
                            style={{
                              ...styles.columnDot,
                              backgroundColor: priorityTheme.color,
                            }}
                          />
                          <h3 style={styles.columnTitle}>{status} Priority</h3>
                        </div>
                        <span style={styles.columnCountBadge}>
                          {
                            tasks.filter(
                              (t) =>
                                t.priority === status &&
                                t.taskList === selectedList
                            ).length
                          }
                        </span>
                      </div>

                      <div style={styles.cardsWrapper}>
                        {tasks
                          .filter(
                            (task) =>
                              task.priority === status &&
                              task.taskList === selectedList
                          )
                          .map((task, index) => {
                            const isTaskHovered = hoveredTaskId === task.id;

                            return (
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
                                    onMouseEnter={() => setHoveredTaskId(task.id)}
                                    onMouseLeave={() => setHoveredTaskId(null)}
                                    style={{
                                      ...styles.taskCard,
                                      boxShadow: isTaskHovered
                                        ? "0 12px 24px -6px rgba(15, 23, 42, 0.12)"
                                        : "0 2px 6px rgba(15, 23, 42, 0.04)",
                                      transform: isTaskHovered
                                        ? "translateY(-2px)"
                                        : "translateY(0px)",
                                      ...provided.draggableProps.style,
                                    }}
                                  >
                                    <div style={styles.taskCardTop}>
                                      <h4 style={styles.taskCardTitle}>
                                        {task.title}
                                      </h4>
                                      <button
                                        type="button"
                                        onClick={() => editTask(task)}
                                        style={styles.taskEditBtn}
                                      >
                                        Edit
                                      </button>
                                    </div>

                                    {task.description && (
                                      <p style={styles.taskDescription}>
                                        {task.description}
                                      </p>
                                    )}

                                    <div style={styles.metaBadgesRow}>
                                      <span
                                        style={{
                                          ...styles.metaBadge,
                                          backgroundColor: priorityTheme.bg,
                                          color: priorityTheme.color,
                                          border: `1px solid ${priorityTheme.border}`,
                                        }}
                                      >
                                        {task.priority}
                                      </span>

                                      {task.dueDate && (
                                        <span
                                          style={{
                                            ...styles.metaBadge,
                                            backgroundColor: "#F8FAFC",
                                            color: "#64748B",
                                            border: "1px solid #E2E8F0",
                                          }}
                                        >
                                          <FaRegCalendarAlt size={10} style={{ marginRight: "4px" }} />
                                          {task.dueDate}
                                        </span>
                                      )}
                                    </div>

                                    <div style={styles.taskCardFooter}>
                                      <select
                                        value={task.priority}
                                        onChange={async (e) => {
                                          await updateDoc(
                                            doc(db, "tasks", task.id),
                                            {
                                              priority: e.target.value,
                                            }
                                          );
                                          if (user) fetchTasks(user.uid);
                                        }}
                                        style={styles.miniSelect}
                                      >
                                        <option value="High">High</option>
                                        <option value="Medium">Medium</option>
                                        <option value="Low">Low</option>
                                      </select>

                                      <button
                                        type="button"
                                        onClick={() => deleteTask(task.id)}
                                        style={styles.taskDeleteBtn}
                                      >
                                        Delete
                                      </button>
                                    </div>
                                  </div>
                                )}
                              </Draggable>
                            );
                          })}
                        {provided.placeholder}
                      </div>
                    </div>
                  )}
                </Droppable>
              );
            })}
          </div>
        </DragDropContext>
      </main>

      {/* Confirmation Modal */}
      {isDeleteModalOpen && (
        <div style={styles.modalOverlay}>
          <div style={styles.modalCard}>
            <h3 style={styles.modalTitle}>Delete Workspace</h3>
            <p style={styles.modalBodyText}>
              Are you sure you want to delete workspace{" "}
              <strong>"{listToDelete?.title}"</strong>? This action cannot be undone.
            </p>

            <div style={styles.modalActions}>
              <button
                type="button"
                onClick={() => {
                  setIsDeleteModalOpen(false);
                  setListToDelete(null);
                }}
                disabled={Boolean(deletingListId)}
                style={styles.modalCancelBtn}
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={confirmDeleteTaskList}
                disabled={Boolean(deletingListId)}
                style={styles.modalConfirmBtn}
              >
                {deletingListId ? "Deleting..." : "Confirm Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// Global Modern Inline CSS Object
const styles = {
  appContainer: {
    backgroundColor: "#F8FAFC",
    minHeight: "100vh",
    fontFamily: "'Inter', system-ui, -apple-system, BlinkMacSystemFont, sans-serif",
    color: "#0F172A",
  },
  navbar: {
    backgroundColor: "#FFFFFF",
    borderBottom: "1px solid #E2E8F0",
    position: "sticky",
    top: 0,
    zIndex: 100,
    boxShadow: "0 1px 3px rgba(15, 23, 42, 0.03)",
  },
  navInner: {
    maxWidth: "1400px",
    margin: "0 auto",
    padding: "14px 24px",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  },
  brandGroup: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
  },
  brandIconWrapper: {
    width: "32px",
    height: "32px",
    borderRadius: "8px",
    backgroundColor: "#2563EB",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  brandTitle: {
    fontSize: "18px",
    fontWeight: "700",
    color: "#0F172A",
    margin: 0,
    letterSpacing: "-0.02em",
  },
  navRightGroup: {
    display: "flex",
    alignItems: "center",
    gap: "16px",
  },
  avatarGroup: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    cursor: "pointer",
    padding: "4px 8px",
    borderRadius: "20px",
    transition: "background-color 0.2s ease",
  },
  avatarCircle: {
    width: "36px",
    height: "36px",
    borderRadius: "50%",
    background: "linear-gradient(135deg, #2563EB 0%, #1D4ED8 100%)",
    color: "#FFFFFF",
    fontSize: "13px",
    fontWeight: "700",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    letterSpacing: "0.05em",
    boxShadow: "0 2px 4px rgba(37, 99, 235, 0.2)",
  },
  avatarNameText: {
    fontSize: "14px",
    fontWeight: "600",
    color: "#0F172A",
    letterSpacing: "-0.01em",
  },
  userTooltip: {
    position: "absolute",
    top: "115%",
    right: 0,
    backgroundColor: "#0F172A",
    color: "#FFFFFF",
    padding: "6px 12px",
    borderRadius: "6px",
    fontSize: "12px",
    fontWeight: "500",
    whiteSpace: "nowrap",
    zIndex: 10,
    boxShadow: "0 4px 12px rgba(0, 0, 0, 0.15)",
  },
  logoutBtn: {
    display: "inline-flex",
    alignItems: "center",
    padding: "8px 14px",
    borderRadius: "8px",
    border: "1px solid #E2E8F0",
    backgroundColor: "#FFFFFF",
    color: "#64748B",
    fontSize: "13px",
    fontWeight: "600",
    cursor: "pointer",
    transition: "all 0.2s ease",
  },
  mainLayout: {
    maxWidth: "1400px",
    margin: "0 auto",
    padding: "32px 24px 60px 24px",
  },
  controlsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(360px, 1fr))",
    gap: "24px",
    marginBottom: "32px",
  },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: "16px",
    border: "1px solid #E2E8F0",
    padding: "24px",
    boxShadow: "0 4px 12px -2px rgba(15, 23, 42, 0.03)",
  },
  cardHeader: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    marginBottom: "20px",
  },
  headerIconBox: {
    width: "36px",
    height: "36px",
    borderRadius: "10px",
    backgroundColor: "#EFF6FF",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  cardTitle: {
    fontSize: "16px",
    fontWeight: "700",
    color: "#0F172A",
    margin: "0 0 2px 0",
    letterSpacing: "-0.01em",
  },
  cardSubtitle: {
    fontSize: "13px",
    color: "#64748B",
    margin: 0,
  },
  formGroupRow: {
    display: "flex",
    gap: "10px",
  },
  formGroup: {
    marginBottom: "14px",
  },
  formRow: {
    display: "flex",
    gap: "12px",
    marginBottom: "14px",
  },
  inputLabel: {
    display: "block",
    fontSize: "12px",
    fontWeight: "600",
    color: "#64748B",
    marginBottom: "6px",
    textTransform: "uppercase",
    letterSpacing: "0.05em",
  },
  inputField: {
    width: "100%",
    padding: "10px 14px",
    borderRadius: "8px",
    border: "1px solid #E2E8F0",
    fontSize: "14px",
    fontWeight: "500",
    color: "#0F172A",
    backgroundColor: "#FFFFFF",
    outline: "none",
    boxSizing: "border-box",
    transition: "border-color 0.2s ease, box-shadow 0.2s ease",
  },
  selectField: {
    width: "100%",
    padding: "10px 14px",
    borderRadius: "8px",
    border: "1px solid #E2E8F0",
    fontSize: "14px",
    fontWeight: "500",
    color: "#0F172A",
    backgroundColor: "#FFFFFF",
    outline: "none",
    boxSizing: "border-box",
  },
  primaryBtn: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "10px 18px",
    borderRadius: "8px",
    border: "none",
    backgroundColor: "#2563EB",
    color: "#FFFFFF",
    fontSize: "14px",
    fontWeight: "600",
    cursor: "pointer",
    transition: "background-color 0.2s ease, transform 0.1s ease",
    whiteSpace: "nowrap",
  },
  workspaceContainer: {
    border: "1px solid #E2E8F0",
    borderRadius: "10px",
    backgroundColor: "#FFFFFF",
    overflow: "hidden",
    maxHeight: "200px",
    overflowY: "auto",
  },
  workspaceRow: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "11px 16px",
    borderBottom: "1px solid #F1F5F9",
    cursor: "pointer",
    transition: "all 0.15s ease",
  },
  boardBanner: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "24px",
    flexWrap: "wrap",
    gap: "12px",
  },
  boardTitle: {
    fontSize: "22px",
    fontWeight: "700",
    color: "#0F172A",
    margin: "0 0 4px 0",
    letterSpacing: "-0.02em",
  },
  boardSubtitle: {
    fontSize: "14px",
    color: "#64748B",
    margin: 0,
  },
  workspaceBadge: {
    display: "inline-flex",
    alignItems: "center",
    gap: "8px",
    backgroundColor: "#FFFFFF",
    border: "1px solid #E2E8F0",
    padding: "8px 16px",
    borderRadius: "20px",
    fontSize: "13px",
    color: "#0F172A",
    boxShadow: "0 1px 3px rgba(0,0,0,0.02)",
  },
  badgeDot: {
    width: "8px",
    height: "8px",
    borderRadius: "50%",
    backgroundColor: "#10B981",
  },
  kanbanGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
    gap: "24px",
    alignItems: "start",
  },
  kanbanColumn: {
    backgroundColor: "#F1F5F9",
    borderRadius: "16px",
    padding: "16px",
    minHeight: "500px",
    border: "1px solid #E2E8F0",
  },
  columnHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "16px",
    padding: "0 4px",
  },
  columnDot: {
    width: "8px",
    height: "8px",
    borderRadius: "50%",
  },
  columnTitle: {
    fontSize: "15px",
    fontWeight: "700",
    color: "#0F172A",
    margin: 0,
  },
  columnCountBadge: {
    backgroundColor: "#FFFFFF",
    color: "#64748B",
    fontSize: "12px",
    fontWeight: "700",
    padding: "2px 8px",
    borderRadius: "12px",
    border: "1px solid #E2E8F0",
  },
  cardsWrapper: {
    display: "flex",
    flexDirection: "column",
    gap: "12px",
    minHeight: "420px",
  },
  taskCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: "12px",
    padding: "16px",
    border: "1px solid #E2E8F0",
    cursor: "grab",
    transition: "all 0.2s cubic-bezier(0.16, 1, 0.3, 1)",
  },
  taskCardTop: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: "8px",
  },
  taskCardTitle: {
    fontSize: "15px",
    fontWeight: "600",
    color: "#0F172A",
    margin: 0,
    lineHeight: "1.3",
  },
  taskEditBtn: {
    border: "none",
    background: "none",
    color: "#2563EB",
    fontSize: "12px",
    fontWeight: "600",
    cursor: "pointer",
    padding: 0,
  },
  taskDescription: {
    fontSize: "13px",
    color: "#64748B",
    margin: "0 0 12px 0",
    lineHeight: "1.4",
  },
  metaBadgesRow: {
    display: "flex",
    gap: "8px",
    flexWrap: "wrap",
    marginBottom: "14px",
  },
  metaBadge: {
    display: "inline-flex",
    alignItems: "center",
    padding: "3px 8px",
    borderRadius: "6px",
    fontSize: "11px",
    fontWeight: "600",
  },
  taskCardFooter: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    paddingTop: "10px",
    borderTop: "1px solid #F1F5F9",
  },
  miniSelect: {
    padding: "4px 8px",
    borderRadius: "6px",
    border: "1px solid #E2E8F0",
    fontSize: "12px",
    fontWeight: "500",
    color: "#0F172A",
    backgroundColor: "#F8FAFC",
    outline: "none",
  },
  taskDeleteBtn: {
    border: "none",
    background: "none",
    color: "#EF4444",
    fontSize: "12px",
    fontWeight: "600",
    cursor: "pointer",
  },
  modalOverlay: {
    position: "fixed",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(15, 23, 42, 0.4)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 1000,
    backdropFilter: "blur(2px)",
  },
  modalCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: "16px",
    padding: "24px",
    width: "100%",
    maxWidth: "400px",
    border: "1px solid #E2E8F0",
    boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.1)",
  },
  modalTitle: {
    fontSize: "18px",
    fontWeight: "700",
    color: "#0F172A",
    margin: "0 0 8px 0",
  },
  modalBodyText: {
    fontSize: "14px",
    color: "#64748B",
    margin: "0 0 20px 0",
    lineHeight: "1.5",
  },
  modalActions: {
    display: "flex",
    justifyContent: "flex-end",
    gap: "10px",
  },
  modalCancelBtn: {
    padding: "8px 16px",
    borderRadius: "8px",
    border: "1px solid #E2E8F0",
    backgroundColor: "#FFFFFF",
    color: "#0F172A",
    fontSize: "13px",
    fontWeight: "600",
    cursor: "pointer",
  },
  modalConfirmBtn: {
    padding: "8px 16px",
    borderRadius: "8px",
    border: "none",
    backgroundColor: "#EF4444",
    color: "#FFFFFF",
    fontSize: "13px",
    fontWeight: "600",
    cursor: "pointer",
  },
};

export default Todo;