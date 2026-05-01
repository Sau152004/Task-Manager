import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { format } from 'date-fns';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';

export default function ProjectDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [project, setProject] = useState(null);
  const [memberEmail, setMemberEmail] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/projects/${id}`)
      .then(res => setProject(res.data.project))
      .catch(() => setError('Project not found.'))
      .finally(() => setLoading(false));
  }, [id]);

  const addMember = async e => {
    e.preventDefault();
    setError('');
    setMessage('');
    if (!memberEmail.trim()) return setError('Enter a member email.');

    try {
      const res = await api.post(`/projects/${id}/members`, { email: memberEmail });
      setProject(res.data.project);
      setMemberEmail('');
      setMessage('Member added.');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add member.');
    }
  };

  const removeMember = async memberId => {
    if (!confirm('Remove this member?')) return;
    try {
      const res = await api.delete(`/projects/${id}/members/${memberId}`);
      setProject(res.data.project);
      setMessage('Member removed.');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to remove member.');
    }
  };

  const deleteProject = async () => {
    if (!confirm('Delete this project and all tasks?')) return;
    try {
      await api.delete(`/projects/${id}`);
      navigate('/projects');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete project.');
    }
  };

  if (loading) return <div className="card text-sm text-slate-600">Loading project...</div>;
  if (!project) return <div className="card text-sm text-red-600">{error || 'Project not found.'}</div>;

  const isOwner = project.createdBy?._id === user?._id;
  const canManage = user?.role === 'admin' && isOwner;

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <Link to="/projects" className="text-sm font-medium text-blue-600 hover:text-blue-700">
          Back to Projects
        </Link>
        <div className="mt-3 flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">{project.name}</h1>
            {project.description && <p className="mt-2 text-sm text-slate-600">{project.description}</p>}
            <p className="mt-2 text-xs text-slate-500">
              Created by {project.createdBy?.name} on {format(new Date(project.createdAt), 'MMM d, yyyy')}
            </p>
          </div>
          <Link to={`/projects/${id}/board`} className="btn-primary">
            Open Board
          </Link>
        </div>
      </div>

      {(message || error) && (
        <div className={`card text-sm ${error ? 'text-red-600' : 'text-green-700'}`}>
          {error || message}
        </div>
      )}

      <div className="card">
        <h2 className="mb-4 text-lg font-semibold text-slate-900">Team Members</h2>

        {canManage && (
          <form onSubmit={addMember} className="mb-5 flex gap-2">
            <input
              type="email"
              value={memberEmail}
              onChange={e => setMemberEmail(e.target.value)}
              className="input-field"
              placeholder="member@example.com"
            />
            <button type="submit" className="btn-primary">
              Add
            </button>
          </form>
        )}

        <div className="space-y-2">
          {project.members?.map(member => (
            <div key={member._id} className="flex items-center justify-between rounded-md border border-slate-200 px-3 py-2">
              <div>
                <p className="text-sm font-medium text-slate-900">{member.name}</p>
                <p className="text-xs text-slate-500">{member.email}</p>
              </div>
              <div className="flex items-center gap-3">
                <span className="badge badge-todo capitalize">{member.role}</span>
                {canManage && member._id !== user._id && (
                  <button onClick={() => removeMember(member._id)} className="text-sm font-medium text-red-600">
                    Remove
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {canManage && (
        <div className="card flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="mb-2 text-lg font-semibold text-slate-900">Delete Project</h2>
            <p className="text-sm text-slate-500">This removes the project and all related tasks.</p>
          </div>
          <button onClick={deleteProject} className="btn-danger sm:ml-auto">
            Delete Project
          </button>
        </div>
      )}
    </div>
  );
}
