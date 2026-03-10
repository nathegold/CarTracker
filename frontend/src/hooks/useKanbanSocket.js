import { useState, useEffect, useCallback } from 'react';
import useWebSocket, { ReadyState } from 'react-use-websocket';

const WS_URL = 'ws://127.0.0.1:8000/ws/taller/';

export const useKanbanSocket = () => {
  const [jobs, setJobs] = useState([]);

  const { sendJsonMessage, lastJsonMessage, readyState } = useWebSocket(WS_URL, {
    onOpen: () => sendJsonMessage({ action: 'get_all' }),
    shouldReconnect: () => true,
  });

  useEffect(() => {
    if (lastJsonMessage !== null) {
      const { action, data, job_id, new_status, job_data } = lastJsonMessage;

      switch (action) {
        case 'load_all':
          setJobs(data);
          break;
        case 'status_updated':
          setJobs((prev) => prev.map(job => job.id === job_id ? { ...job, estado: new_status } : job));
          break;
        case 'job_created':
          setJobs((prev) => [...prev, job_data]);
          break;
        default:
          console.warn('Acción no manejada:', action);
      }
    }
  }, [lastJsonMessage]);

  const moveJob = useCallback((job_id, new_status) => {
    sendJsonMessage({ action: 'update_status', job_id, new_status });
  }, [sendJsonMessage]);

  const createJob = useCallback((jobData) => {
    sendJsonMessage({ action: 'create_job', data: jobData });
  }, [sendJsonMessage]);

  return {
    jobs,
    readyState,
    moveJob,
    createJob,
    isConnected: readyState === ReadyState.OPEN
  };
};