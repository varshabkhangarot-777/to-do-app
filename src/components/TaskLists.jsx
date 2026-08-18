import React from "react";
import { FaTrash, FaFolderOpen } from "react-icons/fa";

function TaskLists({ taskLists, onDeleteList }) {
  return (
    <div style={styles.card}>
      <div style={styles.cardHeader}>
        <div>
          <h3 style={styles.cardTitle}>Workspace Task Lists</h3>
          <p style={styles.cardSubtitle}>
            Global project categories and custom workspaces
          </p>
        </div>
        <span style={styles.countBadge}>{taskLists.length} Workspaces</span>
      </div>

      <div style={styles.tableWrapper}>
        <table style={styles.table}>
          <thead>
            <tr>
              <th style={styles.th}>Workspace Name</th>
              <th style={styles.th}>Document ID</th>
              <th style={styles.th}>Owner User ID</th>
              <th style={{ ...styles.th, textAlign: "right" }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {taskLists.length === 0 ? (
              <tr>
                <td colSpan="4" style={styles.emptyTd}>
                  No workspaces found.
                </td>
              </tr>
            ) : (
              taskLists.map((list, idx) => (
                <tr
                  key={list.id}
                  style={{
                    backgroundColor: idx % 2 === 0 ? "#FFFFFF" : "#FAF8FC",
                  }}
                >
                  <td style={styles.td}>
                    <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                      <FaFolderOpen color="#2563EB" size={16} />
                      <span style={styles.listTitle}>{list.title}</span>
                    </div>
                  </td>
                  <td style={styles.td}>
                    <code style={styles.codeId}>{list.id}</code>
                  </td>
                  <td style={styles.td}>
                    <code style={styles.codeId}>{list.userId || "System Default"}</code>
                  </td>
                  <td style={{ ...styles.td, textAlign: "right" }}>
                    {list.title !== "Personal" && (
                      <button
                        type="button"
                        onClick={() => onDeleteList(list.id)}
                        style={styles.deleteBtn}
                        title="Delete Workspace"
                      >
                        <FaTrash size={12} />
                      </button>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

const styles = {
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: "12px",
    border: "1px solid #E2E8F0",
    boxShadow: "0 4px 12px -2px rgba(15, 23, 42, 0.03)",
    overflow: "hidden",
  },
  cardHeader: {
    padding: "20px 24px",
    borderBottom: "1px solid #E2E8F0",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  },
  cardTitle: {
    fontSize: "16px",
    fontWeight: "700",
    color: "#0F172A",
    margin: "0 0 2px 0",
  },
  cardSubtitle: {
    fontSize: "13px",
    color: "#64748B",
    margin: 0,
  },
  countBadge: {
    backgroundColor: "#EFF6FF",
    color: "#2563EB",
    fontSize: "12px",
    fontWeight: "700",
    padding: "4px 10px",
    borderRadius: "20px",
    border: "1px solid #BFDBFE",
  },
  tableWrapper: {
    overflowX: "auto",
  },
  table: {
    width: "100%",
    borderCollapse: "collapse",
    textAlign: "left",
  },
  th: {
    padding: "12px 24px",
    backgroundColor: "#F8FAFC",
    borderBottom: "1px solid #E2E8F0",
    fontSize: "12px",
    fontWeight: "600",
    color: "#64748B",
    textTransform: "uppercase",
    letterSpacing: "0.05em",
  },
  td: {
    padding: "14px 24px",
    borderBottom: "1px solid #F1F5F9",
    fontSize: "14px",
    color: "#0F172A",
  },
  emptyTd: {
    padding: "32px",
    textAlign: "center",
    color: "#64748B",
    fontSize: "14px",
  },
  listTitle: {
    fontWeight: "600",
    color: "#0F172A",
  },
  codeId: {
    fontFamily: "monospace",
    fontSize: "12px",
    color: "#64748B",
    backgroundColor: "#F1F5F9",
    padding: "2px 6px",
    borderRadius: "4px",
  },
  deleteBtn: {
    backgroundColor: "#FEF2F2",
    color: "#EF4444",
    border: "1px solid #FCA5A5",
    padding: "6px 10px",
    borderRadius: "6px",
    cursor: "pointer",
    transition: "all 0.15s ease",
  },
};

export default TaskLists;