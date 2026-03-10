import { useState, useEffect } from "react";
import Button from "../components/ui/Button";
import SearchBar from "../components/ui/SearchBar";
import BaseTable from "../components/ui/BaseTable";
import Modal from "../components/ui/Modal";
import { Plus } from "lucide-react";
import { api } from "../services/api";

export default function MechanicsPage() {
  const [mechanics, setMechanics] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);

  // Form state
  const [formData, setFormData] = useState({
    first_name: "",
    last_name: "",
    username: "",
    telefono: "",
    especialidad: "",
    estado_mecanico: "disponible",
    rol: "mecanico"
  });

  const fetchMechanics = async () => {
    try {
      setLoading(true);
      const data = await api.get("/users/?rol=mecanico");
      setMechanics(data);
    } catch (error) {
      console.error("Error al obtener mecánicos:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMechanics();
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const generateUsername = (first_name, last_name) => {
    const base = `${first_name}.${last_name}`.toLowerCase().replace(/\s+/g, '');
    const randomNum = Math.floor(Math.random() * 1000);
    return `${base}${randomNum}_mec`;
  };

  const openNewModal = () => {
    setEditingId(null);
    setFormData({
      first_name: "", last_name: "", username: "", telefono: "", 
      especialidad: "", estado_mecanico: "disponible", rol: "mecanico"
    });
    setIsModalOpen(true);
  };

  const openEditModal = (row) => {
    setEditingId(row.id);
    setFormData({
      first_name: row.first_name || "",
      last_name: row.last_name || "",
      username: row.username || "",
      telefono: row.telefono || "",
      especialidad: row.especialidad || "",
      estado_mecanico: row.estado_mecanico || "disponible",
      rol: "mecanico"
    });
    setIsModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      let dataToSubmit = { ...formData };
      if (!dataToSubmit.username) {
         dataToSubmit.username = generateUsername(dataToSubmit.first_name, dataToSubmit.last_name);
      }
      
      if (editingId) {
        await api.put(`/users/${editingId}/`, dataToSubmit);
      } else {
        await api.post("/users/", dataToSubmit);
      }
      
      setIsModalOpen(false);
      fetchMechanics();
    } catch (error) {
      alert("Error al guardar el mecánico");
      console.error(error);
    }
  };

  const handleDelete = async (row) => {
    if (window.confirm(`¿Estás seguro de eliminar a ${row.first_name}?`)) {
      try {
        await api.delete(`/users/${row.id}/`);
        fetchMechanics();
      } catch (error) {
        console.error("Error al eliminar:", error);
      }
    }
  };

  const columns = [
    { header: "ID", accessor: "id" },
    { header: "Nombre", accessor: "first_name" },
    { header: "Apellido", accessor: "last_name" },
    { header: "Especialidad", accessor: "especialidad" },
    { 
      header: "Estado", 
      accessor: "estado_mecanico",
      render: (row) => (
        <span style={{
          padding: "4px 8px", borderRadius: "12px", fontSize: "0.75rem", fontWeight: "bold",
          backgroundColor: row.estado_mecanico === 'disponible' ? '#dcfce7' : row.estado_mecanico === 'ocupado' ? '#fef08a' : '#f1f5f9',
          color: row.estado_mecanico === 'disponible' ? '#166534' : row.estado_mecanico === 'ocupado' ? '#854d0e' : '#475569'
        }}>
          {row.estado_mecanico?.toUpperCase()}
        </span>
      )
    },
  ];

  const filteredMechanics = mechanics.filter(m => 
    m.first_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    m.last_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    m.especialidad?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div style={{ padding: "0px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
        <h2 style={{ margin: 0 }}>Gestión de Mecánicos</h2>
        <Button variant="primary" icon={<Plus size={18} />} onClick={openNewModal}>
          Nuevo Mecánico
        </Button>
      </div>

      <div style={{ marginBottom: "20px" }}>
        <SearchBar 
          placeholder="Buscar mecánico por nombre o especialidad..." 
          value={searchTerm} 
          onChange={(e) => setSearchTerm(e.target.value)} 
        />
      </div>

      {loading ? (
        <p>Cargando mecánicos...</p>
      ) : (
        <BaseTable 
          columns={columns} 
          data={filteredMechanics} 
          onEdit={openEditModal}
          onDelete={handleDelete} 
        />
      )}

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={editingId ? "Editar Mecánico" : "Registrar Nuevo Mecánico"}>
        <form onSubmit={handleSave} style={{ display: "flex", flexDirection: "column", gap: "15px" }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
            <div>
              <label style={{ display: "block", marginBottom: "5px", fontSize: "0.875rem", color: "#64748b" }}>Nombre</label>
              <input 
                name="first_name" value={formData.first_name} onChange={handleInputChange} required
                style={{ width: "100%", padding: "10px", borderRadius: "6px", border: "1px solid #cbd5e1", boxSizing: "border-box" }}
              />
            </div>
            <div>
              <label style={{ display: "block", marginBottom: "5px", fontSize: "0.875rem", color: "#64748b" }}>Apellido</label>
              <input 
                name="last_name" value={formData.last_name} onChange={handleInputChange} required
                style={{ width: "100%", padding: "10px", borderRadius: "6px", border: "1px solid #cbd5e1", boxSizing: "border-box" }}
              />
            </div>
          </div>
          
          <div>
            <label style={{ display: "block", marginBottom: "5px", fontSize: "0.875rem", color: "#64748b" }}>Teléfono</label>
            <input 
              name="telefono" value={formData.telefono} onChange={handleInputChange} required
              style={{ width: "100%", padding: "10px", borderRadius: "6px", border: "1px solid #cbd5e1", boxSizing: "border-box" }}
            />
          </div>

          <div>
            <label style={{ display: "block", marginBottom: "5px", fontSize: "0.875rem", color: "#64748b" }}>Especialidad</label>
            <input 
              name="especialidad" placeholder="Ej: Motor, Sistema Eléctrico..." 
              value={formData.especialidad} onChange={handleInputChange} required
              style={{ width: "100%", padding: "10px", borderRadius: "6px", border: "1px solid #cbd5e1", boxSizing: "border-box" }}
            />
          </div>

          <div>
            <label style={{ display: "block", marginBottom: "5px", fontSize: "0.875rem", color: "#64748b" }}>Estado Mécánico</label>
            <select
              name="estado_mecanico" value={formData.estado_mecanico} onChange={handleInputChange}
              style={{ width: "100%", padding: "10px", borderRadius: "6px", border: "1px solid #cbd5e1", boxSizing: "border-box" }}
            >
              <option value="disponible">Disponible</option>
              <option value="ocupado">Ocupado</option>
              <option value="inactivo">Inactivo</option>
            </select>
          </div>
          
          <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px", marginTop: "10px" }}>
            <Button variant="secondary" type="button" onClick={() => setIsModalOpen(false)}>Cancelar</Button>
            <Button variant="primary" type="submit">{editingId ? "Actualizar" : "Guardar"}</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}