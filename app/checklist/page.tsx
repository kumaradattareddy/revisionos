"use client";

import { useEffect, useState, useCallback } from "react";
import { supabase } from "@/lib/supabase";
import { Comment } from "@/lib/types";

// Team Members
const TEAM = ["Kumar", "Nagesh"];

// Phase mapping
const PHASE_MAP: Record<string, number> = {
  "AE-3": 1, "AE-4": 1, "AE-7": 1,
  "R1-1": 1, "R1-2": 1, "R1-3": 1, "R1-4": 1, "R1-5": 1, "R1-6": 1,
  "R1-7": 1, "R1-8": 1, "R1-9": 1, "R1-10": 1, "R1-11": 1, "R1-12": 1,
  "R1-13": 1, "R1-14": 1, "R1-15": 1, "R1-16": 1, "R1-19": 1,
  "R2-1": 1, "R2-2": 1, "R2-3": 1, "R2-5": 1,
  "R3-4": 1, "R3-7": 1, "MISSING-A": 1, "MISSING-C": 1,
  "AE-1": 2, "AE-2": 2, "AE-5": 2,
  "R1-17": 2, "R1-18": 2, "R1-20": 2, "R1-21": 2, "R1-23": 2, "R1-24": 2,
  "R2-4": 2, "R2-6": 2, "R3-1": 2, "R3-3": 2, "MISSING-D": 2,
  "AE-6": 3, "R1-22": 3, "R1-25": 3, "R2-7": 3,
  "R3-2": 3, "R3-5": 3, "R3-6": 3, "MISSING-E": 3,
  "MISSING-B": 4,
};
function getPhase(code: string): number { return PHASE_MAP[code] || 4; }

const PHASE_INFO = [
  { num: 1, title: "PHASE 1 — STRUCTURE & FRAMING", color: "#7c3aed", desc: "Intro rewrite, Related Work expansion, Tech cleanup" },
  { num: 2, title: "PHASE 2 — EXPERIMENTS", color: "#db2777", desc: "Baselines, Ablation, Complexity analysis, Reproducibility" },
  { num: 3, title: "PHASE 3 — ANALYSIS", color: "#ea580c", desc: "Interpretation, Conclusion rewrite, Ethics" },
  { num: 4, title: "PHASE 4 — CLEANUP", color: "#16a34a", desc: "Grammar, references, highlighted manuscript, response doc" },
];

const PRIORITIES = ["HIGH", "MEDIUM", "MINOR"] as const;

