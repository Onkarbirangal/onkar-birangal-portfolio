import { useState } from "react";
import { Plus, Save, Trash2 } from "lucide-react";
import { api } from "../../services/api";
const SKILL_CATEGORIES = [
  "Programming",
  "Frontend",
  "Backend",
  "Databases",
  "Tools",
  "Core Concepts"
];
function AdminProfilePanel({
  profile,
  onChanged
}) {
  const [form, setForm] = useState({
    ...profile,
    animatedRolesText: profile.animatedRoles.join(", ")
  });
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState(null);
  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setStatus(null);
    try {
      await api.updateProfile({
        ...form,
        animatedRoles: form.animatedRolesText.split(",").map((r) => r.trim()).filter(Boolean)
      });
      setStatus("Profile updated and published live.");
      await onChanged();
    } catch (err) {
      setStatus(err instanceof Error ? err.message : "Update failed.");
    } finally {
      setSaving(false);
    }
  };
  return <form onSubmit={handleSubmit} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-slate-950 dark:text-white">
            Profile & About Management
          </h2>
          <p className="text-sm text-slate-600 dark:text-[#A1A9BB]">
            Edit personal details, hero headline, bio, contact info, and availability notice.
          </p>
        </div>
        <button
    type="submit"
    disabled={saving}
    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#8B5CF6] text-white text-sm font-semibold hover:bg-[#7C3AED] disabled:opacity-60"
  >
          <Save className="w-4 h-4" />
          <span>{saving ? "Saving..." : "Save Profile"}</span>
        </button>
      </div>

      {status && <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-sm text-emerald-700 dark:text-emerald-300">
          {status}
        </div>}

      <div className="rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#141C2E] p-6 grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label htmlFor="prof-name" className="block text-xs font-medium mb-1">
            Full Name
          </label>
          <input
    id="prof-name"
    value={form.fullName}
    onChange={(e) => setForm({ ...form, fullName: e.target.value })}
    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-[#0D1322]"
  />
        </div>
        <div>
          <label htmlFor="prof-title" className="block text-xs font-medium mb-1">
            Professional Title
          </label>
          <input
    id="prof-title"
    value={form.professionalTitle}
    onChange={(e) => setForm({ ...form, professionalTitle: e.target.value })}
    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-[#0D1322]"
  />
        </div>
        <div className="md:col-span-2">
          <label htmlFor="prof-roles" className="block text-xs font-medium mb-1">
            Animated Hero Roles (comma separated)
          </label>
          <input
    id="prof-roles"
    value={form.animatedRolesText}
    onChange={(e) => setForm({ ...form, animatedRolesText: e.target.value })}
    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-[#0D1322]"
  />
        </div>
        <div className="md:col-span-2">
          <label htmlFor="prof-tagline" className="block text-xs font-medium mb-1">
            Hero Tagline
          </label>
          <input
    id="prof-tagline"
    value={form.tagline}
    onChange={(e) => setForm({ ...form, tagline: e.target.value })}
    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-[#0D1322]"
  />
        </div>
        <div className="md:col-span-2">
          <label htmlFor="prof-hero-desc" className="block text-xs font-medium mb-1">
            Hero Description
          </label>
          <textarea
    id="prof-hero-desc"
    rows={2}
    value={form.heroDescription}
    onChange={(e) => setForm({ ...form, heroDescription: e.target.value })}
    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-[#0D1322]"
  />
        </div>
        <div className="md:col-span-2">
          <label htmlFor="prof-about" className="block text-xs font-medium mb-1">
            About Me Introduction
          </label>
          <textarea
    id="prof-about"
    rows={3}
    value={form.aboutIntro}
    onChange={(e) => setForm({ ...form, aboutIntro: e.target.value })}
    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-[#0D1322]"
  />
        </div>
        <div>
          <label htmlFor="prof-email" className="block text-xs font-medium mb-1">
            Email
          </label>
          <input
    id="prof-email"
    type="email"
    value={form.email}
    onChange={(e) => setForm({ ...form, email: e.target.value })}
    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-[#0D1322]"
  />
        </div>
        <div>
          <label htmlFor="prof-phone" className="block text-xs font-medium mb-1">
            Phone
          </label>
          <input
    id="prof-phone"
    value={form.phone}
    onChange={(e) => setForm({ ...form, phone: e.target.value })}
    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-[#0D1322]"
  />
        </div>
        <div>
          <label htmlFor="prof-location" className="block text-xs font-medium mb-1">
            Location
          </label>
          <input
    id="prof-location"
    value={form.location}
    onChange={(e) => setForm({ ...form, location: e.target.value })}
    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-[#0D1322]"
  />
        </div>
        <div>
          <label htmlFor="prof-avatar" className="block text-xs font-medium mb-1">
            Profile Avatar URL
          </label>
          <input
    id="prof-avatar"
    value={form.avatarUrl}
    onChange={(e) => setForm({ ...form, avatarUrl: e.target.value })}
    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-[#0D1322]"
  />
        </div>
        <div>
          <label htmlFor="prof-github" className="block text-xs font-medium mb-1">
            GitHub URL
          </label>
          <input
    id="prof-github"
    value={form.githubUrl}
    onChange={(e) => setForm({ ...form, githubUrl: e.target.value })}
    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-[#0D1322]"
  />
        </div>
        <div>
          <label htmlFor="prof-linkedin" className="block text-xs font-medium mb-1">
            LinkedIn URL
          </label>
          <input
    id="prof-linkedin"
    value={form.linkedinUrl}
    onChange={(e) => setForm({ ...form, linkedinUrl: e.target.value })}
    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-[#0D1322]"
  />
        </div>
        <div className="md:col-span-2 pt-2 border-t border-slate-200 dark:border-white/10 flex flex-wrap items-center gap-4">
          <label className="inline-flex items-center gap-2 text-sm cursor-pointer">
            <input
    type="checkbox"
    checked={form.showAvailability}
    onChange={(e) => setForm({ ...form, showAvailability: e.target.checked })}
  />
            <span>Display availability notice on public hero</span>
          </label>
          <input
    aria-label="Availability message"
    value={form.availabilityText}
    onChange={(e) => setForm({ ...form, availabilityText: e.target.value })}
    className="flex-1 min-w-[220px] px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-[#0D1322]"
  />
        </div>
      </div>
    </form>;
}
function AdminSkillsPanel({
  skills,
  onChanged
}) {
  const [name, setName] = useState("");
  const [category, setCategory] = useState("Frontend");
  const [description, setDescription] = useState("");
  const [level, setLevel] = useState("");
  const [saving, setSaving] = useState(false);
  const handleAdd = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    setSaving(true);
    try {
      await api.createSkill({ name: name.trim(), category, description: description.trim(), level: level.trim() || void 0 });
      setName("");
      setDescription("");
      setLevel("");
      await onChanged();
    } finally {
      setSaving(false);
    }
  };
  return <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold text-slate-950 dark:text-white">
          Technical Skills Management
        </h2>
        <p className="text-sm text-slate-600 dark:text-[#A1A9BB]">
          Add or remove categorized skills. Optional proficiency labels are only displayed when you set them.
        </p>
      </div>

      <form
    onSubmit={handleAdd}
    className="rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#141C2E] p-5 grid grid-cols-1 md:grid-cols-12 gap-3 items-end"
  >
        <div className="md:col-span-3">
          <label htmlFor="skill-name" className="block text-xs font-medium mb-1">
            Skill Name
          </label>
          <input
    id="skill-name"
    required
    value={name}
    onChange={(e) => setName(e.target.value)}
    placeholder="e.g. Docker"
    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-[#0D1322]"
  />
        </div>
        <div className="md:col-span-2">
          <label htmlFor="skill-cat" className="block text-xs font-medium mb-1">
            Category
          </label>
          <select
    id="skill-cat"
    value={category}
    onChange={(e) => setCategory(e.target.value)}
    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-[#0D1322]"
  >
            {SKILL_CATEGORIES.map((c) => <option key={c} value={c}>
                {c}
              </option>)}
          </select>
        </div>
        <div className="md:col-span-4">
          <label htmlFor="skill-desc" className="block text-xs font-medium mb-1">
            Description
          </label>
          <input
    id="skill-desc"
    value={description}
    onChange={(e) => setDescription(e.target.value)}
    placeholder="How you apply this skill..."
    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-[#0D1322]"
  />
        </div>
        <div className="md:col-span-2">
          <label htmlFor="skill-lvl" className="block text-xs font-medium mb-1">
            Level (Optional)
          </label>
          <input
    id="skill-lvl"
    value={level}
    onChange={(e) => setLevel(e.target.value)}
    placeholder="Core / Intermediate"
    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-[#0D1322]"
  />
        </div>
        <div className="md:col-span-1">
          <button
    type="submit"
    disabled={saving}
    className="w-full inline-flex items-center justify-center gap-1 px-3 py-2 rounded-lg bg-[#8B5CF6] text-white text-sm font-medium hover:bg-[#7C3AED]"
  >
            <Plus className="w-4 h-4" />
            <span>Add</span>
          </button>
        </div>
      </form>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        {skills.map((s) => <div
    key={s.id}
    className="rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#141C2E] p-4 flex items-start justify-between gap-3"
  >
            <div className="min-w-0">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {s.category} {s.level ? `\xB7 ${s.level}` : ""}
              </p>
              <p className="font-semibold text-sm text-slate-950 dark:text-white mt-0.5">{s.name}</p>
              <p className="text-xs text-slate-600 dark:text-[#A1A9BB] mt-1">{s.description}</p>
            </div>
            <button
    type="button"
    onClick={() => void api.deleteSkill(s.id).then(onChanged)}
    aria-label={`Delete skill ${s.name}`}
    className="p-1.5 rounded-lg text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 shrink-0"
  >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>)}
      </div>
    </div>;
}
function AdminAcademicsPanel({
  education,
  training,
  experience,
  achievements,
  onChanged
}) {
  const [eduEdits, setEduEdits] = useState(
    Object.fromEntries(education.map((e) => [e.id, e]))
  );
  const [newAchTitle, setNewAchTitle] = useState("");
  const [newAchCategory, setNewAchCategory] = useState("Engineering");
  const [newAchDesc, setNewAchDesc] = useState("");
  const [savedNotice, setSavedNotice] = useState(null);
  const handleSaveEducation = async (id) => {
    const record = eduEdits[id];
    if (!record) return;
    await api.updateEducation(id, record);
    setSavedNotice(`Saved "${record.degree}".`);
    await onChanged();
  };
  const handleAddAchievement = async (e) => {
    e.preventDefault();
    if (!newAchTitle.trim()) return;
    await api.createAchievement({
      title: newAchTitle.trim(),
      category: newAchCategory,
      description: newAchDesc.trim()
    });
    setNewAchTitle("");
    setNewAchDesc("");
    setSavedNotice("Added achievement.");
    await onChanged();
  };
  return <div className="space-y-8">
      <div>
        <h2 className="font-display text-2xl font-bold text-slate-950 dark:text-white">
          Education, Training & Milestones
        </h2>
        <p className="text-sm text-slate-600 dark:text-[#A1A9BB]">
          Keep your MCA college details, undergraduate records, training, and verified achievements up to date.
        </p>
      </div>

      {savedNotice && <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-sm text-emerald-700 dark:text-emerald-300">
          {savedNotice}
        </div>}

      {
    /* Editable Education Records */
  }
      <div className="space-y-4">
        <h3 className="font-display text-lg font-semibold text-slate-950 dark:text-white">
          Education Records
        </h3>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {education.map((edu) => {
    const current = eduEdits[edu.id] || edu;
    return <div
      key={edu.id}
      className="rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#141C2E] p-5 space-y-3"
    >
                <input
      aria-label="Degree title"
      value={current.degree}
      onChange={(e) => setEduEdits({ ...eduEdits, [edu.id]: { ...current, degree: e.target.value } })}
      className="w-full px-3 py-2 text-sm font-semibold rounded-lg border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-[#0D1322]"
    />
                <input
      aria-label="Institution name"
      value={current.institution}
      onChange={(e) => setEduEdits({
        ...eduEdits,
        [edu.id]: { ...current, institution: e.target.value }
      })}
      className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-[#0D1322]"
    />
                <div className="grid grid-cols-2 gap-3">
                  <input
      aria-label="Period"
      value={current.period}
      onChange={(e) => setEduEdits({ ...eduEdits, [edu.id]: { ...current, period: e.target.value } })}
      className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-[#0D1322]"
    />
                  <input
      aria-label="Score or CGPA"
      value={current.score}
      onChange={(e) => setEduEdits({ ...eduEdits, [edu.id]: { ...current, score: e.target.value } })}
      className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-[#0D1322]"
    />
                </div>
                <div className="flex items-center justify-between pt-1">
                  <button
      type="button"
      onClick={() => void handleSaveEducation(edu.id)}
      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#8B5CF6] text-white text-xs font-semibold hover:bg-[#7C3AED]"
    >
                    <Save className="w-3.5 h-3.5" />
                    <span>Save Record</span>
                  </button>
                  <button
      type="button"
      onClick={() => void api.deleteEducation(edu.id).then(onChanged)}
      aria-label={`Delete ${edu.degree}`}
      className="text-xs text-rose-600 dark:text-rose-400 hover:underline"
    >
                    Remove
                  </button>
                </div>
              </div>;
  })}
        </div>
      </div>

      {
    /* Training & Journey Overview */
  }
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#141C2E] p-5 space-y-3">
          <h3 className="font-display text-base font-semibold text-slate-950 dark:text-white">
            Technical Training ({training.length})
          </h3>
          {training.map((t) => <div key={t.id} className="text-sm border-t border-slate-200 dark:border-white/10 pt-3">
              <p className="font-medium text-slate-900 dark:text-white">{t.program}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {t.organization} · {t.location} · {t.status}
              </p>
            </div>)}
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#141C2E] p-5 space-y-3">
          <h3 className="font-display text-base font-semibold text-slate-950 dark:text-white">
            Learning Journey Timeline ({experience.length})
          </h3>
          {experience.map((exp) => <div
    key={exp.id}
    className="flex items-start justify-between gap-2 text-sm border-t border-slate-200 dark:border-white/10 pt-3"
  >
              <div>
                <p className="font-medium text-slate-900 dark:text-white">{exp.title}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {exp.period} · {exp.context}
                </p>
              </div>
              <button
    type="button"
    onClick={() => void api.deleteExperience(exp.id).then(onChanged)}
    aria-label={`Delete ${exp.title}`}
    className="p-1 text-rose-500 hover:bg-rose-500/10 rounded"
  >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>)}
        </div>
      </div>

      {
    /* Achievements */
  }
      <div className="space-y-4">
        <h3 className="font-display text-lg font-semibold text-slate-950 dark:text-white">
          Verified Achievements ({achievements.length})
        </h3>
        <form
    onSubmit={handleAddAchievement}
    className="rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#141C2E] p-4 grid grid-cols-1 md:grid-cols-12 gap-3"
  >
          <input
    aria-label="Achievement title"
    required
    value={newAchTitle}
    onChange={(e) => setNewAchTitle(e.target.value)}
    placeholder="Verified accomplishment title..."
    className="md:col-span-5 px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-[#0D1322]"
  />
          <input
    aria-label="Category"
    value={newAchCategory}
    onChange={(e) => setNewAchCategory(e.target.value)}
    placeholder="Category"
    className="md:col-span-2 px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-[#0D1322]"
  />
          <input
    aria-label="Description"
    value={newAchDesc}
    onChange={(e) => setNewAchDesc(e.target.value)}
    placeholder="Brief factual detail..."
    className="md:col-span-4 px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-[#0D1322]"
  />
          <button
    type="submit"
    className="md:col-span-1 px-3 py-2 rounded-lg bg-[#8B5CF6] text-white text-sm font-medium hover:bg-[#7C3AED]"
  >
            Add
          </button>
        </form>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {achievements.map((ach) => <div
    key={ach.id}
    className="rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#141C2E] p-4 flex items-start justify-between gap-3"
  >
              <div>
                <p className="text-xs font-mono text-slate-500 dark:text-slate-400">{ach.category}</p>
                <p className="font-medium text-sm text-slate-950 dark:text-white">{ach.title}</p>
                <p className="text-xs text-slate-600 dark:text-[#A1A9BB] mt-1">{ach.description}</p>
              </div>
              <button
    type="button"
    onClick={() => void api.deleteAchievement(ach.id).then(onChanged)}
    aria-label={`Delete achievement ${ach.title}`}
    className="p-1.5 text-rose-500 hover:bg-rose-500/10 rounded shrink-0"
  >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>)}
        </div>
      </div>
    </div>;
}
export {
  AdminAcademicsPanel,
  AdminProfilePanel,
  AdminSkillsPanel
};
