import { Search } from "lucide-react";

export default function SearchBar({ placeholder = "Buscar...", value, onChange, style = {} }) {
  return (
    <div style={{
      display: "flex",
      alignItems: "center",
      backgroundColor: "white",
      border: "1px solid #cbd5e1",
      borderRadius: "6px",
      padding: "8px 12px",
      width: "300px",
      gap: "8px",
      ...style
    }}>
      <Search size={18} color="#94a3b8" />
      <input
        type="text"
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        style={{
          border: "none",
          outline: "none",
          width: "100%",
          fontSize: "0.875rem",
          color: "#334155"
        }}
      />
    </div>
  );
}
