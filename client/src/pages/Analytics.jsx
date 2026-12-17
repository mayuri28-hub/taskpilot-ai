import { useCallback, useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock3,
  ListTodo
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

const fetchAnalytics = () => Promise.all([
  api.get('/dashboard/stats'),
  api.get('/dashboard/activity')
]);

const getErrorMessage = error => (
  error.response?.data?.message || 'Could not load analytics'
);

export default function Analytics() {
  const [stats, setStats] = useState(null);
  const [activity, setActivity] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setLoadError('');
    try {
      const [statsResponse, activityResponse] = await fetchAnalytics();
      setStats(statsResponse.data.data);
      setActivity(activityResponse.data.data);
    } catch (error) {
      const message = getErrorMessage(error);
      setLoadError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    const loadInitial = async () => {
      try {
        const [statsResponse, activityResponse] = await fetchAnalytics();
        if (cancelled) return;
        setStats(statsResponse.data.data);
        setActivity(activityResponse.data.data);
      } catch (error) {
        if (cancelled) return;
        const message = getErrorMessage(error);
        setLoadError(message);
        toast.error(message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    loadInitial();
    return () => {
      cancelled = true;
    };
  }, []);

  if (loading) return <div className="loader">Loading analytics…</div>;
  if (loadError) {
    return (
      <section className="panel dashboard-error" role="alert">
        <h3>Analytics unavailable</h3>
        <p>{loadError}</p>
        <button className="btn ghost" onClick={load}>Try again</button>
      </section>
    );
  }
  if (!stats) return null;

  const categories = Object.entries(stats.categoryDistribution || {})
    .map(([name, value]) => ({ name, value }));
  const priorities = Object.entries(stats.priorityDistribution || {})
    .map(([name, value]) => ({ name, value }));

  return (
    <>
      <div className="page-title">
        <div>
          <h1>Analytics</h1>
          <p>Measure your completed work and workload.</p>
        </div>
      </div>
      <div className="stat-grid">
        <StatCard label="Total tasks" value={stats.totalTasks} icon={ListTodo} color="forest" />
        <StatCard label="Completion rate" value={`${stats.completionPercentage}%`} icon={CheckCircle2} color="green" />
        <StatCard label="Overdue" value={stats.overdueTasks} icon={AlertTriangle} color="red" />
        <StatCard label="Due today" value={stats.dueTodayTasks} icon={Clock3} color="amber" />
      </div>
      <div className="dashboard-grid">
        <article className="panel wide">
          <h3>Completed in the last 7 days</h3>
          {activity.length ? (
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
          ) : <div className="empty compact">No recent activity yet</div>}
        </article>
        <article className="panel">
          <h3>Categories</h3>
          {categories.length ? (
            <div className="chart">
              <ResponsiveContainer>
                <PieChart>
                  <Pie data={categories} dataKey="value" nameKey="name" outerRadius={70}>
                    {categories.map((_, index) => (
                      <Cell key={index} fill={chartColors[index % chartColors.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          ) : <div className="empty compact">No category data yet</div>}
        </article>
        <article className="panel">
          <h3>Priorities</h3>
          {priorities.length ? (
            <div className="chart">
              <ResponsiveContainer>
                <PieChart>
                  <Pie data={priorities} dataKey="value" nameKey="name" outerRadius={70}>
                    {priorities.map((_, index) => (
                      <Cell key={index} fill={chartColors[index % chartColors.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          ) : <div className="empty compact">No priority data yet</div>}
        </article>
      </div>
    </>
  );
}
