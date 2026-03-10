import os
import codecs

content = """import { useState, useEffect } from 'react';
import { useKanbanSocket } from '../hooks/useKanbanSocket';
import KanbanBoard from '../components/KanbanBoard/KanbanBoard';
import Button from '../components/ui/Button';
import Modal from '../components/ui/Modal';
import { Plus } from 'lucide-react';
import { api } from '../services/api';

export default function KanbanPage() {
  const { jobs, isConnected, moveJob, createJob } = useKanbanSocket();
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  const [clients, setClients] = useState([]);
  const [vehiculos, setVehiculos] = useState([]);
  const [mecanicos, setMecanicos] = useState([]);

  const [formData, setFormData] = useState({
    cliente_id: "",
    vehiculo_id: "",
    mecanico_id: "",
    tipo_servicio: "general",
    descripcion_problema: ""
  });

  useEffect(() => {
    const fetchInitialData = async () => {
      try {
        const [clientsData, mecanicosData] = await Promise.all([
           api.get("/users/?rol=due?o"),
           api.get("/users/?rol=mecanico")
        ]);
        setClients(clientsData);
        setMecanicos(mecanicosData);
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
          const v = await api.get(`/vehiculos/?due?o=${formData.cliente_id}`);
          setVehiculos(v);
          if (v.length > 0) {
            setFormData(prev => ({ ...prev, vehiculo_id: v[0].id }));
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

  const handleSave = (e) => {
    e.preventDefault();
    if (!formData.vehiculo_id) {
      alert("Por favor seleccione un veh?culo. Si el due?o no tiene, reg?strelo en la pesta?a Autos.");
      return;
    }
    
    createJob(formData);
    
    setIsModalOpen(false);
    setFormData({
      cliente_id: "", vehiculo_id: "", mecanico_id: "", tipo_servicio: "general", descripcion_problema: ""
    });
  };

  return (
    <div style={{ fontFamily: 'sans-serif', padding: '20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <div>
          <h1 style={{ margin: 0 }}>Taller Mec?nico en Vivo</h1>
          <p style={{ margin: 0, color: '#64748b' }}>
            Estado: {isConnected ? '?? Conectado' : '?? Desconectado'}
          </p>
        </div>
        
        <Button variant="primary" icon={<Plus size={18} />} onClick={() => setIsModalOpen(true)}>
          Ingresar Trabajo
        </Button>
      </div>

      <KanbanBoard jobs={jobs} moveJob={moveJob} />

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Ingresar Nuevo Trabajo a Taller">
        <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
          
          <div>
            <label style={{ display: 'block', marginBottom: '5px', fontSize: '0.875rem' }}>Due?o / Cliente</label>
            <select name="cliente_id" value={formData.cliente_id} onChange={handleInputChange} required style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', boxSizing: 'border-box' }}>
              <option value="">-- Seleccionar Due?o --</option>
              {clients.map(c => (
                 <option key={c.id} value={c.id}>{c.first_name} {c.last_name}</option>
              ))}
            </select>
          </div>

          <div>
            <label style={{ display: 'block', marginBottom: '5px', fontSize: '0.875rem' }}>Veh?culo Guardado</label>
            <select name="vehiculo_id" value={formData.vehiculo_id} onChange={handleInputChange} required style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', boxSizing: 'border-box' }}>
              <option value="">-- Seleccionar Veh?culo --</option>
              {vehiculos.map(v => (
                 <option key={v.id} value={v.id}>{v.marca} {v.modelo} - {v.placa}</option>
              ))}
            </select>
          </div>

          <div>
             <label style={{ display: 'block', marginBottom: '5px', fontSize: '0.875rem' }}>Asignar Mec?nico (Opcional)</label>
              <select name="mecanico_id" value={formData.mecanico_id} onChange={handleInputChange} style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', boxSizing: 'border-box' }}>
                <option value="">-- Sin Asignar --</option>
                {mecanicos.map(m => (
                    <option key={m.id} value={m.id}>{m.first_name} {m.last_name} ({m.especialidad})</option>
                ))}
              </select>
          </div>

          <div>
             <label style={{ display: 'block', marginBottom: '5px', fontSize: '0.875rem' }}>Tipo de Servicio</label>
              <select name="tipo_servicio" value={formData.tipo_servicio} onChange={handleInputChange} required style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', boxSizing: 'border-box' }}>
                <option value="general">Mantenimiento General</option>
                <option value="frenos">Frenos</option>
                <option value="motor">Motor</option>
                <option value="electrico">Sistema El?ctrico</option>
                <option value="suspension">Suspensi?n</option>
              </select>
          </div>

          <div>
             <label style={{ display: 'block', marginBottom: '5px', fontSize: '0.875rem' }}>Descripci?n del Problema</label>
             <textarea name="descripcion_problema" value={formData.descripcion_problema} onChange={handleInputChange} required rows={3} style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', boxSizing: 'border-box' }}/>
          </div>
          
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '10px' }}>
            <Button variant="secondary" type="button" onClick={() => setIsModalOpen(false)}>Cancelar</Button>
            <Button variant="primary" type="submit">Crear Trabajo</Button>
          </div>
        </form>
      </Modal>

    </div>
  );
}
"""

with codecs.open('frontend/src/pages/KanbanPage.jsx', 'w', 'utf-8') as f:
    f.write(content)

