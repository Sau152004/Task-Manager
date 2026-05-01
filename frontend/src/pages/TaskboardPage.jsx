import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { format, isPast } from 'date-fns';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';

const STATUSES = ['Todo', 'In Progress', 'Done'];

const priorityClass = priority => ({
  High: 'badge-high',
  Medium: 'badge-medium',
  Low: 'badge-low',
}[priority] || 'badge-low');

function CreateTaskModal({ project, onClose, onCreate }) {
  const [form, setForm] = useState({
    title: '',
    description: '',
    assignedTo: '',
    deadline: '',
    priority: 'Medium',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async e => {
    e.preventDefault();
    setError('');
    if (!form.title.trim()) return setError('Task title is required.');
    if (!form.assignedTo) return setError('Choose a member to assign this task.');

    setLoading(true);
    try {
      const res = await api.post('/tasks', {
        ...form,
        projectId: project._id,
        deadline: form.deadline || undefined,
      });
      onCreate(res.data.task);
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create task.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4" onClick={onClose}>
      <div className="card w-full max-w-lg" onClick={e => e.stopPropagation()}>
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate-900">Create Task</h2>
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
            <label className="mb-2 block text-sm font-medium text-slate-700">Title</label>
            <input
              value={form.title}
              onChange={e => setForm(prev => ({ ...prev, title: e.target.value }))}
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

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">Assign To</label>
              <select
                value={form.assignedTo}
                onChange={e => setForm(prev => ({ ...prev, assignedTo: e.target.value }))}
                className="input-field"
              >
                <option value="">Select member</option>
                {project.members?.map(member => (
                  <option key={member._id} value={member._id}>{member.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">Priority</label>
              <select
                value={form.priority}
                onChange={e => setForm(prev => ({ ...prev, priority: e.target.value }))}
                className="input-field"
              >
                <option>Low</option>
                <option>Medium</option>
                <option>High</option>
              </select>
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">Deadline</label>
            <input
              type="date"
              value={form.deadline}
              onChange={e => setForm(prev => ({ ...prev, deadline: e.target.value }))}
              className="input-field"
            />
          </div>

          <div className="flex gap-3 pt-2">
            <button type="submit" disabled={loading} className="btn-primary flex-1">
              {loading ? 'Creating...' : 'Create Task'}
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

function TaskCard({ task, canManage, onDelete, onStatusChange }) {
  const { user } = useAuth();
  const [updating, setUpdating] = useState(false);
  const isAssignee = task.assignedTo?._id === user?._id;
  const canUpdate = canManage || isAssignee;
  const isOverdue = task.deadline && isPast(new Date(task.deadline)) && task.status !== 'Done';

  const updateStatus = async status => {
    setUpdating(true);
    try {
      const res = await api.put(`/tasks/${task._id}`, { status });
      onStatusChange(res.data.task);
    } catch {
      alert('Failed to update task status.');
    } finally {
      setUpdating(false);
    }
  };

  return (
    <div className="rounded-md border border-slate-200 bg-white p-4">
      <div className="mb-2 flex items-start justify-between gap-3">
        <h3 className="text-sm font-semibold text-slate-900">{task.title}</h3>
        <span className={priorityClass(task.priority)}>{task.priority}</span>
      </div>

      {task.description && <p className="mb-3 text-sm text-slate-500">{task.description}</p>}

      <div className="space-y-1 text-xs text-slate-500">
        <p>Assigned to: {task.assignedTo?.name || 'Unknown'}</p>
        {task.deadline && (
          <p className={isOverdue ? 'font-semibold text-red-600' : ''}>
            {isOverdue ? 'Overdue: ' : 'Due: '}
            {format(new Date(task.deadline), 'MMM d, yyyy')}
          </p>
        )}
      </div>

      {canUpdate && (
        <div className="mt-4">
          <label className="mb-1 block text-xs font-medium text-slate-600">Status</label>
          <select
            value={task.status}
            onChange={e => updateStatus(e.target.value)}
            disabled={updating}
            className="input-field"
          >
            {STATUSES.map(status => <option key={status}>{status}</option>)}
          </select>
        </div>
      )}

      {canManage && (
        <button onClick={() => onDelete(task._id)} className="mt-3 text-sm font-medium text-red-600">
          Delete task
        </button>
      )}
    </div>
  );
}

function Column({ status, tasks, canManage, onDelete, onStatusChange }) {
  return (
    <section className="rounded-lg border border-slate-200 bg-slate-50">
      <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
        <h2 className="text-sm font-semibold text-slate-900">{status}</h2>
        <span className="text-sm text-slate-500">{tasks.length}</span>
      </div>
      <div className="space-y-3 p-3">
        {tasks.length === 0 ? (
          <p className="py-8 text-center text-sm text-slate-500">No tasks</p>
        ) : (
          tasks.map(task => (
            <TaskCard
              key={task._id}
              task={task}
              canManage={canManage}
              onDelete={onDelete}
              onStatusChange={onStatusChange}
            />
          ))
        )}
      </div>
    </section>
  );
}

export default function TaskBoardPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [projectRes, taskRes] = await Promise.all([
          api.get(`/projects/${id}`),
          api.get(`/tasks?projectId=${id}`),
        ]);
        setProject(projectRes.data.project);
        setTasks(taskRes.data.tasks);
      } catch {
        setProject(null);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [id]);

  if (loading) return <div className="card text-sm text-slate-600">Loading board...</div>;
  if (!project) return <div className="card text-sm text-red-600">Project not found.</div>;

  const isOwner = project.createdBy?._id === user?._id;
  const canManage = user?.role === 'admin' && isOwner;
  const filteredTasks = filter === 'mine'
    ? tasks.filter(task => task.assignedTo?._id === user?._id)
    : tasks;

  const handleCreate = task => setTasks(prev => [task, ...prev]);
  const handleStatusChange = updatedTask => {
    setTasks(prev => prev.map(task => task._id === updatedTask._id ? updatedTask : task));
  };
  const handleDelete = async taskId => {
    if (!confirm('Delete this task?')) return;
    try {
      await api.delete(`/tasks/${taskId}`);
      setTasks(prev => prev.filter(task => task._id !== taskId));
    } catch {
      alert('Failed to delete task.');
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="mb-2 text-sm text-slate-500">
            <Link to="/projects" className="hover:text-slate-900">Projects</Link>
            <span> / {project.name}</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-900">Task Board</h1>
          <p className="mt-1 text-sm text-slate-500">{tasks.length} tasks in this project</p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setFilter('all')}
            className={filter === 'all' ? 'btn-primary' : 'btn-secondary'}
          >
            All Tasks
          </button>
          <button
            onClick={() => setFilter('mine')}
            className={filter === 'mine' ? 'btn-primary' : 'btn-secondary'}
          >
            My Tasks
          </button>
          {canManage && (
            <button onClick={() => setShowCreate(true)} className="btn-primary">
              Add Task
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {STATUSES.map(status => (
          <Column
            key={status}
            status={status}
            tasks={filteredTasks.filter(task => task.status === status)}
            canManage={canManage}
            onDelete={handleDelete}
            onStatusChange={handleStatusChange}
          />
        ))}
      </div>

      {showCreate && (
        <CreateTaskModal project={project} onClose={() => setShowCreate(false)} onCreate={handleCreate} />
      )}
    </div>
  );
}
