import { ArrowUpRight, ChartNoAxesCombined, ListTodo, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/useAuth';
import { Logo } from '../components/Shared';

export default function Landing() {
  const { user } = useAuth();

  return (
    <main className="landing-page">
      <nav className="topnav">
        <Logo />
        <div>
          <Link to={user ? '/dashboard' : '/login'} className="btn ghost">Sign in</Link>
          <Link to={user ? '/dashboard' : '/register'} className="btn primary">
            Get started <ArrowUpRight size={16} />
          </Link>
        </div>
      </nav>
      <section className="hero-section">
        <div>
          <span className="eyebrow">A CALMER WAY TO GET THINGS DONE</span>
          <h1>Make room for<br /><em>meaningful work.</em></h1>
          <p>
            Bring your tasks, priorities and next steps into one considered workspace.
            Clear plans make room for better work.
          </p>
          <div className="hero-actions">
            <Link className="btn primary" to={user ? '/dashboard' : '/register'}>
              Plan your next win <ArrowUpRight size={16} />
            </Link>
            <Link className="btn ghost" to="/login">Explore your workspace</Link>
          </div>
        </div>
        <div className="hero-preview">
          <div className="preview-head">
            <div>
              <small>WORKSPACE PREVIEW</small>
              <strong>A week with intention</strong>
            </div>
            <span className="avatar">TP</span>
          </div>
          <div className="preview-grid">
            <div>
              <div><strong>Project roadmap</strong><small>Work · High priority</small></div>
              <span className="badge in-progress">In progress</span>
            </div>
            <div>
              <div><strong>Review research notes</strong><small>Study · This week</small></div>
              <span className="badge todo">To do</span>
            </div>
            <div>
              <div><strong>Plan the next sprint</strong><small>Team · Next step</small></div>
              <span className="badge completed">Ready</span>
            </div>
          </div>
          <div className="preview-chart" aria-hidden="true">
            <span /><span /><span /><span /><span /><span /><span />
          </div>
        </div>
      </section>
      <section className="features">
        <article>
          <ListTodo />
          <h3>Everything in its place</h3>
          <p>Organize tasks with priorities, deadlines and useful subtasks.</p>
        </article>
        <article>
          <Sparkles />
          <h3>Turn ideas into action</h3>
          <p>Use thoughtful AI assistance to shape clear descriptions and next steps.</p>
        </article>
        <article>
          <ChartNoAxesCombined />
          <h3>Progress you can trust</h3>
          <p>Understand your workload with insights drawn from your own workspace.</p>
        </article>
      </section>
      <footer className="landing-footer">
        <Logo />
        <p>Thoughtful planning. Clear progress. Better work.</p>
        <span>TaskPilot AI · Your focused workspace</span>
      </footer>
    </main>
  );
}
