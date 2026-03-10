import React from 'react';
import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import Card from './Card';

export default function Column({ title, status, jobs, onEditJob, onAssignMechanic, onCardClick }) {
  const { setNodeRef } = useDroppable({ id: status });
  const columnJobs = jobs.filter((job) => job.estado === status);

  return (
    <div ref={setNodeRef} style={{ flex: 1, minWidth: '300px', backgroundColor: '#f1f5f9', padding: '15px', borderRadius: '12px', border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', color: '#0f172a' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px', borderBottom: '1px solid #e2e8f0', paddingBottom: '10px' }}>
        <h3 style={{ margin: 0, fontSize: '1rem', display: 'flex', alignItems: 'center', gap: '10px', color: '#1e293b', fontWeight: 'bold' }}>
           <div style={{ width: '6px', height: '22px', backgroundColor: '#3b82f6', borderRadius: '4px' }}></div>
           {title}
        </h3>
      </div>
      <div style={{ flex: 1, overflowY: 'auto' }}>
        <SortableContext items={columnJobs.map(j => j.id)} strategy={verticalListSortingStrategy}>
          {columnJobs.map((job) => (
            <Card key={job.id} job={job} onEditJob={onEditJob} onAssignMechanic={onAssignMechanic} onCardClick={onCardClick} />
          ))}
        </SortableContext>
        {columnJobs.length === 0 && <p style={{ textAlign: 'center', color: '#999', fontStyle: 'italic' }}>Sin vehículos</p>}
      </div>
    </div>
  );
}
