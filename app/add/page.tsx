"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

const TEAM = ["Kumar", "Nagesh"];
const SECTIONS = ["Abstract", "Introduction", "Related Work", "Methodology", "Implementation", "Dataset", "Results", "Discussion", "Conclusion", "References", "General", "Experiments"];

export default function AddItemPage() {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  const [form, setForm] = useState({
    code: "",
    reviewer: "Self",
    section: "General",
    priority: "MEDIUM" as "HIGH" | "MEDIUM" | "MINOR",
    exact_comment: "",
    required_action: "",
    assigned_to: "",
  });

  const canSubmit = form.code.trim() && form.exact_comment.trim();

  async function handleSubmit() {
    if (!canSubmit) return;
    setSaving(true);
    setSuccessMsg("");

    try {
      const res = await fetch('/api/add-comment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });

      if (res.ok) {
        setSuccessMsg(`✓ "${form.code}" added successfully!`);
        setForm({
          code: "",
          reviewer: "Self",
          section: "General",
          priority: "MEDIUM",
          exact_comment: "",
          required_action: "",
          assigned_to: "",
        });
        // Briefly show success then allow adding more
        setTimeout(() => setSuccessMsg(""), 4000);
      } else {
        const err = await res.json().catch(() => ({}));
        setSuccessMsg(`⚠ Error: ${err.error || "Failed to add"}`);
      }
    } catch {
      setSuccessMsg("⚠ Network error");
    }
    setSaving(false);
  }

  const priorityColors: Record<string, string> = {
    HIGH: '#dc2626',
    MEDIUM: '#d97706',
    MINOR: '#2563eb',
  };

  return (
    <div className="p-10 max-w-2xl mx-auto">
      {/* Header */}
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>Add Checklist Item</h1>
          <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>Create a new revision task</p>
        </div>
        <Link
          href="/checklist"
          className="px-4 py-2 rounded-lg text-sm font-medium transition-all"
          style={{ background: 'var(--accent-muted)', color: 'var(--accent)' }}
        >
          ← Back to Checklist
        </Link>
      </div>

      {/* Success message */}
      {successMsg && (
        <div
          className="mb-6 p-4 rounded-lg text-sm font-medium"
          style={{
            background: successMsg.includes("✓") ? '#dcfce7' : '#fef2f2',
            color: successMsg.includes("✓") ? '#16a34a' : '#dc2626',
            border: `1px solid ${successMsg.includes("✓") ? '#bbf7d0' : '#fecaca'}`,
          }}
        >
          {successMsg}
        </div>
      )}

      {/* Form Card */}
      <div className="rounded-xl p-8" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
        <div className="space-y-6">

          {/* Code + Priority */}
          <div className="grid grid-cols-2 gap-5">
            <div>
              <label className="text-[10px] font-bold uppercase tracking-wider mb-2 block" style={{ color: 'var(--text-muted)' }}>
                Code <span style={{ color: 'var(--danger)' }}>*</span>
              </label>
              <input
                value={form.code}
                onChange={(e) => setForm(p => ({ ...p, code: e.target.value }))}
                placeholder="e.g. CUSTOM-1, FIX-3"
                className="w-full text-sm px-4 py-2.5 rounded-lg focus:outline-none transition-all"
                style={{ background: 'var(--background)', color: 'var(--text-primary)', border: '1px solid var(--border)' }}
              />
              <p className="text-[10px] mt-1" style={{ color: 'var(--text-muted)' }}>Unique identifier for this item</p>
            </div>
            <div>
              <label className="text-[10px] font-bold uppercase tracking-wider mb-2 block" style={{ color: 'var(--text-muted)' }}>Priority</label>
              <div className="flex gap-2">
                {(["HIGH", "MEDIUM", "MINOR"] as const).map(p => (
                  <button
                    key={p}
                    onClick={() => setForm(f => ({ ...f, priority: p }))}
                    className="flex-1 py-2.5 rounded-lg text-xs font-bold transition-all"
                    style={{
                      background: form.priority === p ? `${priorityColors[p]}15` : 'var(--background)',
                      color: form.priority === p ? priorityColors[p] : 'var(--text-muted)',
                      border: `1.5px solid ${form.priority === p ? priorityColors[p] : 'var(--border)'}`,
                    }}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Reviewer + Section */}
          <div className="grid grid-cols-2 gap-5">
            <div>
              <label className="text-[10px] font-bold uppercase tracking-wider mb-2 block" style={{ color: 'var(--text-muted)' }}>Reviewer</label>
              <input
                value={form.reviewer}
                onChange={(e) => setForm(p => ({ ...p, reviewer: e.target.value }))}
                placeholder="Self"
                className="w-full text-sm px-4 py-2.5 rounded-lg focus:outline-none"
                style={{ background: 'var(--background)', color: 'var(--text-primary)', border: '1px solid var(--border)' }}
              />
            </div>
            <div>
              <label className="text-[10px] font-bold uppercase tracking-wider mb-2 block" style={{ color: 'var(--text-muted)' }}>Section</label>
              <select
                value={form.section}
                onChange={(e) => setForm(p => ({ ...p, section: e.target.value }))}
                className="w-full text-sm px-4 py-2.5 rounded-lg focus:outline-none"
                style={{ background: 'var(--background)', color: 'var(--text-primary)', border: '1px solid var(--border)' }}
              >
                {SECTIONS.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
          </div>

          {/* Divider */}
          <div style={{ borderTop: '1px solid var(--border)' }}></div>

          {/* Comment */}
          <div>
            <label className="text-[10px] font-bold uppercase tracking-wider mb-2 block" style={{ color: 'var(--text-muted)' }}>
              Comment / Issue <span style={{ color: 'var(--danger)' }}>*</span>
            </label>
            <textarea
              value={form.exact_comment}
              onChange={(e) => setForm(p => ({ ...p, exact_comment: e.target.value }))}
              rows={4}
              placeholder="Describe the issue, feedback, or observation..."
              className="w-full text-sm px-4 py-3 rounded-lg focus:outline-none resize-y leading-relaxed"
              style={{ background: 'var(--comment-bg)', color: 'var(--text-primary)', border: '1px solid var(--comment-border)' }}
            />
          </div>

          {/* Required Action */}
          <div>
            <label className="text-[10px] font-bold uppercase tracking-wider mb-2 block" style={{ color: 'var(--text-muted)' }}>Required Action</label>
            <textarea
              value={form.required_action}
              onChange={(e) => setForm(p => ({ ...p, required_action: e.target.value }))}
              rows={4}
              placeholder="What needs to be done to address this..."
              className="w-full text-sm px-4 py-3 rounded-lg focus:outline-none resize-y leading-relaxed"
              style={{ background: 'var(--background)', color: 'var(--text-primary)', border: '1px solid var(--border)' }}
            />
          </div>

          {/* Assign To */}
          <div>
            <label className="text-[10px] font-bold uppercase tracking-wider mb-2 block" style={{ color: 'var(--text-muted)' }}>Assign To</label>
            <div className="flex gap-2">
              <button
                onClick={() => setForm(f => ({ ...f, assigned_to: "" }))}
                className="px-4 py-2 rounded-lg text-xs font-medium transition-all"
                style={{
                  background: !form.assigned_to ? 'var(--accent-muted)' : 'var(--background)',
                  color: !form.assigned_to ? 'var(--accent)' : 'var(--text-muted)',
                  border: `1px solid ${!form.assigned_to ? 'var(--accent)' : 'var(--border)'}`,
                }}
              >
                Unassigned
              </button>
              {TEAM.map(person => {
                const color = person === "Kumar" ? "#2563eb" : "#7c3aed";
                const isActive = form.assigned_to === person;
                return (
                  <button
                    key={person}
                    onClick={() => setForm(f => ({ ...f, assigned_to: person }))}
                    className="px-4 py-2 rounded-lg text-xs font-bold transition-all"
                    style={{
                      background: isActive ? `${color}15` : 'var(--background)',
                      color: isActive ? color : 'var(--text-muted)',
                      border: `1px solid ${isActive ? color : 'var(--border)'}`,
                    }}
                  >
                    {person}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Divider */}
          <div style={{ borderTop: '1px solid var(--border)' }}></div>

          {/* Submit */}
          <div className="flex items-center gap-4">
            <button
              onClick={handleSubmit}
              disabled={saving || !canSubmit}
              className="px-8 py-3 rounded-lg text-sm font-semibold transition-all"
              style={{
                background: !canSubmit ? 'var(--border)' : 'var(--accent)',
                color: 'white',
                opacity: saving ? 0.6 : 1,
              }}
            >
              {saving ? "Adding..." : "➕ Add to Checklist"}
            </button>
            <button
              onClick={() => router.push("/checklist")}
              className="px-6 py-3 rounded-lg text-sm font-medium transition-all"
              style={{ background: 'var(--background)', color: 'var(--text-muted)', border: '1px solid var(--border)' }}
            >
              Cancel
            </button>
          </div>

        </div>
      </div>
    </div>
  );
}
