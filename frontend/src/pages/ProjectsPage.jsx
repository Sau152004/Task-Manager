import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { format } from 'date-fns';
import { ArrowRight, Users } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';

function CreateProjectModal({ onClose, onCreate }) {
  const [form, setForm] = useState({ name: '', description: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async e => {
    e.preventDefault();
    setError('');
    if (!form.name.trim()) return setError('Project name is required.');

    setLoading(true);
    try {
      const res = await api.post('/projects', form);
      onCreate(res.data.project);
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create project.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4" onClick={onClose}>
      <div className="card w-full max-w-md" onClick={e => e.stopPropagation()}>
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate-900">Create Project</h2>
          <button onClick={onClose} className="text-sm font-medium text-slate-500 hover:text-slate-900">
            Close
          </button>
        </div>

        {error && (
          <div className="mb-4 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">Project Name</label>
            <input
              value={form.name}
              onChange={e => setForm(prev => ({ ...prev, name: e.target.value }))}
              className="input-field"
              autoFocus
            />
          </div>
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">Description</label>
            <textarea
              value={form.description}
              onChange={e => setForm(prev => ({ ...prev, description: e.target.value }))}
              className="input-field min-h-20"
            />
          </div>
          <div className="flex gap-3">
            <button type="submit" disabled={loading} className="btn-primary flex-1">
              {loading ? 'Creating...' : 'Create Project'}
            </button>
            <button type="button" onClick={onClose} className="btn-secondary">
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function ProjectsPage() {
  const { user } = useAuth();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showCreate, setShowCreate] = useState(false);

  useEffect(() => {
    api.get('/projects')
      .then(res => setProjects(res.data.projects))
      .catch(() => setError('Failed to load projects.'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="card text-sm text-slate-600">Loading projects...</div>;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Projects</h1>
          <p className="mt-1 text-sm text-slate-500">{projects.length} projects</p>
        </div>
        {user?.role === 'admin' && (
          <button onClick={() => setShowCreate(true)} className="btn-primary">
            New Project
          </button>
        )}
      </div>

      {error && <div className="card text-sm text-red-600">{error}</div>}

      {projects.length === 0 ? (
        <div className="card py-12 text-center">
          <p className="font-medium text-slate-700">No projects yet</p>
          <p className="mt-1 text-sm text-slate-500">
            {user?.role === 'admin'
              ? 'Create a project to start assigning work.'
              : 'Ask an admin to add you to a project.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {projects.map(project => {
            const memberCount = project.members?.length || 0;
            const memberLabel = `${memberCount} ${memberCount === 1 ? 'member' : 'members'}`;

            return (
            <div key={project._id} className="card flex min-h-52 flex-col">
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <h2 className="truncate text-xl font-semibold text-slate-900">{project.name}</h2>
                  <p className="mt-2 text-xs font-medium text-slate-400">
                    {format(new Date(project.createdAt), 'MMM d, yyyy')}
                  </p>
                </div>
                <div className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-sm text-slate-600">
                  <Users size={14} />
                  {memberLabel}
                </div>
              </div>

              <p className="mt-4 line-clamp-2 min-h-10 text-sm leading-6 text-slate-600">
                {project.description || 'No description added.'}
              </p>

              <div className="mt-auto flex items-center justify-end gap-2 border-t border-slate-100 pt-4">
                <Link to={`/projects/${project._id}`} className="btn-secondary px-3 py-2 text-sm">
                  Members
                </Link>
                <Link to={`/projects/${project._id}/board`} className="btn-primary gap-1.5 px-3 py-2 text-sm">
                  Board
                  <ArrowRight size={15} />
                </Link>
              </div>
            </div>
            );
          })}
        </div>
      )}

      {showCreate && (
        <CreateProjectModal onClose={() => setShowCreate(false)} onCreate={project => setProjects(prev => [project, ...prev])} />
      )}
    </div>
  );
}
