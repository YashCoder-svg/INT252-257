"use client";
import { useState, useEffect } from "react";
import { API_PREFIX as API } from "../lib/api";

function getAdminHeaders(withJson = false) {
  const token = typeof window !== "undefined" ? localStorage.getItem("lpu_admin_token") : null;
  return {
    ...(withJson ? { "Content-Type": "application/json" } : {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

export function AdminOperationsTab({ wardenScope, hostels, showToast }) {
  const [ops, setOps] = useState([]);
  const [filterType, setFilterType] = useState("ALL");
  const [form, setForm] = useState({
    type: "ANNOUNCEMENT",
    hostelCode: wardenScope === "Female" ? "GH-1" : "BH-1",
    title: "",
    details: "",
  });

  const loadOps = async () => {
    try {
      const res = await fetch(`${API}/operations`, { headers: getAdminHeaders() });
      const j = await res.json().catch(() => ({}));
      if (j.success) setOps(j.data || []);
    } catch (_) {}
  };

  useEffect(() => { loadOps(); }, []);

  const createAdminOp = async (e) => {
    e.preventDefault();
    const res = await fetch(`${API}/operations/admin`, {
      method: "POST",
      headers: getAdminHeaders(true),
      body: JSON.stringify(form),
    });
    const j = await res.json().catch(() => ({}));
    if (showToast) showToast(j.message || "Recorded");
    if (j.success) {
      setForm({ ...form, title: "", details: "" });
      loadOps();
    }
  };

  const updateStatus = async (id, status) => {
    const res = await fetch(`${API}/operations/${id}/status`, {
      method: "PATCH",
      headers: getAdminHeaders(true),
      body: JSON.stringify({ status }),
    });
    const j = await res.json().catch(() => ({}));
    if (showToast) showToast(j.message || "Updated");
    loadOps();
  };

  const visibleOps = ops.filter((o) => filterType === "ALL" || o.type === filterType);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-extrabold text-stone-900">Hostel Operations &amp; Staff Management</h2>
          <p className="text-xs text-stone-500">
            Approve gate passes, leave, late-entry &amp; transfers; log visitors, security incidents, staff duties, inspections, and emergency announcements.
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {["ALL", "GATE_PASS", "LEAVE", "LATE_ENTRY", "TRANSFER", "CHECKOUT", "VISITOR", "INCIDENT", "STAFF_DUTY", "INSPECTION", "ANNOUNCEMENT"].map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setFilterType(t)}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border ${
                filterType === t ? "bg-orange-600 text-white border-orange-600" : "bg-white text-stone-700 border-stone-200"
              }`}
            >
              {t.replace(/_/g, " ")}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-12">
        <form onSubmit={createAdminOp} className="lg:col-span-4 rounded-2xl border border-stone-200 bg-white p-5 space-y-3">
          <h3 className="text-sm font-extrabold text-stone-900">Log Operation / Announcement</h3>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-[11px] font-bold text-stone-600 mb-1">Type</label>
              <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} className="w-full rounded-xl border border-stone-200 px-2.5 py-2 text-xs">
                <option value="ANNOUNCEMENT">Emergency Announcement</option>
                <option value="VISITOR">Visitor Entry</option>
                <option value="INCIDENT">Security Incident</option>
                <option value="STAFF_DUTY">Staff Duty Schedule</option>
                <option value="INSPECTION">Inspection Checklist</option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-bold text-stone-600 mb-1">Block</label>
              <select value={form.hostelCode} onChange={(e) => setForm({ ...form, hostelCode: e.target.value })} className="w-full rounded-xl border border-stone-200 px-2.5 py-2 text-xs">
                {(hostels || []).map((h) => (
                  <option key={h.code} value={h.code}>{h.code}</option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-[11px] font-bold text-stone-600 mb-1">Title / Subject *</label>
            <input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g. Night shift warden duty / Water maintenance" className="w-full rounded-xl border border-stone-200 px-3 py-2 text-xs" />
          </div>
          <div>
            <label className="block text-[11px] font-bold text-stone-600 mb-1">Details</label>
            <textarea rows={3} value={form.details} onChange={(e) => setForm({ ...form, details: e.target.value })} placeholder="Staff name, visitor ID, checklist items, or notice text..." className="w-full rounded-xl border border-stone-200 px-3 py-2 text-xs" />
          </div>
          <button type="submit" className="w-full py-2.5 rounded-xl bg-orange-600 text-white text-xs font-bold hover:bg-orange-700">
            Save Operation Entry
          </button>
        </form>

        <div className="lg:col-span-8 rounded-2xl border border-stone-200 bg-white p-5 space-y-2.5 max-h-[540px] overflow-y-auto">
          <h3 className="text-sm font-extrabold text-stone-900">Operations &amp; Approval Queue ({visibleOps.length})</h3>
          {visibleOps.length === 0 ? (
            <p className="text-xs text-stone-500">No operations recorded for this filter.</p>
          ) : (
            visibleOps.map((o) => (
              <div key={o._id} className="rounded-xl border border-stone-200 bg-stone-50 p-3 flex flex-wrap items-center justify-between gap-3">
                <div className="text-xs min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2 py-0.5 rounded bg-stone-200 text-stone-800 font-bold text-[10px]">{o.type.replace(/_/g, " ")}</span>
                    {o.hostelCode && <span className="px-2 py-0.5 rounded bg-orange-100 text-orange-800 font-bold text-[10px]">{o.hostelCode}</span>}
                    <span className="font-extrabold text-stone-900">{o.title}</span>
                  </div>
                  {o.studentRollNumber && (
                    <div className="text-[11px] text-stone-600 mt-0.5">Student: <strong>{o.studentName}</strong> ({o.studentRollNumber})</div>
                  )}
                  {o.details && <div className="text-stone-600 mt-0.5">{o.details}</div>}
                </div>
                <div className="flex items-center gap-2">
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                    ["APPROVED", "COMPLETED", "RESOLVED", "ACTIVE"].includes(o.status) ? "bg-emerald-100 text-emerald-800" : o.status === "REJECTED" ? "bg-red-100 text-red-800" : "bg-amber-100 text-amber-800"
                  }`}>
                    {o.status}
                  </span>
                  {o.status === "PENDING" && (
                    <>
                      <button onClick={() => updateStatus(o._id, "APPROVED")} className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white text-[11px] font-bold">Approve</button>
                      <button onClick={() => updateStatus(o._id, "REJECTED")} className="px-2.5 py-1 rounded-lg bg-red-600 text-white text-[11px] font-bold">Reject</button>
                    </>
                  )}
                  {o.status === "OPEN" && (
                    <button onClick={() => updateStatus(o._id, "RESOLVED")} className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white text-[11px] font-bold">Resolve</button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

export function AdminComplaintsTab({ showToast }) {
  const [complaints, setComplaints] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [statusFilter, setStatusFilter] = useState("ALL");

  const loadComplaints = async () => {
    try {
      const res = await fetch(`${API}/complaints`, { headers: getAdminHeaders() });
      const j = await res.json().catch(() => ({}));
      if (j.success) {
        setComplaints(j.data || []);
        setAnalytics(j.analytics || null);
      }
    } catch (_) {}
  };

  useEffect(() => { loadComplaints(); }, []);

  const updateComplaint = async (id, payload) => {
    const res = await fetch(`${API}/complaints/${id}`, {
      method: "PATCH",
      headers: getAdminHeaders(true),
      body: JSON.stringify(payload),
    });
    const j = await res.json().catch(() => ({}));
    if (showToast) showToast(j.message || "Complaint updated");
    loadComplaints();
  };

  const downloadCsv = async () => {
    const res = await fetch(`${API}/complaints/export`, { headers: getAdminHeaders() });
    const text = await res.text();
    const blob = new Blob([text], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "complaints_monthly_report.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const visible = complaints.filter((c) => statusFilter === "ALL" || c.status === statusFilter);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-extrabold text-stone-900">Complaint Control Center</h2>
          <p className="text-xs text-stone-500">Assign maintenance staff, track SLA deadlines, escalate tickets, detect recurring facility failures, and export monthly reports.</p>
        </div>
        <button onClick={downloadCsv} className="px-3.5 py-2 rounded-xl bg-stone-900 text-white text-xs font-bold hover:bg-stone-800">
          Export Monthly CSV
        </button>
      </div>

      {analytics && (
        <div className="grid grid-cols-2 sm:grid-cols-6 gap-3">
          {[
            { label: "Total Tickets", val: analytics.total, cls: "bg-white border-stone-200" },
            { label: "Open", val: analytics.open, cls: "bg-amber-50 border-amber-200 text-amber-900" },
            { label: "In Progress", val: analytics.inProgress, cls: "bg-blue-50 border-blue-200 text-blue-900" },
            { label: "Escalated", val: analytics.escalated, cls: "bg-red-50 border-red-200 text-red-900" },
            { label: "SLA Violations", val: analytics.slaViolations, cls: "bg-rose-50 border-rose-300 text-rose-900" },
            { label: "Avg Resolution", val: `${analytics.avgResolutionHours}h`, cls: "bg-emerald-50 border-emerald-200 text-emerald-900" },
          ].map((k, i) => (
            <div key={i} className={`rounded-xl border p-3 ${k.cls}`}>
              <div className="text-[11px] font-bold opacity-75">{k.label}</div>
              <div className="text-xl font-black mt-0.5">{k.val}</div>
            </div>
          ))}
        </div>
      )}

      {analytics?.hotspots?.length > 0 && (
        <div className="rounded-2xl border border-red-300 bg-red-50 p-4 space-y-1.5">
          <div className="text-xs font-black text-red-900 uppercase tracking-wider">Recurring Facility Problem Areas Detected</div>
          <div className="flex flex-wrap gap-2">
            {analytics.hotspots.map((h, i) => (
              <span key={i} className="px-3 py-1 rounded-lg bg-white border border-red-200 text-xs font-bold text-red-800">
                {h.hostelCode}: {h.category} ({h.count} tickets, {h.openCount} open)
              </span>
            ))}
          </div>
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        {["ALL", "OPEN", "IN_PROGRESS", "ESCALATED", "RESOLVED"].map((s) => (
          <button
            key={s}
            onClick={() => setStatusFilter(s)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold border ${
              statusFilter === s ? "bg-orange-600 text-white border-orange-600" : "bg-white text-stone-700 border-stone-200"
            }`}
          >
            {s.replace(/_/g, " ")}
          </button>
        ))}
      </div>

      <div className="space-y-2.5">
        {visible.length === 0 ? (
          <div className="rounded-2xl border border-stone-200 bg-white p-8 text-center text-xs text-stone-500">
            No complaints match the current filter.
          </div>
        ) : (
          visible.map((c) => (
            <div key={c._id} className="rounded-2xl border border-stone-200 bg-white p-4 flex flex-wrap items-center justify-between gap-3">
              <div className="text-xs space-y-1 min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono font-bold text-stone-500">{c.ticketId}</span>
                  <span className="px-2 py-0.5 rounded bg-stone-100 font-bold text-stone-800">{c.hostelCode} {c.roomNumber ? `· Rm ${c.roomNumber}` : ""}</span>
                  <span className="px-2 py-0.5 rounded bg-orange-100 text-orange-800 font-bold">{c.category}</span>
                  <span className={`px-2 py-0.5 rounded font-bold ${c.priority === "Critical" || c.priority === "High" ? "bg-red-100 text-red-800" : "bg-stone-100 text-stone-700"}`}>{c.priority}</span>
                  {c.slaViolated && <span className="px-2 py-0.5 rounded bg-rose-600 text-white font-bold text-[10px]">SLA VIOLATED</span>}
                </div>
                <div className="font-extrabold text-stone-900 text-sm">{c.title}</div>
                <div className="text-stone-600">{c.description}</div>
                <div className="text-[11px] text-stone-500">
                  Student: <strong>{c.studentName}</strong> ({c.studentRollNumber}) · Staff: <strong>{c.assignedStaff || "Unassigned"}</strong> · Deadline: {new Date(c.deadline).toLocaleDateString()}
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={() => {
                    const staff = window.prompt("Assign staff member name:", c.assignedStaff || "Ramesh (Maintenance)");
                    if (staff) updateComplaint(c._id, { assignedStaff: staff, status: c.status === "OPEN" ? "IN_PROGRESS" : c.status });
                  }}
                  className="px-2.5 py-1.5 rounded-lg border border-stone-300 bg-stone-50 text-xs font-bold text-stone-800 hover:bg-stone-100"
                >
                  Assign Staff
                </button>
                {c.status !== "ESCALATED" && c.status !== "RESOLVED" && (
                  <button onClick={() => updateComplaint(c._id, { status: "ESCALATED", priority: "Critical" })} className="px-2.5 py-1.5 rounded-lg bg-red-600 text-white text-xs font-bold hover:bg-red-700">
                    Escalate
                  </button>
                )}
                {c.status !== "RESOLVED" && (
                  <button
                    onClick={() => {
                      const note = window.prompt("Resolution note:", "Fixed and verified");
                      updateComplaint(c._id, { status: "RESOLVED", resolutionNote: note || "Resolved" });
                    }}
                    className="px-2.5 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700"
                  >
                    Resolve
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
