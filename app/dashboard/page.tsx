import { supabase } from "@/lib/supabase";
import { Comment } from "@/lib/types";
import Link from "next/link";
import { unstable_noStore as noStore } from "next/cache";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function Dashboard() {
  noStore();
  
  const { data } = await supabase
    .from("comments")
    .select("*");

  const comments = (data || []) as Comment[];

  const total = comments.length;
  const highRemaining = comments.filter(
    (c) => c.priority === "HIGH" && !c.integrated
  ).length;
  const medRemaining = comments.filter(
    (c) => c.priority === "MEDIUM" && !c.integrated
  ).length;
  const minorRemaining = comments.filter(
    (c) => c.priority === "MINOR" && !c.integrated
  ).length;

  const integratedCount = comments.filter(c => c.integrated).length;
  const completionPercent = total === 0 ? 0 : Math.round((integratedCount / total) * 100);

  // Deadline
  const deadline = new Date('2026-03-31');
  const today = new Date();
  const daysRemaining = Math.max(0, Math.ceil((deadline.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)));

  // Group by Reviewer
  const byReviewer = comments.reduce((acc, c) => {
    acc[c.reviewer] = (acc[c.reviewer] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  // Group by Section (Heatmap data)
  const bySection = comments.reduce((acc, c) => {
    acc[c.section] = (acc[c.section] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  // Status breakdown
  const statusCounts = {
    "Not Started": comments.filter(c => !c.status || c.status === "Not Started").length,
    "Writing": comments.filter(c => c.status === "Writing").length,
    "Experimenting": comments.filter(c => c.status === "Experimenting").length,
    "Review": comments.filter(c => c.status === "Review").length,
    "Done": comments.filter(c => c.status === "Done").length,
  };



  return (
    <div className="p-10 space-y-10 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>Dashboard</h1>
          <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>Revision progress overview</p>
        </div>
        <Link 
            href="/checklist" 
            className="px-5 py-2.5 rounded-lg text-sm font-semibold transition-all"
            style={{ background: 'var(--accent)', color: 'white' }}
        >
            Open Checklist →
        </Link>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-5">
        <KPICard label="Total Comments" value={total.toString()} />
        <KPICard label="Critical Remaining" value={highRemaining.toString()} valueColor="var(--danger)" />
        <div className="p-5 rounded-xl" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
          <p className="text-xs font-medium mb-3" style={{ color: 'var(--text-muted)' }}>Completion</p>
          <div className="flex items-end gap-3">
            <p className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>{completionPercent}%</p>
            <div className="flex-1 mb-2 h-2 rounded-full overflow-hidden" style={{ background: 'var(--border)' }}>
                <div className="h-full rounded-full transition-all duration-500" style={{ width: `${completionPercent}%`, background: 'var(--accent)' }}></div>
            </div>
          </div>
          <p className="text-[10px] mt-2" style={{ color: 'var(--text-muted)' }}>{integratedCount} of {total} integrated</p>
        </div>
        <div className="p-5 rounded-xl" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
          <p className="text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Days Remaining</p>
          <div className="flex justify-between items-end">
            <p className="text-2xl font-bold" style={{ color: daysRemaining < 30 ? 'var(--danger)' : 'var(--warning)' }}>{daysRemaining}</p>
            <span className="text-xs mb-1" style={{ color: 'var(--text-muted)' }}>Due Mar 31</span>
          </div>
        </div>
      </div>

      {/* Priority Breakdown */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <PriorityCard label="HIGH" total={comments.filter(c => c.priority === "HIGH").length} remaining={highRemaining} color="#dc2626" />
        <PriorityCard label="MEDIUM" total={comments.filter(c => c.priority === "MEDIUM").length} remaining={medRemaining} color="#d97706" />
        <PriorityCard label="MINOR" total={comments.filter(c => c.priority === "MINOR").length} remaining={minorRemaining} color="#2563eb" />
      </div>

      {/* Status Pipeline */}
      <div className="rounded-xl p-6" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
        <h2 className="text-base font-bold mb-5" style={{ color: 'var(--text-primary)' }}>Status Pipeline</h2>
        <div className="grid grid-cols-5 gap-4">
          {Object.entries(statusCounts).map(([status, count]) => {
            const colors: Record<string, string> = { "Not Started": "#6b7280", "Writing": "#d97706", "Experimenting": "#ea580c", "Review": "#2563eb", "Done": "#16a34a" };
            const pct = total === 0 ? 0 : Math.round((count / total) * 100);
            return (
              <div key={status} className="text-center">
                <p className="text-2xl font-bold mb-1" style={{ color: colors[status] }}>{count}</p>
                <p className="text-[10px] font-medium uppercase tracking-wider mb-2" style={{ color: 'var(--text-muted)' }}>{status}</p>
                <div className="h-1.5 rounded-full overflow-hidden" style={{ background: 'var(--border)' }}>
                  <div className="h-full rounded-full transition-all duration-500" style={{ width: `${pct}%`, background: colors[status] }}></div>
                </div>
              </div>
            );
          })}
        </div>
      </div>


      {/* Team Workload */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {["Kumar", "Nagesh"].map(person => {
          const assigned = comments.filter(c => c.assigned_to === person);
          const done = assigned.filter(c => c.integrated);
          const writing = assigned.filter(c => c.status === "Writing");
          const experimenting = assigned.filter(c => c.status === "Experimenting");
          const review = assigned.filter(c => c.status === "Review");
          const notStarted = assigned.filter(c => !c.status || c.status === "Not Started");
          const pct = assigned.length === 0 ? 0 : Math.round((done.length / assigned.length) * 100);
          const color = person === "Kumar" ? "#2563eb" : "#7c3aed";
          return (
            <div key={person} className="p-5 rounded-xl" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
              <div className="flex justify-between items-center mb-3">
                <h3 className="text-sm font-bold" style={{ color }}>{person}</h3>
                <span className="text-xs font-mono" style={{ color: 'var(--text-muted)' }}>{done.length}/{assigned.length} done</span>
              </div>
              <div className="h-2 rounded-full overflow-hidden mb-3" style={{ background: 'var(--border)' }}>
                <div className="h-full rounded-full transition-all" style={{ width: `${pct}%`, background: color }}></div>
              </div>
              <div className="flex gap-4 text-xs" style={{ color: 'var(--text-muted)' }}>
                <span>⬜ Not Started: {notStarted.length}</span>
                <span>✍️ Writing: {writing.length}</span>
                <span>🧪 Experimenting: {experimenting.length}</span>
                <span>🔍 Review: {review.length}</span>
                <span>✅ Done: {done.length}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Unassigned Alert */}
      {comments.filter(c => !c.assigned_to).length > 0 && (
        <div className="p-4 rounded-lg flex items-center gap-3" style={{ background: '#fef3c7', border: '1px solid #fde68a' }}>
          <span className="text-lg">⚠️</span>
          <p className="text-sm font-medium" style={{ color: '#92400e' }}>
            {comments.filter(c => !c.assigned_to).length} comments are unassigned. 
            <Link href="/checklist" className="underline ml-1" style={{ color: '#b45309' }}>Assign them →</Link>
          </p>
        </div>
      )}
      
      {/* Breakdowns */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          {/* Reviewer Breakdown */}
          <div className="rounded-xl p-6" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
            <h2 className="text-base font-bold mb-5" style={{ color: 'var(--text-primary)' }}>By Reviewer</h2>
            <div className="space-y-3">
                {Object.entries(byReviewer).map(([reviewer, count]) => {
                    const doneCount = comments.filter(c => c.reviewer === reviewer && c.integrated).length;
                    return (
                    <div key={reviewer} className="flex justify-between items-center pb-3" style={{ borderBottom: '1px solid var(--border)' }}>
                        <span className="text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>{reviewer}</span>
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] px-1.5 py-0.5 rounded" style={{ background: '#dcfce7', color: '#16a34a' }}>{doneCount}✓</span>
                          <span className="text-xs px-2.5 py-1 rounded-md font-mono" style={{ background: 'var(--accent-muted)', color: 'var(--accent)' }}>{count}</span>
                        </div>
                    </div>
                    );
                })}
            </div>
          </div>

          {/* Section Heatmap */}
          <div className="rounded-xl p-6" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
            <h2 className="text-base font-bold mb-5" style={{ color: 'var(--text-primary)' }}>Section Heatmap</h2>
            <div className="space-y-3">
                {Object.entries(bySection)
                    .sort(([, a], [, b]) => b - a)
                    .map(([section, count]) => (
                    <div key={section} className="flex justify-between items-center pb-3" style={{ borderBottom: '1px solid var(--border)' }}>
                        <span className="text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>{section}</span>
                        <div className="flex items-center gap-3">
                             <div className="w-24 h-1.5 rounded-full overflow-hidden" style={{ background: 'var(--border)' }}>
                                <div 
                                    className="h-full rounded-full"
                                    style={{ 
                                      width: `${Math.min((count / 10) * 100, 100)}%`,
                                      background: count > 5 ? 'var(--danger)' : count > 2 ? 'var(--warning)' : 'var(--accent)' 
                                    }}
                                ></div>
                             </div>
                            <span className="text-xs font-mono w-4 text-right" style={{ color: 'var(--text-muted)' }}>{count}</span>
                        </div>
                    </div>
                ))}
            </div>
          </div>
      </div>
    </div>
  );
}

function KPICard({ label, value, valueColor }: { label: string; value: string; valueColor?: string }) {
  return (
    <div className="p-5 rounded-xl" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
      <p className="text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>{label}</p>
      <p className="text-2xl font-bold" style={{ color: valueColor || 'var(--text-primary)' }}>{value}</p>
    </div>
  );
}

function PriorityCard({ label, total, remaining, color }: { label: string; total: number; remaining: number; color: string }) {
  const done = total - remaining;
  const pct = total === 0 ? 0 : Math.round((done / total) * 100);
  return (
    <div className="p-5 rounded-xl" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs font-bold px-2 py-1 rounded" style={{ background: `${color}15`, color }}>{label}</span>
        <span className="text-xs font-mono" style={{ color: 'var(--text-muted)' }}>{done}/{total}</span>
      </div>
      <div className="h-2 rounded-full overflow-hidden mb-2" style={{ background: 'var(--border)' }}>
        <div className="h-full rounded-full transition-all duration-500" style={{ width: `${pct}%`, background: color }}></div>
      </div>
      <p className="text-[10px]" style={{ color: 'var(--text-muted)' }}>{remaining} remaining</p>
    </div>
  );
}
