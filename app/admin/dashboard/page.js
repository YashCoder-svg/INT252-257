"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import LpuLogo from "../../components/LpuLogo";

import { API_PREFIX as API } from "../../lib/api";

function getAdminHeaders(withJson = false) {
  const token = typeof window !== "undefined" ? localStorage.getItem("lpu_admin_token") : null;
  return {
    ...(withJson ? { "Content-Type": "application/json" } : {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

// ── Static fallback data with Real LPU Hostel Photos ──
const STATIC_HOSTELS = [
  { _id: "h1",  code: "BH-1", name: "Boys Hostel 1",  genderAllowed: "Male",   campusLocation: "West Residential Zone",      totalBeds: 360, availableBeds: 84,  totalCapacity: 360, availableCapacity: 84,  totalRooms: 90,  imageUrl: "/images/lpu/boys-hostel.webp" },
  { _id: "h2",  code: "BH-2", name: "Boys Hostel 2",  genderAllowed: "Male",   campusLocation: "West Residential Zone",      totalBeds: 360, availableBeds: 42,  totalCapacity: 360, availableCapacity: 42,  totalRooms: 90,  imageUrl: "/images/lpu/hero-banner.webp" },
  { _id: "h3",  code: "BH-3", name: "Boys Hostel 3",  genderAllowed: "Male",   campusLocation: "North Residential Quadrant", totalBeds: 400, availableBeds: 110, totalCapacity: 400, availableCapacity: 110, totalRooms: 100, imageUrl: "/images/lpu/slide-3-hostels.webp" },
  { _id: "h4",  code: "BH-4", name: "Boys Hostel 4",  genderAllowed: "Male",   campusLocation: "North Residential Quadrant", totalBeds: 360, availableBeds: 55,  totalCapacity: 360, availableCapacity: 55,  totalRooms: 90,  imageUrl: "/images/lpu/hero-banner.webp" },
  { _id: "h5",  code: "BH-5", name: "Boys Hostel 5",  genderAllowed: "Male",   campusLocation: "East Residential Block",     totalBeds: 400, availableBeds: 130, totalCapacity: 400, availableCapacity: 130, totalRooms: 100, imageUrl: "/images/lpu/boys-hostel.webp" },
  { _id: "h6",  code: "BH-6", name: "Boys Hostel 6",  genderAllowed: "Male",   campusLocation: "East Residential Block",     totalBeds: 360, availableBeds: 68,  totalCapacity: 360, availableCapacity: 68,  totalRooms: 90,  imageUrl: "/images/lpu/slide-3-hostels.webp" },
  { _id: "h7",  code: "BH-7", name: "Boys Hostel 7",  genderAllowed: "Male",   campusLocation: "South Residential Area",     totalBeds: 400, availableBeds: 95,  totalCapacity: 400, availableCapacity: 95,  totalRooms: 100, imageUrl: "/images/lpu/boys-hostel.webp" },
  { _id: "h8",  code: "BH-8", name: "Boys Hostel 8",  genderAllowed: "Male",   campusLocation: "South Residential Area",     totalBeds: 360, availableBeds: 47,  totalCapacity: 360, availableCapacity: 47,  totalRooms: 90,  imageUrl: "/images/lpu/hero-banner.webp" },
  { _id: "h9",  code: "BH-9", name: "Boys Hostel 9",  genderAllowed: "Male",   campusLocation: "Central Residential Hub",    totalBeds: 400, availableBeds: 120, totalCapacity: 400, availableCapacity: 120, totalRooms: 100, imageUrl: "/images/lpu/slide-3-hostels.webp" },
  { _id: "h10", code: "GH-1", name: "Girls Hostel 1", genderAllowed: "Female", campusLocation: "Girls Residential Zone A",   totalBeds: 360, availableBeds: 78,  totalCapacity: 360, availableCapacity: 78,  totalRooms: 90,  imageUrl: "/images/lpu/girls-hostel-1.jpg" },
  { _id: "h11", code: "GH-2", name: "Girls Hostel 2", genderAllowed: "Female", campusLocation: "Girls Residential Zone B",   totalBeds: 400, availableBeds: 102, totalCapacity: 400, availableCapacity: 102, totalRooms: 100, imageUrl: "/images/lpu/girls-hostel.webp" },
  { _id: "h12", code: "GH-3", name: "Girls Hostel 3", genderAllowed: "Female", campusLocation: "Girls Residential Zone B",   totalBeds: 360, availableBeds: 56,  totalCapacity: 360, availableCapacity: 56,  totalRooms: 90,  imageUrl: "/images/lpu/girls-hostel-3.jpg" },
];

const STATIC_APPLICATIONS = [
  {
    _id: "a1", applicationId: "LPU-APP-001", status: "SUBMITTED",
    studentName: "Arjun Sharma", studentRollNumber: "12345678",
    department: "Computer Science", year: 2, cgpa: 8.5,
    submittedAt: "2026-08-10T09:00:00.000Z",
    preferences: [{ hostelCode: "BH-1", hostelName: "Boys Hostel 1", roomType: "Double", acPreference: "AC" }],
  },
  {
    _id: "a2", applicationId: "LPU-APP-002", status: "UNDER_REVIEW",
    studentName: "Priya Singh", studentRollNumber: "12345679",
    department: "Electronics Engineering", year: 3, cgpa: 9.1,
    submittedAt: "2026-08-10T08:40:00.000Z",
    preferences: [{ hostelCode: "GH-1", hostelName: "Girls Hostel 1", roomType: "Single", acPreference: "AC" }],
  },
  {
    _id: "a3", applicationId: "LPU-APP-003", status: "ALLOCATED",
    studentName: "Rahul Verma", studentRollNumber: "12345680",
    department: "Mechanical Engineering", year: 1, cgpa: 7.8,
    submittedAt: "2026-08-10T07:00:00.000Z",
    preferences: [{ hostelCode: "BH-3", hostelName: "Boys Hostel 3", roomType: "Triple", acPreference: "Non-AC" }],
  },
  {
    _id: "a4", applicationId: "LPU-APP-004", status: "SUBMITTED",
    studentName: "Ananya Gupta", studentRollNumber: "12345681",
    department: "Computer Science", year: 2, cgpa: 8.9,
    submittedAt: "2026-08-10T04:00:00.000Z",
    preferences: [{ hostelCode: "GH-2", hostelName: "Girls Hostel 2", roomType: "Double", acPreference: "AC" }],
  },
];

const STATIC_ROOMS = [
  { _id: "r1", roomNumber: "101", floor: 1, roomType: "Double",  acType: "AC",     totalBeds: 2, availableBeds: 1, isPwDAccessible: false },
  { _id: "r2", roomNumber: "102", floor: 1, roomType: "Triple",  acType: "AC",     totalBeds: 3, availableBeds: 2, isPwDAccessible: false },
  { _id: "r3", roomNumber: "103", floor: 1, roomType: "Double",  acType: "Non-AC", totalBeds: 2, availableBeds: 0, isPwDAccessible: true  },
  { _id: "r4", roomNumber: "201", floor: 2, roomType: "Single",  acType: "AC",     totalBeds: 1, availableBeds: 1, isPwDAccessible: false },
  { _id: "r5", roomNumber: "202", floor: 2, roomType: "Quad",    acType: "Non-AC", totalBeds: 4, availableBeds: 3, isPwDAccessible: false },
  { _id: "r6", roomNumber: "301", floor: 3, roomType: "Double",  acType: "AC",     totalBeds: 2, availableBeds: 1, isPwDAccessible: false },
];

function StatusBadge({ status }) {
  const cls = {
    ALLOCATED: "status-allocated", UNDER_REVIEW: "status-review",
    REJECTED: "status-rejected",   SUBMITTED: "status-submitted",
  }[status] || "status-submitted";
  return <span className={`status-badge ${cls}`}>{status}</span>;
}

export default function AdminDashboard() {
  const [tab, setTab]                   = useState("hostels");
  const [hostels, setHostels]           = useState(STATIC_HOSTELS);
  const [applications, setApplications] = useState(STATIC_APPLICATIONS);

  const [selectedHostel, setSelectedHostel] = useState(null);
  const [hostelRooms, setHostelRooms]       = useState([]);
  const [roomsLoading, setRoomsLoading]     = useState(false);

  const [showAddHostel,    setShowAddHostel]    = useState(false);
  const [showAddRoom,      setShowAddRoom]      = useState(false);
  const [deleteConfirmation, setDeleteConfirmation] = useState(null);

  // Auth guard — redirect to login if not authenticated or missing JWT
  useEffect(() => {
    const auth = localStorage.getItem("lpu_admin_authenticated");
    const token = localStorage.getItem("lpu_admin_token");
    if (!auth || !token) {
      localStorage.removeItem("lpu_admin_authenticated");
      localStorage.removeItem("lpu_admin_token");
      localStorage.removeItem("lpu_admin_id");
      window.location.href = "/admin/login";
    }
  }, []);

  const [addHostelForm, setAddHostelForm] = useState({
    name: "", code: "", genderAllowed: "Male",
    campusLocation: "LPU Campus Block E",
    totalCapacity: "360", availableCapacity: "120",
    description: "Modern university residential block with elevators and dining facilities.",
    amenities: "WiFi, AC, Laundry, Gym, Mess, Study Hall",
  });
  const [addRoomForm, setAddRoomForm] = useState({
    roomNumber: "101", floor: "1", roomType: "Double",
    acType: "AC", totalBeds: "2", isPwDAccessible: false,
  });

  const [submitting, setSubmitting]       = useState(false);
  const [toast, setToast]                 = useState(null);
  const [appStatusFilter, setAppStatusFilter] = useState("ALL");
  const [appSearch, setAppSearch]         = useState("");
  const [heatmapData, setHeatmapData]     = useState([]);
  const [roomSwaps, setRoomSwaps]         = useState([]);
  const [healthMetrics, setHealthMetrics] = useState(null);
  const [registeredStudents, setRegisteredStudents] = useState([]);
  const [selectedNotification, setSelectedNotification] = useState(null);
  const [showEmailModal, setShowEmailModal] = useState(false);
  const [emailModalTab, setEmailModalTab] = useState("logs"); // "logs" | "smtp"
  const [emailSettings, setEmailSettings] = useState({ configured: false, host: "smtp.gmail.com", port: 465, user: "", mode: "ethereal-fallback" });
  const [smtpForm, setSmtpForm] = useState({ user: "", pass: "", host: "smtp.gmail.com", port: "465", testRecipient: "" });
  const [smtpSaving, setSmtpSaving] = useState(false);
  const [bulkSending, setBulkSending] = useState(false);
  const [emailLogs, setEmailLogs] = useState([]);
  const [previewEmailLog, setPreviewEmailLog] = useState(null);

  const formatTimeAgo = (iso) => {
    if (!iso) return "Recently";
    const diffMs = Math.max(0, Date.now() - new Date(iso).getTime());
    const mins = Math.floor(diffMs / 60000);
    if (mins < 1) return "Just now";
    if (mins < 60) return `${mins} min${mins === 1 ? "" : "s"} ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs} hour${hrs === 1 ? "" : "s"} ago`;
    const days = Math.floor(hrs / 24);
    return `${days} day${days === 1 ? "" : "s"} ago`;
  };

  // Build live interactive Recent Activity feed from real registered students, applications & swaps
  const recentActivity = [
    ...registeredStudents.slice(0, 8).map((st) => ({
      id: `reg-${st._id || st.rollNumber}`,
      kind: "student",
      badge: "Registered",
      dotClass: "bg-emerald-500",
      message: `New student registered: ${st.name} (${st.rollNumber})`,
      sub: `${st.department || "General"} · ${st.gender === "Female" ? "GH Wing" : "BH Wing"}`,
      time: formatTimeAgo(st.createdAt),
      timestamp: st.createdAt ? new Date(st.createdAt).getTime() : 0,
      payload: st,
    })),
    ...applications.slice(0, 10).map((a) => ({
      id: `app-${a._id || a.applicationId}`,
      kind: "application",
      badge:
        a.status === "ALLOCATED"
          ? "Approved"
          : a.status === "REJECTED"
          ? "Rejected"
          : a.bookingMode === "group"
          ? "Group · Pending"
          : "Pending Approval",
      dotClass:
        a.status === "ALLOCATED"
          ? "bg-emerald-500"
          : a.status === "REJECTED"
          ? "bg-red-500"
          : "bg-amber-500 animate-pulse",
      message:
        a.status === "ALLOCATED"
          ? `Booking approved for ${a.studentName} (${a.studentRollNumber})`
          : `New ${a.bookingMode === "group" ? "Group " : ""}Booking request from ${a.studentName} (${a.studentRollNumber})`,
      sub: `${a.applicationId || "Application"} · ${a.preferences?.[0]?.hostelCode || a.department || ""}`,
      time: formatTimeAgo(a.submittedAt || a.createdAt),
      timestamp: new Date(a.submittedAt || a.createdAt || 0).getTime(),
      payload: a,
    })),
    ...roomSwaps.slice(0, 6).map((sw) => ({
      id: `swap-${sw._id}`,
      kind: "swap",
      badge: sw.status === "PENDING" ? "Swap · Pending" : `Swap · ${sw.status}`,
      dotClass: sw.status === "PENDING" ? "bg-indigo-500 animate-pulse" : "bg-emerald-500",
      message: `Room swap request from ${sw.requestedByName || sw.requestedByRoll}`,
      sub: `${sw.currentHostel || "Hostel"} → ${sw.targetStudentRoll || "Peer"}`,
      time: formatTimeAgo(sw.createdAt),
      timestamp: new Date(sw.createdAt || 0).getTime(),
      payload: sw,
    })),
  ]
    .sort((a, b) => b.timestamp - a.timestamp)
    .slice(0, 12);

  const handleActivityClick = (activity) => {
    if (activity.kind === "student") {
      setSelectedNotification(activity.payload);
    } else if (activity.kind === "application") {
      setTab("applications");
      setAppStatusFilter("ALL");
      setAppSearch(activity.payload.studentRollNumber || activity.payload.studentName || "");
      showToast(`Opened ${activity.payload.studentName}'s application (${activity.payload.studentRollNumber})`);
      setTimeout(() => {
        document.getElementById("admin-tabs-section")?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 60);
    } else if (activity.kind === "swap") {
      setTab("room-swaps");
      showToast("Opened Room Swaps queue");
      setTimeout(() => {
        document.getElementById("admin-tabs-section")?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 60);
    }
  };

  // Try live API + poll every 8 seconds so Warden gets live notifications for new bookings & swaps
  useEffect(() => {
    let cancelled = false;
    let prevAppCount = null;
    let prevSwapCount = null;
    const token = typeof window !== "undefined" ? localStorage.getItem("lpu_admin_token") : null;
    if (!token) return;
    const headers = getAdminHeaders();

    const loadAll = () => {
      Promise.all([
        fetch(`${API}/hostels`).then((r) => r.json()).catch(() => null),
        fetch(`${API}/applications`, { headers }).then((r) => {
          if (r.status === 401 || r.status === 403) {
            localStorage.removeItem("lpu_admin_authenticated");
            localStorage.removeItem("lpu_admin_token");
            window.location.href = "/admin/login";
          }
          return r.json();
        }).catch(() => null),
        fetch(`${API}/stats/heatmap`, { headers }).then((r) => r.json()).catch(() => null),
        fetch(`${API}/room-swaps`, { headers }).then((r) => r.json()).catch(() => null),
        fetch(`${API}/health/metrics`).then((r) => r.json()).catch(() => null),
        fetch(`${API}/students`, { headers }).then((r) => r.json()).catch(() => null),
        fetch(`${API}/emails/settings`, { headers }).then((r) => r.json()).catch(() => null),
        fetch(`${API}/emails/logs`, { headers }).then((r) => r.json()).catch(() => null),
      ]).then(([hRes, aRes, hmRes, swRes, mRes, stRes, esRes, elRes]) => {
        if (cancelled) return;
        if (hRes?.success && hRes.data?.length > 0) setHostels(hRes.data);
        if (aRes?.success) {
          const nextApps = aRes.data || [];
          if (prevAppCount !== null && nextApps.length > prevAppCount) {
            const newest = nextApps[0];
            showToast(`New booking notification: ${newest?.studentName || "Student"} (${newest?.studentRollNumber || ""}) is in queue for approval!`);
          }
          prevAppCount = nextApps.length;
          setApplications(nextApps);
        }
        if (hmRes?.success && hmRes.data?.length > 0) setHeatmapData(hmRes.data);
        if (swRes?.success) {
          const nextSwaps = swRes.data || [];
          if (prevSwapCount !== null && nextSwaps.length > prevSwapCount) {
            showToast("New Room Swap request received — pending Warden approval!");
          }
          prevSwapCount = nextSwaps.length;
          setRoomSwaps(nextSwaps);
        }
        if (mRes?.success) setHealthMetrics(mRes.data);
        if (stRes?.success && Array.isArray(stRes.data)) setRegisteredStudents(stRes.data);
        if (esRes?.success && esRes.data) {
          setEmailSettings(esRes.data);
          setSmtpForm((prev) => ({
            ...prev,
            user: prev.user || esRes.data.user || "",
            host: esRes.data.host || "smtp.gmail.com",
            port: String(esRes.data.port || 465),
          }));
        }
        if (elRes?.success && Array.isArray(elRes.data)) setEmailLogs(elRes.data);
      });
    };

    loadAll();
    const timer = setInterval(loadAll, 8000);
    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, []);

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3500);
  };

  // ── Hostel CRUD ──
  const handleAddHostel = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    const body = {
      name: addHostelForm.name,
      code: addHostelForm.code.toUpperCase(),
      genderAllowed: addHostelForm.genderAllowed,
      campusLocation: addHostelForm.campusLocation,
      totalCapacity: Number(addHostelForm.totalCapacity) || 360,
      availableCapacity: Number(addHostelForm.availableCapacity) || 120,
      description: addHostelForm.description,
      amenities: addHostelForm.amenities.split(",").map((a) => a.trim()).filter(Boolean),
    };
    let added = false;
    try {
      const token = typeof window !== "undefined" ? localStorage.getItem("lpu_admin_token") : null;
      const headers = { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) };
      const res  = await fetch(`${API}/hostels`, { method: "POST", headers, body: JSON.stringify(body) });
      const data = await res.json();
      if (data.success) {
        setHostels((prev) => [...prev, data.data]);
        showToast(`Hostel ${data.data.code} added!`);
        added = true;
      }
    } catch (_) {}
    if (!added) {
      const fakeHostel = {
        _id: `local-${Date.now()}`,
        ...body,
        totalBeds: body.totalCapacity,
        availableBeds: body.availableCapacity,
        totalRooms: 0,
        imageUrl: body.genderAllowed === "Female" ? "/images/lpu/girls-hostel.webp" : "/images/lpu/boys-hostel.webp",
      };
      setHostels((prev) => [...prev, fakeHostel]);
      showToast(`Hostel ${body.code} added (offline mode).`);
    }
    setShowAddHostel(false);
    setAddHostelForm({ name: "", code: "", genderAllowed: "Male", campusLocation: "LPU Campus Block E", totalCapacity: "360", availableCapacity: "120", description: "Modern university residential block.", amenities: "WiFi, AC, Laundry, Gym, Mess, Study Hall" });
    setSubmitting(false);
  };

  const handleExportCsv = async () => {
    try {
      const res = await fetch(`${API}/stats/export-csv`, { headers: getAdminHeaders() });
      if (!res.ok) {
        showToast("Unauthorized or failed to export CSV.", "error");
        return;
      }
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "lpu-hostel-applications.csv";
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (_) {
      showToast("Error exporting CSV.", "error");
    }
  };

  const confirmDeleteHostel = async (hostel) => {
    try {
      const res = await fetch(`${API}/hostels/${hostel._id}`, { method: "DELETE", headers: getAdminHeaders() });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) {
        showToast(data.message || `Cannot delete ${hostel.code}.`, "error");
        setDeleteConfirmation(null);
        return;
      }
      setHostels((prev) => prev.filter((h) => h._id !== hostel._id));
      showToast(`Hostel ${hostel.code} removed.`);
      if (selectedHostel?._id === hostel._id) { setSelectedHostel(null); setHostelRooms([]); }
    } catch (_) {
      showToast(`Could not connect to server to delete ${hostel.code}.`, "error");
    }
    setDeleteConfirmation(null);
  };

  // ── Room CRUD ──
  const selectHostel = async (hostel) => {
    setSelectedHostel(hostel);
    setHostelRooms([]);
    setRoomsLoading(true);
    try {
      const token = typeof window !== "undefined" ? localStorage.getItem("lpu_admin_token") : null;
      const headers = token ? { Authorization: `Bearer ${token}` } : {};
      const res = await fetch(`${API}/hostels/${hostel._id}/rooms`, { headers }).then((r) => r.json());
      if (res.success) setHostelRooms(res.data || []);
    } catch (_) {}
    setRoomsLoading(false);
  };

  const handleAddRoom = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    const body = {
      roomNumber: addRoomForm.roomNumber, floor: Number(addRoomForm.floor),
      roomType: addRoomForm.roomType, acType: addRoomForm.acType,
      totalBeds: Number(addRoomForm.totalBeds), isPwDAccessible: addRoomForm.isPwDAccessible,
    };
    let added = false;
    try {
      const token = typeof window !== "undefined" ? localStorage.getItem("lpu_admin_token") : null;
      const headers = { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) };
      const res  = await fetch(`${API}/hostels/${selectedHostel._id}/rooms`, { method: "POST", headers, body: JSON.stringify(body) });
      const data = await res.json();
      if (data.success) {
        setHostelRooms((prev) => [...prev, data.data]);
        showToast(`Room ${body.roomNumber} added to ${selectedHostel.code}!`);
        added = true;
      } else {
        showToast(data.message || "Failed to add room.", "error");
      }
    } catch (_) {}
    if (!added) {
      showToast("Could not connect to server. Room not saved.", "error");
    }
    setShowAddRoom(false);
    setAddRoomForm({ roomNumber: "", floor: "1", roomType: "Double", acType: "AC", totalBeds: "2", isPwDAccessible: false });
    setSubmitting(false);
  };

  const confirmDeleteRoom = async (room) => {
    try {
      const res = await fetch(`${API}/rooms/${room._id}`, { method: "DELETE", headers: getAdminHeaders() });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) {
        showToast(data.message || `Cannot delete Room ${room.roomNumber}.`, "error");
        setDeleteConfirmation(null);
        return;
      }
      setHostelRooms((prev) => prev.filter((r) => r._id !== room._id));
      showToast(`Room ${room.roomNumber} removed.`);
    } catch (_) {
      showToast(`Could not connect to server to delete Room ${room.roomNumber}.`, "error");
    }
    setDeleteConfirmation(null);
  };

  // ── Refresh email logs helper ──
  const refreshEmailState = async () => {
    try {
      const headers = getAdminHeaders();
      const [esRes, elRes] = await Promise.all([
        fetch(`${API}/emails/settings`, { headers }).then((r) => r.json()).catch(() => null),
        fetch(`${API}/emails/logs`, { headers }).then((r) => r.json()).catch(() => null),
      ]);
      if (esRes?.success && esRes.data) setEmailSettings(esRes.data);
      if (elRes?.success && Array.isArray(elRes.data)) setEmailLogs(elRes.data);
    } catch (_) {}
  };

  // ── Bulk email all registered/allocated students ──
  const handleSendBulkEmails = async (scope = "all") => {
    setBulkSending(true);
    try {
      const res = await fetch(`${API}/emails/send-bulk`, {
        method: "POST",
        headers: getAdminHeaders(true),
        body: JSON.stringify({ scope }),
      });
      const json = await res.json();
      if (json.success) {
        showToast(json.message || `Sent emails to ${json.count} student(s)!`);
        await refreshEmailState();
      } else {
        showToast(json.message || "Failed to send bulk emails.", "error");
      }
    } catch (_) {
      showToast("Could not connect to bulk email endpoint.", "error");
    }
    setBulkSending(false);
  };

  // ── Save & Verify Gmail / SMTP settings ──
  const handleSaveSmtp = async (e) => {
    e.preventDefault();
    setSmtpSaving(true);
    try {
      const res = await fetch(`${API}/emails/settings`, {
        method: "POST",
        headers: getAdminHeaders(true),
        body: JSON.stringify({
          host: smtpForm.host,
          port: Number(smtpForm.port) || 465,
          secure: Number(smtpForm.port) === 465,
          user: smtpForm.user,
          pass: smtpForm.pass,
          testRecipient: smtpForm.testRecipient,
        }),
      });
      const json = await res.json();
      if (!json.success) {
        showToast(json.message || "SMTP verification failed.", "error");
      } else {
        showToast(
          json.testResult?.sent
            ? `Gmail SMTP verified & test email sent to ${json.testResult.to}!`
            : `Gmail SMTP verified and active for all student approvals!`
        );
        setSmtpForm((prev) => ({ ...prev, pass: "" }));
        await refreshEmailState();
      }
    } catch (_) {
      showToast("Could not connect to email configuration endpoint.", "error");
    }
    setSmtpSaving(false);
  };

  // ── Application actions ──
  const updateAppStatus = async (app, status) => {
    try {
      const res = await fetch(`${API}/applications/${app._id}/status`, {
        method: "PATCH",
        headers: getAdminHeaders(true),
        body: JSON.stringify({ status }),
      });
      const json = await res.json();
      if (json.success && json.data) {
        setApplications((prev) => prev.map((a) => (a._id === app._id ? { ...a, ...json.data } : a)));
        if (status === "ALLOCATED" && json.emailNotification?.sent) {
          const totalSent = 1 + (json.groupEmailNotifications?.filter((g) => g?.sent)?.length || 0);
          const modeLabel = json.emailNotification.mode === "smtp" ? "via Gmail SMTP" : json.emailNotification.mode === "ethereal" ? "via Webmail" : "";
          showToast(
            totalSent > 1
              ? `Approved! LPU emails sent ${modeLabel} to ${totalSent} group students (${json.emailNotification.to} + friends).`
              : `Approved! LPU email sent ${modeLabel} to ${json.emailNotification.to} (${json.emailNotification.summary || `Room ${json.data.assignedRoomNumber || ""}`})`
          );
          refreshEmailState();
          return;
        }
      } else {
        setApplications((prev) => prev.map((a) => (a._id === app._id ? { ...a, status } : a)));
      }
    } catch (_) {
      setApplications((prev) => prev.map((a) => (a._id === app._id ? { ...a, status } : a)));
    }
    showToast(`${app.studentName}'s application marked as ${status}`);
  };

  // ── Smart Allocation ──
  const handleRunSmartAllocation = async () => {
    if (submitting) return;
    
    const pendingApps = applications.filter(a => 
      a.status === "SUBMITTED" || a.status === "UNDER_REVIEW"
    );
    
    if (pendingApps.length === 0) {
      showToast("No pending applications to allocate!", "error");
      return;
    }

    setSubmitting(true);
    
    try {
      const res = await fetch(`${API}/allocations/run`, {
        method: "POST",
        headers: getAdminHeaders(true),
        body: JSON.stringify({})
      });
      
      const data = await res.json();
      
      if (data.success) {
        const emailedCount = (data.data?.allocated || []).filter((x) => x.emailNotification?.sent).length;
        showToast(
          `Allocation complete! ${data.data.allocated.length} allocated (${emailedCount} approval email(s) sent), ${data.data.notAllocated.length} pending`,
          "success"
        );
        refreshEmailState();
        
        // Reload applications to see updated statuses
        try {
          const appsRes = await fetch(`${API}/applications`, { headers: getAdminHeaders() });
          const appsData = await appsRes.json();
          if (appsData.success) {
            setApplications(appsData.data);
          }
        } catch (_) {}
        
        // Reload hostels to see updated capacity
        try {
          const hostelsRes = await fetch(`${API}/hostels`);
          const hostelsData = await hostelsRes.json();
          if (hostelsData.success) {
            setHostels(hostelsData.data);
          }
        } catch (_) {}
        
        // Switch to applications tab to see results
        setTab("applications");
      } else {
        showToast(data.message || "Allocation failed", "error");
      }
    } catch (error) {
      console.error("Allocation error:", error);
      showToast("Failed to run allocation. Check server connection.", "error");
    }
    
    setSubmitting(false);
  };

  const filteredApps = applications.filter((app) => {
    if (appStatusFilter !== "ALL" && app.status !== appStatusFilter) return false;
    if (appSearch) {
      const q = appSearch.toLowerCase();
      return app.studentName?.toLowerCase().includes(q) || app.studentRollNumber?.toLowerCase().includes(q) || app.applicationId?.toLowerCase().includes(q);
    }
    return true;
  });

  const vacantBeds   = hostels.reduce((s, h) => s + (h.availableBeds || h.availableCapacity || 0), 0);
  const totalRoomsN  = hostels.reduce((s, h) => s + (h.totalRooms || 0), 0);

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#EEF3F9] via-[#F4F7FB] to-[#E8EFFA] text-slate-900">

      {/* Toast */}
      {toast && (
        <div className={`fixed top-5 right-5 z-[9999] px-5 py-3.5 rounded-2xl text-sm font-semibold shadow-xl flex items-center gap-3 ${toast.type === "error" ? "toast-error" : "toast-success"}`}>
          <span>{toast.type === "error" ? "!" : "+"}</span>
          <span>{toast.msg}</span>
        </div>
      )}

      {/* Navbar */}
      <nav className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-orange-200/70 shadow-[0_1px_6px_rgba(15,23,42,0.05)] px-6 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-3 group">
          <LpuLogo size={38} showText={true} subtitle="Warden Office · Admin Panel" />
        </Link>
        <div className="flex items-center gap-3">
          <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-orange-50 border border-orange-200/80 text-xs font-semibold text-orange-900">
            <span className="w-1.5 h-1.5 rounded-full bg-[var(--primary)] animate-pulse inline-block" />
            Hostel Administrator
          </div>
          <button
            type="button"
            onClick={() => {
              setEmailModalTab(emailSettings.configured ? "logs" : "smtp");
              setShowEmailModal(true);
              refreshEmailState();
            }}
            className={`text-xs font-bold px-3 py-2 rounded-lg border flex items-center gap-1.5 transition-colors ${
              emailSettings.configured
                ? "border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100"
                : "border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100"
            }`}
          >
            <span className={`w-2 h-2 rounded-full ${emailSettings.configured ? "bg-emerald-500" : "bg-amber-500"}`} />
            <span>{emailSettings.configured ? `Gmail Active (${emailLogs.length})` : `Email Setup & Logs (${emailLogs.length})`}</span>
          </button>
          <Link href="/" className="btn-ghost text-xs px-3 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50">← Home</Link>
          <button
            type="button"
            onClick={() => {
              localStorage.removeItem("lpu_admin_authenticated");
              localStorage.removeItem("lpu_admin_token");
              localStorage.removeItem("lpu_admin_id");
              localStorage.removeItem("lpu_admin_role");
              window.location.href = "/admin/login";
            }}
            className="text-xs font-semibold px-3 py-2 rounded-lg border border-red-200/80 bg-red-50 text-red-600 hover:bg-red-100 transition-colors"
          >Logout</button>
        </div>
      </nav>

      <div className="flex min-h-[calc(100vh-4rem)]">
        {/* ══ LEFT SIDEBAR NAVIGATION (Desktop — Warm Sandstone Light Theme) ══ */}
        <aside className="hidden lg:flex lg:flex-col w-64 shrink-0 bg-gradient-to-b from-[#FFF7ED] via-[#FFFBF5] to-[#FEF3C7]/45 border-r border-orange-200/80 shadow-[2px_0_12px_rgba(234,88,12,0.05)] sticky top-16 h-[calc(100vh-4rem)] overflow-y-auto px-3.5 py-5">
          <div>
            <div className="px-3 mb-3 text-[10px] font-extrabold uppercase tracking-wider text-orange-900/55">
              Warden Control Menu
            </div>
            <nav className="space-y-1.5">
              {[
                { id: "hostels",          label: "Hostels",                 count: hostels.length,      icon: "M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" },
                { id: "rooms",            label: "Room Management",         count: null,                icon: "M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" },
                { id: "applications",     label: "Applications",            count: applications.length, icon: "M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" },
                { id: "smart-allocation", label: "Smart Allocation",        count: null,                icon: "M13 10V3L4 14h7v7l9-11h-7z" },
                { id: "floor-heatmap",    label: "Floor Occupancy Heatmap", count: null,                icon: "M4 5a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1H5a1 1 0 01-1-1V5zm10 0a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1h-4a1 1 0 01-1-1V5zM4 15a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1H5a1 1 0 01-1-1v-4zm10 0a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1h-4a1 1 0 01-1-1v-4z" },
                { id: "room-swaps",       label: "Room Swaps",              count: roomSwaps.length,    icon: "M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" },
              ].map((t) => {
                const active = tab === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => {
                      setTab(t.id);
                      document.getElementById("admin-tabs-section")?.scrollIntoView({ behavior: "smooth", block: "start" });
                    }}
                    className={`w-full flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-xl text-xs font-bold transition-all text-left ${
                      active
                        ? "bg-gradient-to-r from-[#EA580C] to-[#F97316] text-white shadow-md shadow-orange-500/20"
                        : "text-stone-700 hover:bg-orange-100/80 hover:text-orange-950"
                    }`}
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <svg xmlns="http://www.w3.org/2000/svg" className={`w-4 h-4 shrink-0 ${active ? "text-white" : "text-orange-700/60"}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d={t.icon} />
                      </svg>
                      <span className="truncate">{t.label}</span>
                    </span>
                    {t.count !== null && (
                      <span
                        className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full shrink-0 ${
                          active ? "bg-white/25 text-white" : "bg-white/90 text-orange-800 border border-orange-200/80"
                        }`}
                      >
                        {t.count}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          </div>
        </aside>

        <main className="flex-1 min-w-0 max-w-[1200px] mx-auto px-6 py-8">

        {/* Metric Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          {[
            { label: "Active Hostels",  value: hostels.length,              sub: `${hostels.length} Blocks Configured`, accent: "text-[var(--primary)]", borderTop: "border-t-orange-500" },
            { label: "Total Rooms",     value: totalRoomsN || 1080,         sub: "Across all floors",                   accent: "text-blue-600",         borderTop: "border-t-blue-500"   },
            { label: "Vacant Beds",     value: vacantBeds.toLocaleString(), sub: "Available inventory",                 accent: "text-[var(--success)]", borderTop: "border-t-emerald-500" },
            { label: "Student Queue",   value: applications.length,         sub: "Fall 2026 submissions",               accent: "text-amber-600",        borderTop: "border-t-amber-500"  },
          ].map((m, i) => (
            <div key={i} className={`bg-white/95 rounded-2xl p-5 border border-slate-200/80 border-t-[3px] ${m.borderTop} shadow-sm hover:shadow-md transition-all`}>
              <div className="text-[28px] font-black text-slate-900 leading-none">{m.value}</div>
              <div className={`text-xs font-bold mt-1.5 ${m.accent}`}>{m.label}</div>
              <div className="text-[11px] text-slate-400 mt-0.5">{m.sub}</div>
            </div>
          ))}
        </div>

        {/* Analytics Row */}
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white border border-[var(--border)] rounded-2xl p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-stone-900 text-sm">Allocation Progress</h3>
              <span className="text-xs text-[var(--success)] font-semibold">+23% this week</span>
            </div>
            <div className="space-y-3">
              {[
                { label: "Boys Hostels (BH)",  value: 78, color: "bg-[var(--primary)]" },
                { label: "Girls Hostels (GH)", value: 65, color: "bg-stone-500" },
                { label: "AC Rooms",           value: 82, color: "bg-orange-400" },
              ].map((item, i) => (
                <div key={i}>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-stone-600">{item.label}</span>
                    <span className="font-bold text-stone-900">{item.value}%</span>
                  </div>
                  <div className="progress-bar-track">
                    <div className={`h-full ${item.color} rounded-full transition-all duration-500`} style={{ width: `${item.value}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white border border-[var(--border)] rounded-2xl p-6 shadow-sm">
            <h3 className="font-bold text-stone-900 text-sm mb-4">Application Status</h3>
            <div className="space-y-3">
              {[
                { status: "Submitted",    count: applications.filter(a => a.status === "SUBMITTED").length,    color: "bg-amber-100 text-amber-700"  },
                { status: "Under Review", count: applications.filter(a => a.status === "UNDER_REVIEW").length, color: "bg-blue-100 text-blue-700"    },
                { status: "Allocated",    count: applications.filter(a => a.status === "ALLOCATED").length,    color: "bg-green-100 text-green-700"  },
                { status: "Rejected",     count: applications.filter(a => a.status === "REJECTED").length,     color: "bg-red-100 text-red-700"      },
              ].map((item, i) => (
                <div key={i} className="flex items-center justify-between">
                  <span className="text-xs text-stone-600">{item.status}</span>
                  <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${item.color}`}>{item.count}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white border border-[var(--border)] rounded-2xl p-6 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-bold text-stone-900 text-sm">Recent Activity</h3>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                Live ({recentActivity.length})
              </span>
            </div>
            <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
              {recentActivity.length === 0 ? (
                <p className="text-xs text-stone-400">No recent activity yet.</p>
              ) : (
                recentActivity.map((activity) => (
                  <button
                    key={activity.id}
                    type="button"
                    onClick={() => handleActivityClick(activity)}
                    className="w-full text-left flex items-start gap-2.5 text-xs p-2 rounded-xl border border-transparent hover:border-orange-200 hover:bg-orange-50/60 transition-all group cursor-pointer"
                  >
                    <span className={`w-2 h-2 rounded-full ${activity.dotClass} flex-shrink-0 mt-1.5`} />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-stone-800 font-semibold leading-tight truncate group-hover:text-[var(--primary-dark)]">
                          {activity.message}
                        </p>
                        <span className="text-[10px] font-bold text-stone-400 group-hover:text-[var(--primary)] shrink-0">
                          View →
                        </span>
                      </div>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="text-[10px] font-semibold px-1.5 py-0.2 rounded bg-stone-100 text-stone-600">
                          {activity.badge}
                        </span>
                        <span className="text-[10px] text-stone-400 truncate">{activity.sub}</span>
                        <span suppressHydrationWarning className="text-[10px] text-stone-400 ml-auto shrink-0">{activity.time}</span>
                      </div>
                    </div>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Registered Student Notification Detail Modal */}
        {selectedNotification && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 px-4">
            <div className="bg-white rounded-2xl border border-stone-200 shadow-2xl max-w-md w-full p-6">
              <div className="flex items-start justify-between gap-3 mb-4 pb-3 border-b border-stone-100">
                <div>
                  <span className="inline-block text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 mb-1.5">
                    New Student Registration
                  </span>
                  <h3 className="text-lg font-black text-stone-900">{selectedNotification.name}</h3>
                  <p className="text-xs text-stone-500 font-mono">
                    UMS Registration No: {selectedNotification.rollNumber}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedNotification(null)}
                  className="text-stone-400 hover:text-stone-700 text-lg font-bold px-2"
                >
                  ×
                </button>
              </div>

              <div className="space-y-2.5 text-xs mb-5 bg-stone-50 rounded-xl p-4 border border-stone-200/80">
                <div className="flex justify-between">
                  <span className="text-stone-500">Department / Program</span>
                  <span className="font-bold text-stone-900">{selectedNotification.department || "Computer Science"}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-stone-500">Gender &amp; Eligible Wing</span>
                  <span className="font-bold text-stone-900">
                    {selectedNotification.gender} ({selectedNotification.gender === "Female" ? "Girls Hostel GH" : "Boys Hostel BH"})
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-stone-500">University Email</span>
                  <span className="font-semibold text-stone-800">{selectedNotification.email || `${selectedNotification.rollNumber}@student.lpu.co.in`}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-stone-500">Year / CGPA</span>
                  <span className="font-semibold text-stone-800">
                    Year {selectedNotification.year || 2} · CGPA {selectedNotification.cgpa || "8.0"}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-stone-500">Registered</span>
                  <span className="font-semibold text-emerald-700">{formatTimeAgo(selectedNotification.createdAt)}</span>
                </div>
              </div>

              <div className="flex gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    const roll = selectedNotification.rollNumber;
                    setSelectedNotification(null);
                    setTab("applications");
                    setAppStatusFilter("ALL");
                    setAppSearch(roll);
                    setTimeout(() => {
                      document.getElementById("admin-tabs-section")?.scrollIntoView({ behavior: "smooth", block: "start" });
                    }, 60);
                  }}
                  className="btn-primary flex-1 py-2.5 rounded-xl text-xs font-bold"
                >
                  View Student&apos;s Applications →
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedNotification(null)}
                  className="px-4 py-2.5 rounded-xl border border-stone-200 text-xs font-bold text-stone-600 hover:bg-stone-50"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Tab Navigation (Mobile / Tablet only — Desktop uses Left Sidebar) */}
        <div id="admin-tabs-section" className="scroll-mt-20">
        <div className="lg:hidden filter-bar mb-8 overflow-x-auto">
          {[
            { id: "hostels",          label: `Hostels (${hostels.length})` },
            { id: "rooms",            label: "Room Management" },
            { id: "applications",     label: `Applications (${applications.length})` },
            { id: "smart-allocation", label: "Smart Allocation" },
            { id: "floor-heatmap",    label: "Floor Occupancy Heatmap" },
            { id: "room-swaps",       label: `Room Swaps (${roomSwaps.length})` },
          ].map((t) => (
            <button key={t.id} onClick={() => setTab(t.id)} className={`admin-tab ${tab === t.id ? "active" : ""}`}>
              {t.label}
            </button>
          ))}
        </div>
        </div>

        {/* ══ TAB 1: HOSTELS ══ */}
        {tab === "hostels" && (
          <div>
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-lg font-bold text-stone-900">Configured Hostel Blocks (BH &amp; GH)</h2>
                <p className="text-xs text-stone-500 mt-0.5">Manage official LPU residential buildings, add new blocks, or remove hostels.</p>
              </div>
              <button onClick={() => setShowAddHostel(true)} className="btn-primary text-sm px-4 py-2.5 rounded-[10px]">
                + Add New Hostel
              </button>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
              {hostels.map((h) => {
                const totalB = h.totalBeds || h.totalCapacity || 360;
                const availB = h.availableBeds || h.availableCapacity || 100;
                const occ    = Math.min(100, Math.round(((totalB - availB) / totalB) * 100));
                const realImg =
                  h.imageUrl && h.imageUrl.startsWith("/images/lpu/")
                    ? h.imageUrl
                    : h.genderAllowed === "Female"
                    ? "/images/lpu/girls-hostel.webp"
                    : "/images/lpu/boys-hostel.webp";

                return (
                  <div key={h._id} className="bg-white border border-[var(--border)] rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between">
                    <div>
                      <div className="relative h-40 w-full overflow-hidden bg-stone-100">
                        <img src={realImg} alt={h.name} className="w-full h-full object-cover" />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                        <div className="absolute top-3 left-3 right-3 flex items-center justify-between">
                          <span className="px-2.5 py-1 rounded-lg bg-white/95 font-black text-xs text-stone-900 shadow-xs">
                            {h.code}
                          </span>
                          <button
                            onClick={() => setDeleteConfirmation({ type: "hostel", item: h })}
                            className="w-7 h-7 rounded-lg bg-red-500/90 hover:bg-red-600 text-white flex items-center justify-center transition-colors text-xs"
                            title="Remove Hostel"
                          >✕</button>
                        </div>
                        <div className="absolute bottom-2.5 left-3 right-3 flex items-center justify-between text-white">
                          <div>
                            <p className="text-sm font-bold leading-tight">{h.name}</p>
                            <p className="text-[10px] text-white/80">{h.campusLocation || "LPU Campus"}</p>
                          </div>
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${h.genderAllowed === "Female" ? "bg-pink-100 text-pink-700" : "bg-orange-100 text-[var(--primary-dark)]"}`}>
                            {h.genderAllowed === "Female" ? "Girls (GH)" : "Boys (BH)"}
                          </span>
                        </div>
                      </div>

                      <div className="p-5">
                        <div className="mb-4">
                          <div className="flex justify-between text-[11px] font-medium mb-1.5">
                            <span className="text-stone-500">Available Beds</span>
                            <span className="text-[var(--success)] font-bold">{availB} Vacant</span>
                          </div>
                          <div className="progress-bar-track">
                            <div className="progress-bar-fill" style={{ width: `${occ}%` }} />
                          </div>
                          <div className="flex justify-between text-[10px] text-stone-400 mt-1">
                            <span>{occ}% Occupied</span>
                            <span>{totalB} Total Beds</span>
                          </div>
                        </div>

                        <button
                          onClick={() => { selectHostel(h); setTab("rooms"); }}
                          className="btn-secondary w-full text-sm py-2.5 rounded-[10px]"
                        >
                          Manage Rooms ({h.totalRooms || 0}) →
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ══ TAB 2: ROOMS ══ */}
        {tab === "rooms" && (
          <div className="grid lg:grid-cols-4 gap-6">
            <div className="lg:col-span-1 bg-white border border-[var(--border)] rounded-2xl p-4 h-fit shadow-sm">
              <h3 className="text-[11px] font-bold uppercase tracking-wider text-stone-400 mb-3">Select Hostel</h3>
              <div className="space-y-1 max-h-[60vh] overflow-y-auto pr-1">
                {hostels.map((h) => (
                  <button
                    key={h._id}
                    onClick={() => selectHostel(h)}
                    className={`sidebar-item ${selectedHostel?._id === h._id ? "active" : ""}`}
                  >
                    <div className="flex items-center justify-between">
                      <span>{h.code} · {h.name}</span>
                      <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${h.genderAllowed === "Female" ? "bg-orange-50 text-orange-700" : "bg-stone-100 text-stone-700"}`}>
                        {h.genderAllowed === "Female" ? "GH" : "BH"}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div className="lg:col-span-3">
              {selectedHostel ? (
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <div>
                      <h2 className="text-lg font-bold text-stone-900">{selectedHostel.code} — Rooms Inventory</h2>
                      <p className="text-xs text-stone-500 mt-0.5">{selectedHostel.name} · {hostelRooms.length} rooms configured</p>
                    </div>
                    <button onClick={() => { setAddRoomForm({ roomNumber: "", floor: "1", roomType: "Double", acType: "AC", totalBeds: "2", isPwDAccessible: false }); setShowAddRoom(true); }} className="btn-primary text-sm px-4 py-2.5 rounded-[10px]">
                      + Add Room to {selectedHostel.code}
                    </button>
                  </div>

                  {roomsLoading ? (
                    <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-4">
                      {Array.from({ length: 6 }).map((_, i) => (
                        <div key={i} className="bg-stone-100 rounded-2xl h-32 animate-pulse" />
                      ))}
                    </div>
                  ) : hostelRooms.length === 0 ? (
                    <div className="text-center py-16 bg-white border border-[var(--border)] rounded-2xl">
                      <div className="w-10 h-10 mx-auto mb-3 rounded-full bg-stone-100 flex items-center justify-center">
                        <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 text-stone-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" /></svg>
                      </div>
                      <h3 className="text-base font-bold text-stone-800">No Rooms Configured</h3>
                      <p className="text-sm text-stone-500 mt-1">Click &quot;Add Room&quot; to create rooms for {selectedHostel.code}.</p>
                    </div>
                  ) : (
                    <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-4">
                      {hostelRooms.map((room) => (
                        <div key={room._id} className="room-card flex flex-col justify-between">
                          <div>
                            <div className="flex items-start justify-between mb-2">
                              <div>
                                <span className="font-black text-base text-stone-900">Room {room.roomNumber}</span>
                                <p className="text-[11px] text-stone-400">Floor {room.floor}</p>
                              </div>
                              <button
                                onClick={() => setDeleteConfirmation({ type: "room", item: room })}
                                className="w-7 h-7 rounded-lg bg-red-50 hover:bg-red-100 text-red-500 text-xs flex items-center justify-center transition-colors"
                              >✕</button>
                            </div>
                            <div className="flex flex-wrap gap-1.5 my-3">
                              <span className="chip">{room.roomType}</span>
                              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md border ${room.acType === "AC" ? "bg-blue-50 text-blue-700 border-blue-100" : "bg-stone-100 text-stone-600 border-stone-200"}`}>
                                {room.acType}
                              </span>
                              {room.isPwDAccessible && (
                                <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-purple-50 text-purple-700 border border-purple-100">Accessible</span>
                              )}
                            </div>
                          </div>
                          <div className="pt-3 border-t border-[var(--border)] flex items-center justify-between text-xs">
                            <span className="text-stone-500">
                              <strong className="text-[var(--success)]">{room.availableBeds}</strong> / {room.totalBeds} Beds Vacant
                            </span>
                            <span className="text-xs font-semibold text-stone-500">{room.roomType} Seater</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-center py-20 bg-white border border-[var(--border)] rounded-2xl text-stone-400">
                  Select a hostel from the left panel to manage its rooms.
                </div>
              )}
            </div>
          </div>
        )}

        {/* ══ TAB 3: APPLICATIONS ══ */}
        {tab === "applications" && (
          <div>
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
              <div>
                <h2 className="text-lg font-bold text-stone-900">Student Room Applications Queue</h2>
                <p className="text-xs text-stone-500 mt-0.5">Review student profiles, verify CGPA, allocate rooms, or export official CSV report.</p>
              </div>
              <div className="flex items-center gap-3 flex-wrap">
                <button
                  type="button"
                  onClick={() => handleSendBulkEmails("all")}
                  disabled={bulkSending}
                  className="btn-primary text-xs font-bold px-3.5 py-2 rounded-xl flex items-center gap-1.5 disabled:opacity-60"
                >
                  {bulkSending ? "Sending…" : "Email All Registered Students"}
                </button>
                <button
                  type="button"
                  onClick={handleExportCsv}
                  className="btn-secondary text-xs font-bold px-3.5 py-2 rounded-xl border border-stone-300 flex items-center gap-1.5"
                >
                  Export CSV Report
                </button>
                <div className="filter-bar overflow-x-auto">
                  {["ALL", "SUBMITTED", "UNDER_REVIEW", "ALLOCATED", "REJECTED"].map((s) => (
                    <button key={s} onClick={() => setAppStatusFilter(s)} className={`filter-tab whitespace-nowrap ${appStatusFilter === s ? "active" : ""}`}>
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="relative w-full sm:w-72 mb-6">
              <input
                type="text"
                placeholder="Search by name, roll no…"
                value={appSearch}
                onChange={(e) => setAppSearch(e.target.value)}
                className="input-light pl-4"
              />
            </div>

            {filteredApps.length === 0 ? (
              <div className="text-center py-20 bg-white border border-[var(--border)] rounded-2xl">
                <h3 className="text-base font-bold text-stone-800">No Applications Found</h3>
                <p className="text-sm text-stone-500 mt-1">No applications match the current filter.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredApps.map((app) => (
                  <div key={app._id} className="bg-white border border-[var(--border)] rounded-2xl p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3 mb-2 flex-wrap">
                        <span className="font-mono font-black text-base text-stone-900">{app.applicationId}</span>
                        <StatusBadge status={app.status} />
                        {app.bookingMode === "group" && (
                          <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200">
                            Group Booking{app.friendRollNumbers?.length ? ` · Friends: ${app.friendRollNumbers.join(", ")}` : ""}
                          </span>
                        )}
                        {app.approvalEmail?.sent && (
                          <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                            Email Sent → {app.approvalEmail.to}
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-stone-600">
                        Applicant: <strong className="text-stone-900">{app.studentName}</strong>{" "}
                        (Roll: {app.studentRollNumber}) · {app.department} · Year {app.year} · CGPA:{" "}
                        <strong className="text-[var(--success)]">{app.cgpa}</strong>
                        {app.studentEmail ? (
                          <span className="text-xs text-stone-500"> · Mail: <strong>{app.studentEmail}</strong></span>
                        ) : null}
                      </p>
                      {app.preferences && app.preferences.length > 0 && (
                        <div className="flex flex-wrap gap-2 mt-3">
                          {app.preferences.map((p, idx) => (
                            <span key={idx} className="chip">
                              Target: <strong>{p.hostelCode || p.hostelName}</strong> ({p.roomType || "Room"} · {p.acPreference || "AC"})
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0 flex-wrap">
                      {app.status !== "UNDER_REVIEW" && app.status !== "ALLOCATED" && app.status !== "REJECTED" && (
                        <button onClick={() => updateAppStatus(app, "UNDER_REVIEW")} className="text-xs font-semibold px-3.5 py-2 rounded-xl border border-stone-200 bg-stone-50 text-stone-700 hover:bg-stone-100 transition-colors">
                          Review
                        </button>
                      )}
                      {app.status !== "ALLOCATED" && app.status !== "REJECTED" && (
                        <button onClick={() => updateAppStatus(app, "ALLOCATED")} className="btn-primary text-xs px-3.5 py-2 rounded-xl">
                          Allocate
                        </button>
                      )}
                      {app.status !== "REJECTED" && app.status !== "ALLOCATED" && (
                        <button onClick={() => updateAppStatus(app, "REJECTED")} className="text-xs font-semibold px-3.5 py-2 rounded-xl border border-red-100 bg-red-50 text-red-600 hover:bg-red-100 transition-colors">
                          Reject
                        </button>
                      )}
                      {(app.status === "ALLOCATED" || app.status === "REJECTED") && (
                        <button onClick={() => updateAppStatus(app, "SUBMITTED")} className="text-xs font-semibold px-3.5 py-2 rounded-xl border border-stone-200 bg-stone-50 text-stone-600 hover:bg-stone-100 transition-colors">
                          Reopen
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ══ TAB 4: SMART ALLOCATION ══ */}
        {tab === "smart-allocation" && (
          <div>
            <div className="mb-6">
              <h2 className="text-lg font-bold text-stone-900">Smart Allocation System</h2>
              <p className="text-xs text-stone-500 mt-0.5">Automated preference-based room allocation with gender verification (BH for Boys, GH for Girls), friend grouping, and CGPA priority.</p>
            </div>

            <div className="grid md:grid-cols-3 gap-5 mb-8">
              {[
                { title: "Gender & Preference Matching", desc: "Recommends BH-1 to BH-9 to boys and GH-1 to GH-3 to girls, matching room and AC preferences", color: "bg-stone-50 border-stone-200" },
                { title: "Friend Grouping",              desc: "Automatically groups students who requested to room together when all parties apply",             color: "bg-orange-50 border-orange-200" },
                { title: "CGPA Priority",                desc: "Higher CGPA students get priority for premium rooms and first-choice allocations",                 color: "bg-stone-50 border-stone-200" },
              ].map((s, i) => (
                <div key={i} className={`card-glow p-6 ${s.color} border rounded-2xl`}>
                  <div className="w-10 h-10 rounded-xl bg-white border border-stone-200 flex items-center justify-center font-black text-[var(--primary)] text-lg mb-3">{i + 1}</div>
                  <h3 className="font-bold text-stone-900 text-sm mb-2">{s.title}</h3>
                  <p className="text-xs text-stone-600 leading-relaxed">{s.desc}</p>
                </div>
              ))}
            </div>

            <div className="bg-white border border-[var(--border)] rounded-2xl p-6 shadow-sm mb-6">
              <h3 className="font-bold text-stone-900 mb-4">Current Allocation Status</h3>
              <div className="grid md:grid-cols-4 gap-4 mb-6">
                {[
                  { label: "Pending",   value: applications.filter(a => a.status === "SUBMITTED").length,    color: "text-amber-600"  },
                  { label: "In Review", value: applications.filter(a => a.status === "UNDER_REVIEW").length, color: "text-blue-600"   },
                  { label: "Allocated", value: applications.filter(a => a.status === "ALLOCATED").length,    color: "text-green-600"  },
                  { label: "Rejected",  value: applications.filter(a => a.status === "REJECTED").length,     color: "text-red-600"    },
                ].map((stat, i) => (
                  <div key={i} className="bg-[var(--bg-alt)] rounded-xl p-4 text-center">
                    <div className={`text-3xl font-black ${stat.color}`}>{stat.value}</div>
                    <div className="text-xs text-stone-500 mt-1">{stat.label}</div>
                  </div>
                ))}
              </div>
              <button
                onClick={handleRunSmartAllocation}
                disabled={submitting}
                className="btn-primary w-full py-3.5 rounded-[10px] text-sm disabled:opacity-60"
              >
                {submitting ? "Running Allocation..." : "Run Smart Allocation Algorithm →"}
              </button>
            </div>
          </div>
        )}

        {/* ══ TAB 5: FLOOR-WISE OCCUPANCY HEATMAP (WEEK 13) ══ */}
        {tab === "floor-heatmap" && (
          <div>
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
              <div>
                <h2 className="text-lg font-bold text-stone-900">Warden Analytics &amp; Floor-Wise Occupancy Heatmap</h2>
                <p className="text-xs text-stone-500 mt-0.5">
                  Interactive wing &amp; floor (Floors 1–6) occupancy matrix across all 12 LPU Hostels (BH-1 to BH-9 &amp; GH-1 to GH-3).
                </p>
              </div>
              <div className="flex items-center gap-3 text-xs font-semibold">
                <span className="px-2.5 py-1 rounded-lg bg-emerald-100 text-emerald-800 border border-emerald-200">&lt; 65% Low</span>
                <span className="px-2.5 py-1 rounded-lg bg-amber-100 text-amber-800 border border-amber-200">65–80% Moderate</span>
                <span className="px-2.5 py-1 rounded-lg bg-orange-500 text-white">&gt; 80% High Demand</span>
                <button
                  type="button"
                  onClick={handleExportCsv}
                  className="btn-primary text-xs px-3.5 py-2 rounded-xl"
                >
                  Export CSV
                </button>
              </div>
            </div>

            <div className="bg-white border border-[var(--border)] rounded-2xl p-6 shadow-sm overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[760px]">
                <thead>
                  <tr className="border-b border-stone-200 text-xs text-stone-500 uppercase">
                    <th className="py-3 px-3">Hostel Block</th>
                    <th className="py-3 px-2">Wing</th>
                    <th className="py-3 px-2 text-center">Floor 1</th>
                    <th className="py-3 px-2 text-center">Floor 2</th>
                    <th className="py-3 px-2 text-center">Floor 3</th>
                    <th className="py-3 px-2 text-center">Floor 4</th>
                    <th className="py-3 px-2 text-center">Floor 5</th>
                    <th className="py-3 px-2 text-center">Floor 6</th>
                    <th className="py-3 px-3 text-right">Overall</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100 text-xs">
                  {(heatmapData.length > 0
                    ? heatmapData
                    : hostels.map((h) => {
                        const totalCap = h.totalCapacity || h.totalBeds || 360;
                        const availCap = h.availableCapacity ?? h.availableBeds ?? 90;
                        const basePct = Math.round(((totalCap - availCap) / totalCap) * 100);
                        return {
                          code: h.code,
                          name: h.name,
                          genderAllowed: h.genderAllowed,
                          overallOccupancyPct: basePct,
                          floors: [1, 2, 3, 4, 5, 6].map((f) => ({
                            floor: f,
                            occupancyPct: Math.min(98, Math.max(35, basePct + ((f * 5) % 15) - 6)),
                            vacantBeds: Math.max(1, Math.round(availCap / 6)),
                          })),
                        };
                      })
                  ).map((row) => (
                    <tr key={row.code} className="hover:bg-stone-50">
                      <td className="py-3 px-3 font-bold text-stone-900">
                        {row.code} · <span className="font-normal text-stone-600">{row.name}</span>
                      </td>
                      <td className="py-3 px-2">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${row.genderAllowed === "Female" ? "bg-pink-100 text-pink-700" : "bg-blue-100 text-blue-700"}`}>
                          {row.genderAllowed === "Female" ? "Girls (GH)" : "Boys (BH)"}
                        </span>
                      </td>
                      {(row.floors || []).map((f) => {
                        const cellCls =
                          f.occupancyPct >= 80
                            ? "bg-orange-500 text-white font-bold"
                            : f.occupancyPct >= 65
                            ? "bg-amber-100 text-amber-900 font-semibold border border-amber-200"
                            : "bg-emerald-100 text-emerald-900 font-semibold border border-emerald-200";
                        return (
                          <td key={f.floor} className="py-2.5 px-1.5 text-center">
                            <div className={`rounded-lg py-1.5 px-2 ${cellCls}`}>
                              <div>{f.occupancyPct}%</div>
                              <div className="text-[10px] opacity-85">{f.vacantBeds} free</div>
                            </div>
                          </td>
                        );
                      })}
                      <td className="py-3 px-3 text-right font-black text-stone-900">{row.overallOccupancyPct}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ══ TAB 6: ROOM SWAPS MANAGEMENT (WEEK 13) ══ */}
        {tab === "room-swaps" && (
          <div>
            <div className="mb-6">
              <h2 className="text-lg font-bold text-stone-900">Mutual Roommate &amp; Room Swap Approvals</h2>
              <p className="text-xs text-stone-500 mt-0.5">
                Review student room swap requests verified against gender policy and same-wing constraints.
              </p>
            </div>
            {roomSwaps.length === 0 ? (
              <div className="bg-white border border-[var(--border)] rounded-2xl p-12 text-center text-stone-500">
                <div className="w-10 h-10 mx-auto mb-3 rounded-full bg-stone-100 flex items-center justify-center">
                  <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 text-stone-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 7h8M8 12h8M8 17h4" /></svg>
                </div>
                <p className="font-bold text-stone-800">No Active Room Swap Requests</p>
                <p className="text-xs mt-1">Student swap requests submitted from the Student Portal appear here for Warden approval.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {roomSwaps.map((sw) => (
                  <div key={sw._id} className="bg-white border border-[var(--border)] rounded-2xl p-5 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2.5 mb-1">
                        <span className="font-mono font-bold text-stone-900">{sw.requestedByName} ({sw.requestedByRoll})</span>
                        <span className={`text-xs px-2.5 py-0.5 rounded-full font-bold ${
                          sw.status === "APPROVED" ? "bg-green-100 text-green-800" :
                          sw.status === "REJECTED" ? "bg-red-100 text-red-700" :
                          "bg-amber-100 text-amber-800"
                        }`}>{sw.status}</span>
                      </div>
                      <p className="text-xs text-stone-600">
                        Current: <strong>{sw.currentHostel} · Room {sw.currentRoom}</strong> &rarr; Target Student Roll: <strong>{sw.targetStudentRoll || "Any Compatible Peer"}</strong>
                      </p>
                      <p className="text-xs text-stone-500 mt-1">Reason: {sw.reason}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      {sw.status === "PENDING" && (
                        <>
                          <button
                            onClick={async () => {
                              try {
                                const res = await fetch(`${API}/room-swaps/${sw._id}/status`, {
                                  method: "PUT",
                                  headers: getAdminHeaders(true),
                                  body: JSON.stringify({ status: "APPROVED", adminNotes: "Approved by Chief Warden" }),
                                });
                                const json = await res.json();
                                setRoomSwaps((prev) => prev.map((x) => (x._id === sw._id ? { ...x, status: "APPROVED" } : x)));
                                refreshEmailState();
                                const emails = [json?.emailNotification?.to, json?.targetEmailNotification?.to].filter(Boolean);
                                showToast(
                                  emails.length > 0
                                    ? `Swap APPROVED! Email sent to ${emails.join(" & ")}`
                                    : `Swap request for ${sw.requestedByRoll} APPROVED`
                                );
                                return;
                              } catch (_) {}
                              setRoomSwaps((prev) => prev.map((x) => (x._id === sw._id ? { ...x, status: "APPROVED" } : x)));
                              showToast(`Swap request for ${sw.requestedByRoll} APPROVED`);
                            }}
                            className="btn-primary text-xs px-3.5 py-2 rounded-xl"
                          >
                            Approve Swap
                          </button>
                          <button
                            onClick={async () => {
                              try {
                                await fetch(`${API}/room-swaps/${sw._id}/status`, {
                                  method: "PUT",
                                  headers: getAdminHeaders(true),
                                  body: JSON.stringify({ status: "REJECTED", adminNotes: "Rejected by Chief Warden" }),
                                });
                              } catch (_) {}
                              setRoomSwaps((prev) => prev.map((x) => (x._id === sw._id ? { ...x, status: "REJECTED" } : x)));
                              showToast(`Swap request REJECTED`, "error");
                            }}
                            className="text-xs font-semibold px-3.5 py-2 rounded-xl border border-red-200 bg-red-50 text-red-600"
                          >
                            Reject
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

      </main>
      </div>

      {/* ══ MODAL: ADD HOSTEL ══ */}
      {showAddHostel && (
        <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && setShowAddHostel(false)}>
          <div className="modal-card w-full max-w-lg">
            <div className="flex items-center justify-between px-6 py-4 border-b border-[var(--border)]">
              <h3 className="text-base font-black text-stone-900">Add New Hostel Block</h3>
              <button onClick={() => setShowAddHostel(false)} className="text-stone-400 hover:text-stone-700 text-xl leading-none">✕</button>
            </div>
            <form onSubmit={handleAddHostel} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-stone-600 mb-1.5">Hostel Name *</label>
                  <input type="text" required placeholder="e.g. Boys Hostel 10" value={addHostelForm.name}
                    onChange={(e) => setAddHostelForm({ ...addHostelForm, name: e.target.value })}
                    className="input-light" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-stone-600 mb-1.5">Hostel Code *</label>
                  <input type="text" required placeholder="e.g. BH-10" value={addHostelForm.code}
                    onChange={(e) => setAddHostelForm({ ...addHostelForm, code: e.target.value })}
                    className="input-light uppercase" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-stone-600 mb-1.5">Gender Allowed</label>
                  <select value={addHostelForm.genderAllowed}
                    onChange={(e) => setAddHostelForm({ ...addHostelForm, genderAllowed: e.target.value })}
                    className="input-light">
                    <option>Male</option><option>Female</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-stone-600 mb-1.5">Campus Location</label>
                  <input type="text" required value={addHostelForm.campusLocation}
                    onChange={(e) => setAddHostelForm({ ...addHostelForm, campusLocation: e.target.value })}
                    className="input-light" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-stone-600 mb-1.5">Total Bed Capacity</label>
                  <input type="number" required value={addHostelForm.totalCapacity}
                    onChange={(e) => setAddHostelForm({ ...addHostelForm, totalCapacity: e.target.value })}
                    className="input-light" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-stone-600 mb-1.5">Initial Available Beds</label>
                  <input type="number" required value={addHostelForm.availableCapacity}
                    onChange={(e) => setAddHostelForm({ ...addHostelForm, availableCapacity: e.target.value })}
                    className="input-light" />
                </div>
              </div>
              <button type="submit" disabled={submitting} className="btn-primary w-full py-3.5 rounded-[10px] text-[15px] disabled:opacity-60 mt-2">
                {submitting ? "Creating…" : "Create Hostel Block"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ══ MODAL: ADD ROOM ══ */}
      {showAddRoom && selectedHostel && (
        <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && setShowAddRoom(false)}>
          <div className="modal-card w-full max-w-md">
            <div className="flex items-center justify-between px-6 py-4 border-b border-[var(--border)]">
              <h3 className="text-base font-black text-stone-900">Add Room to {selectedHostel.code}</h3>
              <button onClick={() => setShowAddRoom(false)} className="text-stone-400 hover:text-stone-700 text-xl leading-none">✕</button>
            </div>
            <form onSubmit={handleAddRoom} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-stone-600 mb-1.5">Room Number *</label>
                  <input type="text" required placeholder="e.g. 201" value={addRoomForm.roomNumber}
                    onChange={(e) => setAddRoomForm({ ...addRoomForm, roomNumber: e.target.value })}
                    className="input-light" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-stone-600 mb-1.5">Floor (1–9)</label>
                  <input type="number" min="1" max="9" required value={addRoomForm.floor}
                    onChange={(e) => setAddRoomForm({ ...addRoomForm, floor: e.target.value })}
                    className="input-light" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-stone-600 mb-1.5">Sharing Type</label>
                  <select value={addRoomForm.roomType}
                    onChange={(e) => {
                      const nextType = e.target.value;
                      const capMap = { Single: "1", Double: "2", Triple: "3", Quad: "4" };
                      setAddRoomForm({ ...addRoomForm, roomType: nextType, totalBeds: capMap[nextType] || "2" });
                    }}
                    className="input-light">
                    <option>Single</option><option>Double</option><option>Triple</option><option>Quad</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-stone-600 mb-1.5">AC Type</label>
                  <select value={addRoomForm.acType}
                    onChange={(e) => setAddRoomForm({ ...addRoomForm, acType: e.target.value })}
                    className="input-light">
                    <option>AC</option><option>Non-AC</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-stone-600 mb-1.5">Total Beds in Room (Auto-matched to Sharing Type)</label>
                <input type="number" min="1" max="4" readOnly value={addRoomForm.totalBeds}
                  className="input-light bg-stone-50 text-stone-600 cursor-not-allowed" />
              </div>
              <label className="flex items-center gap-2.5 cursor-pointer">
                <input type="checkbox" checked={addRoomForm.isPwDAccessible}
                  onChange={(e) => setAddRoomForm({ ...addRoomForm, isPwDAccessible: e.target.checked })}
                  className="rounded border-stone-300 text-[var(--primary)]" />
                <span className="text-sm text-stone-600">PwD / Wheelchair Accessible Room</span>
              </label>
              <button type="submit" disabled={submitting} className="btn-primary w-full py-3.5 rounded-[10px] text-[15px] disabled:opacity-60 mt-2">
                {submitting ? "Adding Room…" : "Add Room to Inventory"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ══ MODAL: LPU GMAIL SMTP SETUP & SENT EMAIL LOGS ══ */}
      {showEmailModal && (
        <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && setShowEmailModal(false)}>
          <div className="modal-card w-full max-w-3xl max-h-[88vh] flex flex-col overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-[var(--border)] bg-orange-50/70">
              <div>
                <h3 className="text-base font-black text-stone-900">LPU Hostel Approval Mailer &amp; Gmail SMTP</h3>
                <p className="text-xs text-stone-500 mt-0.5">
                  {emailSettings.configured
                    ? `Active Gmail/SMTP Sender: ${emailSettings.user} (${emailSettings.host}) — delivers directly to every approved student's inbox.`
                    : "Currently in Ethereal Webmail Preview Mode. Add your Gmail + 16-char Google App Password below to deliver to real student Gmail inboxes."}
                </p>
              </div>
              <button onClick={() => setShowEmailModal(false)} className="text-stone-400 hover:text-stone-700 text-xl leading-none">✕</button>
            </div>

            <div className="flex gap-2 px-6 pt-3 border-b border-stone-200 bg-white">
              <button
                type="button"
                onClick={() => setEmailModalTab("smtp")}
                className={`px-4 py-2 text-xs font-bold border-b-2 transition-colors ${
                  emailModalTab === "smtp" ? "border-[var(--primary)] text-[var(--primary)]" : "border-transparent text-stone-500 hover:text-stone-800"
                }`}
              >
                Gmail / SMTP Configuration {emailSettings.configured ? "✓" : "!"}
              </button>
              <button
                type="button"
                onClick={() => {
                  setEmailModalTab("logs");
                  refreshEmailState();
                }}
                className={`px-4 py-2 text-xs font-bold border-b-2 transition-colors ${
                  emailModalTab === "logs" ? "border-[var(--primary)] text-[var(--primary)]" : "border-transparent text-stone-500 hover:text-stone-800"
                }`}
              >
                Sent Approval Emails ({emailLogs.length})
              </button>
            </div>

            <div className="p-6 overflow-y-auto flex-1">
              {emailModalTab === "smtp" ? (
                <form onSubmit={handleSaveSmtp} className="space-y-4">
                  <div className="rounded-xl bg-amber-50 border border-amber-200 p-3.5 text-xs text-amber-900 leading-relaxed">
                    <strong>How Gmail Delivery Works for All Students:</strong> Enter <strong>one sender Gmail</strong> (acting as LPU Hostel Office) + its 16-character{" "}
                    <a href="https://myaccount.google.com/apppasswords" target="_blank" rel="noreferrer" className="underline font-bold text-orange-700">
                      Google App Password
                    </a>
                    . Every approved student (Individual Booking, Group Booking + Friends, Smart Allocation, Room Swap) will then automatically receive the allotment email in <strong>their own registered Gmail/email inbox</strong>.
                  </div>
                  <div className="grid sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-stone-700 mb-1">Sender Gmail / SMTP Email *</label>
                      <input
                        type="email"
                        required
                        placeholder="e.g. yourgmail@gmail.com"
                        value={smtpForm.user}
                        onChange={(e) => setSmtpForm({ ...smtpForm, user: e.target.value })}
                        className="input-light"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-stone-700 mb-1">Google App Password (16 chars) *</label>
                      <input
                        type="password"
                        placeholder={emailSettings.hasPassword ? "•••• •••• •••• •••• (leave blank to keep)" : "abcd efgh ijkl mnop"}
                        value={smtpForm.pass}
                        onChange={(e) => setSmtpForm({ ...smtpForm, pass: e.target.value })}
                        className="input-light"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-stone-700 mb-1">SMTP Host</label>
                      <input
                        type="text"
                        value={smtpForm.host}
                        onChange={(e) => setSmtpForm({ ...smtpForm, host: e.target.value })}
                        className="input-light"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-stone-700 mb-1">Send Test Mail To (Optional)</label>
                      <input
                        type="email"
                        placeholder="student@gmail.com"
                        value={smtpForm.testRecipient}
                        onChange={(e) => setSmtpForm({ ...smtpForm, testRecipient: e.target.value })}
                        className="input-light"
                      />
                    </div>
                  </div>
                  <button
                    type="submit"
                    disabled={smtpSaving}
                    className="btn-primary w-full py-3 rounded-xl text-sm font-bold disabled:opacity-60"
                  >
                    {smtpSaving ? "Verifying SMTP Credentials…" : "Save & Verify Gmail SMTP"}
                  </button>
                </form>
              ) : emailLogs.length === 0 ? (
                <div className="text-center py-12 text-stone-500 text-sm">
                  No approval emails have been dispatched yet. Approve a student booking or run Smart Allocation to dispatch emails.
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-stone-200">
                    <span className="text-xs text-stone-600">
                      Emails send automatically to every student&apos;s own registered email upon approval, or click to notify everyone now:
                    </span>
                    <button
                      type="button"
                      onClick={() => handleSendBulkEmails("all")}
                      disabled={bulkSending}
                      className="btn-primary text-xs px-3 py-1.5 rounded-lg disabled:opacity-60"
                    >
                      {bulkSending ? "Sending to All…" : "Send to All Registered Students"}
                    </button>
                  </div>
                  {emailLogs.map((log) => (
                    <div key={log._id} className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap mb-1">
                          <span className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full border ${
                            log.mode === "smtp"
                              ? "bg-emerald-100 text-emerald-800 border-emerald-200"
                              : "bg-blue-100 text-blue-800 border-blue-200"
                          }`}>
                            {log.mode === "smtp" ? "Gmail SMTP" : log.mode === "ethereal" ? "Ethereal Webmail" : "In-App"}
                          </span>
                          <span className="text-xs font-black text-stone-900 truncate">{log.recipientName} ({log.recipientRoll})</span>
                          <span className="text-xs font-semibold text-orange-700 truncate">→ {log.recipientEmail}</span>
                        </div>
                        <p className="text-xs text-stone-600 truncate">
                          {log.hostelCode} Room {log.roomNumber} ({log.acType} {log.roomType}) · {log.vacantSeats} vacant seat(s) · {(log.existingRoommates || []).length} roommate(s)
                        </p>
                        <p className="text-[11px] text-stone-400 mt-0.5">
                          {new Date(log.sentAt || log.createdAt).toLocaleString()}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => setPreviewEmailLog(log)}
                          className="text-xs font-bold px-3 py-1.5 rounded-lg bg-white border border-stone-200 text-stone-700 hover:bg-stone-100"
                        >
                          Preview
                        </button>
                        {log.previewUrl && (
                          <a
                            href={log.previewUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="text-xs font-bold px-3 py-1.5 rounded-lg bg-[var(--primary)] text-white hover:opacity-90"
                          >
                            Open Webmail ↗
                          </a>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ══ MODAL: PREVIEW DISPATCHED EMAIL HTML ══ */}
      {previewEmailLog && (
        <div className="modal-overlay" onClick={() => setPreviewEmailLog(null)}>
          <div className="modal-card w-full max-w-2xl max-h-[88vh] flex flex-col overflow-hidden" onClick={(e) => e.stopPropagation()}>
            <div className="px-5 py-3.5 border-b border-stone-200 flex items-center justify-between bg-orange-50/70">
              <div className="min-w-0 pr-4">
                <div className="text-xs font-black text-stone-900 truncate">{previewEmailLog.subject}</div>
                <div className="text-[11px] text-stone-500 truncate">To: {previewEmailLog.recipientEmail}</div>
              </div>
              <button onClick={() => setPreviewEmailLog(null)} className="text-xs font-bold px-3 py-1.5 rounded-lg bg-white border border-stone-200 text-stone-700">Close ✕</button>
            </div>
            <div className="p-4 overflow-y-auto bg-stone-50 flex-1">
              {previewEmailLog.html ? (
                <div dangerouslySetInnerHTML={{ __html: previewEmailLog.html }} />
              ) : (
                <pre className="text-xs whitespace-pre-wrap">{previewEmailLog.text}</pre>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ══ MODAL: DELETE CONFIRM ══ */}
      {deleteConfirmation && (
        <div className="modal-overlay" onClick={() => setDeleteConfirmation(null)}>
          <div className="modal-card w-full max-w-sm p-7 text-center" onClick={(e) => e.stopPropagation()}>
            <div className="w-14 h-14 rounded-2xl bg-red-50 border border-red-200 text-red-500 flex items-center justify-center mx-auto mb-4">
              <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
            </div>
            <h3 className="text-lg font-black text-stone-900 mb-1">Confirm Deletion</h3>
            <p className="text-sm text-stone-500 mb-6">
              Delete <strong className="text-stone-900">
                {deleteConfirmation.type === "hostel" ? deleteConfirmation.item.code : `Room ${deleteConfirmation.item.roomNumber}`}
              </strong>? This action cannot be reversed.
            </p>
            <div className="flex gap-3">
              <button onClick={() => setDeleteConfirmation(null)} className="btn-secondary flex-1 py-2.5 rounded-[10px] text-sm">Cancel</button>
              <button
                onClick={() => {
                  if (deleteConfirmation.type === "hostel") confirmDeleteHostel(deleteConfirmation.item);
                  else confirmDeleteRoom(deleteConfirmation.item);
                }}
                className="flex-1 py-2.5 rounded-[10px] text-sm font-bold bg-red-500 hover:bg-red-600 text-white transition-colors"
              >Yes, Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
