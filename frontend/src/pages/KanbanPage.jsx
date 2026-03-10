import { api } from '../services/api';
import { useState, useEffect } from 'react';
import { useKanbanSocket } from '../hooks/useKanbanSocket';
import KanbanBoard from '../components/KanbanBoard/KanbanBoard';
import Button from '../components/ui/Button';
import Modal from '../components/ui/Modal';
import { Plus, Car, User, Wrench, FileText, CreditCard, Tag, Calendar, Users, Mail, Phone, Hash } from 'lucide-react';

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

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [cliRes, vehRes, mecRes] = await Promise.all([
          api.get('/users/?rol=dueño'),
          api.get('/vehiculos/'),
          api.get('/users/?rol=mecanico')
        ]);
        setClients(cliRes);
        setVehiculos(vehRes);
        setMecanicos(mecRes);
      } catch (err) {
        console.error('Error cargando iniciales', err);
      }
    };
    fetchData();
  }, []);

  const [formData, setFormData] = useState({
    cliente_id: '',
    vehiculo_id: '',
    tipo_servicio: 'Mantenimiento General',
    descripcion_problema: '',
    mecanicos: [] // Solo checkboxes, todos por igual
  });

  const [editFormData, setEditFormData] = useState({
    tipo_servicio: 'Mantenimiento General',
    descripcion_problema: '',
  });

  const [assignFormData, setAssignFormData] = useState({
    mecanicos: []
  });

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleEditInputChange = (e) => {
    const { name, value } = e.target;
    setEditFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleCheckboxChange = (e, formType = 'create') => {
    const value = parseInt(e.target.value, 10);
    const checked = e.target.checked;

    const setter = formType === 'create' ? setFormData : setAssignFormData;
    
    setter((prev) => {
      const isAlreadyIncluded = prev.mecanicos.includes(value);
      let newMecanicos = [...prev.mecanicos];

      if (checked && !isAlreadyIncluded) {
        newMecanicos.push(value);
      } else if (!checked && isAlreadyIncluded) {
        newMecanicos = newMecanicos.filter((m) => m !== value);
      }
      return { ...prev, mecanicos: newMecanicos };
    });
  };

  const filterVehiculosByCliente = (cliente_id) => {
    if (!cliente_id) return [];
    return vehiculos.filter(v => v.dueño === parseInt(cliente_id, 10));
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!formData.vehiculo_id) {
      alert("Por favor seleccione un vehículo. Si el dueño no tiene, regístrelo en la pestaña Autos.");
      return;
    }
    createJob(formData);
    setIsModalOpen(false);
    setFormData({ cliente_id: '', vehiculo_id: '', tipo_servicio: 'Mantenimiento General', descripcion_problema: '', mecanicos: [] });
  };

  const handleCardClick = (job) => {
    setSelectedJob(job);
    setIsDetailModalOpen(true);
  };

  const handleEditJob = (job) => {
    setEditingJobId(job.id);
    setEditFormData({
        tipo_servicio: job.problema,
        descripcion_problema: job.descripcion_problema || '',
    });
    setIsEditModalOpen(true);
  };

  const handleAssignMechanic = (job) => {
    setEditingJobId(job.id);
    setAssignFormData({
        mecanicos: job.mecanicos_completos ? [] : [], // We could try mapping back IDs but for now let's just reset or require re-selection
    });
    setIsAssignModalOpen(true);
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    try {
        await api.patch(`/trabajos/${editingJobId}/`, editFormData);
        setIsEditModalOpen(false);
        // Podrías lanzar una recarga si no confías en el WS
        window.location.reload(); 
    } catch (err) {
        console.error("Error al guardar edición", err);
    }
  };

  const handleSaveAssign = async (e) => {
    e.preventDefault();
    try {
        const mecAsignado = assignFormData.mecanicos.length > 0 ? assignFormData.mecanicos[0] : null;
        const mecAds = assignFormData.mecanicos.length > 1 ? assignFormData.mecanicos.slice(1) : [];

        await api.patch(`/trabajos/${editingJobId}/`, { 
            mecanico_asignado: mecAsignado,
            mecanicos_adicionales: mecAds
        });
        setIsAssignModalOpen(false);
        window.location.reload();
    } catch (err) {
        console.error("Error al asignar", err);
    }
  };

  return (
    <div style={{ padding: '0px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
        <h2 style={{ color: '#1e293b', margin: 0 }}>
          Tablero de Taller
        </h2>
        <Button variant="primary" onClick={() => setIsModalOpen(true)} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Plus size={16} /> Ingresar Trabajo
        </Button>
      </div>

      <KanbanBoard jobs={jobs} moveJob={moveJob} onEditJob={handleEditJob} onAssignMechanic={handleAssignMechanic} onCardClick={handleCardClick} />

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Ingresar Nuevo Trabajo a Taller">
         <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
            {/* Formulario Create */}
            <div>
              <label style={{ display: 'block', marginBottom: '5px', fontSize: '0.875rem' }}>Dueño / Cliente</label>
              <select className="form-select" name="cliente_id" value={formData.cliente_id} onChange={handleInputChange} required>
                <option value="">Seleccionar Dueño</option>
                {clients.map(c => (
                   <option key={c.id} value={c.id}>{c.first_name} {c.last_name}</option>
                ))}
              </select>
            </div>
            {formData.cliente_id && (
              <div>
                <label style={{ display: 'block', marginBottom: '5px', fontSize: '0.875rem' }}>Vehículo</label>
                <select className="form-select" name="vehiculo_id" value={formData.vehiculo_id} onChange={handleInputChange} required>
                  <option value="">Seleccionar Vehículo</option>
                  {filterVehiculosByCliente(formData.cliente_id).map(v => (
                      <option key={v.id} value={v.id}>{v.marca} {v.modelo} - {v.placa}</option>
                  ))}
                </select>
                {filterVehiculosByCliente(formData.cliente_id).length === 0 && (
                     <p style={{ color: '#ef4444', fontSize: '0.8rem', marginTop: '5px' }}>Este cliente no tiene vehículos. Regístralo primero en Autos.</p>
                )}
              </div>
            )}
            <div>
               <label style={{ display: 'block', marginBottom: '5px', fontSize: '0.875rem' }}>Servicio</label>
               <select className="form-select" name="tipo_servicio" value={formData.tipo_servicio} onChange={handleInputChange}>
                  <option value="Mantenimiento General">Mantenimiento General</option>
                  <option value="Servicio de Frenos">Servicio de Frenos</option>
                  <option value="Suspensión">Suspensión</option>
                  <option value="Diagnóstico de Motor">Diagnóstico de Motor</option>
                  <option value="Revisión Eléctrica">Revisión Eléctrica</option>
                  <option value="Cambio de Aceite">Cambio de Aceite</option>
                  <option value="Otros">Otros</option>
               </select>
            </div>
            <div>
                <label style={{ display: 'block', marginBottom: '5px', fontSize: '0.875rem' }}>Descripción del problema</label>
                <textarea className="form-textarea" name="descripcion_problema" value={formData.descripcion_problema} onChange={handleInputChange} rows={3} placeholder="Detalles de la falla..."></textarea>
            </div>

            <div>
              <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.875rem', fontWeight: 'bold' }}>Mecánicos Involucrados</label>
              <div style={{ maxHeight: '150px', overflowY: 'auto', border: '1px solid #cbd5e1', borderRadius: '8px', padding: '10px' }}>
                {mecanicos.map(m => (
                    <div key={m.id} style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '5px', cursor: 'pointer' }}>
                        <input
                            type="checkbox"
                            value={m.id}
                            checked={formData.mecanicos.includes(m.id)}
                            onChange={(e) => handleCheckboxChange(e, 'create')}
                        />
                        {m.first_name} {m.last_name}
                    </div>
                ))}
              </div>
              <p style={{ fontSize: '0.8rem', color: '#64748b', marginTop: '4px' }}>Selecciona uno o varios mecánicos.</p>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '10px' }}>
              <Button variant="secondary" type="button" onClick={() => setIsModalOpen(false)}>Cancelar</Button>
              <Button variant="primary" type="submit">Guardar</Button>
            </div>
         </form>
      </Modal>

      {/* Modal solo para EDITAR (tipo servicio y descripcion) */}
      <Modal isOpen={isEditModalOpen} onClose={() => setIsEditModalOpen(false)} title="Editar Trabajo">
        <form onSubmit={handleSaveEdit} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
          <div>
             <label style={{ display: 'block', marginBottom: '5px', fontSize: '0.875rem' }}>Servicio</label>
             <select className="form-select" name="tipo_servicio" value={editFormData.tipo_servicio} onChange={handleEditInputChange}>
                <option value="Mantenimiento General">Mantenimiento General</option>
                <option value="Servicio de Frenos">Servicio de Frenos</option>
                <option value="Suspensión">Suspensión</option>
                <option value="Diagnóstico de Motor">Diagnóstico de Motor</option>
                <option value="Revisión Eléctrica">Revisión Eléctrica</option>
                <option value="Cambio de Aceite">Cambio de Aceite</option>
                <option value="Otros">Otros</option>
             </select>
          </div>
          <div>
              <label style={{ display: 'block', marginBottom: '5px', fontSize: '0.875rem' }}>Descripción del problema</label>
              <textarea className="form-textarea" name="descripcion_problema" value={editFormData.descripcion_problema} onChange={handleEditInputChange} rows={3}></textarea>
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '10px' }}>
            <Button variant="secondary" type="button" onClick={() => setIsEditModalOpen(false)}>Cancelar</Button>
            <Button variant="primary" type="submit">Guardar Cambios</Button>
          </div>
        </form>
      </Modal>

      {/* Modal solo para ASIGNAR / REASIGNAR MECÁNICOS */}
      <Modal isOpen={isAssignModalOpen} onClose={() => setIsAssignModalOpen(false)} title="Asignar Mecánicos al Trabajo">
        <form onSubmit={handleSaveAssign} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
          <div>
            <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.875rem', fontWeight: 'bold' }}>Mecánicos Involucrados</label>
            <div style={{ maxHeight: '200px', overflowY: 'auto', border: '1px solid #cbd5e1', borderRadius: '8px', padding: '10px' }}>
              {mecanicos.map(m => (
                  <label key={m.id} style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '5px', cursor: 'pointer' }}>
                      <input
                          type="checkbox"
                          value={m.id}
                          checked={assignFormData.mecanicos.includes(m.id)}
                          onChange={(e) => handleCheckboxChange(e, 'assign')}
                      />
                      {m.first_name} {m.last_name}
                  </label>
              ))}
            </div>
            <p style={{ fontSize: '0.8rem', color: '#64748b', marginTop: '4px' }}>Esta acción reemplazará a los mecánicos anteriores.</p>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '10px' }}>
            <Button variant="secondary" type="button" onClick={() => setIsAssignModalOpen(false)}>Cancelar</Button>
            <Button variant="primary" type="submit">Guardar Asignación</Button>
          </div>
        </form>
      </Modal>

      {/* Detailed View Modal */}
      <Modal isOpen={isDetailModalOpen} onClose={() => setIsDetailModalOpen(false)} title="Detalles del Trabajo" maxWidth="650px">
        {selectedJob && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', color: '#334155' }}>

            {/* Header info badge */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
               <span style={{ backgroundColor: '#eff6ff', color: '#2563eb', padding: '6px 12px', borderRadius: '20px', fontSize: '0.85rem', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Hash size={14} /> Orden #{selectedJob.id} 
               </span>
               <span style={{ backgroundColor: '#f1f5f9', color: '#475569', padding: '6px 12px', borderRadius: '20px', fontSize: '0.85rem', fontWeight: '600' }}>
                 Estado: {selectedJob.estado}
               </span>
            </div>

            {/* Vehiculo y Cliente Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', backgroundColor: '#f8fafc', padding: '16px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
               {/* Vehiculo */}
               <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                 <h4 style={{ margin: '0 0 4px 0', color: '#0f172a', display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.95rem' }}><Car size={16} color="#3b82f6"/> Vehículo</h4>
                 <div style={{ fontSize: '0.85rem', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <span style={{display: 'flex', alignItems: 'center', gap: '6px'}}><Tag size={13} color="#64748b"/> <strong>Marca/Modelo:</strong> {selectedJob.marca || "N/A"} {selectedJob.modelo || "N/A"}</span>
                    <span style={{display: 'flex', alignItems: 'center', gap: '6px'}}><CreditCard size={13} color="#64748b"/> <strong>Placa:</strong> {selectedJob.placa}</span>
                    <span style={{display: 'flex', alignItems: 'center', gap: '6px'}}><Calendar size={13} color="#64748b"/> <strong>Año:</strong> {selectedJob.ano || "N/A"}</span>
                 </div>
               </div>
               
               {/* Dueño */}
               <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                 <h4 style={{ margin: '0 0 4px 0', color: '#0f172a', display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.95rem' }}><User size={16} color="#10b981"/> Dueño</h4>
                 <div style={{ fontSize: '0.85rem', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <span style={{display: 'flex', alignItems: 'center', gap: '6px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'}}><User size={13} color="#64748b"/> <strong>Nombre:</strong> {selectedJob.cliente_nombre || "N/A"}</span>
                    <span style={{display: 'flex', alignItems: 'center', gap: '6px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'}}><Phone size={13} color="#64748b"/> <strong>Tel:</strong> {selectedJob.cliente_telefono || "N/A"}</span>
                    <span style={{display: 'flex', alignItems: 'center', gap: '6px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'}}><Mail size={13} color="#64748b"/> <strong>Correo:</strong> {selectedJob.cliente_correo || "N/A"}</span>
                 </div>
               </div>
            </div>

            {/* Servicio Requerido */}
            <div>
              <h4 style={{ margin: '0 0 8px 0', color: '#0f172a', display: 'flex', alignItems: 'center', gap: '6px' }}><Wrench size={18} color="#d97706" /> Tipo de Servicio</h4>
              <p style={{ margin: 0, fontSize: '0.9rem', backgroundColor: '#fffbeb', color: '#b45309', padding: '10px 14px', borderRadius: '8px', border: '1px solid #fde68a', fontWeight: '500' }}>
                 {selectedJob.problema}
              </p>
            </div>

            {/* Descripcion */}
            <div>
              <h4 style={{ margin: '0 0 8px 0', color: '#0f172a', display: 'flex', alignItems: 'center', gap: '6px' }}><FileText size={18} color="#8b5cf6" /> Descripción del Problema</h4>
              <p style={{ margin: 0, fontSize: '0.9rem', color: '#334155', backgroundColor: '#f5f3ff', padding: '14px', borderRadius: '8px', border: '1px solid #ede9fe', minHeight: '60px', whiteSpace: 'pre-wrap' }}>
                {selectedJob.descripcion_problema || "Ninguna descripción detallada proporcionada..."}
              </p>
            </div>

            {/* Mecánicos */}
            <div>
              <h4 style={{ margin: '0 0 10px 0', color: '#0f172a', display: 'flex', alignItems: 'center', gap: '6px' }}><Users size={18} color="#64748b" /> Mecánicos Asignados</h4>
              {selectedJob.mecanicos_completos && selectedJob.mecanicos_completos.length > 0 ? (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                  {selectedJob.mecanicos_completos.map((mec, index) => (
                    <span key={index} style={{ backgroundColor: '#f1f5f9', color: '#0f172a', padding: '6px 14px', borderRadius: '20px', fontSize: '0.85rem', fontWeight: '500', border: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <div style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: '#10b981' }}></div>
                      {mec}
                    </span>
                  ))}
                </div>
              ) : (
                <div style={{ backgroundColor: '#f8fafc', padding: '12px', borderRadius: '8px', color: '#94a3b8', fontSize: '0.85rem', fontStyle: 'italic', textAlign: 'center', border: '1px dashed #cbd5e1' }}>
                   Sin mecánicos asignados al momento.
                </div>
              )}
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '10px', paddingTop: '16px', borderTop: '1px solid #e2e8f0' }}>
              <Button variant="secondary" onClick={() => setIsDetailModalOpen(false)} style={{ minWidth: '120px' }}>Cerrar</Button>
            </div>

          </div>
        )}
      </Modal>

    </div>
  );
}
