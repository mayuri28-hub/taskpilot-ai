import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowUpRight,
  CalendarDays,
  CheckCircle2,
  Clock3,
  ListTodo,
  Plus,
  RefreshCw,
  Sparkles
} from 'lucide-react';
import {
  Bar,
  BarChart,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from 'recharts';
import toast from 'react-hot-toast';
import api from '../services/api';
import { StatCard } from '../components/Shared';
import chartColors from '../utils/chartColors';

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [activity, setActivity] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [deadlines, setDeadlines] = useState([]);
  const [loadError, setLoadError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    Promise.all([
      api.get('/dashboard/stats'),
      api.get('/dashboard/activity'),
      api.get('/tasks?limit=5&sort=-createdAt'),
      api.get('/tasks?due=week&sort=deadline&limit=100')
    ])
      .then(([statsResponse, activityResponse, tasksResponse, deadlineResponse]) => {
        if (!active) return;
        setStats(statsResponse.data.data);
        setActivity(activityResponse.data.data);
        setTasks(tasksResponse.data.data.tasks);
        setDeadlines(
          deadlineResponse.data.data.tasks
            .filter(task => task.status !== 'completed')
            .slice(0, 5)
        );
      })
      .catch(error => {
        if (!active) return;
        const message = error.response?.data?.message || 'Could not load dashboard';
        setLoadError(message);
        toast.error(message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  if (loading) return <div className="loader">Loading dashboard</div>;
  if (!stats) {
    return (
      <section className="panel dashboard-error" role="alert">
        <h3>Dashboard unavailable</h3>
        <p>{loadError || 'Dashboard data could not be loaded.'}</p>
        <button className="btn ghost" onClick={() => window.location.reload()}>Try again</button>
      </section>
    );
  }

  const priority = Object.entries(stats.priorityDistribution || {})
    .map(([name, value]) => ({ name, value }));
  const focusRecommendation = stats.overdueTasks
    ? `Start with ${stats.overdueTasks} overdue task${stats.overdueTasks === 1 ? '' : 's'} and move one clear next step forward.`
    : stats.pendingTasks
      ? `Choose one of your ${stats.pendingTasks} pending tasks and give it a focused block of time.`
      : 'Your task list is clear. Use the AI assistant to plan your next goal.';

  return (
    <>
      <div className="page-title">
        <div>
          <h1>Good work starts with a clear plan.</h1>
          <p>Your workspace, grounded in your current tasks.</p>
        </div>
        <Link className="btn primary" to="/tasks"><Plus size={16} />Add a task</Link>
      </div>
      <div className="stat-grid">
        <StatCard label="Total tasks" value={stats.totalTasks} icon={ListTodo} color="forest" />
        <StatCard label="To do" value={stats.pendingTasks} icon={Clock3} color="amber" />
        <StatCard label="In progress" value={stats.inProgressTasks} icon={RefreshCw} color="blue" />
        <StatCard label="Completed" value={stats.completedTasks} icon={CheckCircle2} color="green" />
        <StatCard label="Overdue" value={stats.overdueTasks} icon={AlertTriangle} color="red" />
      </div>
      <div className="dashboard-grid">
        <article className="panel wide">
          <h3>Weekly progress</h3>
          <div className="chart">
            <ResponsiveContainer>
              <BarChart data={activity}>
                <XAxis dataKey="date" />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="completed" fill="var(--chart-green)" radius={[5, 5, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </article>
        <article className="panel">
          <h3>Completion progress</h3>
          <div className="progress-ring" style={{ '--p': `${stats.completionPercentage}%` }}>
            <strong>{stats.completionPercentage}%</strong>
          </div>
          <p className="panel-note">Based on your completed tasks</p>
        </article>
        <article className="panel wide">
          <h3>Recent tasks</h3>
          {tasks.length ? tasks.map(task => (
            <Link className="task-row" to="/tasks" key={task._id}>
              <div>
                <strong>{task.title}</strong>
                <small>{task.category} · {task.priority}</small>
              </div>
              <span className={`badge ${task.status}`}>{task.status}</span>
            </Link>
          )) : <div className="empty">No tasks yet</div>}
        </article>
        <article className="panel">
          <h3><CalendarDays size={17} /> Upcoming this week</h3>
          {deadlines.length ? deadlines.map(task => (
            <Link className="deadline-row" to="/tasks" key={task._id}>
              <span className="deadline-date">
                {new Date(task.dueDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
              </span>
              <span className="deadline-copy">
                <strong>{task.title}</strong>
                <small>{task.category} · {task.priority}</small>
              </span>
            </Link>
          )) : <div className="empty compact">No upcoming deadlines this week</div>}
        </article>
        <article className="panel recommendation-card">
          <span className="recommendation-mark"><Sparkles size={20} /></span>
          <h3>Suggested focus</h3>
          <p>{focusRecommendation}</p>
          <Link className="btn ghost" to="/ai">Create an AI plan <ArrowUpRight size={15} /></Link>
        </article>
        <article className="panel">
          <h3>Priority distribution</h3>
          {priority.length ? (
            <div className="chart">
              <ResponsiveContainer>
                <PieChart>
                  <Pie data={priority} dataKey="value" nameKey="name" outerRadius={72}>
                    {priority.map((_, index) => (
                      <Cell key={index} fill={chartColors[index % chartColors.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          ) : <div className="empty compact">Add tasks to see priority trends</div>}
        </article>
      </div>
    </>
  );
}
