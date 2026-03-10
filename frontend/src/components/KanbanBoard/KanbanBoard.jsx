import React, { useState, useEffect } from 'react';
import { 
  DndContext, 
  pointerWithin, 
  DragOverlay, 
  defaultDropAnimationSideEffects,
  useSensor,
  useSensors,
  PointerSensor
} from '@dnd-kit/core';
import Column from './Column';
import Card from './Card';

export default function KanbanBoard({ jobs, moveJob, onEditJob, onAssignMechanic, onCardClick }) {
  const [activeId, setActiveId] = useState(null);
  const [localJobs, setLocalJobs] = useState(jobs);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 5,
      },
    })
  );

  useEffect(() => {
    if (!activeId) {
      setLocalJobs(jobs);
    }
  }, [jobs, activeId]);

  const handleDragStart = (event) => {
    setActiveId(event.active.id);
  };

  const handleDragOver = (event) => {
    const { active, over } = event;
    if (!over) return;

    const activeId = active.id;
    const overId = over.id;

    if (activeId === overId) return;

    setLocalJobs((prev) => {
      const activeItem = prev.find(j => j.id === activeId);
      const overItem = prev.find(j => j.id === overId);
      
      if (!activeItem) return prev;

      let newStatus = overItem ? overItem.estado : overId;

      if (activeItem.estado !== newStatus) {
        return prev.map(j => 
          j.id === activeId ? { ...j, estado: newStatus } : j
        );
      }
      return prev;
    });
  };

  const handleDragEnd = (event) => {
    setActiveId(null);
    const { active, over } = event;
    if (!over) return;
    
    const jobId = active.id;
    let newStatus = over.id;
    
    const overJob = localJobs.find(j => j.id === newStatus);
    if (overJob) {
      newStatus = overJob.estado;
    }
    
    const originalJob = jobs.find(j => j.id === jobId);
    if (originalJob && originalJob.estado !== newStatus) {
      moveJob(jobId, newStatus);
    }
  };

  const activeJob = localJobs.find(j => j.id === activeId);

  const dropAnimation = {
    sideEffects: defaultDropAnimationSideEffects({
      styles: {
        active: {
          opacity: '0.4',
        },
      },
    }),
  };

  return (
    <DndContext sensors={sensors} collisionDetection={pointerWithin} onDragStart={handleDragStart} onDragOver={handleDragOver} onDragEnd={handleDragEnd}>
      <div style={{ display: 'flex', gap: '20px', marginTop: '20px', overflowX: 'auto', paddingBottom: '20px', minHeight: '60vh' }}>
        <Column title="En Fila" status="fila" jobs={localJobs} onEditJob={onEditJob} onAssignMechanic={onAssignMechanic} onCardClick={onCardClick} />
        <Column title="Esperando Repuestos" status="repuestos" jobs={localJobs} onEditJob={onEditJob} onAssignMechanic={onAssignMechanic} onCardClick={onCardClick} />
        <Column title="En Reparación" status="reparacion" jobs={localJobs} onEditJob={onEditJob} onAssignMechanic={onAssignMechanic} onCardClick={onCardClick} />
        <Column title="Listo para Entrega" status="listo" jobs={localJobs} onEditJob={onEditJob} onAssignMechanic={onAssignMechanic} onCardClick={onCardClick} />
      </div>
      <DragOverlay dropAnimation={dropAnimation}>
        {activeJob ? <Card job={activeJob} onEditJob={onEditJob} onAssignMechanic={onAssignMechanic} onCardClick={onCardClick} isOverlay={true} /> : null}
      </DragOverlay>
    </DndContext>
  );
}
