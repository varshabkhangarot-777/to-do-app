import React, { useEffect, useState } from "react";
import { collection, getDocs } from "firebase/firestore";
import { db } from "../firebase";

function Tasks() {
  const [tasks, setTasks] = useState([]);
  const [hoveredRow, setHoveredRow] = useState(null);

  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    try {
      const querySnapshot = await getDocs(collection(db, "tasks"));

      const taskList = querySnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));

      setTasks(taskList);
    } catch (error) {
      console.log(error);
    }
  };

  // Priority count statistics
  const totalTasks = tasks.length;
  const highPriorityCount = tasks.filter(
    (t) => t.priority?.toLowerCase() === "high"
  ).length;
  const mediumPriorityCount = tasks.filter(
    (t) => t.priority?.toLowerCase() === "medium"
  ).length;
  const lowPriorityCount = tasks.filter(
    (t) => t.priority?.toLowerCase() === "low"
  ).length;

  const renderPriorityBadge = (priority) => {
    const val = priority?.toLowerCase() || "";
    let badgeStyle = styles.lowBadge;

    if (val === "high") {
      badgeStyle = styles.highBadge;
    } else if (val === "medium") {
      badgeStyle = styles.mediumBadge;
    }

    return (
      <span style={{ ...styles.badgeBase, ...badgeStyle }}>
        <span style={styles.badgeDot} />
        {priority || "Low"}
      </span>
    );
  };

  return (
    <div style={styles.container}>
      {/* Page Title & Header */}
      <div style={styles.headerSection}>
        <h1 style={styles.title}>Tasks Management</h1>
        <p style={styles.subtitle}>
          Monitor, filter, and review all active tasks across various user lists
        </p>
      </div>

      {/* Top Stats Grid */}
      <div style={styles.statsGrid}>
        <div style={styles.statCard}>
          <div style={styles.statHeader}>
            <span style={styles.statLabel}>Total Tasks</span>
            <span style={styles.statIcon}>✅</span>
          </div>
          <div style={styles.statValue}>{totalTasks}</div>
        </div>

        <div style={styles.statCard}>
          <div style={styles.statHeader}>
            <span style={styles.statLabel}>High Priority</span>
            <span style={{ ...styles.statIcon, color: "#EF4444" }}>🔥</span>
          </div>
          <div style={{ ...styles.statValue, color: "#EF4444" }}>
            {highPriorityCount}
          </div>
        </div>

        <div style={styles.statCard}>
          <div style={styles.statHeader}>
            <span style={styles.statLabel}>Medium Priority</span>
            <span style={{ ...styles.statIcon, color: "#F59E0B" }}>⚡</span>
          </div>
          <div style={{ ...styles.statValue, color: "#F59E0B" }}>
            {mediumPriorityCount}
          </div>
        </div>

        <div style={styles.statCard}>
          <div style={styles.statHeader}>
            <span style={styles.statLabel}>Low Priority</span>
            <span style={{ ...styles.statIcon, color: "#10B981" }}>🌱</span>
          </div>
          <div style={{ ...styles.statValue, color: "#10B981" }}>
            {lowPriorityCount}
          </div>
        </div>
      </div>

      {/* Main Table Card */}
      <div style={styles.tableCard}>
        <div style={styles.tableScrollWrapper}>
          <table style={styles.table}>
            <thead>
              <tr style={styles.tableHeaderRow}>
                <th style={{ ...styles.thStyle, borderTopLeftRadius: "16px" }}>
                  Task Title
                </th>
                <th style={styles.thStyle}>Description</th>
                <th style={styles.thStyle}>Task List</th>
                <th style={styles.thStyle}>Priority</th>
                <th style={{ ...styles.thStyle, borderTopRightRadius: "16px" }}>
                  Due Date
                </th>
              </tr>
            </thead>

            <tbody>
              {tasks.map((task, index) => {
                const isHovered = hoveredRow === task.id;
                const isEven = index % 2 === 0;

                let rowBg = isEven ? "#FFFFFF" : "#F8FAFC";
                if (isHovered) {
                  rowBg = "rgba(37, 99, 235, 0.04)";
                }

                return (
                  <tr
                    key={task.id}
                    onMouseEnter={() => setHoveredRow(task.id)}
                    onMouseLeave={() => setHoveredRow(null)}
                    style={{
                      ...styles.tableBodyRow,
                      backgroundColor: rowBg,
                      transition: "background-color 0.2s ease",
                    }}
                  >
                    <td style={styles.tdStyle}>
                      <span style={styles.taskTitleText}>
                        {task.title || "Untitled Task"}
                      </span>
                    </td>

                    <td style={styles.tdStyle}>
                      <span style={styles.descriptionText}>
                        {task.description || "-"}
                      </span>
                    </td>

                    <td style={styles.tdStyle}>
                      <span style={styles.taskListBadge}>
                        {task.taskList || "General"}
                      </span>
                    </td>

                    <td style={styles.tdStyle}>
                      {renderPriorityBadge(task.priority)}
                    </td>

                    <td style={styles.tdStyle}>
                      <span style={styles.dueDateText}>
                        {task.dueDate || "No Due Date"}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Empty State */}
        {tasks.length === 0 && (
          <div style={styles.emptyState}>
            <div style={styles.emptyIcon}>📋</div>
            <h3 style={styles.emptyTitle}>No Tasks Found</h3>
            <p style={styles.emptySubtitle}>
              There are currently no tasks present in the system database.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

const styles = {
  container: {
    maxWidth: "1400px",
    margin: "0 auto",
    fontFamily: "'Inter', sans-serif",
  },
  headerSection: {
    marginBottom: "24px",
  },
  title: {
    fontSize: "28px",
    fontWeight: "700",
    color: "#0F172A",
    margin: "0 0 6px 0",
    letterSpacing: "-0.02em",
  },
  subtitle: {
    fontSize: "14px",
    color: "#64748B",
    margin: 0,
  },
  statsGrid: {
    display: "flex",
    gap: "20px",
    marginBottom: "24px",
    flexWrap: "wrap",
  },
  statCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: "16px",
    padding: "24px",
    flex: "1 1 200px",
    boxShadow: "0 10px 30px rgba(0,0,0,0.08)",
    border: "1px solid #E2E8F0",
  },
  statHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "12px",
  },
  statLabel: {
    fontSize: "14px",
    fontWeight: "600",
    color: "#64748B",
  },
  statIcon: {
    fontSize: "18px",
  },
  statValue: {
    fontSize: "32px",
    fontWeight: "700",
    color: "#0F172A",
    lineHeight: "1",
  },
  tableCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: "16px",
    boxShadow: "0 10px 30px rgba(0,0,0,0.08)",
    border: "1px solid #E2E8F0",
    overflow: "hidden",
  },
  tableScrollWrapper: {
    overflowX: "auto",
  },
  table: {
    width: "100%",
    borderCollapse: "separate",
    borderSpacing: 0,
    textAlign: "left",
  },
  tableHeaderRow: {
    backgroundColor: "#0F172A",
    position: "sticky",
    top: 0,
    zIndex: 10,
  },
  thStyle: {
    padding: "16px 24px",
    color: "#F8FAFC",
    fontWeight: "600",
    fontSize: "13px",
    letterSpacing: "0.05em",
    textTransform: "uppercase",
    borderBottom: "1px solid #E2E8F0",
  },
  tableBodyRow: {
    cursor: "default",
  },
  tdStyle: {
    padding: "16px 24px",
    borderBottom: "1px solid #E2E8F0",
    fontSize: "14px",
    color: "#0F172A",
    verticalAlign: "middle",
  },
  taskTitleText: {
    fontWeight: "600",
    color: "#0F172A",
  },
  descriptionText: {
    color: "#64748B",
    maxWidth: "300px",
    display: "inline-block",
    whiteSpace: "nowrap",
    overflow: "hidden",
    textOverflow: "ellipsis",
  },
  taskListBadge: {
    backgroundColor: "#EFF6FF",
    color: "#2563EB",
    padding: "4px 10px",
    borderRadius: "8px",
    fontSize: "12px",
    fontWeight: "500",
  },
  badgeBase: {
    display: "inline-flex",
    alignItems: "center",
    gap: "6px",
    padding: "4px 12px",
    borderRadius: "20px",
    fontSize: "12px",
    fontWeight: "600",
    textTransform: "capitalize",
  },
  badgeDot: {
    width: "6px",
    height: "6px",
    borderRadius: "50%",
    backgroundColor: "currentColor",
  },
  highBadge: {
    backgroundColor: "#FEF2F2",
    color: "#EF4444",
    border: "1px solid #FCA5A5",
  },
  mediumBadge: {
    backgroundColor: "#FFFBEB",
    color: "#F59E0B",
    border: "1px solid #FDE68A",
  },
  lowBadge: {
    backgroundColor: "#ECFDF5",
    color: "#10B981",
    border: "1px solid #A7F3D0",
  },
  dueDateText: {
    color: "#64748B",
    fontSize: "13px",
  },
  emptyState: {
    padding: "60px 20px",
    textAlign: "center",
  },
  emptyIcon: {
    fontSize: "40px",
    marginBottom: "12px",
  },
  emptyTitle: {
    margin: "0 0 6px 0",
    fontSize: "18px",
    fontWeight: "600",
    color: "#0F172A",
  },
  emptySubtitle: {
    margin: 0,
    fontSize: "14px",
    color: "#64748B",
  },
};

export default Tasks;