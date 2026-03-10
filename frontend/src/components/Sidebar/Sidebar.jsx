import { Link, useLocation } from "react-router-dom";
import { LayoutDashboard, Users, Wrench, Car, Settings } from "lucide-react";

export default function Sidebar({ isOpen }) {
  const location = useLocation();

  const menuItems = [
    { name: "Inicio", path: "/", icon: <LayoutDashboard size={24} /> },
    { name: "Clientes", path: "/clientes", icon: <Users size={24} /> },
    { name: "Mecánicos", path: "/mecanicos", icon: <Wrench size={24} /> },
    { name: "Usuarios", path: "/usuarios", icon: <Settings size={24} /> },
    { name: "Autos", path: "/autos", icon: <Car size={24} /> },
  ];

  return (
    <div style={{
      width: isOpen ? "250px" : "70px",
      minWidth: isOpen ? "250px" : "70px",
      height: "100vh",
      backgroundColor: "#1e293b",
      color: "white",
      display: "flex",
      flexDirection: "column",
      padding: "20px 0",
      transition: "all 0.3s ease",
      overflowX: "hidden",
      whiteSpace: "nowrap"
    }}>
      <div style={{ 
        padding: isOpen ? "0 20px" : "0",
        marginBottom: "30px",
        fontSize: "1.2rem",
        fontWeight: "bold",
        opacity: isOpen ? 1 : 0,
        transition: "opacity 0.2s",
        display: "flex",
        justifyContent: "center",
        overflow: "hidden"
      }}>
        {isOpen ? "CarTracker Menu" : ""}
      </div>
      <nav style={{ display: "flex", flexDirection: "column", gap: "10px", padding: "0 10px" }}>
        {menuItems.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <Link
              key={item.path}
              to={item.path}
              title={!isOpen ? item.name : ""}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: isOpen ? "flex-start" : "center",
                gap: isOpen ? "10px" : "0",
                padding: "12px",
                borderRadius: "8px",
                textDecoration: "none",
                color: isActive ? "#38bdf8" : "#cbd5e1",
                backgroundColor: isActive ? "#334155" : "transparent",
                fontWeight: isActive ? "bold" : "normal",
                transition: "background 0.2s, justify-content 0.3s"
              }}
            >
              {item.icon}
              {isOpen && <span>{item.name}</span>}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
