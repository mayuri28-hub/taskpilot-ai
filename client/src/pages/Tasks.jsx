import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Bot, CheckCircle2, ListTodo, Pencil, Plus, Sparkles, Trash2, X } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';
import { emptyTask, isOverdue } from '../utils/taskUtils';

export default function Tasks() {
  const location = useLocation();
  const [tasks, setTasks] = useState([]);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState(() => location.state?.search || '');
  const [priority, setPriority] = useState('');
  const [status, setStatus] = useState('');
  const [category, setCategory] = useState('');
  const [sort, setSort] = useState('-createdAt');
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState(emptyTask);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [loadError, setLoadError] = useState('');

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/tasks', {
        params: { search, priority, status, category, sort, page, limit: 8 }
      });
      setTasks(data.data.tasks);
      setTotal(data.data.total);
      setPages(data.data.pages);
      setLoadError('');
    } catch (error) {
      setLoadError(error.response?.data?.message || 'Could not load tasks');
      toast.error('Could not load tasks');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    api.get('/tasks', {
      params: { search, priority, status, category, sort, page, limit: 8 }
    })
      .then(({ data }) => {
        if (!active) return;
        setTasks(data.data.tasks);
        setTotal(data.data.total);
        setPages(data.data.pages);
        setLoadError('');
      })
      .catch(error => {
        if (!active) return;
        setLoadError(error.response?.data?.message || 'Could not load tasks');
        toast.error('Could not load tasks');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [search, priority, status, category, sort, page]);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyTask);
    setModal(true);
  };

  const openEdit = task => {
    setEditing(task._id);
    setForm({ ...task, dueDate: task.dueDate ? String(task.dueDate).slice(0, 10) : '' });
    setModal(true);
  };

  const save = async event => {
    event.preventDefault();
    try {
      const payload = { ...form, dueDate: form.dueDate || null };
      if (editing) await api.patch(`/tasks/${editing}`, payload);
      else await api.post('/tasks', payload);
      toast.success(editing ? 'Task updated' : 'Task created');
      setModal(false);
      load();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not save task');
    }
  };

  const remove = async task => {
    if (!window.confirm('Delete this task?')) return;
    try {
      await api.delete(`/tasks/${task._id}`);
      toast.success('Task deleted');
      load();
    } catch {
      toast.error('Could not delete task');
    }
  };

  const statusChange = async (task, nextStatus) => {
    try {
      await api.patch(`/tasks/${task._id}/status`, { status: nextStatus });
      toast.success('Status updated');
      load();
    } catch {
      toast.error('Could not update status');
    }
  };

  const aiDescription = async () => {
    if (!form.title) return toast.error('Enter a task title first');
    try {
      const { data } = await api.post('/ai/generate-description', { title: form.title });
      setForm({ ...form, description: data.data.result });
      toast.success('Description generated');
    } catch (error) {
      toast.error(error.response?.data?.message || 'AI request failed');
    }
  };

  const aiBreakdown = async () => {
    if (!form.title) return toast.error('Enter a task title first');
    try {
      const { data } = await api.post('/ai/breakdown-task', { title: form.title });
      setForm({
        ...form,
        subtasks: [...form.subtasks, ...data.data.result.map(title => ({ title, completed: false }))]
      });
      toast.success('Subtasks generated');
    } catch (error) {
      toast.error(error.response?.data?.message || 'AI request failed');
    }
  };

  return (
    <>
      <div className="page-title">
        <div>
          <h1>My Tasks</h1>
          <p>{total} task{total === 1 ? '' : 's'} in your workspace</p>
        </div>
        <button className="btn primary" onClick={openCreate}><Plus size={16} />Add task</button>
      </div>
      <div className="toolbar">
        <input
          className="search"
          aria-label="Search tasks"
          placeholder="Search tasks…"
          value={search}
          onChange={event => {
            setSearch(event.target.value);
            setPage(1);
          }}
        />
        <select aria-label="Filter by priority" value={priority} onChange={event => setPriority(event.target.value)}>
          <option value="">All priorities</option>
          <option>low</option><option>medium</option><option>high</option><option>urgent</option>
        </select>
        <select aria-label="Filter by status" value={status} onChange={event => setStatus(event.target.value)}>
          <option value="">All statuses</option>
          <option value="todo">To do</option>
          <option value="in-progress">In progress</option>
          <option value="completed">Completed</option>
        </select>
        <select aria-label="Filter by category" value={category} onChange={event => setCategory(event.target.value)}>
          <option value="">All categories</option>
          <option>work</option><option>personal</option><option>study</option><option>health</option><option>other</option>
        </select>
        <select aria-label="Sort tasks" value={sort} onChange={event => setSort(event.target.value)}>
          <option value="-createdAt">Newest</option>
          <option value="createdAt">Oldest</option>
          <option value="dueDate">Deadline</option>
          <option value="-priority">Priority</option>
          <option value="title">Title</option>
        </select>
        <button
          className="btn ghost"
          onClick={() => {
            setSearch('');
            setPriority('');
            setStatus('');
            setCategory('');
            setSort('-createdAt');
            setPage(1);
          }}
        >
          Reset
        </button>
      </div>
      {loading ? <div className="loader">Loading tasks</div> : loadError ? (
        <section className="panel dashboard-error" role="alert">
          <h3>Tasks unavailable</h3>
          <p>{loadError}</p>
          <button className="btn ghost" onClick={load}>Try again</button>
        </section>
      ) : tasks.length ? (
        <div className="task-table-wrap">
          <table className="task-table">
            <thead>
              <tr>
                <th>Task</th><th>Priority</th><th>Status</th><th>Deadline</th><th>Subtasks</th>
                <th><span className="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody>
              {tasks.map(task => (
                <tr key={task._id}>
                  <td data-label="Task">
                    <strong>{task.title}</strong>
                    <small>{task.description || 'No description'}</small>
                    <small>{task.category}</small>
                  </td>
                  <td data-label="Priority">
                    <span className={`badge priority-${task.priority}`}>{task.priority}</span>
                  </td>
                  <td data-label="Status">
                    <span className={`badge ${task.status}`}>{task.status}</span>
                  </td>
                  <td data-label="Deadline">
                    <span className={isOverdue(task) ? 'due-date overdue' : 'due-date'}>
                      {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : 'No deadline'}
                      {isOverdue(task) ? ' · Overdue' : ''}
                    </span>
                  </td>
                  <td data-label="Subtasks">
                    {task.subtasks?.length
                      ? `${task.subtasks.filter(subtask => subtask.completed).length} of ${task.subtasks.length} done`
                      : '—'}
                  </td>
                  <td data-label="Actions">
                    <div className="task-actions">
                      <button aria-label={`Edit ${task.title}`} title="Edit task" onClick={() => openEdit(task)}>
                        <Pencil size={16} />
                      </button>
                      <button
                        aria-label={`Mark ${task.title} completed`}
                        title="Mark completed"
                        onClick={() => statusChange(task, 'completed')}
                      >
                        <CheckCircle2 size={16} />
                      </button>
                      <button aria-label={`Delete ${task.title}`} title="Delete task" onClick={() => remove(task)}>
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="empty panel">
          <ListTodo />
          <h3>No tasks found</h3>
          <p>Create a task or reset your filters.</p>
          <button className="btn primary" onClick={openCreate}>Create task</button>
        </div>
      )}
      <div className="pagination">
        <button disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</button>
        <span>Page {page} of {pages}</span>
        <button disabled={page >= pages} onClick={() => setPage(page + 1)}>Next</button>
      </div>
      {modal && (
        <div className="modal-backdrop">
          <form className="modal" onSubmit={save}>
            <div className="modal-head">
              <h2>{editing ? 'Edit task' : 'Create task'}</h2>
              <button type="button" className="icon-btn" aria-label="Close dialog" onClick={() => setModal(false)}>
                <X />
              </button>
            </div>
            <label>
              Task title
              <input
                required
                maxLength={180}
                value={form.title}
                onChange={event => setForm({ ...form, title: event.target.value })}
              />
            </label>
            <div className="ai-inline">
              <button type="button" className="btn ghost" onClick={aiDescription}>
                <Sparkles size={15} />Generate description
              </button>
              <button type="button" className="btn ghost" onClick={aiBreakdown}>
                <Bot size={15} />Break into subtasks
              </button>
            </div>
            <label>
              Description
              <textarea
                maxLength={5000}
                value={form.description}
                onChange={event => setForm({ ...form, description: event.target.value })}
              />
            </label>
            <div className="form-grid">
              <label>
                Priority
                <select value={form.priority} onChange={event => setForm({ ...form, priority: event.target.value })}>
                  <option>low</option><option>medium</option><option>high</option><option>urgent</option>
                </select>
              </label>
              <label>
                Status
                <select value={form.status} onChange={event => setForm({ ...form, status: event.target.value })}>
                  <option value="todo">To do</option>
                  <option value="in-progress">In progress</option>
                  <option>completed</option>
                </select>
              </label>
              <label>
                Category
                <select value={form.category} onChange={event => setForm({ ...form, category: event.target.value })}>
                  <option>work</option><option>personal</option><option>study</option><option>health</option><option>other</option>
                </select>
              </label>
              <label>
                Deadline
                <input
                  type="date"
                  value={form.dueDate || ''}
                  onChange={event => setForm({ ...form, dueDate: event.target.value })}
                />
              </label>
            </div>
            {form.subtasks?.length > 0 && (
              <div className="subtasks-preview">
                <strong>Subtasks</strong>
                {form.subtasks.map((subtask, index) => (
                  <label key={index}>
                    <input
                      type="checkbox"
                      checked={!!subtask.completed}
                      onChange={() => setForm({
                        ...form,
                        subtasks: form.subtasks.map((item, itemIndex) => (
                          itemIndex === index ? { ...item, completed: !item.completed } : item
                        ))
                      })}
                    />
                    {subtask.title}
                  </label>
                ))}
              </div>
            )}
            <div className="modal-actions">
              <button type="button" className="btn ghost" onClick={() => setModal(false)}>Cancel</button>
              <button className="btn primary" type="submit">Save task</button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}
