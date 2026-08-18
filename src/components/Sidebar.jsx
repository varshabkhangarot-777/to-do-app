import React from "react";
import {
  FaChartPie,
  FaUsers,
  FaFolder,
  FaTasks,
  FaShieldAlt,
} from "react-icons/fa";

function Sidebar({ activeTab, setActiveTab }) {
  const menuItems = [
    { id: "overview", label: "Overview", icon: FaChartPie },
    { id: "users", label: "Users", icon: FaUsers },
    { id: "tasklists", label: "Task Lists", icon: FaFolder },
    { id: "tasks", label: "Tasks", icon: FaTasks },
  ];

  return (
    <aside style={styles.sidebar}>
      <div style={styles.brandContainer}>
        <div style={styles.brandLogo}>
          <FaShieldAlt size={16} color="#FFFFFF" />
        </div>
        <div>
          <h1 style={styles.brandTitle}>Admin Console</h1>
          <p style={styles.brandSubtitle}>TaskFlow Enterprise</p>
        </div>
      </div>

      <div style={styles.navigation}>
        <div style={styles.sectionLabel}>MAIN MENU</div>
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              style={{
                ...styles.navItem,
                backgroundColor: isActive ? "rgba(37, 99, 235, 0.15)" : "transparent",
                color: isActive ? "#60A5FA" : "#94A3B8",
                borderLeft: isActive ? "3px solid #3B82F6" : "3px solid transparent",
              }}
            >
              <Icon size={16} style={{ marginRight: "12px", color: isActive ? "#60A5FA" : "#64748B" }} />
              <span style={{ fontWeight: isActive ? "600" : "500" }}>{item.label}</span>
            </button>
          );
        })}
      </div>

      <div style={styles.sidebarFooter}>
        <div style={styles.statusIndicator}>
          <span style={styles.statusDot} />
          <span>Firestore Engine Active</span>
        </div>
      </div>
    </aside>
  );
}

const styles = {
  sidebar: {
    width: "280px",
    height: "100vh",
    position: "fixed",
    top: 0,
    left: 0,
    backgroundColor: "#0F172A",
    background: "linear-gradient(180deg, #0F172A 0%, #1E293B 100%)",
    borderRight: "1px solid #1E293B",
    display: "flex",
    flexDirection: "column",
    zIndex: 200,
  },
  brandContainer: {
    padding: "24px 20px",
    display: "flex",
    alignItems: "center",
    gap: "12px",
    borderBottom: "1px solid rgba(255, 255, 255, 0.05)",
  },
  brandLogo: {
    width: "36px",
    height: "36px",
    borderRadius: "10px",
    background: "linear-gradient(135deg, #2563EB 0%, #1D4ED8 100%)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    boxShadow: "0 4px 12px rgba(37, 99, 235, 0.3)",
  },
  brandTitle: {
    fontSize: "16px",
    fontWeight: "700",
    color: "#F8FAFC",
    margin: 0,
    letterSpacing: "-0.01em",
  },
  brandSubtitle: {
    fontSize: "12px",
    color: "#64748B",
    margin: 0,
  },
  navigation: {
    padding: "20px 12px",
    flex: 1,
  },
  sectionLabel: {
    fontSize: "11px",
    fontWeight: "700",
    color: "#475569",
    padding: "0 12px",
    marginBottom: "8px",
    letterSpacing: "0.05em",
  },
  navItem: {
    width: "100%",
    display: "flex",
    alignItems: "center",
    padding: "10px 14px",
    borderRadius: "0 8px 8px 0",
    border: "none",
    fontSize: "14px",
    cursor: "pointer",
    transition: "all 0.15s ease",
    marginBottom: "4px",
    textAlign: "left",
  },
  sidebarFooter: {
    padding: "20px",
    borderTop: "1px solid rgba(255, 255, 255, 0.05)",
  },
  statusIndicator: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    fontSize: "12px",
    color: "#94A3B8",
    fontWeight: "500",
  },
  statusDot: {
    width: "8px",
    height: "8px",
    borderRadius: "50%",
    backgroundColor: "#10B981",
    boxShadow: "0 0 8px rgba(16, 185, 129, 0.5)",
  },
};

export default Sidebar;