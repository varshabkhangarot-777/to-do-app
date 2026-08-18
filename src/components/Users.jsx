import React from "react";
import { FaTrash, FaUserCheck } from "react-icons/fa";

function Users({ users, onDeleteUser }) {
  return (
    <div style={styles.card}>
      <div style={styles.cardHeader}>
        <div>
          <h3 style={styles.cardTitle}>Registered Platform Users</h3>
          <p style={styles.cardSubtitle}>
            Manage user authorization and access levels
          </p>
        </div>
        <span style={styles.countBadge}>{users.length} Users</span>
      </div>

      <div style={styles.tableWrapper}>
        <table style={styles.table}>
          <thead>
            <tr>
              <th style={styles.th}>User Account</th>
              <th style={styles.th}>User ID</th>
              <th style={styles.th}>Status</th>
              <th style={{ ...styles.th, textAlign: "right" }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.length === 0 ? (
              <tr>
                <td colSpan="4" style={styles.emptyTd}>
                  No users registered in the system.
                </td>
              </tr>
            ) : (
              users.map((user, idx) => (
                <tr
                  key={user.id}
                  style={{
                    backgroundColor: idx % 2 === 0 ? "#FFFFFF" : "#FAF8FC",
                  }}
                >
                  <td style={styles.td}>
                    <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                      <div style={styles.userAvatar}>
                        {(user.email || "U").substring(0, 2).toUpperCase()}
                      </div>
                      <div>
                        <span style={styles.emailText}>{user.email || "N/A"}</span>
                      </div>
                    </div>
                  </td>
                  <td style={styles.td}>
                    <code style={styles.codeId}>{user.id}</code>
                  </td>
                  <td style={styles.td}>
                    <span style={styles.statusBadge}>
                      <FaUserCheck size={10} style={{ marginRight: "4px" }} /> Active
                    </span>
                  </td>
                  <td style={{ ...styles.td, textAlign: "right" }}>
                    <button
                      type="button"
                      onClick={() => onDeleteUser(user.id)}
                      style={styles.deleteBtn}
                      title="Delete User"
                    >
                      <FaTrash size={12} />
                    </button>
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
  userAvatar: {
    width: "32px",
    height: "32px",
    borderRadius: "50%",
    backgroundColor: "#E2E8F0",
    color: "#475569",
    fontSize: "11px",
    fontWeight: "700",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  emailText: {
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
  statusBadge: {
    display: "inline-flex",
    alignItems: "center",
    backgroundColor: "#ECFDF5",
    color: "#10B981",
    fontSize: "12px",
    fontWeight: "600",
    padding: "2px 8px",
    borderRadius: "12px",
    border: "1px solid #A7F3D0",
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

export default Users;