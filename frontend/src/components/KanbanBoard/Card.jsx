import React, { useState } from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { MoreVertical, User, Car, Tag, Calendar, Mail, Wrench, UserPlus, CreditCard, Phone, Users, CheckCircle } from 'lucide-react';

export function CardUI({ job, onEditJob, onAssignMechanic, onCardClick, isOverlay, isDragging, attributes, listeners, setNodeRef, style }) {
  const [showMenu, setShowMenu] = useState(false);

  const combinedStyle = {
    ...style,
    backgroundColor: '#ffffff', // Fondo claro
    padding: '16px',
    marginBottom: '16px',
    borderRadius: '12px',
    boxShadow: isOverlay ? '0 12px 24px rgba(0,0,0,0.15)' : '0 2px 4px rgba(0,0,0,0.05)',
    border: '1px solid #e2e8f0', // Borde sutil
    position: 'relative',
    cursor: isOverlay ? 'grabbing' : 'grab',
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
    opacity: isDragging && !isOverlay ? 0.4 : 1,
    zIndex: isOverlay ? 999 : 1,
    fontFamily: '"Inter", sans-serif',
    color: '#0f172a', // Texto principal oscuro
  };

  if (isDragging && !isOverlay) {
    return (
      <div ref={setNodeRef} style={{ ...combinedStyle, opacity: 0.3, border: '2px dashed #94a3b8', backgroundColor: 'transparent' }}>
        <div style={{ visibility: 'hidden' }}>Placeholder</div>
      </div>
    );
  }

  const handleCardClick = (e) => {
    if (!isDragging && !isOverlay && onCardClick) {
      onCardClick(job);
    }
  };

  const mechanics = job.mecanicos_completos && job.mecanicos_completos.length > 0 ? job.mecanicos_completos : ['Sin asignar'];
  const firstMechanic = mechanics[0];
  const extraMechanics = mechanics.length - 1;

  return (
    <div ref={setNodeRef} style={combinedStyle} {...attributes} {...listeners} onClick={handleCardClick}>
      
      {/* Barra Superior */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ backgroundColor: '#2563eb', color: 'white', fontWeight: 'bold', width: '28px', height: '28px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.85rem' }}>
          {job.id}
        </div>

        <div style={{ position: 'relative' }}>
          <button 
            onPointerDown={(e) => e.stopPropagation()} 
            onClick={(e) => { e.stopPropagation(); setShowMenu(!showMenu); }}
            style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '50%', color: '#64748b', cursor: 'pointer', padding: '4px', display: 'flex' }}>
            <MoreVertical size={16} />
          </button>
          
          {showMenu && (
            <div style={{ position: 'absolute', right: 0, top: '30px', backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '6px', padding: '4px', zIndex: 10, display: 'flex', flexDirection: 'column', gap: '4px', boxShadow: '0 4px 6px rgba(0,0,0,0.1)', minWidth: '120px' }}>
               <button onPointerDown={(e) => e.stopPropagation()} onClick={(e) => { e.stopPropagation(); setShowMenu(false); onEditJob(job); }} style={{ background: 'transparent', border: 'none', color: '#334155', padding: '8px 12px', textAlign: 'left', cursor: 'pointer', borderRadius: '4px', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.85rem' }}><Wrench size={14}/> Editar</button>
               <button onPointerDown={(e) => e.stopPropagation()} onClick={(e) => { e.stopPropagation(); setShowMenu(false); onAssignMechanic(job); }} style={{ background: 'transparent', border: 'none', color: '#334155', padding: '8px 12px', textAlign: 'left', cursor: 'pointer', borderRadius: '4px', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.85rem' }}><UserPlus size={14}/> Mecánicos</button>
            </div>
          )}
        </div>
      </div>

      {/* Contenedor 1: Información del Vehículo */}
      <div style={{ backgroundColor: '#f8fafc', borderRadius: '10px', border: '1px solid #e2e8f0', padding: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.85rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><CreditCard size={14} color="#0284c7" /> <strong style={{ color: '#64748b' }}>Placa: <span style={{ color: '#0f172a', fontWeight: '500' }}>{job.placa}</span></strong></div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><Tag size={14} color="#d97706" /> <strong style={{ color: '#64748b' }}>Marca: <span style={{ color: '#0f172a', fontWeight: '500' }}>{job.marca || "N/A"}</span></strong></div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><Car size={14} color="#0284c7" /> <strong style={{ color: '#64748b' }}>Modelo: <span style={{ color: '#0f172a', fontWeight: '500' }}>{job.modelo || (job.vehiculo ? job.vehiculo.split(' ')[1] : "N/A") }</span></strong></div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><Calendar size={14} color="#059669" /> <strong style={{ color: '#64748b' }}>Año: <span style={{ color: '#0f172a', fontWeight: '500' }}>{job.ano || "N/A"}</span></strong></div>
        </div>
      </div>

      {/* Contenedor 2: Información del Dueño */}
      <div style={{ backgroundColor: '#f8fafc', borderRadius: '10px', border: '1px solid #e2e8f0', padding: '12px', display: 'flex', alignItems: 'center', gap: '16px' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.8rem', width: '100%', overflow: 'hidden' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><User size={14} color="#64748b" /> <strong style={{ color: '#64748b', whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden' }}>Cliente: <span style={{ color: '#0f172a', fontWeight: '500' }}>{job.cliente_nombre || "Desconocido"}</span></strong></div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><Mail size={14} color="#0284c7" /> <strong style={{ color: '#64748b', whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden' }}>Correo: <span style={{ color: '#0f172a', fontWeight: '500' }}>{job.cliente_correo || "N/A"}</span></strong></div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><Phone size={14} color="#059669" /> <strong style={{ color: '#64748b', whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden' }}>Tel: <span style={{ color: '#0f172a', fontWeight: '500' }}>{job.cliente_telefono || "N/A"}</span></strong></div>
        </div>
      </div>

      {/* Sección Mecánicos y Estado */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '4px', borderTop: '1px solid #e2e8f0', marginTop: '4px', paddingTop: '12px' }}>
         <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.85rem' }}>
            <div style={{ backgroundColor: '#e2e8f0', borderRadius: '50%', padding: '6px', color: '#475569' }}>
               <Users size={14} />
            </div>
            <strong style={{ color: '#334155' }}>
              {firstMechanic} 
              {extraMechanics > 0 && <span style={{ color: '#2563eb', marginLeft: '4px' }}>+{extraMechanics}</span>}
            </strong>
         </div>
         {job.estado === 'listo' && (
           <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.85rem', color: '#16a34a', fontWeight: '500' }}>
              <CheckCircle size={14} />
              <span>Terminado</span>
           </div>
         )}
      </div>

    </div>
  );
}

export default function Card({ job, onEditJob, onAssignMechanic, onCardClick, isOverlay }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: job?.id || "dummy" });

  if (isOverlay) {
    const style = { cursor: 'grabbing' };
    return <CardUI job={job} onEditJob={onEditJob} onAssignMechanic={onAssignMechanic} onCardClick={onCardClick} isOverlay={true} isDragging={false} style={style} />;
  }

  const style = {
    transform: CSS.Translate.toString(transform),
    transition: transition || 'transform 200ms cubic-bezier(0.2, 0, 0, 1), box-shadow 200ms ease, border-color 200ms ease',
  };

  return (
    <CardUI
      job={job}
      onEditJob={onEditJob}
      onAssignMechanic={onAssignMechanic}
      onCardClick={onCardClick}
      isOverlay={false}
      isDragging={isDragging}
      attributes={attributes}
      listeners={listeners}
      setNodeRef={setNodeRef}
      style={style}
    />
  );
}
