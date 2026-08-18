import React, { useState } from "react";
import { FaSignOutAlt, FaSearch } from "react-icons/fa";

function Header({ user, onLogout }) {
  const [showTooltip, setShowTooltip] = useState(false);

  const getUserInitials = (email) => {
    if (!email) return "SA";
    const username = email.split("@")[0];
    const clean = username.replace(/[^a-zA-Z]/g, "");
    return clean.length >= 2 ? clean.substring(0, 2).toUpperCase() : "SA";
  };

  return (
    <header style={styles.header}>
      <div style={styles.headerInner}>
        <div style={styles.searchBox}>
          <FaSearch size={14} color="#94A3B8" style={{ marginRight: "10px" }} />
          <input
            type="text"
            placeholder="Search resources, users, logs..."
            style={styles.searchInput}
          />
        </div>

        <div style={styles.headerActions}>
          <div
            style={{ position: "relative" }}
            onMouseEnter={() => setShowTooltip(true)}
            onMouseLeave={() => setShowTooltip(false)}
          >
            <div style={styles.userProfile}>
              <div style={styles.avatar}>
                {getUserInitials(user?.email)}
              </div>
              <div style={styles.userInfo}>
                <span style={styles.userName}>
                  {user?.email ? user.email.split("@")[0] : "Administrator"}
                </span>
                <span style={styles.roleBadge}>Super Admin</span>
              </div>
            </div>

            {showTooltip && (
              <div style={styles.tooltip}>
                {user?.email || "admin@taskflow.io"}
              </div>
            )}
          </div>

          <button type="button" onClick={onLogout} style={styles.logoutButton}>
            <FaSignOutAlt size={13} style={{ marginRight: "6px" }} />
            Logout
          </button>
        </div>
      </div>
    </header>
  );
}

const styles = {
  header: {
    position: "sticky",
    top: 0,
    left: "280px",
    backgroundColor: "#FFFFFF",
    borderBottom: "1px solid #E2E8F0",
    zIndex: 100,
    boxShadow: "0 1px 2px rgba(15, 23, 42, 0.03)",
  },
  headerInner: {
    padding: "12px 32px",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  },
  searchBox: {
    display: "flex",
    alignItems: "center",
    backgroundColor: "#F8FAFC",
    border: "1px solid #E2E8F0",
    borderRadius: "8px",
    padding: "8px 14px",
    width: "320px",
  },
  searchInput: {
    border: "none",
    backgroundColor: "transparent",
    outline: "none",
    fontSize: "13px",
    color: "#0F172A",
    width: "100%",
  },
  headerActions: {
    display: "flex",
    alignItems: "center",
    gap: "20px",
  },
  userProfile: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    cursor: "pointer",
  },
  avatar: {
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
  },
  userInfo: {
    display: "flex",
    flexDirection: "column",
  },
  userName: {
    fontSize: "13px",
    fontWeight: "600",
    color: "#0F172A",
  },
  roleBadge: {
    fontSize: "10px",
    fontWeight: "700",
    color: "#2563EB",
    textTransform: "uppercase",
    letterSpacing: "0.03em",
  },
  tooltip: {
    position: "absolute",
    top: "110%",
    right: 0,
    backgroundColor: "#0F172A",
    color: "#FFFFFF",
    padding: "6px 12px",
    borderRadius: "6px",
    fontSize: "12px",
    whiteSpace: "nowrap",
    zIndex: 10,
    boxShadow: "0 4px 12px rgba(0, 0, 0, 0.15)",
  },
  logoutButton: {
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
    transition: "all 0.15s ease",
  },
};

export default Header;