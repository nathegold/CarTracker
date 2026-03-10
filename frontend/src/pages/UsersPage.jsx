import { useState, useEffect } from "react";
import Button from "../components/ui/Button";
import SearchBar from "../components/ui/SearchBar";
import BaseTable from "../components/ui/BaseTable";
import Modal from "../components/ui/Modal";
import { Plus, User, Key, Shield, UserCircle } from "lucide-react";
import { api } from "../services/api";

export default function UsersPage() {
  const [users, setUsers] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);

  const initialForm = {
    username: "", password: "", first_name: "", last_name: "", rol: "dueño", telefono: "", especialidad: ""
  };
  const [formData, setFormData] = useState(initialForm);

  const fetchUsers = async () => {
    try {
      setLoading(true); const data = await api.get("/users/"); setUsers(data);
    } catch (error) { console.error("Error fetching users:", error); } finally { setLoading(false); }
  };

  useEffect(() => { fetchUsers(); }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const openModalForCreate = () => {
    setEditingId(null); setFormData(initialForm); setIsModalOpen(true);
  };

  const handleEdit = (row) => {
    setEditingId(row.id);
    setFormData({
      username: row.username || "", password: "", first_name: row.first_name || "", last_name: row.last_name || "",
      rol: row.rol || "dueño", telefono: row.telefono || "", especialidad: row.especialidad || ""
    });
    setIsModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        const updateData = { ...formData };
        if (!updateData.password) delete updateData.password;
        await api.put(`/users/${editingId}/`, updateData);
      } else {
        await api.post("/users/", formData);
      }
      setIsModalOpen(false); fetchUsers();
    } catch (error) { alert("Error al guardar: " + error.message); }
  };

  const handleDelete = async (row) => {
    if (window.confirm(`¿Eliminar usuario ${row.username}?`)) {
      try { await api.delete(`/users/${row.id}/`); fetchUsers(); } catch (error) { console.error("Error:", error); }
    }
  };

  const columns = [
    { header: "ID", accessor: "id" }, { header: "Usuario", accessor: "username" },
    { header: "Nombre", accessor: "first_name" }, { header: "Apellido", accessor: "last_name" },
    { header: "Rol", accessor: "rol", render: (r) => r.rol ? r.rol.charAt(0).toUpperCase() + r.rol.slice(1) : "" },
  ];

  const filteredUsers = users.filter(u => 
    u.username?.toLowerCase().includes(searchTerm.toLowerCase()) || u.first_name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div style={{ padding: "0px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
        <h2 style={{ margin: 0 }}>Gestión Global de Usuarios</h2>
        <Button variant="primary" icon={<Plus size={18} />} onClick={openModalForCreate}>Nuevo Usuario</Button>
      </div>
      <div style={{ marginBottom: "20px" }}><SearchBar placeholder="Buscar..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} /></div>
      {loading ? <p>Cargando...</p> : <BaseTable columns={columns} data={filteredUsers} onEdit={handleEdit} onDelete={handleDelete} />}
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={editingId ? "Editar Usuario" : "Registrar Nuevo Usuario"} maxWidth="550px">
        <form onSubmit={handleSave} style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
            <div>
              <label style={{ display: "flex", alignItems: "center", gap: "6px", marginBottom: "6px", fontSize: "0.875rem", color: "#64748b", fontWeight: "500" }}>
                <User size={16} /> Nombre
              </label>
              <input name="first_name" value={formData.first_name} onChange={handleInputChange} required style={{ width: "100%", padding: "10px 12px", borderRadius: "8px", border: "1px solid #cbd5e1", boxSizing: "border-box", outline: "none", fontSize: "0.9rem" }} />
            </div>
            <div>
              <label style={{ display: "flex", alignItems: "center", gap: "6px", marginBottom: "6px", fontSize: "0.875rem", color: "#64748b", fontWeight: "500" }}>
                <User size={16} /> Apellido
              </label>
              <input name="last_name" value={formData.last_name} onChange={handleInputChange} required style={{ width: "100%", padding: "10px 12px", borderRadius: "8px", border: "1px solid #cbd5e1", boxSizing: "border-box", outline: "none", fontSize: "0.9rem" }} />
            </div>
            <div style={{ gridColumn: "span 2" }}>
              <label style={{ display: "flex", alignItems: "center", gap: "6px", marginBottom: "6px", fontSize: "0.875rem", color: "#64748b", fontWeight: "500" }}>
                <UserCircle size={16} /> Nombre de Usuario (Login)
              </label>
              <input name="username" value={formData.username} onChange={handleInputChange} required style={{ width: "100%", padding: "10px 12px", borderRadius: "8px", border: "1px solid #cbd5e1", boxSizing: "border-box", outline: "none", fontSize: "0.9rem" }} />
            </div>
            <div style={{ gridColumn: "span 2" }}>
              <label style={{ display: "flex", alignItems: "center", gap: "6px", marginBottom: "6px", fontSize: "0.875rem", color: "#64748b", fontWeight: "500" }}>
                <Key size={16} /> Contraseña {editingId && <span style={{ fontSize: "0.75rem", color: "#94a3b8", fontWeight: "normal" }}>(Opcional)</span>}
              </label>
              <input type="password" name="password" value={formData.password} onChange={handleInputChange} required={!editingId} placeholder={editingId ? "Dejar en blanco para no cambiar..." : ""} style={{ width: "100%", padding: "10px 12px", borderRadius: "8px", border: "1px solid #cbd5e1", boxSizing: "border-box", outline: "none", fontSize: "0.9rem" }} />
            </div>
          </div>
          
          <div style={{ backgroundColor: "#f8fafc", padding: "16px", borderRadius: "10px", border: "1px solid #e2e8f0" }}>
            <label style={{ display: "flex", alignItems: "center", gap: "6px", marginBottom: "8px", fontSize: "0.875rem", color: "#1e293b", fontWeight: "600" }}>
              <Shield size={16} color="#3b82f6" /> Asignación de Rol del Sistema
            </label>
            <select name="rol" value={formData.rol} onChange={handleInputChange} style={{ width: "100%", padding: "10px 12px", borderRadius: "8px", border: "1px solid #cbd5e1", boxSizing: "border-box", outline: "none", fontSize: "0.9rem", backgroundColor: "white", cursor: "pointer" }}>
              <option value="dueño">Dueño / Cliente</option>
              <option value="mecanico">Mecánico</option>
              <option value="admin">Administrador</option>
            </select>
          </div>

          <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px", marginTop: "10px", paddingTop: "16px", borderTop: "1px solid #e2e8f0" }}>
            <Button variant="secondary" type="button" onClick={() => setIsModalOpen(false)}>Cancelar</Button>
            <Button variant="primary" type="submit">{editingId ? "Actualizar Usuario" : "Registrar Usuario"}</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
