import { useState } from "react";
import { Pencil, Plus, Trash2, Upload, X } from "lucide-react";
import { api } from "../../services/api";
const CATEGORIES = [
  "Full Stack",
  "MERN Stack",
  "Django",
  "React.js",
  "Python",
  "AI Projects",
  "Other"
];
const STATUSES = ["Live", "Completed", "In Development"];
const EMPTY_FORM = {
  name: "",
  shortDescription: "",
  detailedDescription: "",
  category: "MERN Stack",
  status: "Live",
  technologies: "",
  features: "",
  challenges: "",
  solutions: "",
  liveUrl: "",
  githubUrl: "",
  thumbnailUrl: "",
  featured: false,
  published: true
};
function AdminProjectsPanel({
  projects,
  onChanged
}) {
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [error, setError] = useState(null);
  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setShowForm(true);
    setError(null);
  };
  const openEdit = (p) => {
    setEditingId(p.id);
    setForm({
      name: p.name,
      shortDescription: p.shortDescription,
      detailedDescription: p.detailedDescription,
      category: p.category,
      status: p.status,
      technologies: p.technologies.join(", "),
      features: p.features.join(", "),
      challenges: p.challenges,
      solutions: p.solutions,
      liveUrl: p.liveUrl,
      githubUrl: p.githubUrl,
      thumbnailUrl: p.thumbnailUrl,
      featured: p.featured,
      published: p.published
    });
    setShowForm(true);
    setError(null);
  };
  const handleUploadThumbnail = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError(null);
    try {
      const media = await api.uploadFile(file, "project");
      setForm((prev) => ({ ...prev, thumbnailUrl: media.url }));
      setFeedback("Thumbnail uploaded.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setUploading(false);
    }
  };
  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setFeedback(null);
    const payload = {
      ...form,
      technologies: form.technologies.split(",").map((t) => t.trim()).filter(Boolean),
      features: form.features.split(",").map((f) => f.trim()).filter(Boolean)
    };
    try {
      if (editingId) {
        await api.updateProject(editingId, payload);
        setFeedback(`Updated "${form.name}".`);
      } else {
        await api.createProject(payload);
        setFeedback(`Created "${form.name}".`);
      }
      setShowForm(false);
      setEditingId(null);
      await onChanged();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save project.");
    } finally {
      setSaving(false);
    }
  };
  const handleTogglePublished = async (p) => {
    await api.updateProject(p.id, { published: !p.published });
    await onChanged();
  };
  const handleDelete = async (p) => {
    await api.deleteProject(p.id);
    setFeedback(`Deleted "${p.name}".`);
    await onChanged();
  };
  return <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-slate-950 dark:text-white">
            Projects Management
          </h2>
          <p className="text-sm text-slate-600 dark:text-[#A1A9BB]">
            Create, update, publish, or remove portfolio projects. Changes appear live immediately.
          </p>
        </div>

        <button
    type="button"
    onClick={openCreate}
    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#8B5CF6] text-white text-sm font-semibold hover:bg-[#7C3AED] transition-colors whitespace-nowrap shrink-0"
  >
          <Plus className="w-4 h-4" />
          <span>Add Project</span>
        </button>
      </div>

      {feedback && <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-sm text-emerald-700 dark:text-emerald-300">
          {feedback}
        </div>}
      {error && <div className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-4 py-2.5 text-sm text-rose-700 dark:text-rose-300">
          {error}
        </div>}

      {showForm && <form
    onSubmit={handleSave}
    className="rounded-xl border border-slate-200 dark:border-white/15 bg-white dark:bg-[#141C2E] p-6 space-y-4"
  >
          <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-white/10">
            <h3 className="font-display text-lg font-semibold text-slate-950 dark:text-white">
              {editingId ? "Edit Project" : "New Project"}
            </h3>
            <button
    type="button"
    onClick={() => setShowForm(false)}
    aria-label="Close project form"
    className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-white/10"
  >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="proj-name" className="block text-xs font-medium mb-1">
                Project Name
              </label>
              <input
    id="proj-name"
    required
    value={form.name}
    onChange={(e) => setForm({ ...form, name: e.target.value })}
    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-[#0D1322]"
  />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="proj-category" className="block text-xs font-medium mb-1">
                  Category
                </label>
                <select
    id="proj-category"
    value={form.category}
    onChange={(e) => setForm({ ...form, category: e.target.value })}
    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-[#0D1322]"
  >
                  {CATEGORIES.map((c) => <option key={c} value={c}>
                      {c}
                    </option>)}
                </select>
              </div>
              <div>
                <label htmlFor="proj-status" className="block text-xs font-medium mb-1">
                  Status
                </label>
                <select
    id="proj-status"
    value={form.status}
    onChange={(e) => setForm({ ...form, status: e.target.value })}
    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-[#0D1322]"
  >
                  {STATUSES.map((st) => <option key={st} value={st}>
                      {st}
                    </option>)}
                </select>
              </div>
            </div>

            <div className="md:col-span-2">
              <label htmlFor="proj-short" className="block text-xs font-medium mb-1">
                Short Description
              </label>
              <input
    id="proj-short"
    required
    value={form.shortDescription}
    onChange={(e) => setForm({ ...form, shortDescription: e.target.value })}
    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-[#0D1322]"
  />
            </div>

            <div className="md:col-span-2">
              <label htmlFor="proj-detail" className="block text-xs font-medium mb-1">
                Detailed Description
              </label>
              <textarea
    id="proj-detail"
    rows={3}
    value={form.detailedDescription}
    onChange={(e) => setForm({ ...form, detailedDescription: e.target.value })}
    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-[#0D1322]"
  />
            </div>

            <div>
              <label htmlFor="proj-tech" className="block text-xs font-medium mb-1">
                Technologies (comma separated)
              </label>
              <input
    id="proj-tech"
    value={form.technologies}
    onChange={(e) => setForm({ ...form, technologies: e.target.value })}
    placeholder="React.js, Node.js, MongoDB"
    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-[#0D1322]"
  />
            </div>

            <div>
              <label htmlFor="proj-features" className="block text-xs font-medium mb-1">
                Key Features (comma separated)
              </label>
              <input
    id="proj-features"
    value={form.features}
    onChange={(e) => setForm({ ...form, features: e.target.value })}
    placeholder="Auth, Dashboard, Export"
    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-[#0D1322]"
  />
            </div>

            <div>
              <label htmlFor="proj-live" className="block text-xs font-medium mb-1">
                Live Demo URL
              </label>
              <input
    id="proj-live"
    type="url"
    value={form.liveUrl}
    onChange={(e) => setForm({ ...form, liveUrl: e.target.value })}
    placeholder="https://..."
    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-[#0D1322]"
  />
            </div>

            <div>
              <label htmlFor="proj-github" className="block text-xs font-medium mb-1">
                GitHub URL
              </label>
              <input
    id="proj-github"
    type="url"
    value={form.githubUrl}
    onChange={(e) => setForm({ ...form, githubUrl: e.target.value })}
    placeholder="https://github.com/Onkarbirangal/..."
    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-[#0D1322]"
  />
            </div>

            <div className="md:col-span-2 flex flex-wrap items-end gap-3">
              <div className="flex-1 min-w-[220px]">
                <label htmlFor="proj-thumb" className="block text-xs font-medium mb-1">
                  Thumbnail URL
                </label>
                <input
    id="proj-thumb"
    value={form.thumbnailUrl}
    onChange={(e) => setForm({ ...form, thumbnailUrl: e.target.value })}
    placeholder="/uploads/... or https://..."
    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-[#0D1322]"
  />
              </div>
              <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-slate-300 dark:border-white/15 text-xs font-medium cursor-pointer hover:border-[#8B5CF6]">
                <Upload className="w-3.5 h-3.5" />
                <span>{uploading ? "Uploading..." : "Upload Image"}</span>
                <input
    type="file"
    accept="image/jpeg,image/png,image/webp"
    className="hidden"
    onChange={handleUploadThumbnail}
  />
              </label>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-6 pt-2 text-sm">
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
    type="checkbox"
    checked={form.published}
    onChange={(e) => setForm({ ...form, published: e.target.checked })}
  />
              <span>Published on public portfolio</span>
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
    type="checkbox"
    checked={form.featured}
    onChange={(e) => setForm({ ...form, featured: e.target.checked })}
  />
              <span>Featured project</span>
            </label>
          </div>

          <div className="flex items-center gap-3 pt-2">
            <button
    type="submit"
    disabled={saving}
    className="px-5 py-2.5 rounded-lg bg-[#8B5CF6] text-white text-sm font-semibold hover:bg-[#7C3AED] disabled:opacity-60"
  >
              {saving ? "Saving..." : editingId ? "Save Changes" : "Create Project"}
            </button>
            <button
    type="button"
    onClick={() => setShowForm(false)}
    className="px-4 py-2.5 rounded-lg border border-slate-300 dark:border-white/15 text-sm"
  >
              Cancel
            </button>
          </div>
        </form>}

      {
    /* Compact Data Table */
  }
      <div className="rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#141C2E] overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 dark:border-white/10 text-xs text-slate-500 dark:text-slate-400">
            <tr>
              <th className="px-4 py-3 font-medium">Project</th>
              <th className="px-4 py-3 font-medium">Category</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium text-right">Views</th>
              <th className="px-4 py-3 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-white/10">
            {projects.map((p) => <tr key={p.id} className="hover:bg-slate-50 dark:hover:bg-white/[0.02]">
                <td className="px-4 py-3">
                  <p className="font-medium text-slate-950 dark:text-white">{p.name}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 truncate max-w-xs">
                    {p.technologies.slice(0, 4).join(" \xB7 ")}
                  </p>
                </td>
                <td className="px-4 py-3 text-xs text-slate-600 dark:text-slate-300">
                  {p.category}
                </td>
                <td className="px-4 py-3 text-xs">
                  <button
    type="button"
    onClick={() => void handleTogglePublished(p)}
    className={`font-medium underline-offset-2 hover:underline ${p.published ? "text-emerald-700 dark:text-emerald-400" : "text-amber-700 dark:text-amber-400"}`}
  >
                    {p.published ? "Published" : "Draft"}
                  </button>
                  <span className="text-slate-400"> · {p.status}</span>
                </td>
                <td className="px-4 py-3 text-right font-mono text-xs tabular-nums text-slate-600 dark:text-slate-300">
                  {p.views}
                </td>
                <td className="px-4 py-3 text-right">
                  <div className="inline-flex items-center gap-2">
                    <button
    type="button"
    onClick={() => openEdit(p)}
    aria-label={`Edit ${p.name}`}
    className="p-2 rounded-lg border border-slate-200 dark:border-white/10 hover:border-[#8B5CF6]"
  >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
    type="button"
    onClick={() => void handleDelete(p)}
    aria-label={`Delete ${p.name}`}
    className="p-2 rounded-lg border border-slate-200 dark:border-white/10 text-rose-600 dark:text-rose-400 hover:border-rose-500"
  >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </td>
              </tr>)}
          </tbody>
        </table>
      </div>
    </div>;
}
export {
  AdminProjectsPanel
};
