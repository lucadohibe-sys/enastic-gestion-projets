import { useState } from 'react';
import Modal from './Modal.jsx';

const COLORS = ['#7165e3', '#e9a23b', '#36a58a', '#dc6b83', '#5797da', '#9c6ade'];

export default function ProjectForm({ project, onClose, onSave }) {
  const [form, setForm] = useState(project ? { ...project } : { name: '', description: '', color: COLORS[0], dueDate: '' });
  const [error, setError] = useState('');
  const setField = (event) => setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  const submit = (event) => {
    event.preventDefault();
    if (!form.name.trim()) return setError('Le nom du projet est obligatoire.');
    if (!form.dueDate) return setError('Choisissez une échéance pour le projet.');
    setError('');
    onSave({ ...form, name: form.name.trim(), description: form.description.trim() });
  };
  return (
    <Modal title={project ? 'Modifier le projet' : 'Créer un projet'} onClose={onClose}>
      <form className="form-stack" onSubmit={submit} noValidate>
        <label>Nom du projet<input autoFocus name="name" value={form.name} onChange={setField} placeholder="Ex. Refonte du site web" /></label>
        <label>Description <span className="optional-label">· facultatif</span><textarea name="description" value={form.description} onChange={setField} rows="3" placeholder="Quel est l'objectif de ce projet ?" /></label>
        <label>Échéance<input type="date" name="dueDate" value={form.dueDate} onChange={setField} /></label>
        <fieldset className="color-field"><legend>Couleur du projet</legend><div className="color-options">{COLORS.map((color) => <button type="button" key={color} aria-label={`Choisir ${color}`} aria-pressed={form.color === color} className={`color-option ${form.color === color ? 'color-selected' : ''}`} style={{ backgroundColor: color }} onClick={() => setForm((current) => ({ ...current, color }))} />)}</div></fieldset>
        {error && <p className="form-error" role="alert">{error}</p>}
        <div className="form-actions"><button type="button" className="button button-quiet" onClick={onClose}>Annuler</button><button type="submit" className="button button-primary">{project ? 'Enregistrer' : 'Créer le projet'}</button></div>
      </form>
    </Modal>
  );
}
