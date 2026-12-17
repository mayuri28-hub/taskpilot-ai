import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';
import { isOverdue } from '../utils/taskUtils';

const columns = [
  ['todo', 'To Do'],
  ['in-progress', 'In Progress'],
  ['completed', 'Completed']
];

export default function Kanban() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const load = async () => {
    try {
      const { data } = await api.get('/tasks', { params: { limit: 100 } });
      setTasks(data.data.tasks);
      setLoadError('');
    } catch (error) {
      setLoadError(error.response?.data?.message || 'Could not load board');
      toast.error('Could not load board');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    api.get('/tasks', { params: { limit: 100 } })
      .then(({ data }) => {
        if (!active) return;
        setTasks(data.data.tasks);
        setLoadError('');
      })
      .catch(error => {
        if (!active) return;
        setLoadError(error.response?.data?.message || 'Could not load board');
        toast.error('Could not load board');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const move = async (task, status) => {
    try {
      await api.patch(`/tasks/${task._id}/status`, { status });
      toast.success('Task moved');
      load();
    } catch {
      toast.error('Could not move task');
    }
  };

  return (
    <>
      <div className="page-title">
        <div>
          <h1>Kanban board</h1>
          <p>Move work forward, one task at a time.</p>
        </div>
        <Link className="btn primary" to="/tasks"><Plus size={16} />Add task</Link>
      </div>
      {loading ? <div className="loader">Loading board</div> : loadError ? (
        <section className="panel dashboard-error" role="alert">
          <h3>Board unavailable</h3>
          <p>{loadError}</p>
          <button
            className="btn ghost"
            onClick={() => {
              setLoading(true);
              load();
            }}
          >
            Try again
          </button>
        </section>
      ) : (
        <div className="kanban">
          {columns.map(([status, title]) => {
            const items = tasks.filter(task => task.status === status);
            return (
              <section className="kanban-column" key={status}>
                <div className="kanban-head">
                  <h3>{title}</h3>
                  <span>{items.length}</span>
                </div>
                {items.length ? items.map(task => (
                  <article className="kanban-card" key={task._id}>
                    <span className={`badge priority-${task.priority}`}>{task.priority}</span>
                    <h3>{task.title}</h3>
                    <small className={isOverdue(task) ? 'due-date overdue' : 'due-date'}>
                      {task.category}
                      {task.dueDate ? ` · ${new Date(task.dueDate).toLocaleDateString()}` : ''}
                      {isOverdue(task) ? ' · Overdue' : ''}
                    </small>
                    {task.subtasks?.length > 0 && (
                      <div className="kanban-progress">
                        <span>
                          {task.subtasks.filter(subtask => subtask.completed).length} of {task.subtasks.length} subtasks
                        </span>
                        <div className="progress-track">
                          <span
                            style={{
                              width: `${task.subtasks.filter(subtask => subtask.completed).length / task.subtasks.length * 100}%`
                            }}
                          />
                        </div>
                      </div>
                    )}
                    <select
                      aria-label={`Change status for ${task.title}`}
                      value={task.status}
                      onChange={event => move(task, event.target.value)}
                    >
                      <option value="todo">To do</option>
                      <option value="in-progress">In progress</option>
                      <option value="completed">Completed</option>
                    </select>
                  </article>
                )) : <div className="empty compact">No tasks in this column</div>}
              </section>
            );
          })}
        </div>
      )}
    </>
  );
}
