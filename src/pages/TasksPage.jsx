import { useEffect, useMemo, useState } from 'react';
import { CalendarDays, Plus, Search, SlidersHorizontal, Trash2 } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { useSearchParams } from 'react-router-dom';
import { addTask, deleteTask, updateTask } from '../features/workspace/workspaceSlice.js';
import Avatar from '../components/Avatar.jsx';
import TaskForm from '../components/TaskForm.jsx';

export default function TasksPage() {
  const dispatch = useDispatch();
  const { tasks, projects, members } = useSelector((state) => state.workspace);
  const [searchParams, setSearchParams] = useSearchParams();
  const [query, setQuery] = useState('');
  const [projectFilter, setProjectFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  useEffect(() => {
    if (searchParams.get('new') === '1') {
      setFormOpen(true);
      setSearchParams({}, { replace: true });
    }
  }, [searchParams, setSearchParams]);
  const filtered = useMemo(() => tasks.filter((task) => {
    const project = projects.find((item) => item.id === task.projectId);
    return `${task.title} ${task.description} ${project?.name || ''}`.toLowerCase().includes(query.toLowerCase()) &&
      (projectFilter === 'all' || task.projectId === projectFilter) &&
      (statusFilter === 'all' || task.status === statusFilter) &&
      (priorityFilter === 'all' || task.priority === priorityFilter);
  }), [tasks, projects, query, projectFilter, statusFilter, priorityFilter]);
  const save = (task) => { editing ? dispatch(updateTask({ ...task, id: editing.id })) : dispatch(addTask(task)); setEditing(null); setFormOpen(false); };
  const remove = (task) => { if (window.confirm(`Supprimer la tâche « ${task.title} » ?`)) dispatch(deleteTask(task.id)); };

  return (
    <div className="content-page">
      <div className="page-title-row"><div><span className="section-kicker">PLANIFIEZ ET AVANCEZ</span><h1>Toutes les tâches</h1><p>Retrouvez et gérez les tâches de tous vos projets.</p></div><button className="button button-primary" onClick={() => setFormOpen(true)}><Plus size={17} /> Nouvelle tâche</button></div>
      <div className="task-list-toolbar">
        <label className="list-search"><Search size={16} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Rechercher une tâche..." aria-label="Rechercher une tâche" /></label>
        <div className="filter-selects"><SlidersHorizontal size={16} /><select aria-label="Filtrer par projet" value={projectFilter} onChange={(event) => setProjectFilter(event.target.value)}><option value="all">Tous les projets</option>{projects.map((project) => <option key={project.id} value={project.id}>{project.name}</option>)}</select><select aria-label="Filtrer par statut" value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}><option value="all">Tous les statuts</option><option value="todo">À faire</option><option value="in_progress">En cours</option><option value="done">Terminé</option></select><select aria-label="Filtrer par priorité" value={priorityFilter} onChange={(event) => setPriorityFilter(event.target.value)}><option value="all">Toutes les priorités</option><option value="high">Haute</option><option value="medium">Moyenne</option><option value="low">Basse</option></select></div>
      </div>
      <div className="task-results-count">{filtered.length} tâche{filtered.length === 1 ? '' : 's'} affichée{filtered.length === 1 ? '' : 's'}</div>
      <div className="tasks-table-wrap"><table className="tasks-table"><thead><tr><th>TÂCHE</th><th>PROJET</th><th>RESPONSABLE</th><th>PRIORITÉ</th><th>ÉCHÉANCE</th><th>STATUT</th><th></th></tr></thead><tbody>
        {filtered.map((task) => {
          const project = projects.find((item) => item.id === task.projectId);
          const member = members.find((item) => item.id === task.assigneeId);
          return <tr key={task.id}><td><button className="table-task-title" onClick={() => setEditing(task)}>{task.title}</button>{task.description && <small className="table-task-description">{task.description}</small>}</td><td><span className="table-project"><i style={{ backgroundColor: project?.color }} />{project?.name || 'Projet supprimé'}</span></td><td><span className="table-member"><Avatar member={member} size="tiny" />{member?.name || 'Non attribué'}</span></td><td><span className={`priority-pill priority-${task.priority}`}><i />{{ high: 'Haute', medium: 'Moyenne', low: 'Basse' }[task.priority]}</span></td><td><span className={`table-date ${task.status !== 'done' && task.dueDate < new Date().toISOString().slice(0, 10) ? 'due-overdue' : ''}`}><CalendarDays size={14} />{new Date(`${task.dueDate}T12:00:00`).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })}</span></td><td><select className={`status-select status-${task.status}`} aria-label={`Statut de ${task.title}`} value={task.status} onChange={(event) => dispatch(updateTask({ id: task.id, status: event.target.value }))}><option value="todo">À faire</option><option value="in_progress">En cours</option><option value="done">Terminé</option></select></td><td><div className="table-actions"><button className="table-edit-button" aria-label={`Modifier ${task.title}`} onClick={() => setEditing(task)}>···</button><button className="table-delete-button" aria-label={`Supprimer ${task.title}`} onClick={() => { if (window.confirm(`Supprimer la tâche « ${task.title} » ?`)) dispatch(deleteTask(task.id)); }}><Trash2 size={14} /></button></div></td></tr>;
        })}
      </tbody></table>
      {!filtered.length && <div className="no-results table-no-results"><span>⌕</span><h3>Aucune tâche trouvée</h3><p>Essayez d'ajuster votre recherche ou vos filtres.</p><button className="text-link" onClick={() => { setQuery(''); setProjectFilter('all'); setStatusFilter('all'); setPriorityFilter('all'); }}>Réinitialiser les filtres</button></div>}
      </div>
      {(formOpen || editing) && <TaskForm task={editing} onClose={() => { setFormOpen(false); setEditing(null); }} onSave={save} />}
    </div>
  );
}
