import os

content = '''import { useState, useEffect } from 'react';
import { useKanbanSocket } from '../hooks/useKanbanSocket';
import KanbanBoard from '../components/KanbanBoard/KanbanBoard';
import Button from '../components/ui/Button';
import Modal from '../components/ui/Modal';
import { Plus } from 'lucide-react';
import { api } from '../services/api';

export default function KanbanPage() {
  const { jobs, isConnected, moveJob, createJob } = useKanbanSocket();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [editingJobId, setEditingJobId] = useState(null);
  const [selectedJob, setSelectedJob] = useState(null);

  const [clients, setClients] = useState([]);
  const [vehiculos, setVehiculos] = useState([]);
  const [mecanicos, setMecanicos] = useState([]);

  const [formData, setFormData] = useState({
    cliente_id: "",
    vehiculo_id: "",
    mecanicos: [],
    tipo_servicio: "mantenimiento",
    descripcion_problema: ""
  });

  const [editFormData, setEditFormData] = useState({
    tipo_servicio: "mantenimiento",
    descripcion_problema: ""
  });

  const [assignFormData, setAssignFormData] = useState({
    mecanicos: []
  });

  useEffect(() => {
    const fetchInitialData = async () => {
      try {
        const [clientsData, mecanicosData] = await Promise.all([
           api.get("/users/?rol=due%C3%B1o"),
           api.get("/users/?rol=mecanico")
        ]);
        setClients(clientsData || []);
        setMecanicos(mecanicosData || []);
      } catch (error) {
        console.error("Error fetching initial data:", error);
      }
    };
    fetchInitialData();
  }, []);

  useEffect(() => {
    const fetchVehiculos = async () => {
      if (formData.cliente_id) {
        try {
          const v = await api.get("/vehiculos/?cliente=" + formData.cliente_id);
          setVehiculos(v || []);
          if (v && v.length > 0) {
            setFormData(prev => ({ ...prev, vehiculo_id: v[0].id  }));
          } else {
            setFormData(prev => ({ ...prev, vehiculo_id: "" }));
          }
        } catch (error) {
          console.error("Error fetching vehiculos", error);
        }
      } else {
        setVehiculos([]);
      }
    };
    fetchVehiculos();
  }, [formData.cliente_id]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleEditInputChange = (e) => {
    const { name, value } = e.target;
    setEditFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!formData.vehiculo_id) {
      alert("Por favor seleccione un vehículo. Si el dueño no tiene, regístrelo en la pestaña Autos.");
      return;
    }
    createJob(formData);
    setIsModalOpen(false);
    setFormData({
      cliente_id: "", vehiculo_id: "", mecanicos: [], tipo_servicio: "mantenimiento", descripcion_problema: ""
    });
  };

  const handleEditJob = async (job) => {
    try {
      const fullJobData = await api.get("/trabajos/" + job.id + "/");
      setEditFormData({
        tipo_servicio: fullJobData.tipo_servicio || "mantenimiento",
        descripcion_problema: fullJobData.descripcion_problema || ""
      });
      setEditingJobId(job.id);
      setIsEditModalOpen(true);
    } catch(e) {
      console.error(e);
      alert("Error cargando detalles del trabajo.");
    }
  };

  const handleAssignMechanic = async (job) => {
    try {
      const fullJobData = await api.get("/trabajos/" + job.id + "/");
      
      let mecs = [];
      if (fullJobData.mecanico_asignado) {
        mecs.push(fullJobData.mecanico_asignado);
      }
      if (fullJobData.mecanicos_adicionales && fullJobData.mecanicos_adicionales.length > 0) {
        mecs = mecs.concat(fullJobData.mecanicos_adicionales);
      }

      setAssignFormData({
        mecanicos: mecs
      });
      setEditingJobId(job.id);
      setIsAssignModalOpen(true);
    } catch(e) {
      console.error(e);
      alert("Error cargando detalles del trabajo.");
    }
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.patch("/trabajos/" + editingJobId + "/", {
        tipo_servicio: editFormData.tipo_servicio,
        descripcion_problema: editFormData.descripcion_problema
      });
      setIsEditModalOpen(false);
      window.location.reload();
    } catch(e) {
      console.error(e);
      alert("Error al actualizar trabajo.");
    }
  };

  const handleAssignSubmit = async (e) => {
    e.preventDefault();
    try {
      const mecAsignado = assignFormData.mecanicos.length > 0 ? assignFormData.mecanicos[0] : null;
      const mecAds = assignFormData.mecanicos.length > 1 ? assignFormData.mecanicos.slice(1) : [];

      await api.patch("/trabajos/" + editingJobId + "/", {
        mecanico_asignado: mecAsignado,
        mecanicos_adicionales: mecAds
      });
      setIsAssignModalOpen(false);
      window.location.reload();
    } catch(e) {
      console.error(e);
      alert("Error al asignar mecánicos.");
    }
  };

  const handleCardClick = (job) => {
    setSelectedJob(job);
    setIsDetailModalOpen(true);
  };

  return (
    <div style={{ fontFamily: "sans-serif", padding: "20px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
        <div>
          <h1 style={{ margin: 0 }}>Taller Mecánico en Vivo</h1>
          <p style={{ margin: 0, color: "#64748b" }}>
            Estado: {isConnected ? "🟢 Conectado" : "🔴 Desconectado"}
          </p>
        </div>
        <Button variant="primary" icon={<Plus size={18} />} onClick={() => setIsModalOpen(true)}>
          Ingresar Trabajo
        </Button>
      </div>

      <KanbanBoard jobs={jobs} moveJob={moveJob} onEditJob={handleEditJob} onAssignMechanic={handleAssignMechanic} onCardClick={handleCardClick} />

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Ingresar Nuevo Trabajo a Taller">
        <form onSubmit={handleSave} style={{ display: "flex", flexDirection: "column", gap: "15px" }}>
          <div>
            <label style={{ display: "block", marginBottom: "5px", fontSize: "0.875rem" }}>Dueño / Cliente</label>
            <select className="form-select" name="cliente_id" value={formData.cliente_id} onChange={handleInputChange} required>
              <option value="">-- Seleccionar Dueño --</option>
              {clients && clients.map(c => (
                 <option key={c.id} value={c.id}>{c.first_name} {c.last_name}</option>
              ))}
            </select>
          </div>
          <div>
            <label style={{ display: "block", marginBottom: "5px", fontSize: "0.875rem" }}>Vehículo Guardado</label>
            <select className="form-select" name="vehiculo_id" value={formData.vehiculo_id} onChange={handleInputChange} required>
              <option value="">-- Seleccionar Vehículo --</option>
              {vehiculos && vehiculos.map(v => (
                 <option key={v.id} value={v.id}>{v.marca} {v.modelo} - {v.placa}</option>
              ))}
            </select>
          </div>
          <div>
             <label style={{ display: "block", marginBottom: "5px", fontSize: "0.875rem" }}>Asignar Mecánicos (Opcional)</label>
             <div style={{ maxHeight: "150px", overflowY: "auto", border: "1px solid #cbd5e1", borderRadius: "6px", padding: "8px", backgroundColor: "#fff" }}>
               {mecanicos && mecanicos.map(m => (
                 <label key={m.id} style={{ display: "flex", alignItems: "center", padding: "6px 8px", cursor: "pointer", borderRadius: "4px", margin: "2px 0", backgroundColor: formData.mecanicos.includes(m.id) ? "#eff6ff" : "transparent", transition: "background 0.2s" }}>
                   <input
                     type="checkbox"
                     checked={formData.mecanicos.includes(m.id)}
                     onChange={(e) => {
                       let newValues = [...formData.mecanicos];
                       if (e.target.checked) newValues.push(m.id);
                       else newValues = newValues.filter(v => v !== m.id);
                       setFormData(prev => ({ ...prev, mecanicos: newValues }));
                     }}
                     style={{ marginRight: "10px" }}
                   />
                   <span style={{ fontSize: "0.9rem", color: "#334155" }}>
                     {m.first_name} {m.last_name} {m.especialidad ? "(" + m.especialidad + ")" : ""}
                   </span>
                 </label>
               ))}
               {(!mecanicos || mecanicos.length === 0) && <span style={{fontSize: "0.85rem", color: "#94a3b8"}}>No hay mecánicos disponibles</span>}
             </div>
          </div>
          <div>
             <label style={{ display: "block", marginBottom: "5px", fontSize: "0.875rem" }}>Tipo de Servicio</label>
             <select className="form-select" name="tipo_servicio" value={formData.tipo_servicio} onChange={handleInputChange} required>
                <option value="mantenimiento">Mantenimiento General</option>
                <option value="frenos">Frenos y Suspensión</option>
                <option value="motor">Motor</option>
                <option value="electrico">Sistema Eléctrico</option>
                <option value="pintura">Latonería y Pintura</option>
              </select>
          </div>
          <div>
             <label style={{ display: "block", marginBottom: "5px", fontSize: "0.875rem" }}>Descripción del Problema</label>
             <textarea className="form-textarea" name="descripcion_problema" value={formData.descripcion_problema} onChange={handleInputChange} required rows={3}/>
          </div>
          <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px", marginTop: "10px" }}>
            <Button variant="secondary" type="button" onClick={() => setIsModalOpen(false)}>Cancelar</Button>
            <Button variant="primary" type="submit">Crear Trabajo</Button>
          </div>
        </form>
      </Modal>

      <Modal isOpen={isEditModalOpen} onClose={() => setIsEditModalOpen(false)} title="Editar Trabajo">
        <form onSubmit={handleEditSubmit} style={{ display: "flex", flexDirection: "column", gap: "15px" }}>
          <div>
             <label style={{ display: "block", marginBottom: "5px", fontSize: "0.875rem" }}>Tipo de Servicio</label>
             <select className="form-select" name="tipo_servicio" value={editFormData.tipo_servicio} onChange={handleEditInputChange} required>
                <option value="mantenimiento">Mantenimiento General</option>
                <option value="frenos">Frenos y Suspensión</option>
                <option value="motor">Motor</option>
                <option value="electrico">Sistema Eléctrico</option>
                <option value="pintura">Latonería y Pintura</option>
              </select>
          </div>
          <div>
             <label style={{ display: "block", marginBottom: "5px", fontSize: "0.875rem" }}>Descripción del Problema</label>
             <textarea className="form-textarea" name="descripcion_problema" value={editFormData.descripcion_problema} onChange={handleEditInputChange} required rows={3} />
          </div>
          <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px", marginTop: "10px" }}>
            <Button variant="secondary" type="button" onClick={() => setIsEditModalOpen(false)}>Cancelar</Button>
            <Button variant="primary" type="submit">Guardar Cambios</Button>
          </div>
        </form>
      </Modal>

      <Modal isOpen={isAssignModalOpen} onClose={() => setIsAssignModalOpen(false)} title="Asignar Mecánicos">
        <form onSubmit={handleAssignSubmit} style={{ display: "flex", flexDirection: "column", gap: "15px" }}>
          <div>
             <label style={{ display: "block", marginBottom: "5px", fontSize: "0.875rem" }}>Mecánicos del Trabajo</label>
             <div style={{ maxHeight: "200px", overflowY: "auto", border: "1px solid #cbd5e1", borderRadius: "6px", padding: "8px", backgroundColor: "#fff" }}>
               {mecanicos && mecanicos.map(m => (
                 <label key={m.id} style={{ display: "flex", alignItems: "center", padding: "6px 8px", cursor: "pointer", borderRadius: "4px", margin: "2px 0", backgroundColor: assignFormData.mecanicos.includes(m.id) ? "#eff6ff" : "transparent", transition: "background 0.2s" }}>
                   <input
                     type="checkbox"
                     checked={assignFormData.mecanicos.includes(m.id)}
                     onChange={(e) => {
                       let newValues = [...assignFormData.mecanicos];
                       if (e.target.checked) newValues.push(m.id);
                       else newValues = newValues.filter(v => v !== m.id);
                       setAssignFormData(prev => ({ ...prev, mecanicos: newValues }));
                     }}
                     style={{ marginRight: "10px" }}
                   />
                   <span style={{ fontSize: "0.9rem", color: "#334155" }}>
                     {m.first_name} {m.last_name} {m.especialidad ? "(" + m.especialidad + ")" : ""}
                   </span>
                 </label>
               ))}
               {(!mecanicos || mecanicos.length === 0) && <span style={{fontSize: "0.85rem", color: "#94a3b8"}}>No hay mecánicos disponibles</span>}
             </div>
             <small style={{color:"#64748b", marginTop: "6px", display: "block"}}>Selecciona uno o más mecánicos para este trabajo.</small>
          </div>
          <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px", marginTop: "10px" }}>
            <Button variant="secondary" type="button" onClick={() => setIsAssignModalOpen(false)}>Cancelar</Button>
            <Button variant="primary" type="submit">Guardar Asignación</Button>
          </div>
        </form>
      </Modal>

      <Modal isOpen={isDetailModalOpen} onClose={() => setIsDetailModalOpen(false)} title="Detalles del Trabajo">
        {selectedJob && (
          <div style={{ display: "flex", flexDirection: "column", gap: "15px" }}>
            <div>
              <h4 style={{ margin: "0 0 5px 0", color: "#1e293b" }}>Vehículo</h4>
              <p style={{ margin: 0, color: "#475569" }}>{selectedJob.vehiculo} (Placa: {selectedJob.placa})</p>
            </div>
            <div>
              <h4 style={{ margin: "0 0 5px 0", color: "#1e293b" }}>Tipo de Servicio</h4>
              <p style={{ margin: 0, color: "#475569" }}>{selectedJob.problema}</p>
            </div>
            <div>
              <h4 style={{ margin: "0 0 5px 0", color: "#1e293b" }}>Descripción del Problema</h4>
              <p style={{ margin: 0, color: "#475569", backgroundColor: "#f8fafc", padding: "10px", borderRadius: "6px" }}>
                {selectedJob.descripcion_problema || "Sin descripción detallada"}
              </p>
            </div>
            <div>
              <h4 style={{ margin: "0 0 5px 0", color: "#1e293b" }}>Mecánicos Involucrados</h4>
              {selectedJob.mecanicos_completos && selectedJob.mecanicos_completos.length > 0 ? (
                <ul style={{ margin: 0, paddingLeft: "20px", color: "#475569" }}>
                  {selectedJob.mecanicos_completos.map((mec, index) => (
                    <li key={index}>{mec}</li>
                  ))}
                </ul>
              ) : (
                <p style={{ margin: 0, color: "#94a3b8", fontStyle: "italic" }}>Sin mecánicos asignados</p>
              )}
            </div>
            <div style={{ display: "flex", justifyContent: "flex-end", marginTop: "10px" }}>
              <Button variant="secondary" onClick={() => setIsDetailModalOpen(false)}>Cerrar</Button>
            </div>
          </div>
        )}
      </Modal>

    </div>
  );
}
'''

with open(r'c:\Users\nath\Desktop\CarTracker\frontend\src\pages\KanbanPage.jsx', 'w', encoding='utf-8') as f:
    f.write(content)

print("FILE SUCCESSFULLY WRITTEN!")
