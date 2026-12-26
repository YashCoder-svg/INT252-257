"use client";
import { useState, useEffect } from "react";
import { API_PREFIX as API } from "../lib/api";

function getStudentHeaders(withJson = false) {
  const token = typeof window !== "undefined" ? localStorage.getItem("lpu_student_token") : null;
  return {
    ...(withJson ? { "Content-Type": "application/json" } : {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

export default function StudentServicesTab({ studentRoll, studentName, studentGender, myApplications, onRefreshApps, prefetchedData, onServicesSynced }) {
  const allocatedApp = (myApplications || []).find((a) => a.status === "ALLOCATED");
  const [subTab, setSubTab] = useState("overview");
  const [operations, setOperations] = useState(() => prefetchedData?.operations || []);
  const [complaints, setComplaints] = useState(() => prefetchedData?.complaints || []);
  const [directory, setDirectory] = useState(() => prefetchedData?.directory || { notices: [], rules: [], emergencyContacts: [] });
  const [roommates, setRoommates] = useState(() => prefetchedData?.roommates || []);
  const [toast, setToast] = useState("");

  const [opForm, setOpForm] = useState({
    type: "GATE_PASS",
    title: "",
    details: "",
    fromDate: "",
    toDate: "",
  });

  const [compForm, setCompForm] = useState({
    category: "WiFi / Network",
    priority: "Medium",
    title: "",
    description: "",
  });

  const showMsg = (m) => {
    setToast(m);
    setTimeout(() => setToast(""), 4000);
  };

  const loadAll = async () => {
    try {
      const [opRes, cmpRes, dirRes, rmRes] = await Promise.all([
        fetch(`${API}/operations`, { headers: getStudentHeaders() }),
        fetch(`${API}/complaints`, { headers: getStudentHeaders() }),
        fetch(`${API}/operations/directory`),
        studentRoll
          ? fetch(`${API}/allocations/roommates/${encodeURIComponent(studentRoll)}`, { headers: getStudentHeaders() })
          : Promise.resolve(null),
      ]);
      const opJ = await opRes.json().catch(() => ({}));
      const cmpJ = await cmpRes.json().catch(() => ({}));
      const dirJ = await dirRes.json().catch(() => ({}));
      const rmJ = rmRes ? await rmRes.json().catch(() => ({})) : null;
      const nextOps = opJ.success ? opJ.data || [] : operations;
      const nextCmp = cmpJ.success ? cmpJ.data || [] : complaints;
      const nextDir = dirJ.success && dirJ.data ? dirJ.data : directory;
      const nextRm = rmJ?.success && Array.isArray(rmJ.data?.roommates) ? rmJ.data.roommates : roommates;
      if (opJ.success) setOperations(nextOps);
      if (cmpJ.success) setComplaints(nextCmp);
      if (dirJ.success && dirJ.data) setDirectory(nextDir);
      if (rmJ?.success && Array.isArray(rmJ.data?.roommates)) setRoommates(nextRm);
      if (onServicesSynced) {
        onServicesSynced({ operations: nextOps, complaints: nextCmp, directory: nextDir, roommates: nextRm });
      }
    } catch (_) {}
  };

  useEffect(() => {
    loadAll();
  }, [studentRoll]);

  const handleDigitalCheckIn = async () => {
    if (!allocatedApp) return;
    const res = await fetch(`${API}/applications/${allocatedApp._id}/check-in`, {
      method: "POST",
      headers: getStudentHeaders(true),
    });
    const j = await res.json().catch(() => ({}));
    showMsg(j.message || "Check-in updated");
    if (onRefreshApps) onRefreshApps();
  };

  const handleSubmitOp = async (e) => {
    e.preventDefault();
    const res = await fetch(`${API}/operations/student`, {
      method: "POST",
      headers: getStudentHeaders(true),
      body: JSON.stringify({
        type: opForm.type,
        title: opForm.title,
        details: opForm.details,
        hostelCode: allocatedApp?.assignedHostelName || (studentGender === "Female" ? "GH-1" : "BH-1"),
        roomNumber: allocatedApp?.assignedRoomNumber || "",
        meta: { fromDate: opForm.fromDate, toDate: opForm.toDate },
      }),
    });
    const j = await res.json().catch(() => ({}));
    showMsg(j.message || "Request submitted");
    if (j.success) {
      setOpForm({ ...opForm, title: "", details: "", fromDate: "", toDate: "" });
      loadAll();
    }
  };

  const handleSubmitComplaint = async (e) => {
    e.preventDefault();
    const res = await fetch(`${API}/complaints`, {
      method: "POST",
      headers: getStudentHeaders(true),
      body: JSON.stringify({
        ...compForm,
        hostelCode: allocatedApp?.preferences?.[0]?.hostelCode || (studentGender === "Female" ? "GH-1" : "BH-1"),
        hostelName: allocatedApp?.assignedHostelName || "",
        roomNumber: allocatedApp?.assignedRoomNumber || "",
      }),
    });
    const j = await res.json().catch(() => ({}));
    showMsg(j.message || "Complaint submitted");
    if (j.success) {
      setCompForm({ category: "WiFi / Network", priority: "Medium", title: "", description: "" });
      loadAll();
    }
  };

  const printAllotmentLetter = () => {
    if (!allocatedApp) return;
    const w = window.open("", "_blank", "width=800,height=700");
    if (!w) return;
    w.document.write(`
      <html><head><title>Allotment Letter - ${allocatedApp.applicationId}</title>
      <style>body{font-family:sans-serif;padding:32px;color:#1c1917}h1{color:#ea580c}table{width:100%;border-collapse:collapse;margin-top:16px}td,th{border:1px solid #d6d3d1;padding:10px;text-align:left}</style>
      </head><body>
      <h1>LPU Digital Hostel Allotment Letter</h1>
      <p><strong>Application ID:</strong> ${allocatedApp.applicationId} &nbsp;|&nbsp; <strong>Date:</strong> ${new Date().toLocaleDateString()}</p>
      <table>
        <tr><th>Student Name</th><td>${allocatedApp.studentName}</td><th>Roll No</th><td>${allocatedApp.studentRollNumber}</td></tr>
        <tr><th>Hostel Block</th><td>${allocatedApp.assignedHostelName || "-"}</td><th>Floor</th><td>Floor ${allocatedApp.assignedFloor || "-"}</td></tr>
        <tr><th>Room Number</th><td>Room ${allocatedApp.assignedRoomNumber || "-"}</td><th>Bed Slot</th><td>Bed ${allocatedApp.assignedBedNumber || "-"}</td></tr>
        <tr><th>Room Type</th><td>${allocatedApp.assignedRoomType || "-"} (${allocatedApp.assignedAcType || "-"})</td><th>Check-In</th><td>${allocatedApp.checkedIn ? "Checked In" : "Pending Check-In"}</td></tr>
      </table>
      <p style="margin-top:24px;font-size:12px;color:#57534e">Issued electronically by Division of Residential Services, LPU.</p>
      </body></html>
    `);
    w.document.close();
    w.print();
  };

  return (
    <div className="space-y-5 smooth-fade-in">
      {toast && (
        <div className="rounded-xl border border-orange-300 bg-orange-50 px-4 py-2.5 text-xs font-bold text-orange-900">
          {toast}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-extrabold text-slate-900">After-Allocation Services &amp; Hostel Desk</h2>
          <p className="text-xs text-slate-500">
            Digital check-in, allotment letter, gate passes, leave, transfers, lost &amp; found, complaints, rules &amp; emergency directory.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {[
            { id: "overview", label: "Room & Check-In" },
            { id: "requests", label: "Gate Pass / Leave / Transfer" },
            { id: "complaints", label: `Complaints (${complaints.length})` },
            { id: "directory", label: "Rules, Notices & Emergency" },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setSubTab(t.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold border ${
                subTab === t.id ? "bg-[var(--primary)] text-white border-[var(--primary)]" : "bg-white text-slate-700 border-stone-200"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {subTab === "overview" && (
        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-2xl border border-stone-200 bg-white p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-extrabold text-slate-900">Room, Floor &amp; Allotment Letter</h3>
              {allocatedApp && (
                <button onClick={printAllotmentLetter} className="px-3 py-1.5 rounded-lg bg-orange-600 text-white text-xs font-bold hover:bg-orange-700">
                  Download / Print Letter
                </button>
              )}
            </div>
            {allocatedApp ? (
              <div className="space-y-2 text-xs text-slate-700">
                <div className="grid grid-cols-2 gap-2 bg-stone-50 p-3 rounded-xl border border-stone-200">
                  <div><span className="text-stone-500">Hostel:</span> <strong>{allocatedApp.assignedHostelName}</strong></div>
                  <div><span className="text-stone-500">Floor:</span> <strong>Floor {allocatedApp.assignedFloor || 1}</strong></div>
                  <div><span className="text-stone-500">Room:</span> <strong>Room {allocatedApp.assignedRoomNumber}</strong></div>
                  <div><span className="text-stone-500">Bed:</span> <strong>Bed {allocatedApp.assignedBedNumber}</strong></div>
                  <div><span className="text-stone-500">Type:</span> <strong>{allocatedApp.assignedRoomType} · {allocatedApp.assignedAcType}</strong></div>
                  <div><span className="text-stone-500">Source:</span> <strong>{allocatedApp.allotmentSource || "Smart Allocation"}</strong></div>
                </div>
                <div className="flex items-center justify-between pt-2">
                  <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${allocatedApp.checkedIn ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"}`}>
                    {allocatedApp.checkedIn ? `Checked In (${new Date(allocatedApp.checkedInAt).toLocaleDateString()})` : "Digital Check-In Pending"}
                  </span>
                  {!allocatedApp.checkedIn && (
                    <button onClick={handleDigitalCheckIn} className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700">
                      Complete Digital Check-In
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <p className="text-xs text-slate-500">Your room has not been allocated yet. Once allotted, your room details, roommate info, and digital check-in will appear here.</p>
            )}
          </div>

          <div className="rounded-2xl border border-stone-200 bg-white p-5 space-y-3">
            <h3 className="text-sm font-extrabold text-slate-900">Roommate Information</h3>
            {roommates.length > 0 ? (
              <div className="space-y-2">
                {roommates.map((rm, idx) => (
                  <div key={idx} className="flex items-center justify-between rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-xs">
                    <div>
                      <div className="font-bold text-slate-900">{rm.name}</div>
                      <div className="text-slate-500">{rm.rollNumber} · {rm.department}</div>
                    </div>
                    <span className="px-2 py-0.5 rounded bg-orange-100 text-orange-800 font-bold">Bed {rm.bedNumber}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-500">No roommates assigned in your room yet.</p>
            )}
          </div>
        </div>
      )}

      {subTab === "requests" && (
        <div className="grid gap-5 lg:grid-cols-12">
          <form onSubmit={handleSubmitOp} className="lg:col-span-5 rounded-2xl border border-stone-200 bg-white p-5 space-y-3">
            <h3 className="text-sm font-extrabold text-slate-900">Submit Hostel Request</h3>
            <div>
              <label className="block text-[11px] font-bold text-stone-600 mb-1">Request Type</label>
              <select
                value={opForm.type}
                onChange={(e) => setOpForm({ ...opForm, type: e.target.value })}
                className="w-full rounded-xl border border-stone-200 px-3 py-2 text-xs"
              >
                <option value="GATE_PASS">Hostel Gate Pass Request</option>
                <option value="LEAVE">Leave / Outstation Request</option>
                <option value="LATE_ENTRY">Late-Entry Request</option>
                <option value="TRANSFER">Hostel Transfer Request</option>
                <option value="CHECKOUT">Hostel Checkout Request</option>
                <option value="LOST_FOUND">Lost &amp; Found Report</option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-bold text-stone-600 mb-1">Title / Reason *</label>
              <input
                required
                value={opForm.title}
                onChange={(e) => setOpForm({ ...opForm, title: e.target.value })}
                placeholder="e.g. Weekend home visit / Lost student ID card"
                className="w-full rounded-xl border border-stone-200 px-3 py-2 text-xs"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[11px] font-bold text-stone-600 mb-1">From Date</label>
                <input type="date" value={opForm.fromDate} onChange={(e) => setOpForm({ ...opForm, fromDate: e.target.value })} className="w-full rounded-xl border border-stone-200 px-2.5 py-1.5 text-xs" />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-stone-600 mb-1">To Date</label>
                <input type="date" value={opForm.toDate} onChange={(e) => setOpForm({ ...opForm, toDate: e.target.value })} className="w-full rounded-xl border border-stone-200 px-2.5 py-1.5 text-xs" />
              </div>
            </div>
            <div>
              <label className="block text-[11px] font-bold text-stone-600 mb-1">Additional Details</label>
              <textarea
                rows={3}
                value={opForm.details}
                onChange={(e) => setOpForm({ ...opForm, details: e.target.value })}
                placeholder="Destination, guardian contact, item description, or preferred block..."
                className="w-full rounded-xl border border-stone-200 px-3 py-2 text-xs"
              />
            </div>
            <button type="submit" className="w-full btn-primary py-2.5 rounded-xl text-xs font-bold">
              Submit Request
            </button>
          </form>

          <div className="lg:col-span-7 rounded-2xl border border-stone-200 bg-white p-5 space-y-3">
            <h3 className="text-sm font-extrabold text-slate-900">My Requests &amp; Lost-and-Found Feed</h3>
            <div className="space-y-2 max-h-[420px] overflow-y-auto">
              {operations.filter((o) => o.type !== "ANNOUNCEMENT").length === 0 ? (
                <p className="text-xs text-slate-500">No requests submitted yet.</p>
              ) : (
                operations.filter((o) => o.type !== "ANNOUNCEMENT").map((o) => (
                  <div key={o._id} className="rounded-xl border border-stone-200 bg-stone-50 p-3 flex items-start justify-between gap-3">
                    <div className="text-xs">
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded bg-stone-200 text-stone-800 font-bold text-[10px]">{o.type.replace(/_/g, " ")}</span>
                        <span className="font-extrabold text-slate-900">{o.title}</span>
                      </div>
                      {o.details && <p className="text-slate-600 mt-1">{o.details}</p>}
                      <div className="text-[10px] text-stone-400 mt-1">{o.operationId} · {new Date(o.createdAt).toLocaleString()}</div>
                    </div>
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                      o.status === "APPROVED" || o.status === "COMPLETED" || o.status === "RESOLVED"
                        ? "bg-emerald-100 text-emerald-800"
                        : o.status === "REJECTED"
                        ? "bg-red-100 text-red-800"
                        : "bg-amber-100 text-amber-800"
                    }`}>
                      {o.status}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {subTab === "complaints" && (
        <div className="grid gap-5 lg:grid-cols-12">
          <form onSubmit={handleSubmitComplaint} className="lg:col-span-5 rounded-2xl border border-stone-200 bg-white p-5 space-y-3">
            <h3 className="text-sm font-extrabold text-slate-900">Report Maintenance Complaint</h3>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[11px] font-bold text-stone-600 mb-1">Category</label>
                <select value={compForm.category} onChange={(e) => setCompForm({ ...compForm, category: e.target.value })} className="w-full rounded-xl border border-stone-200 px-2.5 py-2 text-xs">
                  {["WiFi / Network", "Electrical", "Plumbing", "Furniture", "Cleanliness", "AC / Cooling", "Security", "Other"].map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-bold text-stone-600 mb-1">Priority</label>
                <select value={compForm.priority} onChange={(e) => setCompForm({ ...compForm, priority: e.target.value })} className="w-full rounded-xl border border-stone-200 px-2.5 py-2 text-xs">
                  {["Low", "Medium", "High", "Critical"].map((p) => (
                    <option key={p} value={p}>{p}</option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <label className="block text-[11px] font-bold text-stone-600 mb-1">Issue Title *</label>
              <input required value={compForm.title} onChange={(e) => setCompForm({ ...compForm, title: e.target.value })} placeholder="e.g. WiFi router down on Floor 2" className="w-full rounded-xl border border-stone-200 px-3 py-2 text-xs" />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-stone-600 mb-1">Description *</label>
              <textarea required rows={3} value={compForm.description} onChange={(e) => setCompForm({ ...compForm, description: e.target.value })} placeholder="Describe the issue and room location..." className="w-full rounded-xl border border-stone-200 px-3 py-2 text-xs" />
            </div>
            <button type="submit" className="w-full btn-primary py-2.5 rounded-xl text-xs font-bold">
              Log Complaint Ticket
            </button>
          </form>

          <div className="lg:col-span-7 rounded-2xl border border-stone-200 bg-white p-5 space-y-3">
            <h3 className="text-sm font-extrabold text-slate-900">My Maintenance Tickets</h3>
            <div className="space-y-2 max-h-[420px] overflow-y-auto">
              {complaints.length === 0 ? (
                <p className="text-xs text-slate-500">No complaints logged yet.</p>
              ) : (
                complaints.map((c) => (
                  <div key={c._id} className="rounded-xl border border-stone-200 bg-stone-50 p-3 flex items-start justify-between gap-3">
                    <div className="text-xs">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-stone-500">{c.ticketId}</span>
                        <span className="px-2 py-0.5 rounded bg-orange-100 text-orange-800 font-bold text-[10px]">{c.category}</span>
                        <span className="font-extrabold text-slate-900">{c.title}</span>
                      </div>
                      <p className="text-slate-600 mt-1">{c.description}</p>
                      <div className="text-[10px] text-stone-500 mt-1">
                        Priority: <strong>{c.priority}</strong> · Assigned: <strong>{c.assignedStaff || "Pending"}</strong> · SLA: {new Date(c.deadline).toLocaleDateString()}
                      </div>
                    </div>
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                      c.status === "RESOLVED" ? "bg-emerald-100 text-emerald-800" : c.status === "ESCALATED" ? "bg-red-100 text-red-800" : "bg-amber-100 text-amber-800"
                    }`}>
                      {c.status}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {subTab === "directory" && (
        <div className="grid gap-4 md:grid-cols-3">
          <div className="rounded-2xl border border-stone-200 bg-white p-5 space-y-2.5">
            <h3 className="text-sm font-extrabold text-slate-900">Live Hostel Notices</h3>
            {directory.notices.length === 0 ? (
              <p className="text-xs text-slate-500">No active notices right now.</p>
            ) : (
              directory.notices.map((n) => (
                <div key={n._id} className="rounded-xl border border-orange-200 bg-orange-50/70 p-3 text-xs">
                  <div className="font-extrabold text-orange-950">{n.title}</div>
                  {n.details && <div className="text-orange-900/80 mt-1">{n.details}</div>}
                </div>
              ))
            )}
          </div>
          <div className="rounded-2xl border border-stone-200 bg-white p-5 space-y-2">
            <h3 className="text-sm font-extrabold text-slate-900">Hostel Rules &amp; Code</h3>
            <ul className="space-y-2 text-xs text-slate-700 list-disc pl-4">
              {(directory.rules || []).map((r, i) => (
                <li key={i}>{r}</li>
              ))}
            </ul>
          </div>
          <div className="rounded-2xl border border-stone-200 bg-white p-5 space-y-2">
            <h3 className="text-sm font-extrabold text-slate-900">24x7 Emergency Contacts</h3>
            {(directory.emergencyContacts || []).map((c, i) => (
              <div key={i} className="rounded-xl border border-stone-200 bg-stone-50 p-2.5 text-xs">
                <div className="font-bold text-slate-900">{c.role}</div>
                <div className="text-orange-700 font-extrabold">{c.phone}</div>
                <div className="text-[10px] text-stone-500">{c.location}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
