import { Edit, Trash2 } from "lucide-react";
import Button from "./Button";

export default function BaseTable({ columns, data, onEdit, onDelete }) {
  return (
    <div style={{
      backgroundColor: "white",
      borderRadius: "8px",
      boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
      overflow: "hidden",
      border: "1px solid #e2e8f0"
    }}>
      <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left" }}>
        <thead>
          <tr style={{ backgroundColor: "#f8fafc", borderBottom: "1px solid #e2e8f0" }}>
            {columns.map((col, index) => (
              <th key={index} style={{ padding: "12px 16px", color: "#64748b", fontWeight: "600", fontSize: "0.875rem" }}>
                {col.header}
              </th>
            ))}
            {(onEdit || onDelete) && (
              <th style={{ padding: "12px 16px", color: "#64748b", fontWeight: "600", fontSize: "0.875rem", textAlign: "right" }}>
                Acciones
              </th>
            )}
          </tr>
        </thead>
        <tbody>
          {data.length === 0 ? (
            <tr>
              <td colSpan={columns.length + (onEdit || onDelete ? 1 : 0)} style={{ padding: "24px", textAlign: "center", color: "#94a3b8" }}>
                No hay registros para mostrar.
              </td>
            </tr>
          ) : (
            data.map((row, rowIndex) => (
              <tr key={rowIndex} style={{ borderBottom: "1px solid #f1f5f9" }}>
                {columns.map((col, colIndex) => (
                  <td key={colIndex} style={{ padding: "12px 16px", fontSize: "0.875rem", color: "#334155" }}>
                    {/* Render custom cell if provided, otherwise render simple data */}
                    {col.render ? col.render(row) : row[col.accessor]}
                  </td>
                ))}
                {(onEdit || onDelete) && (
                  <td style={{ padding: "12px 16px", textAlign: "right" }}>
                    <div style={{ display: "flex", gap: "8px", justifyContent: "flex-end" }}>
                      {onEdit && (
                        <Button variant="secondary" icon={<Edit size={16} />} onClick={() => onEdit(row)} style={{ padding: "6px", backgroundColor: "transparent", color: "#3b82f6" }} />
                      )}
                      {onDelete && (
                        <Button variant="secondary" icon={<Trash2 size={16} />} onClick={() => onDelete(row)} style={{ padding: "6px", backgroundColor: "transparent", color: "#ef4444" }} />
                      )}
                    </div>
                  </td>
                )}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
