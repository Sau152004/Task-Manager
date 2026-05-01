export default function StatCard({ label, value, icon: Icon }) {
  return (
    <div className="stat-card">
      <div className="mb-3 flex items-center gap-2 text-slate-500">
        <Icon size={18} />
        <span className="text-sm font-medium">{label}</span>
      </div>
      <p className="text-3xl font-bold text-slate-900">{value}</p>
    </div>
  );
}
