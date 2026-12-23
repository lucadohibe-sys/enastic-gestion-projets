import { CalendarDays, MoreHorizontal, Trash2 } from 'lucide-react';
import Avatar from './Avatar.jsx';
import { formatDate, isOverdue } from '../utils/metrics.js';

const priorityLabels = { high: 'Haute', medium: 'Moyenne', low: 'Basse' };

export default function TaskCard({ task, project, member, onEdit, onDelete, draggable = false, onDragStart, onDragEnd, onMove }) {
  return (
    <article className={`task-card ${draggable ? 'task-draggable' : ''}`} draggable={draggable} onDragStart={(event) => onDragStart?.(event, task.id)} onDragEnd={onDragEnd}>
      <div className="task-card-top"><span className={`priority-pill priority-${task.priority}`}><i />{priorityLabels[task.priority]}</span><div className="task-card-controls">{onMove && <select className={`task-status-mini status-${task.status}`} aria-label={`Statut de ${task.title}`} value={task.status} onChange={(event) => onMove(task.id, event.target.value)}><option value="todo">À faire</option><option value="in_progress">En cours</option><option value="done">Terminé</option></select>}<button className="task-menu-button" aria-label={`Modifier ${task.title}`} onClick={onEdit}><MoreHorizontal size={19} /></button>{onDelete && <button className="task-delete-button" aria-label={`Supprimer ${task.title}`} onClick={onDelete}><Trash2 size={14} /></button>}</div></div>
      <button className="task-title-button" onClick={onEdit}>{task.title}</button>
      {task.description && <p className="task-description">{task.description}</p>}
      {project && <div className="task-project"><span style={{ backgroundColor: project.color }} />{project.name}</div>}
      <div className="task-card-footer">
        <span className={`task-due ${isOverdue(task) ? 'due-overdue' : ''}`}><CalendarDays size={14} />{formatDate(task.dueDate)}{isOverdue(task) && <b>En retard</b>}</span>
        <Avatar member={member} size="small" />
      </div>
    </article>
  );
}
