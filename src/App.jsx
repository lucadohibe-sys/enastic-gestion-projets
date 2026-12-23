import { useEffect } from 'react';
import { Navigate, Route, Routes, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { AlertCircle, RefreshCw } from 'lucide-react';
import { loadWorkspace } from './features/workspace/workspaceSlice.js';
import WorkspaceLayout from './components/WorkspaceLayout.jsx';
import DashboardPage from './pages/DashboardPage.jsx';
import ProjectsPage from './pages/ProjectsPage.jsx';
import TasksPage from './pages/TasksPage.jsx';
import BoardPage from './pages/BoardPage.jsx';
import ProjectDetailPage from './pages/ProjectDetailPage.jsx';

export default function App() {
  const dispatch = useDispatch();
  const { status, error } = useSelector((state) => state.workspace);
  const navigate = useNavigate();
  useEffect(() => { dispatch(loadWorkspace()); }, [dispatch]);

  if (status === 'idle' || status === 'loading') return <div className="loading-screen"><span className="loading-mark">e</span><div className="loading-line" /><p>Préparation de votre espace...</p></div>;
  if (status === 'error') return <div className="loading-screen error-screen"><span className="error-icon"><AlertCircle size={23} /></span><h1>Impossible de charger votre espace</h1><p>{error}</p><button className="button button-primary" onClick={() => dispatch(loadWorkspace())}><RefreshCw size={16} /> Réessayer</button></div>;

  return <Routes><Route element={<WorkspaceLayout onNewTask={() => navigate('/tasks?new=1')} />}><Route index element={<DashboardPage />} /><Route path="/projects" element={<ProjectsPage />} /><Route path="/projects/:projectId" element={<ProjectDetailPage />} /><Route path="/tasks" element={<TasksPage />} /><Route path="/board" element={<BoardPage />} /><Route path="*" element={<Navigate to="/" replace />} /></Route></Routes>;
}
