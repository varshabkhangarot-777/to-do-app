import React, { useState, useEffect } from "react";
import { db, auth } from "../firebase";
import { signOut } from "firebase/auth";
import { collection, getDocs, deleteDoc, doc } from "firebase/firestore";
import { useNavigate } from "react-router-dom";
import {
  FaUsers,
  FaFolder,
  FaTasks,
  FaArrowUp,
} from "react-icons/fa";

import Sidebar from "./Sidebar";
import Header from "./Header";
import Users from "./Users";
import TaskLists from "./TaskLists";
import Tasks from "./Tasks";

function Dashboard() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("overview");

  // State Management
  const [users, setUsers] = useState([]);
  const [taskLists, setTaskLists] = useState([]);
  const [tasks, setTasks] = useState([]);

  useEffect(() => {
    fetchMetricsData();
  }, []);

  const fetchMetricsData = async () => {
    try {
      // 1. Fetch Tasks
      const tasksSnap = await getDocs(collection(db, "tasks"));
      const taskData = [];
      const userSet = new Set();

      tasksSnap.forEach((docSnapshot) => {
        const data = docSnapshot.data();
        taskData.push({ id: docSnapshot.id, ...data });
        if (data.userId) userSet.add(data.userId);
      });
      setTasks(taskData);

      // 2. Fetch Task Lists
      const listSnap = await getDocs(collection(db, "taskLists"));
      const listData = [{ id: "default-personal", title: "Personal" }];
      listSnap.forEach((docSnapshot) => {
        const data = docSnapshot.data();
        if (data.title && !listData.some((item) => item.title === data.title)) {
          listData.push({ id: docSnapshot.id, ...data });
        }
        if (data.userId) userSet.add(data.userId);
      });
      setTaskLists(listData);

      // 3. Fetch Real Users from Firestore 'users' Collection
      const userList = [];
      try {
        const usersSnap = await getDocs(collection(db, "users"));
        usersSnap.forEach((docSnapshot) => {
          const data = docSnapshot.data();
          userList.push({
            id: docSnapshot.id,
            email: data.email || data.name || "No Email Provided",
            ...data,
          });
        });
      } catch (e) {
        console.warn("Could not fetch 'users' collection directly:", e);
      }

      // Fallback: If no 'users' collection exists, map unique UIDs from tasks/lists
      if (userList.length === 0) {
        Array.from(userSet).forEach((uid) => {
          userList.push({
            id: uid,
            email: `User (${uid.substring(0, 8)}...)`,
          });
        });
      }

      setUsers(userList);
    } catch (error) {
      console.error("Error loading metrics:", error);
    }
  };

  const handleDeleteUser = async (userId) => {
    if (window.confirm("Are you sure you want to remove this user?")) {
      try {
        await deleteDoc(doc(db, "users", userId));
        setUsers((prev) => prev.filter((u) => u.id !== userId));
      } catch (error) {
        setUsers((prev) => prev.filter((u) => u.id !== userId));
      }
    }
  };

  const handleDeleteList = async (listId) => {
    if (window.confirm("Delete this workspace list from Firestore?")) {
      try {
        await deleteDoc(doc(db, "taskLists", listId));
        setTaskLists((prev) => prev.filter((l) => l.id !== listId));
      } catch (error) {
        alert("Delete failed: " + error.message);
      }
    }
  };

  const handleDeleteTask = async (taskId) => {
    if (window.confirm("Delete this task from Firestore?")) {
      try {
        await deleteDoc(doc(db, "tasks", taskId));
        setTasks((prev) => prev.filter((t) => t.id !== taskId));
      } catch (error) {
        alert("Delete failed: " + error.message);
      }
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      navigate("/login");
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  return (
    <div style={styles.dashboardLayout}>
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />

      <div style={styles.mainWrapper}>
        <Header user={auth.currentUser} onLogout={handleLogout} />

        <main style={styles.contentContainer}>
          {/* Overview Tab Content */}
          {activeTab === "overview" && (
            <>
              <div style={styles.pageBanner}>
                <div>
                  <h1 style={styles.pageTitle}>System Administration</h1>
                  <p style={styles.pageSubtitle}>
                    Platform metrics, user management, and workspace monitoring
                  </p>
                </div>
              </div>

              {/* Analytics Cards */}
              <div style={styles.statsGrid}>
                <div style={styles.statCard}>
                  <div style={styles.statHeader}>
                    <div style={{ ...styles.statIconBox, backgroundColor: "#EFF6FF", color: "#2563EB" }}>
                      <FaUsers size={18} />
                    </div>
                    <span style={styles.trendBadge}>
                      <FaArrowUp size={10} style={{ marginRight: "2px" }} /> +12%
                    </span>
                  </div>
                  <span style={styles.statValue}>{users.length}</span>
                  <span style={styles.statTitle}>Total Registered Users</span>
                </div>

                <div style={styles.statCard}>
                  <div style={styles.statHeader}>
                    <div style={{ ...styles.statIconBox, backgroundColor: "#ECFDF5", color: "#10B981" }}>
                      <FaFolder size={18} />
                    </div>
                    <span style={styles.trendBadge}>
                      <FaArrowUp size={10} style={{ marginRight: "2px" }} /> +8%
                    </span>
                  </div>
                  <span style={styles.statValue}>{taskLists.length}</span>
                  <span style={styles.statTitle}>Active Workspaces</span>
                </div>

                <div style={styles.statCard}>
                  <div style={styles.statHeader}>
                    <div style={{ ...styles.statIconBox, backgroundColor: "#F3E8FF", color: "#9333EA" }}>
                      <FaTasks size={18} />
                    </div>
                    <span style={styles.trendBadge}>
                      <FaArrowUp size={10} style={{ marginRight: "2px" }} /> +24%
                    </span>
                  </div>
                  <span style={styles.statValue}>{tasks.length}</span>
                  <span style={styles.statTitle}>Total Created Tasks</span>
                </div>
              </div>

              {/* Overview Tab Tables */}
              <div style={{ display: "flex", flexDirection: "column", gap: "32px" }}>
                <Users users={users} onDeleteUser={handleDeleteUser} />
                <TaskLists taskLists={taskLists} onDeleteList={handleDeleteList} />
                <Tasks tasks={tasks} onDeleteTask={handleDeleteTask} />
              </div>
            </>
          )}

          {/* Individual Pages */}
          {activeTab === "users" && (
            <Users users={users} onDeleteUser={handleDeleteUser} />
          )}

          {activeTab === "tasklists" && (
            <TaskLists taskLists={taskLists} onDeleteList={handleDeleteList} />
          )}

          {activeTab === "tasks" && (
            <Tasks tasks={tasks} onDeleteTask={handleDeleteTask} />
          )}
        </main>
      </div>
    </div>
  );
}

const styles = {
  dashboardLayout: {
    display: "flex",
    backgroundColor: "#F8FAFC",
    minHeight: "100vh",
    fontFamily: "'Inter', system-ui, -apple-system, sans-serif",
    color: "#0F172A",
  },
  mainWrapper: {
    marginLeft: "280px",
    flex: 1,
    display: "flex",
    flexDirection: "column",
    minWidth: 0,
  },
  contentContainer: {
    maxWidth: "1400px",
    width: "100%",
    margin: "0 auto",
    padding: "32px",
    boxSizing: "border-box",
  },
  pageBanner: {
    marginBottom: "28px",
  },
  pageTitle: {
    fontSize: "24px",
    fontWeight: "700",
    color: "#0F172A",
    margin: "0 0 4px 0",
    letterSpacing: "-0.02em",
  },
  pageSubtitle: {
    fontSize: "14px",
    color: "#64748B",
    margin: 0,
  },
  statsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
    gap: "20px",
    marginBottom: "32px",
  },
  statCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: "12px",
    border: "1px solid #E2E8F0",
    padding: "20px 24px",
    boxShadow: "0 4px 12px -2px rgba(15, 23, 42, 0.03)",
    display: "flex",
    flexDirection: "column",
  },
  statHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "12px",
  },
  statIconBox: {
    width: "40px",
    height: "40px",
    borderRadius: "10px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  trendBadge: {
    display: "inline-flex",
    alignItems: "center",
    fontSize: "12px",
    fontWeight: "700",
    color: "#10B981",
    backgroundColor: "#ECFDF5",
    padding: "2px 8px",
    borderRadius: "12px",
    border: "1px solid #A7F3D0",
  },
  statValue: {
    fontSize: "28px",
    fontWeight: "700",
    color: "#0F172A",
    letterSpacing: "-0.02em",
    lineHeight: "1.2",
  },
  statTitle: {
    fontSize: "13px",
    fontWeight: "500",
    color: "#64748B",
    marginTop: "4px",
  },
};

export default Dashboard;