export default function ChecklistPage() {
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<"PRIORITY" | "PHASE">("PRIORITY");
  const [selectedComment, setSelectedComment] = useState<Comment | null>(null);
  const [filterAssignee, setFilterAssignee] = useState<string>("ALL");
  const [filterStatus, setFilterStatus] = useState<string>("ALL");
  const [search, setSearch] = useState("");

  // Editable fields for detail drawer
  const [editAction, setEditAction] = useState("");
  const [editNotes, setEditNotes] = useState("");
  const [editPriority, setEditPriority] = useState<"HIGH" | "MEDIUM" | "MINOR">("MEDIUM");
  const [saving, setSaving] = useState(false);
  const [saveMsg, setSaveMsg] = useState("");



  useEffect(() => { fetchComments(); }, []);

  // When a comment is selected, populate edit fields
  useEffect(() => {
    if (selectedComment) {
      setEditAction(selectedComment.required_action || "");
      setEditNotes(selectedComment.notes || "");
      setEditPriority(selectedComment.priority);
      setSaveMsg("");
    }
  }, [selectedComment]);

  async function fetchComments() {
    const { data } = await supabase
      .from("comments")
      .select("*")
      .order("created_at", { ascending: true });
    setComments((data as Comment[]) || []);
    setLoading(false);
  }

  async function initializeData() {
    setLoading(true);
    await fetch('/api/seed-comments');
    fetchComments();
  }



  async function toggleIntegrated(id: string, current: boolean) {
    setComments(prev => prev.map(c => c.id === id ? { ...c, integrated: !current } : c));
    await supabase.from("comments").update({ integrated: !current }).eq("id", id);
  }

  async function updateStatus(id: string, newStatus: string) {
    const isDone = newStatus === "Done";
    setComments(prev => prev.map(c => c.id === id ? { ...c, status: newStatus, integrated: isDone || c.integrated } : c));
    await supabase.from("comments").update({ status: newStatus, integrated: isDone }).eq("id", id);
  }

  async function assignTo(id: string, person: string) {
    const value = person === "" ? null : person;
    setComments(prev => prev.map(c => c.id === id ? { ...c, assigned_to: value || undefined } : c));
    await supabase.from("comments").update({ assigned_to: value }).eq("id", id);
  }

  // Save editable fields (priority, required_action, notes)
  const saveDrawerChanges = useCallback(async () => {
    if (!selectedComment) return;
    setSaving(true);
    setSaveMsg("");

    try {
      const res = await fetch('/api/update-comment', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: selectedComment.id,
          priority: editPriority,
          required_action: editAction,
          notes: editNotes,
        }),
      });

      if (res.ok) {
        const result = await res.json();
        // Update local state
        setComments(prev => prev.map(c => c.id === selectedComment.id
          ? { ...c, priority: editPriority, required_action: editAction, notes: editNotes }
          : c
        ));
        setSelectedComment(prev => prev ? { ...prev, priority: editPriority, required_action: editAction, notes: editNotes } : null);
        if (result.warning) {
          setSaveMsg("✓ Saved (notes need DB column)");
        } else {
          setSaveMsg("✓ Saved");
        }
        setTimeout(() => setSaveMsg(""), 3000);
      } else {
        const errResult = await res.json().catch(() => ({}));
        setSaveMsg(`⚠ ${errResult.error || "Save failed"}`);
      }
    } catch {
      setSaveMsg("⚠ Error saving");
    } finally {
      setSaving(false);
    }
  }, [selectedComment, editPriority, editAction, editNotes]);

  // Auto-save on priority change
  const handlePriorityChange = useCallback(async (newPriority: "HIGH" | "MEDIUM" | "MINOR") => {
    if (!selectedComment) return;
    setEditPriority(newPriority);

    // Immediately update
    try {
      await fetch('/api/update-comment', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: selectedComment.id, priority: newPriority }),
      });
      setComments(prev => prev.map(c => c.id === selectedComment.id ? { ...c, priority: newPriority } : c));
      setSelectedComment(prev => prev ? { ...prev, priority: newPriority } : null);
      setSaveMsg("✓ Priority updated");
      setTimeout(() => setSaveMsg(""), 2000);
    } catch {
      setSaveMsg("⚠ Error updating priority");
    }
  }, [selectedComment]);

  // Apply filters + search
  const filtered = comments.filter(c => {
    if (filterAssignee !== "ALL") {
      if (filterAssignee === "Unassigned") { if (c.assigned_to) return false; }
      else { if (c.assigned_to !== filterAssignee) return false; }
    }
    if (filterStatus !== "ALL") {
      if (filterStatus === "Not Started" && c.status && c.status !== "Not Started") return false;
      if (filterStatus !== "Not Started" && c.status !== filterStatus) return false;
    }
    if (search.trim()) {
      const q = search.toLowerCase();
      const matches = c.code.toLowerCase().includes(q)
        || c.exact_comment.toLowerCase().includes(q)
        || c.required_action.toLowerCase().includes(q)
        || c.reviewer.toLowerCase().includes(q)
        || c.section.toLowerCase().includes(q);
      if (!matches) return false;
    }
    return true;
  });

  const highPriority = filtered.filter(c => c.priority === "HIGH");
  const mediumPriority = filtered.filter(c => c.priority === "MEDIUM");
  const minorPriority = filtered.filter(c => c.priority === "MINOR");

  const phase1 = filtered.filter(c => getPhase(c.code) === 1);
  const phase2 = filtered.filter(c => getPhase(c.code) === 2);
  const phase3 = filtered.filter(c => getPhase(c.code) === 3);
  const phase4 = filtered.filter(c => getPhase(c.code) === 4);

  // Stats (unfiltered)
  const totalResolved = comments.filter(c => c.integrated).length;
  const totalCritical = comments.filter(c => c.priority === "HIGH" && !c.integrated).length;
  const kumarCount = comments.filter(c => c.assigned_to === "Kumar").length;
  const nageshCount = comments.filter(c => c.assigned_to === "Nagesh").length;
  const unassignedCount = comments.filter(c => !c.assigned_to).length;

  // --- Assignee chip ---
  const AssigneeChip = ({ person }: { person?: string }) => {
    if (!person) return <span className="text-[10px] italic" style={{ color: 'var(--text-muted)' }}>unassigned</span>;
    const color = person === "Kumar" ? "#2563eb" : "#7c3aed";
    return (
      <span className="text-[10px] font-bold px-1.5 py-0.5 rounded" style={{ background: `${color}12`, color, border: `1px solid ${color}30` }}>
        {person}
      </span>
    );
  };

  // --- Row ---
  const CommentRow = ({ comment }: { comment: Comment }) => (
    <div 
      className={`group relative py-5 px-4 transition-all duration-200 cursor-pointer ${comment.integrated ? 'opacity-35' : 'opacity-100'}`}
      style={{ borderBottom: '1px solid var(--border)' }}
      onClick={() => setSelectedComment(comment)}
    >
      <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
        <div className="col-span-1 flex flex-col items-center pt-1">
          <input type="checkbox" checked={comment.integrated} onChange={(e) => { e.stopPropagation(); toggleIntegrated(comment.id, comment.integrated); }} className="w-[18px] h-[18px] rounded mb-1.5" />
          <span className="text-[10px] font-mono" style={{ color: 'var(--text-muted)' }}>{comment.code}</span>
        </div>

        <div className="col-span-5 pr-4 pl-3 py-3 -my-1 rounded-lg" style={{ background: 'var(--comment-bg)', border: '1px solid var(--comment-border)' }}>
          <div className="flex items-center gap-2 mb-2 flex-wrap">
            <span className="text-xs font-bold" style={{ color: 'var(--accent)' }}>{comment.reviewer}</span>
            <span className="text-[10px] px-1.5 py-0.5 rounded" style={{ background: 'var(--accent-muted)', color: 'var(--text-muted)' }}>{comment.section}</span>
            <span className={`text-[10px] px-1.5 py-0.5 rounded font-bold ${
              comment.priority === 'HIGH' ? 'bg-red-500/15 text-red-600' :
              comment.priority === 'MEDIUM' ? 'bg-amber-500/15 text-amber-600' :
              'bg-blue-500/15 text-blue-600'
            }`}>{comment.priority}</span>
          </div>
          <p className="text-sm leading-relaxed font-medium" style={{ color: 'var(--text-primary)' }}>
            &ldquo;{comment.exact_comment}&rdquo;
          </p>
        </div>

        <div className="col-span-6 pl-3">
          <div className="flex items-center justify-between mb-2 gap-2 flex-wrap">
            <span className="text-[10px] uppercase tracking-widest font-bold" style={{ color: 'var(--accent)' }}>Action Required</span>
            <div className="flex items-center gap-2">
              <AssigneeChip person={comment.assigned_to} />
              <select
                value={comment.status || "Not Started"}
                onChange={(e) => { e.stopPropagation(); updateStatus(comment.id, e.target.value); }}
                onClick={(e) => e.stopPropagation()}
                className="text-[11px] px-2 py-1 rounded-md focus:outline-none"
                style={{ background: 'var(--surface)', color: 'var(--text-secondary)', border: '1px solid var(--border)' }}
              >
                <option>Not Started</option>
                <option>Writing</option>
                <option>Experimenting</option>
                <option>Review</option>
                <option>Done</option>
              </select>
            </div>
          </div>
          <div className="text-sm leading-relaxed" style={{ color: 'var(--text-primary)' }}>
            {comment.required_action}
          </div>
          {comment.notes && (
            <div className="mt-2 text-xs italic" style={{ color: 'var(--text-muted)' }}>
              📝 {comment.notes.length > 80 ? comment.notes.substring(0, 80) + "..." : comment.notes}
            </div>
          )}
        </div>
      </div>
    </div>
  );

  // --- Section ---
  const Section = ({ title, items, color }: { title: string, items: Comment[], color: string }) => (
    <div className="mb-14">
      <div className="flex items-center justify-between mb-4 pb-3" style={{ borderBottom: `2px solid ${color}30` }}>
        <h2 className="text-base font-bold uppercase tracking-wider" style={{ color }}>{title}</h2>
        <span className="text-xs font-mono px-2 py-1 rounded" style={{ background: `${color}15`, color }}>{items.filter(i => i.integrated).length}/{items.length}</span>
      </div>
      <div className="hidden md:grid grid-cols-12 gap-5 px-4 mb-1 text-[10px] font-mono uppercase tracking-widest" style={{ color: 'var(--text-muted)' }}>
        <div className="col-span-1">✓</div>
        <div className="col-span-5">Reviewer Comment</div>
        <div className="col-span-6">What To Do</div>
      </div>
      <div className="rounded-lg overflow-hidden" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
        {items.map(comment => <CommentRow key={comment.id} comment={comment} />)}
        {items.length === 0 && <p className="italic p-6 text-center" style={{ color: 'var(--text-muted)' }}>No items match filters.</p>}
      </div>
    </div>
  );

  const priorityColors: Record<string, string> = {
    HIGH: '#dc2626',
    MEDIUM: '#d97706',
    MINOR: '#2563eb',
  };

  // --- Loading / Empty ---
  if (loading) return <div className="p-8 text-center font-mono" style={{ color: 'var(--text-muted)' }}>Loading revision plan...</div>;

  if (comments.length === 0) {
    return (
      <div className="p-12 max-w-7xl mx-auto flex flex-col items-center justify-center min-h-[50vh]">
        <h1 className="text-2xl font-bold mb-4" style={{ color: 'var(--text-primary)' }}>Checklist Not Initialized</h1>
        <p className="mb-8" style={{ color: 'var(--text-muted)' }}>Import the reviewer comments to start tracking.</p>
        <button onClick={initializeData} className="px-6 py-3 font-bold rounded-lg" style={{ background: 'var(--accent)', color: 'white' }}>Initialize Checklist Data</button>
      </div>
    );
  }

  return (
    <div className="p-10 max-w-7xl mx-auto">
      {/* Inline Detail Drawer (not a component to prevent remount/focus-loss) */}
      {selectedComment && (
        <>
          <div className="fixed inset-0 z-40" style={{ background: 'rgba(0,0,0,0.3)' }} onClick={() => setSelectedComment(null)} />
          <div className="fixed top-0 right-0 h-full w-[520px] p-8 overflow-y-auto z-50 shadow-2xl" style={{ background: 'var(--surface)', borderLeft: '1px solid var(--border)' }}>
            <button onClick={() => setSelectedComment(null)} className="mb-6 text-xs font-medium px-3 py-1.5 rounded-md" style={{ background: 'var(--accent-muted)', color: 'var(--accent)' }}>← Close</button>
            
            {/* Header with code + priority selector */}
            <div className="flex items-center gap-3 mb-5">
              <h2 className="text-xl font-bold" style={{ color: 'var(--accent)' }}>{selectedComment.code}</h2>
              {/* Priority Dropdown */}
              <select
                value={editPriority}
                onChange={(e) => handlePriorityChange(e.target.value as "HIGH" | "MEDIUM" | "MINOR")}
                className="text-[11px] px-3 py-1.5 rounded-md font-bold focus:outline-none cursor-pointer"
                style={{ 
                  background: `${priorityColors[editPriority]}15`,
                  color: priorityColors[editPriority],
                  border: `1.5px solid ${priorityColors[editPriority]}40`,
                }}
              >
                {PRIORITIES.map(p => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>
            </div>

            <div className="mb-5 text-sm space-y-1" style={{ color: 'var(--text-muted)' }}>
              <p>Reviewer: <span style={{ color: 'var(--text-primary)' }}>{selectedComment.reviewer}</span></p>
              <p>Section: <span style={{ color: 'var(--text-primary)' }}>{selectedComment.section}</span></p>
              <p>Phase: <span style={{ color: 'var(--text-primary)' }}>Phase {getPhase(selectedComment.code)}</span></p>
            </div>

            {/* Reviewer Comment (read-only) */}
            <div className="mb-6 p-4 rounded-lg" style={{ background: 'var(--comment-bg)', border: '1px solid var(--comment-border)' }}>
              <h3 className="text-xs font-bold uppercase tracking-widest mb-3" style={{ color: 'var(--accent)' }}>Reviewer Comment</h3>
              <p className="text-sm whitespace-pre-wrap leading-relaxed font-medium" style={{ color: 'var(--text-primary)' }}>
                &ldquo;{selectedComment.exact_comment}&rdquo;
              </p>
            </div>

            {/* Required Action - EDITABLE */}
            <div className="mb-6">
              <h3 className="text-xs font-bold uppercase tracking-widest mb-3 flex items-center gap-2" style={{ color: 'var(--accent)' }}>
                Required Action
                <span className="text-[9px] font-normal px-1.5 py-0.5 rounded" style={{ background: 'var(--accent-muted)', color: 'var(--accent)' }}>editable</span>
              </h3>
              <textarea
                value={editAction}
                onChange={(e) => setEditAction(e.target.value)}
                rows={6}
                className="w-full text-sm leading-relaxed p-3 rounded-lg focus:outline-none resize-y"
                style={{ 
                  background: 'var(--background)', 
                  color: 'var(--text-primary)', 
                  border: '1px solid var(--border)',
                }}
                placeholder="Describe the required action..."
              />
            </div>

            {/* Notes - EDITABLE */}
            <div className="mb-6">
              <h3 className="text-xs font-bold uppercase tracking-widest mb-3 flex items-center gap-2" style={{ color: '#16a34a' }}>
                📝 Notes
                <span className="text-[9px] font-normal px-1.5 py-0.5 rounded" style={{ background: '#dcfce7', color: '#16a34a' }}>personal</span>
              </h3>
              <textarea
                value={editNotes}
                onChange={(e) => setEditNotes(e.target.value)}
                rows={4}
                className="w-full text-sm leading-relaxed p-3 rounded-lg focus:outline-none resize-y"
                style={{ 
                  background: '#f0fdf4', 
                  color: 'var(--text-primary)', 
                  border: '1px solid #bbf7d0',
                }}
                placeholder="Add your personal notes, ideas, references..."
              />
            </div>

            {/* Save button */}
            <div className="flex items-center gap-3 mb-6">
              <button
                onClick={saveDrawerChanges}
                disabled={saving}
                className="px-5 py-2.5 rounded-lg text-sm font-semibold transition-all"
                style={{ 
                  background: saving ? 'var(--border)' : 'var(--accent)', 
                  color: 'white',
                  opacity: saving ? 0.6 : 1,
                }}
              >
                {saving ? "Saving..." : "💾 Save Changes"}
              </button>
              {saveMsg && (
                <span className="text-xs font-medium" style={{ color: saveMsg.includes("✓") ? '#16a34a' : 'var(--danger)' }}>
                  {saveMsg}
                </span>
              )}
            </div>

            {/* Divider */}
            <div style={{ borderTop: '1px solid var(--border)' }} className="pt-4"></div>

            {/* Assignment + Status controls */}
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <label className="text-xs font-bold uppercase tracking-wider w-20" style={{ color: 'var(--text-muted)' }}>Assign to</label>
                <select
                  value={selectedComment.assigned_to || ""}
                  onChange={(e) => { assignTo(selectedComment.id, e.target.value); setSelectedComment({ ...selectedComment, assigned_to: e.target.value || undefined }); }}
                  className="text-sm px-3 py-1.5 rounded-md focus:outline-none flex-1"
                  style={{ background: 'var(--background)', color: 'var(--text-secondary)', border: '1px solid var(--border)' }}
                >
                  <option value="">Unassigned</option>
                  {TEAM.map(p => <option key={p} value={p}>{p}</option>)}
                </select>
              </div>
              <div className="flex items-center gap-4">
                <label className="text-xs font-bold uppercase tracking-wider w-20" style={{ color: 'var(--text-muted)' }}>Status</label>
                <select
                  value={selectedComment.status || "Not Started"}
                  onChange={(e) => { updateStatus(selectedComment.id, e.target.value); setSelectedComment({ ...selectedComment, status: e.target.value }); }}
                  className="text-sm px-3 py-1.5 rounded-md focus:outline-none flex-1"
                  style={{ background: 'var(--background)', color: 'var(--text-secondary)', border: '1px solid var(--border)' }}
                >
                  <option>Not Started</option>
                  <option>Writing</option>
                  <option>Experimenting</option>
                  <option>Review</option>
                  <option>Done</option>
                </select>
              </div>
            </div>
          </div>
        </>
      )}



      {/* Header */}
      <div className="mb-8 pb-6" style={{ borderBottom: '2px solid var(--border-bright)' }}>
        <div className="flex justify-between items-start">
          <div>
            <p className="text-[11px] uppercase tracking-[0.2em] mb-3" style={{ color: 'var(--accent)' }}>Reviewer Feedback — Full Breakdown & Action Plan</p>
            <h1 className="text-xl font-bold mb-2" style={{ color: 'var(--text-primary)' }}>Manuscript ToG-2025-0068</h1>
            <p className="text-sm italic" style={{ color: 'var(--text-secondary)' }}>&quot;Vision Based Mouse-Pointer Control: A Real-Time Object Detection Framework for Game Automation&quot;</p>
          </div>
          <div className="text-right hidden md:block">
            <p className="text-xs font-bold" style={{ color: 'var(--text-primary)' }}>IEEE Transactions on Games</p>
            <p className="text-[10px] mt-1" style={{ color: 'var(--text-muted)' }}>Revision Cycle 1</p>
            <p className="text-lg font-bold mt-2" style={{ color: Math.ceil((new Date('2026-03-31').getTime() - Date.now()) / 86400000) < 30 ? 'var(--danger)' : 'var(--warning)' }}>
              {Math.max(0, Math.ceil((new Date('2026-03-31').getTime() - Date.now()) / 86400000))} days left
            </p>
          </div>
        </div>
      </div>

      {/* Search */}
      <div className="mb-6">
        <input
          type="text"
          placeholder="Search by code (R1-17), keyword (baseline), reviewer..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full px-4 py-3 rounded-lg text-sm focus:outline-none transition-all"
          style={{ background: 'var(--surface)', border: '1px solid var(--border)', color: 'var(--text-primary)' }}
        />
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
        <StatCard label="Resolved" value={`${totalResolved} / ${comments.length}`} />
        <StatCard label="Critical Left" value={totalCritical.toString()} valueColor="var(--danger)" />
        <StatCard label="Kumar" value={kumarCount.toString()} valueColor="#2563eb" sub={`${comments.filter(c => c.assigned_to === "Kumar" && c.integrated).length} done`} />
        <StatCard label="Nagesh" value={nageshCount.toString()} valueColor="#7c3aed" sub={`${comments.filter(c => c.assigned_to === "Nagesh" && c.integrated).length} done`} />
        <StatCard label="Unassigned" value={unassignedCount.toString()} valueColor="var(--warning)" />
      </div>

      {/* Filters + View Toggle */}
      <div className="flex flex-col md:flex-row justify-between items-end mb-8 gap-4">
        <div className="flex gap-2 flex-wrap">
          {/* Assignee filter */}
          <FilterPill label="All" active={filterAssignee === "ALL"} onClick={() => setFilterAssignee("ALL")} />
          <FilterPill label="Kumar" active={filterAssignee === "Kumar"} onClick={() => setFilterAssignee("Kumar")} color="#2563eb" />
          <FilterPill label="Nagesh" active={filterAssignee === "Nagesh"} onClick={() => setFilterAssignee("Nagesh")} color="#7c3aed" />
          <FilterPill label="Unassigned" active={filterAssignee === "Unassigned"} onClick={() => setFilterAssignee("Unassigned")} />
          
          <span className="mx-2" style={{ color: 'var(--border-bright)' }}>|</span>

          {/* Status filter */}
          <FilterPill label="All Status" active={filterStatus === "ALL"} onClick={() => setFilterStatus("ALL")} />
          <FilterPill label="Not Started" active={filterStatus === "Not Started"} onClick={() => setFilterStatus("Not Started")} />
          <FilterPill label="Writing" active={filterStatus === "Writing"} onClick={() => setFilterStatus("Writing")} color="#d97706" />
          <FilterPill label="Experimenting" active={filterStatus === "Experimenting"} onClick={() => setFilterStatus("Experimenting")} color="#ea580c" />
          <FilterPill label="Review" active={filterStatus === "Review"} onClick={() => setFilterStatus("Review")} color="#2563eb" />
          <FilterPill label="Done" active={filterStatus === "Done"} onClick={() => setFilterStatus("Done")} color="#16a34a" />
        </div>

        <div className="flex p-1 rounded-lg shrink-0" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
          <button onClick={() => setViewMode("PRIORITY")} className="px-4 py-2 rounded-md text-sm font-medium transition-all" style={{ background: viewMode === "PRIORITY" ? 'var(--accent)' : 'transparent', color: viewMode === "PRIORITY" ? 'white' : 'var(--text-muted)' }}>By Priority</button>
          <button onClick={() => setViewMode("PHASE")} className="px-4 py-2 rounded-md text-sm font-medium transition-all" style={{ background: viewMode === "PHASE" ? 'var(--accent)' : 'transparent', color: viewMode === "PHASE" ? 'white' : 'var(--text-muted)' }}>Execution Order</button>
        </div>
      </div>

      {/* Active filter indicator */}
      {(filterAssignee !== "ALL" || filterStatus !== "ALL") && (
        <div className="mb-6 text-xs flex items-center gap-2" style={{ color: 'var(--text-muted)' }}>
          Showing: {filtered.length} of {comments.length} items
          <button onClick={() => { setFilterAssignee("ALL"); setFilterStatus("ALL"); }} className="underline" style={{ color: 'var(--accent)' }}>Clear filters</button>
        </div>
      )}

      {/* Content */}
      {viewMode === "PRIORITY" ? (
        <>
          <Section title={`HIGH — ${highPriority.length} items`} items={highPriority} color="#dc2626" />
          <Section title={`MEDIUM — ${mediumPriority.length} items`} items={mediumPriority} color="#d97706" />
          <Section title={`MINOR — ${minorPriority.length} items`} items={minorPriority} color="#2563eb" />
        </>
      ) : (
        <>
          <div className="mb-8 p-4 rounded-lg text-sm" style={{ background: 'var(--accent-muted)', border: '1px solid var(--accent)', color: 'var(--accent)' }}>
            <strong>Optimal Strategy:</strong> Complete each phase fully before moving to the next. 
          </div>
          {PHASE_INFO.map(({ num, title, color, desc }) => {
            const items = [phase1, phase2, phase3, phase4][num - 1];
            return (
              <div key={num}>
                <p className="text-xs mb-1 ml-1" style={{ color: 'var(--text-muted)' }}>{desc}</p>
                <Section title={`${title} (${items.length})`} items={items} color={color} />
              </div>
            );
          })}
        </>
      )}
    </div>
  );
}

// --- Helper Components ---

function StatCard({ label, value, valueColor, sub }: { label: string; value: string; valueColor?: string; sub?: string }) {
  return (
    <div className="p-4 rounded-lg" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
      <p className="text-[10px] font-medium uppercase tracking-widest mb-1" style={{ color: 'var(--text-muted)' }}>{label}</p>
      <p className="text-xl font-bold" style={{ color: valueColor || 'var(--text-primary)' }}>{value}</p>
      {sub && <p className="text-[10px] mt-0.5" style={{ color: 'var(--text-muted)' }}>{sub}</p>}
    </div>
  );
}

function FilterPill({ label, active, onClick, color }: { label: string; active: boolean; onClick: () => void; color?: string }) {
  return (
    <button
      onClick={onClick}
      className="px-3 py-1.5 rounded-md text-xs font-medium transition-all"
      style={{
        background: active ? (color || 'var(--accent)') : 'var(--surface)',
        color: active ? 'white' : 'var(--text-muted)',
        border: `1px solid ${active ? (color || 'var(--accent)') : 'var(--border)'}`,
      }}
    >
      {label}
    </button>
  );
}
