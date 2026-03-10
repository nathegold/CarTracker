import { X } from "lucide-react";

export default function Modal({ isOpen, onClose, title, children, maxWidth = "500px" }) {
  if (!isOpen) return null;

  return (
    <div style={{
      position: "fixed",
      top: 0, left: 0, right: 0, bottom: 0,
      backgroundColor: "rgba(15, 23, 42, 0.6)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      zIndex: 50,
      backdropFilter: "blur(2px)"
    }}>
      <div style={{
        backgroundColor: "white",
        borderRadius: "8px",
        width: "90%",
        maxWidth: maxWidth,
        maxHeight: "90vh",
        display: "flex",
        flexDirection: "column",
        boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)"
      }}>
        {/* Header */}
        <div style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          padding: "16px 20px",
          borderBottom: "1px solid #e2e8f0"
        }}>
          <h3 style={{ margin: 0, fontSize: "1.125rem", color: "#1e293b" }}>{title}</h3>
          <button 
            onClick={onClose}
            style={{
              background: "none", border: "none", cursor: "pointer", color: "#64748b", padding: "4px"
            }}
          >
            <X size={20} />
          </button>
        </div>
        
        {/* Body */}
        <div style={{
          padding: "20px",
          overflowY: "auto",
        }}>
          {children}
        </div>
      </div>
    </div>
  );
}
