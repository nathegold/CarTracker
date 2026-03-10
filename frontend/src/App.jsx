import { BrowserRouter, Routes, Route } from 'react-router-dom';
import AppLayout from './layouts/AppLayout';
import KanbanPage from './pages/KanbanPage';
import ClientsPage from './pages/ClientsPage';
import MechanicsPage from './pages/MechanicsPage';
import UsersPage from './pages/UsersPage';
import CarsPage from './pages/CarsPage';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<AppLayout />}>
          <Route index element={<KanbanPage />} />
          <Route path="clientes" element={<ClientsPage />} />
          <Route path="mecanicos" element={<MechanicsPage />} />
          <Route path="usuarios" element={<UsersPage />} />
          <Route path="autos" element={<CarsPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;