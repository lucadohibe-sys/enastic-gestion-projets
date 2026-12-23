import { useState } from 'react';
import { useSelector } from 'react-redux';
import Modal from './Modal.jsx';

const EMPTY_TASK = { title: '', description: '', projectId: '', assigneeId: '', priority: 'medium', status: 'todo', dueDate: '' };

export default function TaskForm({ task, initialProjectId = '', onClose, onSave }) {
  const { projects, members } = useSelector((state) => state.workspace);
  const [form, setForm] = useState(task ? { ...task } : { ...EMPTY_TASK, projectId: initialProjectId || projects[0]?.id || '', assigneeId: members[0]?.id || '' });
  const [error, setError] = useState('');
  const setField = (event) => setForm((current) => ({ ...current, [event.target.name]: event.target.value }));

  const submit = (event) => {
    event.preventDefault();
    if (!form.title.trim()) return setError('Le titre de la tâche est obligatoire.');
    if (!form.projectId) return setError('Sélectionnez un projet.');
    if (!form.dueDate) return setError('Choisissez une échéance.');
    setError('');
    onSave({ ...form, title: form.title.trim(), description: form.description.trim() });
  };

  return (
    <Modal title={task ? 'Modifier la tâche' : 'Créer une tâche'} onClose={onClose}>
      <form className="form-stack" onSubmit={submit} noValidate>
        <label>Titre de la tâche<input autoFocus name="title" value={form.title} onChange={setField} placeholder="Ex. Préparer la présentation" /></label>
        <label>Description <span className="optional-label">· facultatif</span><textarea name="description" value={form.description} onChange={setField} rows="3" placeholder="Quelques détails sur cette tâche..." /></label>
        <div className="form-two-col">
          <label>Projet<select name="projectId" value={form.projectId} onChange={setField}>{projects.map((project) => <option value={project.id} key={project.id}>{project.name}</option>)}</select></label>
          <label>Responsable<select name="assigneeId" value={form.assigneeId} onChange={setField}><option value="">Non attribué</option>{members.map((member) => <option value={member.id} key={member.id}>{member.name}</option>)}</select></label>
        </div>
        <div className="form-two-col">
          <label>Priorité<select name="priority" value={form.priority} onChange={setField}><option value="low">Basse</option><option value="medium">Moyenne</option><option value="high">Haute</option></select></label>
          <label>Échéance<input type="date" name="dueDate" value={form.dueDate} onChange={setField} /></label>
        </div>
        {task && <label>Statut<select name="status" value={form.status} onChange={setField}><option value="todo">À faire</option><option value="in_progress">En cours</option><option value="done">Terminé</option></select></label>}
        {error && <p className="form-error" role="alert">{error}</p>}
        <div className="form-actions"><button type="button" className="button button-quiet" onClick={onClose}>Annuler</button><button type="submit" className="button button-primary">{task ? 'Enregistrer' : 'Créer la tâche'}</button></div>
      </form>
    </Modal>
  );
}
