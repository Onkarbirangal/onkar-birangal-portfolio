import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  Check,
  Copy,
  Download,
  FileText,
  Mail,
  Save,
  Search,
  Sparkles,
  Trash2,
  Upload
} from "lucide-react";
import { api } from "../../services/api";
import { useMotion } from "../animations";
function AdminMessagesPanel({
  messages,
  onChanged
}) {
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return messages.filter((m) => {
      const statusOk = filter === "all" || m.status === filter;
      const qOk = !q || m.fullName.toLowerCase().includes(q) || m.email.toLowerCase().includes(q) || m.subject.toLowerCase().includes(q) || m.message.toLowerCase().includes(q);
      return statusOk && qOk;
    });
  }, [messages, filter, search]);
  return <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-slate-950 dark:text-white">
            Contact Messages Inbox
          </h2>
          <p className="text-sm text-slate-600 dark:text-[#A1A9BB]">
            Review, search, update statuses, or reply to inquiries submitted from your public site.
          </p>
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
    aria-label="Search messages"
    type="search"
    value={search}
    onChange={(e) => setSearch(e.target.value)}
    placeholder="Search messages..."
    className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-white/15 bg-white dark:bg-[#141C2E]"
  />
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-lg bg-slate-100 dark:bg-[#101625] border border-slate-200 dark:border-white/10 w-fit">
        {["all", "unread", "read", "replied", "archived"].map((tab) => <button
    key={tab}
    type="button"
    onClick={() => setFilter(tab)}
    className={`px-3 py-1.5 text-xs font-medium rounded-md capitalize transition-colors ${filter === tab ? "bg-white dark:bg-[#8B5CF6] text-slate-950 dark:text-white shadow-sm" : "text-slate-600 dark:text-slate-400"}`}
  >
            {tab}
          </button>)}
      </div>

      {filtered.length === 0 ? <div className="rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#141C2E] p-10 text-center text-sm text-slate-500 dark:text-slate-400">
          No messages in this view yet. Inquiries submitted via the Contact form will appear here.
        </div> : <div className="space-y-4">
          {filtered.map((msg, idx) => <motion.article
    key={msg.id}
    initial={{ opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.24, delay: Math.min(idx * 0.04, 0.24) }}
    className="rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#141C2E] p-5 space-y-3 hover:border-[#8B5CF6]/40 transition-colors"
  >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-slate-500 dark:text-slate-400">
                    <span
    className={msg.status === "unread" ? "text-[#7C3AED] dark:text-[#22D3EE] font-semibold uppercase" : "uppercase"}
  >
                      {msg.status}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{new Date(msg.createdAt).toLocaleString()}</span>
                  </div>
                  <h3 className="font-display text-base font-semibold text-slate-950 dark:text-white mt-1">
                    {msg.subject}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-[#A1A9BB]">
                    From {msg.fullName} ({msg.email})
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <select
    aria-label={`Change status for ${msg.subject}`}
    value={msg.status}
    onChange={(e) => void api.updateMessageStatus(msg.id, e.target.value).then(onChanged)}
    className="px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-[#0D1322]"
  >
                    <option value="unread">Unread</option>
                    <option value="read">Read</option>
                    <option value="replied">Replied</option>
                    <option value="archived">Archived</option>
                  </select>

                  <a
    href={`mailto:${msg.email}?subject=${encodeURIComponent(`Re: ${msg.subject}`)}`}
    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-white/15 hover:border-[#8B5CF6]"
  >
                    <Mail className="w-3.5 h-3.5" />
                    <span>Reply</span>
                  </a>

                  <button
    type="button"
    onClick={() => void api.deleteMessage(msg.id).then(onChanged)}
    aria-label={`Delete message ${msg.subject}`}
    className="p-1.5 rounded-lg border border-slate-200 dark:border-white/10 text-rose-600 dark:text-rose-400 hover:border-rose-500"
  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <p className="text-sm text-slate-700 dark:text-slate-200 whitespace-pre-wrap leading-relaxed pt-2 border-t border-slate-200/80 dark:border-white/10">
                {msg.message}
              </p>
            </motion.article>)}
        </div>}
    </div>;
}
function AdminResumeAndMediaPanel({
  resume,
  media,
  onChanged
}) {
  const [version, setVersion] = useState(resume.version);
  const [summary, setSummary] = useState(resume.summary);
  const [uploading, setUploading] = useState(false);
  const [notice, setNotice] = useState(null);
  const [copiedId, setCopiedId] = useState(null);
  const handleUpload = async (e, category) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setNotice(null);
    try {
      const uploaded = await api.uploadFile(file, category);
      setNotice(`Uploaded ${uploaded.originalName}`);
      await onChanged();
    } catch (err) {
      setNotice(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setUploading(false);
    }
  };
  const handleSaveResumeMeta = async (e) => {
    e.preventDefault();
    await api.updateResume({ version, summary });
    setNotice("Resume metadata updated.");
    await onChanged();
  };
  const handleDeleteResume = async () => {
    setUploading(true);
    setNotice(null);
    try {
      await api.deleteResume();
      setNotice("Active resume PDF removed.");
      await onChanged();
    } catch (err) {
      setNotice(err instanceof Error ? err.message : "Unable to remove resume.");
    } finally {
      setUploading(false);
    }
  };
  const copyUrl = (id, url) => {
    navigator.clipboard.writeText(url).catch(() => {
    });
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  };
  return <div className="space-y-8">
      <div>
        <h2 className="font-display text-2xl font-bold text-slate-950 dark:text-white">
          Resume & Media Library
        </h2>
        <p className="text-sm text-slate-600 dark:text-[#A1A9BB]">
          Upload, replace, or remove a validated PDF resume (max 5MB) and manage portfolio images.
        </p>
      </div>

      <AnimatePresence>
        {notice && <motion.div
    initial={{ opacity: 0, y: -8 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: -6 }}
    transition={{ duration: 0.2 }}
    className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-sm text-emerald-700 dark:text-emerald-300"
  >
            {notice}
          </motion.div>}
      </AnimatePresence>

      {
    /* Resume Management */
  }
      <form
    onSubmit={handleSaveResumeMeta}
    className="rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#141C2E] p-6 space-y-4"
  >
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <FileText className="w-5 h-5 text-[#8B5CF6]" />
            <div>
              <h3 className="font-display text-base font-semibold text-slate-950 dark:text-white">
                Active Resume Asset
              </h3>
              <p className="text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                {resume.fileName} · {resume.downloads} downloads
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <label className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#8B5CF6] text-white text-xs font-semibold cursor-pointer hover:bg-[#7C3AED]">
              <Upload className="w-3.5 h-3.5" />
              <span>{uploading ? "Working..." : resume.fileUrl ? "Replace PDF Resume" : "Upload PDF Resume"}</span>
              <input
      type="file"
      accept="application/pdf"
      className="hidden"
      onChange={(e) => void handleUpload(e, "resume")}
    />
            </label>
            {resume.fileUrl && <button
      type="button"
      disabled={uploading}
      onClick={() => void handleDeleteResume()}
      className="cursor-pointer inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-rose-500/40 text-rose-600 dark:text-rose-400 text-xs font-semibold hover:bg-rose-500/10 disabled:opacity-60"
    >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete Resume</span>
              </button>}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
          <div>
            <label htmlFor="res-version" className="block text-xs font-medium mb-1">
              Version Tag
            </label>
            <input
    id="res-version"
    value={version}
    onChange={(e) => setVersion(e.target.value)}
    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-[#0D1322]"
  />
          </div>
          <div className="md:col-span-2">
            <label htmlFor="res-summary" className="block text-xs font-medium mb-1">
              Resume Notes
            </label>
            <input
    id="res-summary"
    value={summary}
    onChange={(e) => setSummary(e.target.value)}
    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-[#0D1322]"
  />
          </div>
        </div>

        <button
    type="submit"
    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-300 dark:border-white/15 text-xs font-semibold hover:border-[#8B5CF6]"
  >
          <Save className="w-3.5 h-3.5" />
          <span>Save Resume Details</span>
        </button>
      </form>

      {
    /* Media Library */
  }
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <h3 className="font-display text-lg font-semibold text-slate-950 dark:text-white">
            Media Library ({media.length})
          </h3>
          <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-slate-300 dark:border-white/15 text-xs font-medium cursor-pointer hover:border-[#8B5CF6]">
            <Upload className="w-3.5 h-3.5" />
            <span>Upload Image</span>
            <input
    type="file"
    accept="image/jpeg,image/png,image/webp"
    className="hidden"
    onChange={(e) => void handleUpload(e, "image")}
  />
          </label>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {media.map((item) => <div
    key={item.id}
    className="rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#141C2E] overflow-hidden flex flex-col justify-between"
  >
              {item.mimeType.startsWith("image/") ? <img
    src={item.url}
    alt={item.originalName}
    referrerPolicy="no-referrer"
    className="w-full h-36 object-cover bg-[#0D1322]"
  /> : <div className="h-36 flex items-center justify-center bg-slate-100 dark:bg-[#0D1322] text-slate-500">
                  <FileText className="w-8 h-8" />
                </div>}

              <div className="p-4 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-xs font-medium text-slate-900 dark:text-white truncate">
                    {item.originalName}
                  </p>
                  <p className="text-[11px] font-mono text-slate-500 truncate">{item.url}</p>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
    type="button"
    onClick={() => copyUrl(item.id, item.url)}
    aria-label={`Copy URL for ${item.originalName}`}
    className="p-1.5 rounded-lg border border-slate-200 dark:border-white/10 hover:border-[#8B5CF6]"
  >
                    {copiedId === item.id ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                  <button
    type="button"
    onClick={() => void api.deleteMedia(item.id).then(onChanged)}
    aria-label={`Delete ${item.originalName}`}
    className="p-1.5 rounded-lg border border-slate-200 dark:border-white/10 text-rose-500 hover:border-rose-500"
  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>)}
        </div>
      </div>
    </div>;
}
function AdminSettingsPanel({
  settings,
  onChanged
}) {
  const { capabilities, preferences, updatePreferences } = useMotion();
  const [form, setForm] = useState(settings);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [notice, setNotice] = useState(null);
  const [pwdNotice, setPwdNotice] = useState(null);
  const handleSaveSettings = async (e) => {
    e.preventDefault();
    await api.updateSettings(form);
    setNotice("SEO and site settings saved.");
    await onChanged();
  };
  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPwdNotice(null);
    try {
      const res = await api.changePassword(currentPassword, newPassword);
      setPwdNotice(res.message);
      setCurrentPassword("");
      setNewPassword("");
    } catch (err) {
      setPwdNotice(err instanceof Error ? err.message : "Unable to update password.");
    }
  };
  const handleExportBackup = async () => {
    const blob = await api.exportBackup();
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "onkar-portfolio-backup.json";
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };
  return <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-slate-950 dark:text-white">
            SEO, Site Settings & Security
          </h2>
          <p className="text-sm text-slate-600 dark:text-[#A1A9BB]">
            Configure metadata, brand mark, backup exports, and administrator password security.
          </p>
        </div>

        <button
    type="button"
    onClick={() => void handleExportBackup()}
    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-300 dark:border-white/15 bg-white dark:bg-[#141C2E] text-sm font-medium hover:border-[#8B5CF6]"
  >
          <Download className="w-4 h-4" />
          <span>Export JSON Backup</span>
        </button>
      </div>

      <AnimatePresence>
        {notice && <motion.div
    initial={{ opacity: 0, y: -8 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: -6 }}
    transition={{ duration: 0.2 }}
    className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-sm text-emerald-700 dark:text-emerald-300"
  >
            {notice}
          </motion.div>}
      </AnimatePresence>

      <form
    onSubmit={handleSaveSettings}
    className="rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#141C2E] p-6 space-y-4"
  >
        <h3 className="font-display text-base font-semibold text-slate-950 dark:text-white">
          SEO & Branding
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="set-title" className="block text-xs font-medium mb-1">
              Site Title
            </label>
            <input
    id="set-title"
    value={form.siteTitle}
    onChange={(e) => setForm({ ...form, siteTitle: e.target.value })}
    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-[#0D1322]"
  />
          </div>
          <div>
            <label htmlFor="set-brand" className="block text-xs font-medium mb-1">
              Navbar Brand Mark
            </label>
            <input
    id="set-brand"
    value={form.brandMark}
    onChange={(e) => setForm({ ...form, brandMark: e.target.value })}
    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-[#0D1322]"
  />
          </div>
          <div className="md:col-span-2">
            <label htmlFor="set-desc" className="block text-xs font-medium mb-1">
              Meta Description
            </label>
            <textarea
    id="set-desc"
    rows={2}
    value={form.metaDescription}
    onChange={(e) => setForm({ ...form, metaDescription: e.target.value })}
    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-[#0D1322]"
  />
          </div>
          <div className="md:col-span-2">
            <label htmlFor="set-footer" className="block text-xs font-medium mb-1">
              Footer Tagline
            </label>
            <input
    id="set-footer"
    value={form.footerTagline}
    onChange={(e) => setForm({ ...form, footerTagline: e.target.value })}
    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-[#0D1322]"
  />
          </div>
        </div>
        <div className="pt-4 border-t border-slate-200 dark:border-white/10 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#8B5CF6] dark:text-[#22D3EE]" />
              <h4 className="font-display text-sm font-semibold text-slate-950 dark:text-white">
                Animation &amp; Motion Controls
              </h4>
            </div>
            <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400 capitalize">
              Detected: {capabilities.tier} · {capabilities.mode} mode
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="flex items-start gap-3 p-3 rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50/70 dark:bg-[#0D1322]/70 cursor-pointer">
              <input
    type="checkbox"
    checked={form.enableAnimations}
    onChange={(e) => setForm({ ...form, enableAnimations: e.target.checked })}
    className="mt-0.5 accent-[#8B5CF6]"
  />
              <span className="text-xs leading-relaxed">
                <strong className="block text-slate-900 dark:text-white">
                  Global Portfolio Animations
                </strong>
                <span className="text-slate-500 dark:text-slate-400">
                  Persisted site-wide setting for scroll reveals and page transitions.
                </span>
              </span>
            </label>

            <label className="flex items-start gap-3 p-3 rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50/70 dark:bg-[#0D1322]/70 cursor-pointer">
              <input
    type="checkbox"
    checked={preferences.enable3D}
    onChange={(e) => updatePreferences({ enable3D: e.target.checked })}
    className="mt-0.5 accent-[#8B5CF6]"
  />
              <span className="text-xs leading-relaxed">
                <strong className="block text-slate-900 dark:text-white">
                  Hero 3D Geometric Core
                </strong>
                <span className="text-slate-500 dark:text-slate-400">
                  Desktop Three.js developer accent with automatic SVG fallback.
                </span>
              </span>
            </label>

            <label className="flex items-start gap-3 p-3 rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50/70 dark:bg-[#0D1322]/70 cursor-pointer">
              <input
    type="checkbox"
    checked={preferences.enableCursor}
    onChange={(e) => updatePreferences({ enableCursor: e.target.checked })}
    className="mt-0.5 accent-[#8B5CF6]"
  />
              <span className="text-xs leading-relaxed">
                <strong className="block text-slate-900 dark:text-white">
                  Desktop Cursor Ring
                </strong>
                <span className="text-slate-500 dark:text-slate-400">
                  Interactive pointer ring &amp; project hover label (auto-off on touch).
                </span>
              </span>
            </label>

            <label className="flex items-start gap-3 p-3 rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50/70 dark:bg-[#0D1322]/70 cursor-pointer">
              <input
    type="checkbox"
    checked={preferences.enableParticles}
    onChange={(e) => updatePreferences({ enableParticles: e.target.checked })}
    className="mt-0.5 accent-[#8B5CF6]"
  />
              <span className="text-xs leading-relaxed">
                <strong className="block text-slate-900 dark:text-white">
                  Ambient Aurora &amp; Particles
                </strong>
                <span className="text-slate-500 dark:text-slate-400">
                  Layered grid, aurora glow, and lightweight particle canvas.
                </span>
              </span>
            </label>
          </div>
        </div>

        <button
    type="submit"
    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#8B5CF6] text-white text-sm font-semibold hover:bg-[#7C3AED] transition-colors"
  >
          <Save className="w-4 h-4" />
          <span>Save Settings</span>
        </button>
      </form>

      <form
    onSubmit={handleChangePassword}
    className="rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#141C2E] p-6 space-y-4 max-w-xl"
  >
        <h3 className="font-display text-base font-semibold text-slate-950 dark:text-white">
          Change Administrator Password
        </h3>
        {pwdNotice && <p className="text-xs font-medium text-[#7C3AED] dark:text-[#22D3EE]">{pwdNotice}</p>}
        <div>
          <label htmlFor="sec-cur" className="block text-xs font-medium mb-1">
            Current Password
          </label>
          <input
    id="sec-cur"
    type="password"
    required
    value={currentPassword}
    onChange={(e) => setCurrentPassword(e.target.value)}
    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-[#0D1322]"
  />
        </div>
        <div>
          <label htmlFor="sec-new" className="block text-xs font-medium mb-1">
            New Password (min 8 characters)
          </label>
          <input
    id="sec-new"
    type="password"
    required
    minLength={8}
    value={newPassword}
    onChange={(e) => setNewPassword(e.target.value)}
    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-[#0D1322]"
  />
        </div>
        <button
    type="submit"
    className="px-5 py-2 rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-950 text-sm font-semibold"
  >
          Update Password
        </button>
      </form>
    </div>;
}
export {
  AdminMessagesPanel,
  AdminResumeAndMediaPanel,
  AdminSettingsPanel
};
