import { useMemo, useState } from 'react';
import { ArrowDownRight, ArrowRight, ArrowUpRight, Check, CircleAlert, Clock3, Plus, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { addTask, updateTask } from '../features/workspace/workspaceSlice.js';
import { getProjectProgress, isOverdue, formatDate } from '../utils/metrics.js';
import Avatar from '../components/Avatar.jsx';
import ProgressBar from '../components/ProgressBar.jsx';
import TaskCard from '../components/TaskCard.jsx';
import TaskForm from '../components/TaskForm.jsx';

export default function DashboardPage() {
  const dispatch = useDispatch();
  const { projects, tasks, members } = useSelector((state) => state.workspace);
  const [showTaskForm, setShowTaskForm] = useState(false);
  const [taskToEdit, setTaskToEdit] = useState(null);
  const [filter, setFilter] = useState('all');
  const metrics = useMemo(() => ({
    total: tasks.length,
    done: tasks.filter((task) => task.status === 'done').length,
    active: tasks.filter((task) => task.status === 'in_progress').length,
    overdue: tasks.filter((task) => isOverdue(task)).length,
  }), [tasks]);
  const recentTasks = tasks.filter((task) => task.status !== 'done').filter((task) => filter === 'all' || task.status === filter).slice(0, 4);
  const featuredProject = projects[0];
  const handleSaveTask = (task) => { dispatch(addTask(task)); setShowTaskForm(false); };

  return (
    <div className="dashboard-page">
      <section className="welcome-row">
        <div><div className="eyebrow"><Sparkles size={14} /> {new Intl.DateTimeFormat('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(new Date()).toLocaleUpperCase('fr-FR')}</div><h1>Bonjour, Hibe <span>👋</span></h1><p>Voici ce qui se passe dans votre espace de travail.</p></div>
        <button className="button button-primary" onClick={() => setShowTaskForm(true)}><Plus size={17} /> Nouvelle tâche</button>
      </section>
      <section className="metric-grid" aria-label="Indicateurs clés">
        <MetricCard title="Projets actifs" value={projects.length} caption="Projets en cours" icon="◈" tone="purple" trend="Tout est organisé" />
        <MetricCard title="Tâches terminées" value={metrics.done} caption={`sur ${metrics.total} tâches au total`} icon={<Check size={18} />} tone="green" trend={metrics.total ? `${Math.round((metrics.done / metrics.total) * 100)}% accompli` : 'Aucune tâche'} />
        <MetricCard title="En cours" value={metrics.active} caption="Tâches en progression" icon={<Clock3 size={18} />} tone="orange" trend="Cette semaine" />
        <MetricCard title="À surveiller" value={metrics.overdue} caption="Tâches en retard" icon={<CircleAlert size={18} />} tone="rose" trend={metrics.overdue ? 'Nécessite votre attention' : 'Tout est à jour'} warning={metrics.overdue > 0} />
      </section>
      <div className="dashboard-columns">
        <section className="panel projects-panel">
          <div className="panel-heading"><div><span className="section-kicker">VOTRE ESPACE</span><h2>Projets en cours</h2></div><Link className="text-link" to="/projects">Voir tout <ArrowRight size={15} /></Link></div>
          <div className="project-preview-list">
            {projects.slice(0, 4).map((project) => {
              const projectTasks = tasks.filter((task) => task.projectId === project.id);
              const progress = getProjectProgress(tasks, project.id);
              const due = projectTasks.filter((task) => task.status !== 'done').sort((a, b) => a.dueDate.localeCompare(b.dueDate))[0];
              return <article className="project-preview" key={project.id}><div className="project-preview-icon" style={{ backgroundColor: `${project.color}18`, color: project.color }}><span style={{ backgroundColor: project.color }} /></div><div className="project-preview-body"><div className="project-preview-top"><div><h3>{project.name}</h3><span>{projectTasks.length} tâches · échéance {formatDate(project.dueDate)}</span></div><strong>{progress}%</strong></div><ProgressBar value={progress} compact /><div className="project-preview-bottom"><div className="avatar-stack">{members.filter((member) => projectTasks.some((task) => task.assigneeId === member.id)).slice(0, 3).map((member) => <Avatar key={member.id} member={member} size="tiny" />)}</div><span>{due ? `Prochaine · ${due.title}` : 'Projet terminé'}</span></div></div></article>;
            })}
            {!projects.length && <EmptyState text="Créez votre premier projet pour commencer." />}
          </div>
          <Link className="projects-footer-link" to="/projects">Parcourir tous les projets <ArrowRight size={15} /></Link>
        </section>
        <section className="panel tasks-panel">
          <div className="panel-heading task-panel-heading"><div><span className="section-kicker">À NE PAS OUBLIER</span><h2>Mes tâches</h2></div><Link className="icon-button panel-add" to="/tasks" aria-label="Voir toutes les tâches"><ArrowRight size={17} /></Link></div>
          <div className="task-filters"><button className={filter === 'all' ? 'filter-active' : ''} onClick={() => setFilter('all')}>Toutes</button><button className={filter === 'in_progress' ? 'filter-active' : ''} onClick={() => setFilter('in_progress')}>En cours</button></div>
          <div className="dashboard-task-list">
            {recentTasks.map((task) => {
              const project = projects.find((item) => item.id === task.projectId);
              const member = members.find((item) => item.id === task.assigneeId);
              return <button className="dashboard-task-row" key={task.id} onClick={() => setTaskToEdit(task)}><span className={`task-check-circle ${task.status === 'done' ? 'task-check-done' : ''}`}>{task.status === 'done' && <Check size={12} />}</span><span className="dashboard-task-main"><strong>{task.title}</strong><small>{project?.name || 'Sans projet'} <i>·</i> {formatDate(task.dueDate)}</small></span><Avatar member={member} size="small" /></button>;
            })}
            {!recentTasks.length && <EmptyState text="Aucune tâche dans cette catégorie." />}
          </div>
          <Link className="tasks-footer-link" to="/tasks">Voir toutes les tâches <ArrowRight size={15} /></Link>
        </section>
      </div>
      <section className="bottom-row">
        <div className="bottom-greeting"><div className="greeting-icon"><Sparkles size={17} /></div><div><strong>Un pas à la fois.</strong><span>Votre progression avance à chaque tâche terminée.</span></div></div>
        {featuredProject && <div className="next-deadline"><span className="deadline-calendar"><span>{new Date(`${(tasks.find((task) => task.status !== 'done' && task.projectId === featuredProject.id)?.dueDate || featuredProject.dueDate)}T12:00:00`).toLocaleDateString('fr-FR', { month: 'short' }).toLocaleUpperCase('fr-FR')}</span><strong>{new Date(`${(tasks.find((task) => task.status !== 'done' && task.projectId === featuredProject.id)?.dueDate || featuredProject.dueDate)}T12:00:00`).getDate()}</strong></span><div><small>PROCHAINE ÉCHÉANCE</small><strong>{tasks.find((task) => task.status !== 'done' && task.projectId === featuredProject.id)?.title || featuredProject.name}</strong></div><ArrowUpRight size={17} />{metrics.overdue > 0 && <ArrowDownRight className="deadline-warning" size={17} />}</div>}
      </section>
      {showTaskForm && <TaskForm onClose={() => setShowTaskForm(false)} onSave={handleSaveTask} />}
      {taskToEdit && <TaskForm task={taskToEdit} onClose={() => setTaskToEdit(null)} onSave={(task) => { dispatch(updateTask({ ...task, id: taskToEdit.id })); setTaskToEdit(null); }} />}
    </div>
  );
}

function MetricCard({ title, value, caption, icon, tone, trend, warning }) {
  return <article className={`metric-card metric-${tone}`}><div className="metric-top"><span>{title}</span><span className="metric-icon">{icon}</span></div><div className="metric-number">{value}</div><div className="metric-bottom"><span>{caption}</span><span className={warning ? 'metric-warning' : ''}>{trend}</span></div></article>;
}
function EmptyState({ text }) { return <div className="empty-state">{text}</div>; }
