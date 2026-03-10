export default function Button({ children, onClick, variant = "primary", icon, className = "", style = {}, ...props }) {
  const baseStyles = {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "8px",
    padding: "10px 16px",
    borderRadius: "6px",
    fontWeight: "600",
    fontSize: "0.875rem",
    cursor: "pointer",
    transition: "all 0.2s ease-in-out",
    border: "none",
  };

  const variants = {
    primary: {
      backgroundColor: "#3b82f6",
      color: "white",
    },
    secondary: {
      backgroundColor: "#e2e8f0",
      color: "#475569",
    },
    danger: {
      backgroundColor: "#ef4444",
      color: "white",
    },
    outline: {
      backgroundColor: "transparent",
      color: "#3b82f6",
      border: "1px solid #3b82f6",
    }
  };

  return (
    <button
      onClick={onClick}
      style={{ ...baseStyles, ...variants[variant], ...style }}
      className={`btn-${variant} ${className}`}
      {...props}
    >
      {icon && <span style={{ display: "flex", alignItems: "center" }}>{icon}</span>}
      {children}
    </button>
  );
}
