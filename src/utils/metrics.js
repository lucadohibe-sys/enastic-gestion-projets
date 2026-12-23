export const getProjectProgress = (tasks, projectId) => {
  const projectTasks = tasks.filter((task) => task.projectId === projectId);
  if (!projectTasks.length) return 0;
  const done = projectTasks.reduce((count, task) => count + (task.status === 'done' ? 1 : 0), 0);
  return Math.round((done / projectTasks.length) * 100);
};

export const isOverdue = (task, today = new Date().toISOString().slice(0, 10)) =>
  task.status !== 'done' && task.dueDate < today;

export const formatDate = (date) =>
  new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'short' }).format(new Date(`${date}T12:00:00`));
