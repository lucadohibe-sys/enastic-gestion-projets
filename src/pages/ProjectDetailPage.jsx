import { useState } from 'react';
import { ArrowLeft, CalendarDays, Plus } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { addTask, deleteTask, moveTask, updateTask } from '../features/workspace/workspaceSlice.js';
import { getProjectProgress, formatDate } from '../utils/metrics.js';
import ProgressBar from '../components/ProgressBar.jsx';
import TaskCard from '../components/TaskCard.jsx';
import TaskForm from '../components/TaskForm.jsx';

export default function ProjectDetailPage() {
  const { projectId } = useParams();
  const dispatch = useDispatch();
  const { projects, tasks, members } = useSelector((state) => state.workspace);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const project = projects.find((item) => item.id === projectId);
  if (!project) return <div className="content-page"><Link to="/projects" className="text-link"><ArrowLeft size={15} /> Retour aux projets</Link><div className="no-results"><h3>Projet introuvable</h3><p>Ce projet a peut-être été supprimé.</p></div></div>;
  const projectTasks = tasks.filter((task) => task.projectId === project.id);
  const progress = getProjectProgress(tasks, project.id);
  const save = (task) => { editing ? dispatch(updateTask({ ...task, id: editing.id })) : dispatch(addTask(task)); setEditing(null); setFormOpen(false); };
  return <div className="content-page">
    <Link to="/projects" className="back-link"><ArrowLeft size={15} /> Tous les projets</Link>
    <div className="detail-project-heading"><span className="detail-project-symbol" style={{ backgroundColor: `${project.color}20`, color: project.color }}>◈</span><div><span className="section-kicker">PROJET</span><h1>{project.name}</h1><p>{project.description}</p></div><button className="button button-primary" onClick={() => setFormOpen(true)}><Plus size={17} /> Ajouter une tâche</button></div>
    <div className="detail-stats panel"><div><span>Progression globale</span><strong>{progress}%</strong><ProgressBar value={progress} /></div><div><span>Tâches</span><strong>{projectTasks.length}</strong><small>{projectTasks.filter((task) => task.status === 'done').length} terminées</small></div><div><span>Échéance du projet</span><strong className="detail-due"><CalendarDays size={17} />{formatDate(project.dueDate)}</strong><small>{projectTasks.filter((task) => task.status !== 'done').length} tâches restantes</small></div></div>
    <div className="detail-task-heading"><div><span className="section-kicker">SUIVI DU TRAVAIL</span><h2>Tâches du projet <span>{projectTasks.length}</span></h2></div><Link to="/board" className="text-link">Ouvrir le Kanban <ArrowLeft className="link-arrow-flip" size={15} /></Link></div>
    <div className="detail-task-grid">{projectTasks.map((task) => <TaskCard key={task.id} task={task} member={members.find((item) => item.id === task.assigneeId)} onEdit={() => setEditing(task)} onDelete={() => window.confirm(`Supprimer la tâche « ${task.title} » ?`) && dispatch(deleteTask(task.id))} onMove={(id, status) => dispatch(moveTask({ id, status }))} />)}{!projectTasks.length && <div className="empty-state">Ajoutez une tâche pour commencer ce projet.</div>}</div>
    {(formOpen || editing) && <TaskForm task={editing} initialProjectId={project.id} onClose={() => { setFormOpen(false); setEditing(null); }} onSave={save} />}
  </div>;
}
