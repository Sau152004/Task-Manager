import { useEffect, useState } from "react";
import { AlertTriangle, CheckCircle2, Clock3, FolderKanban, ListTodo } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import api from "../utils/api";
import StatCard from "../components/StatCard";
import TaskTable from "../components/TaskTable";

export default function DashboardPage() {
  const { user } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    todo: 0,
    progress: 0,
    done: 0,
    overdue: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await api.get("/dashboard");
        const data = res.data;
        const nextStats = data.stats || {};

        setTasks(data.recentTasks || []);
        setStats({
          total: nextStats.total || 0,
          todo: nextStats.todo || 0,
          progress: nextStats.inProgress || 0,
          done: nextStats.completed || 0,
          overdue: nextStats.overdue || 0,
        });
      } catch {
        setError("Failed to load dashboard data.");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) {
    return <div className="card text-sm text-slate-600">Loading dashboard...</div>;
  }

  if (error) {
    return <div className="card border-ember/30 text-ember text-sm">{error}</div>;
  }

  const firstName = user?.name?.split(" ")[0] || "User";

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Welcome, {firstName}</h1>
        <p className="mt-1 text-sm text-slate-500">Track your tasks and project progress.</p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <StatCard label="Total Tasks" value={stats.total} icon={ListTodo} />
        <StatCard label="To Do" value={stats.todo} icon={Clock3} />
        <StatCard label="In Progress" value={stats.progress} icon={FolderKanban} />
        <StatCard label="Completed" value={stats.done} icon={CheckCircle2} />
        <StatCard label="Overdue" value={stats.overdue} icon={AlertTriangle} />
      </div>

      {stats.total > 0 && (
        <div className="card">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900">Overall Progress</h2>
            <span className="text-sm font-semibold text-blue-600">
              {Math.round((stats.done / stats.total) * 100)}%
            </span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-slate-200">
            <div
              className="h-full rounded-full bg-blue-600"
              style={{ width: `${(stats.done / stats.total) * 100}%` }}
            />
          </div>
        </div>
      )}

      <div className="card">
        <h2 className="mb-4 text-lg font-semibold text-slate-900">Recent Tasks</h2>
        {tasks.length === 0 ? (
          <div className="py-10 text-center">
            <p className="font-medium text-slate-700">No tasks yet</p>
            <p className="mt-1 text-sm text-slate-500">Tasks will appear here after they are created.</p>
          </div>
        ) : (
          <TaskTable tasks={tasks} />
        )}
      </div>
    </div>
  );
}
