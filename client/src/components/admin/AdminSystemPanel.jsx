import { useMemo, useState } from "react";
import { Activity, Database, Download, Search, Server, ShieldCheck } from "lucide-react";
import { api } from "../../services/api";
function AdminSystemPanel({
  stats,
  activityLogs,
  aiStatus
}) {
  const [search, setSearch] = useState("");
  const [entityFilter, setEntityFilter] = useState("All");
  const [exporting, setExporting] = useState(false);
  const entities = useMemo(() => {
    const set = /* @__PURE__ */ new Set(["All"]);
    for (const log of activityLogs) {
      if (log.entity) set.add(log.entity);
    }
    return Array.from(set);
  }, [activityLogs]);
  const filteredLogs = useMemo(() => {
    const q = search.trim().toLowerCase();
    return activityLogs.filter((log) => {
      const entityOk = entityFilter === "All" || log.entity === entityFilter;
      const qOk = !q || log.action.toLowerCase().includes(q) || log.entity.toLowerCase().includes(q) || log.details.toLowerCase().includes(q);
      return entityOk && qOk;
    });
  }, [activityLogs, entityFilter, search]);
  const handleExportBackup = async () => {
    setExporting(true);
    try {
      const blob = await api.exportBackup();
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `onkar-portfolio-backup-${(/* @__PURE__ */ new Date()).toISOString().slice(0, 10)}.json`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    } finally {
      setExporting(false);
    }
  };
  return <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-slate-950 dark:text-white">
            Activity Logs &amp; System Health
          </h2>
          <p className="text-sm text-slate-600 dark:text-[#A1A9BB]">
            Inspect database mode, API &amp; AI readiness, audit logs, and export safe JSON backups.
          </p>
        </div>

        <button
    type="button"
    disabled={exporting}
    onClick={() => void handleExportBackup()}
    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#8B5CF6] text-white text-sm font-semibold hover:bg-[#7C3AED] disabled:opacity-50"
  >
          <Download className="w-4 h-4" />
          <span>{exporting ? "Exporting..." : "Export Portfolio Backup (JSON)"}</span>
        </button>
      </div>

      {
    /* System Health Cards */
  }
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#141C2E] p-5 space-y-1.5">
          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <Database className="w-4 h-4 text-[#8B5CF6]" />
            <span>Database Engine</span>
          </div>
          <p className="font-mono text-sm font-semibold text-slate-950 dark:text-white">
            {stats.storageMode === "mongodb" ? "MongoDB (onkar_portfolio)" : "Local JSON Persistence"}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {stats.storageMode === "mongodb" ? "Connected via MONGODB_URI" : "Set MONGODB_URI for Atlas / Compass"}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#141C2E] p-5 space-y-1.5">
          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <Server className="w-4 h-4 text-emerald-500" />
            <span>REST API &amp; SEO Routes</span>
          </div>
          <p className="font-mono text-sm font-semibold text-slate-950 dark:text-white">
            Operational
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            /api/health · /robots.txt · /sitemap.xml
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#141C2E] p-5 space-y-1.5">
          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <Activity className="w-4 h-4 text-[#06B6D4]" />
            <span>AI Provider Status</span>
          </div>
          <p className="font-mono text-sm font-semibold text-slate-950 dark:text-white">
            {aiStatus.configured ? aiStatus.label : "Awaiting Env Secret"}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {aiStatus.enabled ? "Public AI Enabled" : "Paused by Admin"} · {stats.totalAiRequests} calls
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#141C2E] p-5 space-y-1.5">
          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <ShieldCheck className="w-4 h-4 text-emerald-500" />
            <span>Backup Hygiene</span>
          </div>
          <p className="font-mono text-sm font-semibold text-slate-950 dark:text-white">
            Safe JSON Export
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Excludes password hashes &amp; secrets
          </p>
        </div>
      </div>

      {
    /* Searchable Activity Logs */
  }
      <section className="rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#141C2E] p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="font-display text-base font-semibold text-slate-950 dark:text-white">
              Admin &amp; Site Activity Audit Log ({filteredLogs.length})
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Chronological record of admin edits, uploads, AI previews, and incoming messages.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
    aria-label="Filter logs by entity"
    value={entityFilter}
    onChange={(e) => setEntityFilter(e.target.value)}
    className="px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-[#0D1322]"
  >
              {entities.map((ent) => <option key={ent} value={ent}>
                  {ent}
                </option>)}
            </select>

            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
    type="search"
    aria-label="Search activity logs"
    value={search}
    onChange={(e) => setSearch(e.target.value)}
    placeholder="Search logs..."
    className="pl-8 pr-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-[#0D1322]"
  />
            </div>
          </div>
        </div>

        {filteredLogs.length === 0 ? <p className="text-sm text-slate-500 dark:text-slate-400 py-6 text-center">
            No matching activity log entries yet.
          </p> : <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-white/10 text-slate-500 dark:text-slate-400">
                  <th className="py-2 pr-3 font-medium">Timestamp</th>
                  <th className="py-2 pr-3 font-medium">Action</th>
                  <th className="py-2 pr-3 font-medium">Entity</th>
                  <th className="py-2 font-medium">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/70 dark:divide-white/10">
                {filteredLogs.map((log) => <tr key={log.id}>
                    <td className="py-2.5 pr-3 font-mono whitespace-nowrap text-slate-500">
                      {new Date(log.timestamp).toLocaleString()}
                    </td>
                    <td className="py-2.5 pr-3 font-semibold text-slate-900 dark:text-white">
                      {log.action}
                    </td>
                    <td className="py-2.5 pr-3 font-mono text-[#7C3AED] dark:text-[#22D3EE]">
                      {log.entity}
                    </td>
                    <td className="py-2.5 text-slate-600 dark:text-[#A1A9BB]">{log.details}</td>
                  </tr>)}
              </tbody>
            </table>
          </div>}
      </section>
    </div>;
}
export {
  AdminSystemPanel
};
