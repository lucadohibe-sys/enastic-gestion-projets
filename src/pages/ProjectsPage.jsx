import { useState } from 'react';
import { ArrowUpRight, CalendarDays, MoreHorizontal, Plus, Search, Trash2 } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { addProject, deleteProject, updateProject } from '../features/workspace/workspaceSlice.js';
import { getProjectProgress, formatDate } from '../utils/metrics.js';
import Avatar from '../components/Avatar.jsx';
import ProgressBar from '../components/ProgressBar.jsx';
import ProjectForm from '../components/ProjectForm.jsx';
import { Link } from 'react-router-dom';

export default function ProjectsPage() {
  const dispatch = useDispatch();
  const { projects, tasks, members } = useSelector((state) => state.workspace);
  const [query, setQuery] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [menuId, setMenuId] = useState(null);
  const filtered = projects.filter((project) => `${project.name} ${project.description}`.toLowerCase().includes(query.toLowerCase()));
  const save = (project) => { editing ? dispatch(updateProject({ ...project, id: editing.id })) : dispatch(addProject(project)); setEditing(null); setFormOpen(false); };
  const remove = (project) => {
    const count = tasks.filter((task) => task.projectId === project.id).length;
    if (window.confirm(`Supprimer « ${project.name} » et ses ${count} tâche${count === 1 ? '' : 's'} ? Cette action est définitive.`)) dispatch(deleteProject(project.id));
    setMenuId(null);
  };

  return (
    <div className="content-page">
      <div className="page-title-row"><div><span className="section-kicker">ORGANISEZ VOTRE TRAVAIL</span><h1>Projets</h1><p>Suivez l'avancement et les prochaines étapes de votre équipe.</p></div><button className="button button-primary" onClick={() => setFormOpen(true)}><Plus size={17} /> Nouveau projet</button></div>
      <div className="list-toolbar"><div className="list-summary"><strong>{projects.length}</strong> projets au total</div><label className="list-search"><Search size={16} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Rechercher un projet..." aria-label="Rechercher un projet" /></label></div>
      <div className="project-cards-grid">
        {filtered.map((project) => {
          const projectTasks = tasks.filter((task) => task.projectId === project.id);
          const progress = getProjectProgress(tasks, project.id);
          const team = members.filter((member) => projectTasks.some((task) => task.assigneeId === member.id));
          const overdue = projectTasks.filter((task) => task.status !== 'done' && task.dueDate < new Date().toISOString().slice(0, 10)).length;
          return <article className="project-card" key={project.id}>
            <div className="project-card-color" style={{ backgroundColor: project.color }} />
            <div className="project-card-inner">
              <div className="project-card-header"><span className="project-symbol" style={{ backgroundColor: `${project.color}18`, color: project.color }}>◈</span><div className="project-more-wrap"><button className="icon-button" aria-label={`Options de ${project.name}`} onClick={() => setMenuId(menuId === project.id ? null : project.id)}><MoreHorizontal size={19} /></button>{menuId === project.id && <div className="project-menu"><button onClick={() => { setEditing(project); setMenuId(null); }}><span>Modifier</span></button><button className="menu-danger" onClick={() => remove(project)}><Trash2 size={14} /> Supprimer</button></div>}</div></div>
              <Link to={`/projects/${project.id}`} className="project-card-title"><h2>{project.name}</h2><ArrowUpRight size={16} /></Link>
              <p className="project-card-description">{project.description || 'Aucune description pour le moment.'}</p>
              <div className="project-card-stats"><span>{projectTasks.length} tâches</span><span><CalendarDays size={14} /> {formatDate(project.dueDate)}</span></div>
              <div className="project-card-progress"><div><span>Progression</span><strong>{progress}%</strong></div><ProgressBar value={progress} /></div>
              <div className="project-card-footer"><div className="avatar-stack">{team.slice(0, 4).map((member) => <Avatar key={member.id} member={member} size="small" />)}{!team.length && <span className="no-team">Aucun membre</span>}</div><span className={overdue ? 'overdue-count' : 'team-count'}>{overdue ? `${overdue} en retard` : `${team.length} membre${team.length === 1 ? '' : 's'}`}</span></div>
            </div>
          </article>;
        })}
      </div>
      {!filtered.length && <div className="no-results"><span>⌕</span><h3>Aucun projet trouvé</h3><p>{query ? `Aucun résultat pour « ${query} ». Essayez une autre recherche.` : 'Créez un projet pour commencer.'}</p>{query && <button className="text-link" onClick={() => setQuery('')}>Effacer la recherche</button>}</div>}
      {(formOpen || editing) && <ProjectForm project={editing} onClose={() => { setFormOpen(false); setEditing(null); }} onSave={save} />}
    </div>
  );
}
