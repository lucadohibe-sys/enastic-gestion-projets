import { useState } from 'react';
import { Plus } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { addTask, deleteTask, moveTask, updateTask } from '../features/workspace/workspaceSlice.js';
import TaskCard from '../components/TaskCard.jsx';
import TaskForm from '../components/TaskForm.jsx';

const columns = [
  { id: 'todo', title: 'À faire', color: '#a1a5b3' },
  { id: 'in_progress', title: 'En cours', color: '#e9a23b' },
  { id: 'done', title: 'Terminé', color: '#36a58a' },
];

export default function BoardPage() {
  const dispatch = useDispatch();
  const { tasks, projects, members } = useSelector((state) => state.workspace);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [activeProject, setActiveProject] = useState('all');
  const [draggingId, setDraggingId] = useState(null);
  const visibleTasks = tasks.filter((task) => activeProject === 'all' || task.projectId === activeProject);
  const save = (task) => { editing ? dispatch(updateTask({ ...task, id: editing.id })) : dispatch(addTask(task)); setEditing(null); setFormOpen(false); };
  const dropTask = (event, status) => {
    event.preventDefault();
    const id = event.dataTransfer.getData('text/plain') || draggingId;
    if (id) dispatch(moveTask({ id, status }));
    setDraggingId(null);
  };
  const removeTask = (task) => { if (window.confirm(`Supprimer la tâche « ${task.title} » ?`)) dispatch(deleteTask(task.id)); };

  return (
    <div className="content-page board-page">
      <div className="page-title-row"><div><span className="section-kicker">VUE D'ENSEMBLE</span><h1>Tableau Kanban</h1><p>Faites avancer vos tâches en les glissant d'une colonne à l'autre.</p></div><button className="button button-primary" onClick={() => setFormOpen(true)}><Plus size={17} /> Nouvelle tâche</button></div>
      <div className="board-toolbar"><div className="board-filter-label">Afficher</div><select aria-label="Filtrer le tableau par projet" value={activeProject} onChange={(event) => setActiveProject(event.target.value)}><option value="all">Tous les projets</option>{projects.map((project) => <option key={project.id} value={project.id}>{project.name}</option>)}</select><span className="board-task-total">{visibleTasks.length} tâches</span><span className="board-drag-hint">Glissez une carte pour changer son statut</span></div>
      <div className="kanban-columns">
        {columns.map((column) => {
          const columnTasks = visibleTasks.filter((task) => task.status === column.id);
          return <section className={`kanban-column ${draggingId ? 'kanban-drop-ready' : ''}`} key={column.id} onDragOver={(event) => event.preventDefault()} onDrop={(event) => dropTask(event, column.id)}>
            <header className="kanban-column-header"><div><span className="column-status-dot" style={{ backgroundColor: column.color }} /><h2>{column.title}</h2><span className="column-count">{columnTasks.length}</span></div><button className="icon-button" aria-label={`Ajouter une tâche à ${column.title}`} onClick={() => setFormOpen(true)}><Plus size={17} /></button></header>
            <div className="kanban-card-list">{columnTasks.map((task) => <div key={task.id} className={`kanban-card-wrap ${draggingId === task.id ? 'is-dragging' : ''}`}><TaskCard task={task} project={projects.find((item) => item.id === task.projectId)} member={members.find((item) => item.id === task.assigneeId)} draggable onDragStart={(event, id) => { setDraggingId(id); event.dataTransfer.setData('text/plain', id); event.dataTransfer.effectAllowed = 'move'; }} onDragEnd={() => setDraggingId(null)} onMove={(id, status) => dispatch(moveTask({ id, status }))} onEdit={() => setEditing(task)} onDelete={() => removeTask(task)} /></div>)}
              {!columnTasks.length && <div className="kanban-empty"><span><CalendarDays size={17} /></span><p>Aucune tâche ici</p><button onClick={() => setFormOpen(true)}>Ajouter une tâche</button></div>}
            </div>
          </section>;
        })}
      </div>
      {(formOpen || editing) && <TaskForm task={editing} onClose={() => { setFormOpen(false); setEditing(null); }} onSave={save} />}
    </div>
  );
}
