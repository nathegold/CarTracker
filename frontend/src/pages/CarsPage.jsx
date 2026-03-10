import { useState, useEffect } from "react";
import Button from "../components/ui/Button";
import SearchBar from "../components/ui/SearchBar";
import BaseTable from "../components/ui/BaseTable";
import Modal from "../components/ui/Modal";
import { Plus } from "lucide-react";
import { api } from "../services/api";

export default function CarsPage() {
  const [cars, setCars] = useState([]);
  const [clients, setClients] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);

  const [formData, setFormData] = useState({
    dueño: "",
    marca: "",
    modelo: "",
    año: new Date().getFullYear(),
    placa: "",
    kilometraje: "",
    categoria: "carro"
  });

  const fetchData = async () => {
    try {
      setLoading(true);
      const [carsData, clientsData] = await Promise.all([
        api.get("/vehiculos/"),
        api.get("/users/?rol=dueño")
      ]);
      setCars(carsData);
      setClients(clientsData);
      if(clientsData.length > 0) {
        setFormData(prev => ({ ...prev, dueño: clientsData[0].id }));
      }
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const openNewModal = () => {
    setEditingId(null);
    setFormData({ 
        dueño: clients.length > 0 ? clients[0].id : "", 
        marca: "", modelo: "", año: new Date().getFullYear(), 
        placa: "", kilometraje: "", categoria: "carro" 
    });
    setIsModalOpen(true);
  };

  const openEditModal = (row) => {
    setEditingId(row.id);
    setFormData({
      dueño: row.dueño || "",
      marca: row.marca || "",
      modelo: row.modelo || "",
      año: row.año || "",
      placa: row.placa || "",
      kilometraje: row.kilometraje || "",
      categoria: row.categoria || "carro"
    });
    setIsModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await api.put(`/vehiculos/${editingId}/`, formData);
      } else {
        await api.post("/vehiculos/", formData);
      }
      setIsModalOpen(false);
      fetchData();
    } catch (error) {
      alert("Error al registrar el auto, revisa que la placa sea única");
      console.error(error);
    }
  };

  const handleDelete = async (row) => {
    if (window.confirm(`¿Eliminar auto con placa ${row.placa}?`)) {
      try {
        await api.delete(`/vehiculos/${row.id}/`);
        fetchData();
      } catch (error) {
        console.error("Error al eliminar:", error);
      }
    }
  };

  const columns = [
    { header: "Placa", accessor: "placa", render: (row) => <strong style={{color:"#0284c7"}}>{row.placa}</strong> },
    { header: "Propietario", accessor: "dueño_nombre" },
    { header: "Marca", accessor: "marca" },
    { header: "Modelo", accessor: "modelo" },
    { header: "Año", accessor: "año" },
    { header: "Categoría", accessor: "categoria", render: (row) => row.categoria.charAt(0).toUpperCase() + row.categoria.slice(1) },
  ];

  const filteredCars = cars.filter(c => 
    c.placa?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.marca?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.dueño_nombre?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div style={{ padding: "0px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
        <h2 style={{ margin: 0 }}>Historial de Autos</h2>
        <Button variant="primary" icon={<Plus size={18} />} onClick={openNewModal}>
          Registrar Auto
        </Button>
      </div>

      <div style={{ marginBottom: "20px" }}>
        <SearchBar 
          placeholder="Buscar por placa, marca o dueño..." 
          value={searchTerm} 
          onChange={(e) => setSearchTerm(e.target.value)} 
        />
      </div>

      {loading ? (
        <p>Cargando vehículos...</p>
      ) : (
        <BaseTable 
          columns={columns} 
          data={filteredCars}
          onEdit={openEditModal}
          onDelete={handleDelete} 
        />
      )}

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={editingId ? "Editar Vehículo" : "Registrar Vehículo en Sistema"}>
        <form onSubmit={handleSave} style={{ display: "flex", flexDirection: "column", gap: "15px" }}>
          
          <div>
            <label style={{ display: "block", marginBottom: "5px", fontSize: "0.875rem" }}>Propietario</label>
            <select name="dueño" value={formData.dueño} onChange={handleInputChange} style={{ width: "100%", padding: "10px", borderRadius: "6px", border: "1px solid #cbd5e1", boxSizing: "border-box" }}>
              {clients.map(c => (
                 <option key={c.id} value={c.id}>{c.first_name} {c.last_name}</option>
              ))}
            </select>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
            <div>
              <label style={{ display: "block", marginBottom: "5px", fontSize: "0.875rem" }}>Marca</label>
              <input name="marca" value={formData.marca} onChange={handleInputChange} required style={{ width: "100%", padding: "10px", borderRadius: "6px", border: "1px solid #cbd5e1", boxSizing: "border-box" }}/>
            </div>
            <div>
              <label style={{ display: "block", marginBottom: "5px", fontSize: "0.875rem" }}>Modelo</label>
              <input name="modelo" value={formData.modelo} onChange={handleInputChange} required style={{ width: "100%", padding: "10px", borderRadius: "6px", border: "1px solid #cbd5e1", boxSizing: "border-box" }}/>
            </div>
          </div>
          
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "10px" }}>
            <div>
              <label style={{ display: "block", marginBottom: "5px", fontSize: "0.875rem" }}>Año</label>
              <input type="number" name="año" value={formData.año} onChange={handleInputChange} required style={{ width: "100%", padding: "10px", borderRadius: "6px", border: "1px solid #cbd5e1", boxSizing: "border-box" }}/>
            </div>
            <div>
              <label style={{ display: "block", marginBottom: "5px", fontSize: "0.875rem" }}>Kilometraje</label>
              <input type="number" name="kilometraje" value={formData.kilometraje} onChange={handleInputChange} required style={{ width: "100%", padding: "10px", borderRadius: "6px", border: "1px solid #cbd5e1", boxSizing: "border-box" }}/>
            </div>
            <div>
              <label style={{ display: "block", marginBottom: "5px", fontSize: "0.875rem" }}>Categoría</label>
              <select name="categoria" value={formData.categoria} onChange={handleInputChange} style={{ width: "100%", padding: "10px", borderRadius: "6px", border: "1px solid #cbd5e1", boxSizing: "border-box" }}>
                <option value="carro">Carro/Sedán</option>
                <option value="camioneta">Camioneta/SUV</option>
              </select>
            </div>
          </div>

          <div>
            <label style={{ display: "block", marginBottom: "5px", fontSize: "0.875rem" }}>Placa (Única)</label>
            <input name="placa" value={formData.placa} onChange={handleInputChange} required placeholder="Ej: ABC-1234" style={{ width: "100%", padding: "10px", borderRadius: "6px", border: "1px solid #cbd5e1", boxSizing: "border-box" }}/>
          </div>
          
          <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px", marginTop: "10px" }}>
            <Button variant="secondary" type="button" onClick={() => setIsModalOpen(false)}>Cancelar</Button>
            <Button variant="primary" type="submit">{editingId ? "Actualizar Auto" : "Guardar Auto"}</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}