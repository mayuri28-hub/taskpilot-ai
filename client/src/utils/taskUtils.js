export function isOverdue(task) {
  if (!task.dueDate || task.status === 'completed') return false;
  const due = new Date(task.dueDate);
  const today = new Date();
  due.setHours(0, 0, 0, 0);
  today.setHours(0, 0, 0, 0);
  return due < today;
}

export const emptyTask = {
  title: '',
  description: '',
  priority: 'medium',
  status: 'todo',
  category: 'work',
  dueDate: '',
  subtasks: []
};
