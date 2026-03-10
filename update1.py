import builtins
c1 = ""import React from 'react';
import { DndContext, rectIntersection } from '@dnd-kit/core';
import Column from './Column';

export default function KanbanBoard({ jobs, moveJob, onEditJob }) {
  const handleDragEnd = (event) => {
    const { active, over } = event;
    if (!over) return;
    const jobId = active.id;
    const newStatus = over.id;
    const job = jobs.find(j => j.id === jobId);
    if (job && job.estado !== newStatus) {
      moveJob(jobId, newStatus);
    }
  };

  return (
    <DndContext collisionDetection={rectIntersection} onDragEnd={handleDragEnd}>
      <div style={{ display: 'flex', gap: '20px', marginTop: '20px', overflowX: 'auto', paddingBottom: '20px', minHeight: '60vh' }}>
        <Column title=\"En Fila / Diagnóstico" status=\"fila\" jobs={jobs} onEditJob={onEditJob} />
        <Column title=\"Esperando Repuestos\" status=\"repuestos\" jobs={jobs} onEditJob={onEditJob} />
        <Column title=\"En Reparación\" status=\"reparacion\" jobs={jobs} onEditJob={onEditJob} />
        <Column title=\"Listo para Entrega\" status=\"listo\" jobs={jobs} onEditJob={onEditJob} />
      </div>
    </DndContext>
  );
}
""
with open('frontend/src/components/KanbanBoard/KanbanBoard.jsx', 'w', encoding='utf-8') as f:
    f.write(c1)

