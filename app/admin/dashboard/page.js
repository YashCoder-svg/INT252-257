"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import LpuLogo from "../../components/LpuLogo";
import { AdminOperationsTab, AdminComplaintsTab } from "../../components/AdminOpsComplaintsTab";

import { API_PREFIX as API } from "../../lib/api";

function getAdminHeaders(withJson = false) {
  const token = typeof window !== "undefined" ? localStorage.getItem("lpu_admin_token") : null;
  return {
    ...(withJson ? { "Content-Type": "application/json" } : {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

const STATIC_HOSTELS = [
  { _id: "h1", code: "BH-1", name: "Boys Hostel 1", genderAllowed: "Male", campusLocation: "West Residential Zone", totalBeds: 360, availableBeds: 84, totalCapacity: 360, availableCapacity: 84, totalRooms: 90, imageUrl: "/images/lpu/boys-hostel.webp" },
  { _id: "h2", code: "BH-2", name: "Boys Hostel 2", genderAllowed: "Male", campusLocation: "West Residential Zone", totalBeds: 360, availableBeds: 42, totalCapacity: 360, availableCapacity: 42, totalRooms: 90, imageUrl: "/images/lpu/hero-banner.webp" },
  { _id: "h3", code: "BH-3", name: "Boys Hostel 3", genderAllowed: "Male", campusLocation: "North Residential Quadrant", totalBeds: 400, availableBeds: 110, totalCapacity: 400, availableCapacity: 110, totalRooms: 100, imageUrl: "/images/lpu/slide-3-hostels.webp" },
  { _id: "h4", code: "BH-4", name: "Boys Hostel 4", genderAllowed: "Male", campusLocation: "North Residential Quadrant", totalBeds: 360, availableBeds: 55, totalCapacity: 360, availableCapacity: 55, totalRooms: 90, imageUrl: "/images/lpu/hero-banner.webp" },
  { _id: "h5", code: "BH-5", name: "Boys Hostel 5", genderAllowed: "Male", campusLocation: "East Residential Block", totalBeds: 400, availableBeds: 130, totalCapacity: 400, availableCapacity: 130, totalRooms: 100, imageUrl: "/images/lpu/boys-hostel.webp" },
  { _id: "h6", code: "BH-6", name: "Boys Hostel 6", genderAllowed: "Male", campusLocation: "East Residential Block", totalBeds: 360, availableBeds: 68, totalCapacity: 360, availableCapacity: 68, totalRooms: 90, imageUrl: "/images/lpu/slide-3-hostels.webp" },
  { _id: "h7", code: "BH-7", name: "Boys Hostel 7", genderAllowed: "Male", campusLocation: "South Residential Area", totalBeds: 400, availableBeds: 95, totalCapacity: 400, availableCapacity: 95, totalRooms: 100, imageUrl: "/images/lpu/boys-hostel.webp" },
  { _id: "h8", code: "BH-8", name: "Boys Hostel 8", genderAllowed: "Male", campusLocation: "South Residential Area", totalBeds: 360, availableBeds: 47, totalCapacity: 360, availableCapacity: 47, totalRooms: 90, imageUrl: "/images/lpu/hero-banner.webp" },
  { _id: "h9", code: "BH-9", name: "Boys Hostel 9", genderAllowed: "Male", campusLocation: "Central Residential Hub", totalBeds: 400, availableBeds: 120, totalCapacity: 400, availableCapacity: 120, totalRooms: 100, imageUrl: "/images/lpu/slide-3-hostels.webp" },
  { _id: "h10", code: "GH-1", name: "Girls Hostel 1", genderAllowed: "Female", campusLocation: "Girls Residential Zone A", totalBeds: 360, availableBeds: 78, totalCapacity: 360, availableCapacity: 78, totalRooms: 90, imageUrl: "/images/lpu/girls-hostel-1.jpg" },
  { _id: "h11", code: "GH-2", name: "Girls Hostel 2", genderAllowed: "Female", campusLocation: "Girls Residential Zone B", totalBeds: 400, availableBeds: 102, totalCapacity: 400, availableCapacity: 102, totalRooms: 100, imageUrl: "/images/lpu/girls-hostel.webp" },
  { _id: "h12", code: "GH-3", name: "Girls Hostel 3", genderAllowed: "Female", campusLocation: "Girls Residential Zone B", totalBeds: 360, availableBeds: 56, totalCapacity: 360, availableCapacity: 56, totalRooms: 90, imageUrl: "/images/lpu/girls-hostel-3.jpg" },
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
  { _id: "r1", roomNumber: "101", floor: 1, roomType: "Double", acType: "AC", totalBeds: 2, availableBeds: 1, isPwDAccessible: false },
  { _id: "r2", roomNumber: "102", floor: 1, roomType: "Triple", acType: "AC", totalBeds: 3, availableBeds: 2, isPwDAccessible: false },
  { _id: "r3", roomNumber: "103", floor: 1, roomType: "Double", acType: "Non-AC", totalBeds: 2, availableBeds: 0, isPwDAccessible: true },
  { _id: "r4", roomNumber: "201", floor: 2, roomType: "Single", acType: "AC", totalBeds: 1, availableBeds: 1, isPwDAccessible: false },
  { _id: "r5", roomNumber: "202", floor: 2, roomType: "Quad", acType: "Non-AC", totalBeds: 4, availableBeds: 3, isPwDAccessible: false },
  { _id: "r6", roomNumber: "301", floor: 3, roomType: "Double", acType: "AC", totalBeds: 2, availableBeds: 1, isPwDAccessible: false },
];

function StatusBadge({ status }) {
  const cls = {
    ALLOCATED: "status-allocated", UNDER_REVIEW: "status-review",
    REJECTED: "status-rejected", SUBMITTED: "status-submitted",
  }[status] || "status-submitted";
  return <span className={`status-badge ${cls}`}>{status}</span>;
}

export default function AdminDashboard() {
  const [tab, setTab] = useState("hostels");
  const [hostels, setHostels] = useState([]);
  const [applications, setApplications] = useState([]);
  const [liveStats, setLiveStats] = useState(null);

  const [selectedHostel, setSelectedHostel] = useState(null);
  const [hostelRooms, setHostelRooms] = useState([]);
  const [roomsLoading, setRoomsLoading] = useState(false);

  const [showAddHostel, setShowAddHostel] = useState(false);
  const [showAddRoom, setShowAddRoom] = useState(false);
  const [showEnrollStudent, setShowEnrollStudent] = useState(false);
  const [deleteConfirmation, setDeleteConfirmation] = useState(null);

  useEffect(() => {
    const auth = localStorage.getItem("lpu_admin_authenticated");
    const token = localStorage.getItem("lpu_admin_token");
    const loginId = String(localStorage.getItem("lpu_admin_id") || "").toLowerCase();
    const scope = loginId === "warden_bh" ? "Male" : loginId === "warden_gh" ? "Female" : null;
    setWardenScope(scope);
    if (scope) {
      setHeatmapWingFilter(scope);
      setAppWingFilter(scope);
      setSmartScopeWing(scope);
    }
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
  const [enrollStudentForm, setEnrollStudentForm] = useState({
    rollNumber: "", name: "", password: "", email: "",
    department: "Computer Science", gender: "Male", year: "2", cgpa: "8.5",
  });

  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState(null);
  const [appStatusFilter, setAppStatusFilter] = useState("ALL");
  const [appWingFilter, setAppWingFilter] = useState("ALL");
  const [appHostelFilter, setAppHostelFilter] = useState("ALL");
  const [appCategoryFilter, setAppCategoryFilter] = useState("ALL");
  const [appModeFilter, setAppModeFilter] = useState("ALL");
  const [groupSameBlockCat, setGroupSameBlockCat] = useState(true);
  const [smartScopeWing, setSmartScopeWing] = useState("ALL");
  const [smartScopeHostel, setSmartScopeHostel] = useState("ALL");
  const [smartScopeCategory, setSmartScopeCategory] = useState("ALL");
  const [heatmapWingFilter, setHeatmapWingFilter] = useState("ALL");
  const [wardenScope, setWardenScope] = useState(null);
  const [matchingRequests, setMatchingRequests] = useState([]);
  const [messSubs, setMessSubs] = useState([]);
  const [messSummary, setMessSummary] = useState([]);
  const [messByBlock, setMessByBlock] = useState([]);
  const [messBlockFilter, setMessBlockFilter] = useState("ALL");
  const [swapStatusFilter, setSwapStatusFilter] = useState("ALL");
  const [adminNotifs, setAdminNotifs] = useState([]);
  const [adminUnreadNotifs, setAdminUnreadNotifs] = useState(0);
  const [showAdminNotifs, setShowAdminNotifs] = useState(false);
  const [smartReport, setSmartReport] = useState(null);
  const [simReport, setSimReport] = useState(null);
  const [auditApp, setAuditApp] = useState(null);
  const [showFeeConfig, setShowFeeConfig] = useState(false);
  const [feeConfigs, setFeeConfigs] = useState([]);
  const [quickShowFallback, setQuickShowFallback] = useState(false);
  const [manualAllotApp, setManualAllotApp] = useState(null);
  const [manualRooms, setManualRooms] = useState([]);
  const [manualRoomsLoading, setManualRoomsLoading] = useState(false);
  const [manualSelectedRoomId, setManualSelectedRoomId] = useState("");
  const [manualSelectedBedId, setManualSelectedBedId] = useState("");
  const [manualOverride, setManualOverride] = useState(false);
  const [manualAltHostel, setManualAltHostel] = useState(false);
  const [manualOverrideReason, setManualOverrideReason] = useState("");
  const [heatmapFloorDetail, setHeatmapFloorDetail] = useState(null);
  const [appSearch, setAppSearch] = useState("");
  const [heatmapData, setHeatmapData] = useState([]);
  const [boardData, setBoardData] = useState([]);
  const [boardUnassigned, setBoardUnassigned] = useState([]);
  const [boardTotals, setBoardTotals] = useState(null);
  const [roomIndex, setRoomIndex] = useState([]);
  const [hmBlockFilter, setHmBlockFilter] = useState("ALL");
  const [hmFloorFilter, setHmFloorFilter] = useState("ALL");
  const [hmCategoryFilter, setHmCategoryFilter] = useState("ALL");
  const [hmRoomStatusFilter, setHmRoomStatusFilter] = useState("ALL");
  const [hmStudentSearch, setHmStudentSearch] = useState("");
  const [hmRooms, setHmRooms] = useState([]);
  const [hmRoomsLoading, setHmRoomsLoading] = useState(false);
  const [quickAllot, setQuickAllot] = useState(null);
  const [quickApplicantId, setQuickApplicantId] = useState("");
  const [roomSwaps, setRoomSwaps] = useState([]);
  const [healthMetrics, setHealthMetrics] = useState(null);
  const [registeredStudents, setRegisteredStudents] = useState([]);
  const [payments, setPayments] = useState([]);
  const [paymentSummary, setPaymentSummary] = useState({ totalCollected: 0, verifiedCount: 0, awaitingVerificationCount: 0, pendingCount: 0, totalCount: 0 });
  const [paymentFilter, setPaymentFilter] = useState("ALL");
  const [paymentSearch, setPaymentSearch] = useState("");
  const [selectedNotification, setSelectedNotification] = useState(null);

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

  useEffect(() => {
    let cancelled = false;
    let prevAppCount = null;
    let prevSwapCount = null;
    const token = typeof window !== "undefined" ? localStorage.getItem("lpu_admin_token") : null;
    if (!token) return;
    const headers = getAdminHeaders();

    const loadAll = () => {
      Promise.all([
        fetch(`${API}/hostels`, { headers }).then((r) => r.json()).catch(() => null),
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
        fetch(`${API}/payments`, { headers }).then((r) => r.json()).catch(() => null),
        fetch(`${API}/friend-requests/admin`, { headers }).then((r) => r.json()).catch(() => null),
        fetch(`${API}/mess/admin`, { headers }).then((r) => r.json()).catch(() => null),
        fetch(`${API}/notifications/admin`, { headers }).then((r) => r.json()).catch(() => null),
        fetch(`${API}/stats`, { headers }).then((r) => r.json()).catch(() => null),
        fetch(`${API}/stats/allocation-board`, { headers }).then((r) => r.json()).catch(() => null),
        fetch(`${API}/stats/rooms`, { headers }).then((r) => r.json()).catch(() => null),
      ]).then(([hRes, aRes, hmRes, swRes, mRes, stRes, payRes, matchRes, messRes, notifRes, statsRes, boardRes, roomsRes]) => {
        if (cancelled) return;
        if (statsRes?.success) setLiveStats(statsRes.data);
        if (boardRes?.success) {
          setBoardData(boardRes.data || []);
          setBoardUnassigned(boardRes.unassigned || []);
          setBoardTotals(boardRes.totals || null);
        }
        if (roomsRes?.success) setRoomIndex(roomsRes.data || []);
        if (matchRes?.success) setMatchingRequests(matchRes.data || []);
        if (messRes?.success) {
          setMessSubs(messRes.data || []);
          setMessSummary(messRes.summary || []);
          setMessByBlock(messRes.byBlock || []);
        }
        if (notifRes?.success) {
          setAdminNotifs(notifRes.data || []);
          setAdminUnreadNotifs(notifRes.unreadCount || 0);
        }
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
        if (payRes?.success) {
          setPayments(payRes.data || []);
          if (payRes.summary) setPaymentSummary(payRes.summary);
        }
      });
    };

    loadAll();
    const timer = setInterval(loadAll, 30000);
    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, []);

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3500);
  };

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
      const res = await fetch(`${API}/hostels`, { method: "POST", headers, body: JSON.stringify(body) });
      const data = await res.json();
      if (data.success) {
        setHostels((prev) => [...prev, data.data]);
        showToast(`Hostel ${data.data.code} added!`);
        added = true;
      }
    } catch (_) { }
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

  const selectHostel = async (hostel) => {
    setSelectedHostel(hostel);
    setHostelRooms([]);
    setRoomsLoading(true);
    try {
      const token = typeof window !== "undefined" ? localStorage.getItem("lpu_admin_token") : null;
      const headers = token ? { Authorization: `Bearer ${token}` } : {};
      const res = await fetch(`${API}/hostels/${hostel._id}/rooms`, { headers }).then((r) => r.json());
      if (res.success) setHostelRooms(res.data || []);
    } catch (_) { }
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
      const res = await fetch(`${API}/hostels/${selectedHostel._id}/rooms`, { method: "POST", headers, body: JSON.stringify(body) });
      const data = await res.json();
      if (data.success) {
        setHostelRooms((prev) => [...prev, data.data]);
        showToast(`Room ${body.roomNumber} added to ${selectedHostel.code}!`);
        added = true;
      } else {
        showToast(data.message || "Failed to add room.", "error");
      }
    } catch (_) { }
    if (!added) {
      showToast("Could not connect to server. Room not saved.", "error");
    }
    setShowAddRoom(false);
    setAddRoomForm({ roomNumber: "", floor: "1", roomType: "Double", acType: "AC", totalBeds: "2", isPwDAccessible: false });
    setSubmitting(false);
  };

  const handleEnrollStudent = async (e) => {
    e.preventDefault();
    const cleanRoll = enrollStudentForm.rollNumber.trim();
    const cleanName = enrollStudentForm.name.trim();
    const cleanPassword = enrollStudentForm.password;
    if (!/^\d{8}$/.test(cleanRoll)) {
      showToast("UMS Registration No must be an exact 8-digit number.", "error");
      return;
    }
    if (!cleanName || cleanName.length < 2) {
      showToast("Enter the student's full name.", "error");
      return;
    }
    if (!cleanPassword || cleanPassword.length < 5) {
      showToast("Password must be at least 5 characters.", "error");
      return;
    }
    setSubmitting(true);
    try {
      const targetGender = wardenScope || enrollStudentForm.gender || "Male";
      const res = await fetch(`${API}/students`, {
        method: "POST",
        headers: getAdminHeaders(true),
        body: JSON.stringify({
          rollNumber: cleanRoll,
          name: cleanName,
          password: cleanPassword,
          email: enrollStudentForm.email.trim() || `${cleanRoll}@student.lpu.co.in`,
          department: enrollStudentForm.department || "Computer Science",
          gender: targetGender,
          year: Number(enrollStudentForm.year) || 2,
          cgpa: Number(enrollStudentForm.cgpa) || 8.5,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success && data.data) {
        setRegisteredStudents((prev) => [data.data, ...prev.filter((s) => s.rollNumber !== data.data.rollNumber)]);
        showToast(data.message || `Enrolled ${cleanName} (${cleanRoll})!`);
        setShowEnrollStudent(false);
        setEnrollStudentForm({
          rollNumber: "", name: "", password: "", email: "",
          department: "Computer Science", gender: wardenScope || "Male", year: "2", cgpa: "8.5",
        });
      } else {
        showToast(data.message || "Failed to enroll student.", "error");
      }
    } catch (_) {
      showToast("Could not connect to server to enroll student.", "error");
    }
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

  const updateAppStatus = async (app, status) => {
    let rejectionReason = "";
    if (status === "REJECTED") {
      const reason = window.prompt(`Enter rejection reason for ${app.studentName} (${app.studentRollNumber}):`, app.rejectionReason || "Eligibility / Seat unavailability");
      if (reason === null) return;
      rejectionReason = reason.trim();
    }
    try {
      const res = await fetch(`${API}/applications/${app._id}/status`, {
        method: "PATCH",
        headers: getAdminHeaders(true),
        body: JSON.stringify({ status, ...(rejectionReason ? { rejectionReason } : {}) }),
      });
      const json = await res.json();
      if (json.success && json.data) {
        setApplications((prev) => prev.map((a) => (a._id === app._id ? { ...a, ...json.data } : a)));
        Promise.all([
          fetch(`${API}/stats`, { headers: getAdminHeaders() }).then((r) => r.json()).catch(() => null),
          fetch(`${API}/stats/rooms`, { headers: getAdminHeaders() }).then((r) => r.json()).catch(() => null),
          fetch(`${API}/hostels`, { headers: getAdminHeaders() }).then((r) => r.json()).catch(() => null),
        ]).then(([stRes, rRes, hRes]) => {
          if (stRes?.success) setLiveStats(stRes.data);
          if (rRes?.success) setRoomIndex(rRes.data || []);
          if (hRes?.success) setHostels(hRes.data || []);
        });
        if (status === "ALLOCATED") {
          showToast(
            `Approved! ${app.studentName} allotted ${json.data.assignedHostelName || "Hostel"}${json.data.assignedRoomNumber ? ` · Room ${json.data.assignedRoomNumber}` : ""}.`
          );
          return;
        }
      } else {
        showToast(json.message || `Could not update status to ${status}`, "error");
        return;
      }
    } catch (_) {
      showToast("Network error while updating application status", "error");
      return;
    }
    showToast(`${app.studentName}'s application marked as ${status}`);
  };

  const handleRunSmartAllocation = async () => {
    if (submitting) return;

    const pendingApps = applications.filter(a =>
      ["SUBMITTED", "UNDER_REVIEW", "WAITLISTED"].includes(a.status)
    );

    if (pendingApps.length === 0) {
      showToast("No pending or waitlisted applications to allocate!", "error");
      return;
    }

    setSubmitting(true);

    try {
      const payload = {};
      if (smartScopeWing !== "ALL") payload.gender = smartScopeWing;
      if (smartScopeHostel !== "ALL") payload.hostelCode = smartScopeHostel;
      if (smartScopeCategory !== "ALL") payload.roomType = smartScopeCategory;

      const res = await fetch(`${API}/allocations/run`, {
        method: "POST",
        headers: getAdminHeaders(true),
        body: JSON.stringify(payload)
      });

      const data = await res.json();

      if (data.success) {
        setSmartReport(data.data);
        showToast(
          `Allocation complete! ${data.data.allocated.length} student(s) allocated, ${data.data.notAllocated.length} waitlisted`,
          "success"
        );

        try {
          const [appsRes, stRes, hmRes, boardRes, roomsRes, matchRes, hostelsRes] = await Promise.all([
            fetch(`${API}/applications`, { headers: getAdminHeaders() }).then((r) => r.json()),
            fetch(`${API}/stats`, { headers: getAdminHeaders() }).then((r) => r.json()),
            fetch(`${API}/stats/heatmap`, { headers: getAdminHeaders() }).then((r) => r.json()),
            fetch(`${API}/stats/allocation-board`, { headers: getAdminHeaders() }).then((r) => r.json()),
            fetch(`${API}/stats/rooms`, { headers: getAdminHeaders() }).then((r) => r.json()),
            fetch(`${API}/friend-requests/admin`, { headers: getAdminHeaders() }).then((r) => r.json()),
            fetch(`${API}/hostels`, { headers: getAdminHeaders() }).then((r) => r.json()),
          ]);
          if (appsRes?.success) setApplications(appsRes.data);
          if (stRes?.success) setLiveStats(stRes.data);
          if (hmRes?.success) setHeatmapData(hmRes.data);
          if (boardRes?.success) {
            setBoardData(boardRes.data || []);
            setBoardUnassigned(boardRes.unassigned || []);
            setBoardTotals(boardRes.totals || null);
          }
          if (roomsRes?.success) setRoomIndex(roomsRes.data || []);
          if (matchRes?.success) setMatchingRequests(matchRes.data || []);
          if (hostelsRes?.success) setHostels(hostelsRes.data || []);
        } catch (_) { }
      } else {
        showToast(data.message || "Allocation failed", "error");
      }
    } catch (error) {
      console.error("Allocation error:", error);
      showToast("Failed to run allocation. Check server connection.", "error");
    }

    setSubmitting(false);
  };

  const handleRunSmartGroup = async (group) => {
    if (submitting || !group) return;
    setSubmitting(true);
    try {
      const res = await fetch(`${API}/allocations/run`, {
        method: "POST",
        headers: getAdminHeaders(true),
        body: JSON.stringify({
          gender: group.gender,
          hostelCode: group.blockCode,
          roomType: group.category,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setSmartReport(data.data);
        showToast(
          `${group.blockCode} ${group.category}: ${data.data.allocated.length} allotted, ${data.data.notAllocated.length} waitlisted`
        );
        const [appsRes, stRes, boardRes, roomsRes, hmRes, matchRes] = await Promise.all([
          fetch(`${API}/applications`, { headers: getAdminHeaders() }).then((r) => r.json()),
          fetch(`${API}/stats`, { headers: getAdminHeaders() }).then((r) => r.json()),
          fetch(`${API}/stats/allocation-board`, { headers: getAdminHeaders() }).then((r) => r.json()),
          fetch(`${API}/stats/rooms`, { headers: getAdminHeaders() }).then((r) => r.json()),
          fetch(`${API}/stats/heatmap`, { headers: getAdminHeaders() }).then((r) => r.json()),
          fetch(`${API}/friend-requests/admin`, { headers: getAdminHeaders() }).then((r) => r.json()),
        ]);
        if (appsRes?.success) setApplications(appsRes.data);
        if (stRes?.success) setLiveStats(stRes.data);
        if (boardRes?.success) {
          setBoardData(boardRes.data || []);
          setBoardUnassigned(boardRes.unassigned || []);
          setBoardTotals(boardRes.totals || null);
        }
        if (roomsRes?.success) setRoomIndex(roomsRes.data || []);
        if (hmRes?.success) setHeatmapData(hmRes.data);
        if (matchRes?.success) setMatchingRequests(matchRes.data || []);
        if (hmBlockFilter !== "ALL") loadHeatmapRooms(hmBlockFilter);
      } else {
        showToast(data.message || "Group allocation failed.", "error");
      }
    } catch (_) {
      showToast("Failed to run group allocation.", "error");
    }
    setSubmitting(false);
  };

  const loadHeatmapRooms = async (blockCode, floor = "ALL", category = "ALL") => {
    const hostel = hostels.find((h) => h.code === blockCode);
    if (!hostel?._id) {
      setHmRooms([]);
      return;
    }
    setHmRoomsLoading(true);
    try {
      const qs = new URLSearchParams({ hostelId: hostel._id, floor: String(floor) });
      if (category !== "ALL") qs.set("roomType", category);
      const r = await fetch(`${API}/stats/heatmap/floor-rooms?${qs.toString()}`, { headers: getAdminHeaders() });
      const d = await r.json().catch(() => ({}));
      setHmRooms(d.data || []);
    } catch (_) {
      setHmRooms([]);
    }
    setHmRoomsLoading(false);
  };

  const openManualAllot = (app, altHostel = false) => {
    setManualAllotApp(app);
    setManualSelectedRoomId("");
    setManualSelectedBedId("");
    setManualOverride(false);
    setManualAltHostel(Boolean(altHostel));
    setManualOverrideReason(altHostel ? "Alternate hostel allotment (same seater category)" : "");
    setManualRooms([]);
    setManualRoomsLoading(false);
  };

  const openQuickAllot = (room, bed) => {
    setQuickApplicantId("");
    setQuickShowFallback(false);
    setQuickAllot({ room, bed });
  };

  const filteredApps = applications.filter((app) => {
    if (appStatusFilter !== "ALL" && app.status !== appStatusFilter) return false;
    if (appWingFilter !== "ALL" && app.gender !== appWingFilter) return false;
    if (appModeFilter !== "ALL" && (app.bookingMode || "individual") !== appModeFilter) return false;
    const pref = app.preferences?.[0] || {};
    if (appHostelFilter !== "ALL" && pref.hostelCode !== appHostelFilter && app.assignedHostelName !== appHostelFilter) return false;
    if (appCategoryFilter !== "ALL" && pref.roomType !== appCategoryFilter) return false;
    if (appSearch) {
      const q = appSearch.toLowerCase();
      return app.studentName?.toLowerCase().includes(q) || app.studentRollNumber?.toLowerCase().includes(q) || app.applicationId?.toLowerCase().includes(q);
    }
    return true;
  }).sort((a, b) => {
    if (groupSameBlockCat) {
      const keyA = `${a.gender || ""}-${a.preferences?.[0]?.hostelCode || "ZZZ"}-${a.preferences?.[0]?.roomType || ""}`;
      const keyB = `${b.gender || ""}-${b.preferences?.[0]?.hostelCode || "ZZZ"}-${b.preferences?.[0]?.roomType || ""}`;
      if (keyA !== keyB) return keyA.localeCompare(keyB);
    }
    return (b.cgpa || 0) - (a.cgpa || 0);
  });

  const normalizeGroupKey = (wing, code, roomType, acPref) =>
    `${wing}|${String(code || "").toUpperCase().replace(/-/g, "")}|${roomType || "Double"}|${acPref || "Either"}`;

  const appKey = (app) => {
    const p = app.preferences?.[0] || {};
    const wing = app.gender === "Female" ? "GH" : "BH";
    return normalizeGroupKey(wing, p.hostelCode || p.hostelName, p.roomType, p.acPreference);
  };

  const boardByKey = {};
  boardData.forEach((g) => {
    boardByKey[g.key] = g;
    boardByKey[normalizeGroupKey(g.wing, g.blockCode, g.category, g.acPreference)] = g;
  });

  const groupedApps = (() => {
    const groups = {};
    filteredApps.forEach((app) => {
      const key = appKey(app);
      if (!groups[key]) {
        const board = boardByKey[key] || null;
        groups[key] = {
          key,
          board,
          wing: app.gender === "Female" ? "GH" : "BH",
          gender: app.gender,
          blockCode: app.preferences?.[0]?.hostelCode || app.preferences?.[0]?.hostelName || "Unassigned",
          category: app.preferences?.[0]?.roomType || "Double",
          acPreference: app.preferences?.[0]?.acPreference || "Either",
          apps: [],
        };
      }
      groups[key].apps.push(app);
    });
    return Object.values(groups).sort(
      (a, b) => a.wing.localeCompare(b.wing) || a.blockCode.localeCompare(b.blockCode) || a.category.localeCompare(b.category)
    );
  })();

  const roomsForApp = (app, allowOverride = false, allowAltHostel = false) => {
    const p = app.preferences?.[0] || {};
    const codeKey = (c) => String(c || "").toUpperCase().replace(/-/g, "");
    return roomIndex.filter((r) => {
      if ((r.availableBeds || 0) <= 0) return false;
      if (r.wing && r.wing !== (app.gender === "Female" ? "GH" : "BH")) return false;
      if (r.occupancyGender && r.occupancyGender !== app.gender) return false;
      if (!allowOverride) {
        if (!allowAltHostel && p.hostelCode && codeKey(r.hostelCode) !== codeKey(p.hostelCode)) return false;
        if (allowAltHostel && p.hostelCode && codeKey(r.hostelCode) === codeKey(p.hostelCode)) return false;
        if (p.roomType && r.roomType !== p.roomType) return false;
        if (p.acPreference && p.acPreference !== "Either" && r.acType !== p.acPreference) return false;
      }
      return true;
    }).sort((a, b) => String(a.hostelCode).localeCompare(String(b.hostelCode)) || a.floor - b.floor || String(a.roomNumber).localeCompare(String(b.roomNumber)));
  };

  const renderApplicationCard = (app) => (
    <div key={app._id} className="bg-white border border-[var(--border)] rounded-2xl p-5 shadow-sm flex flex-col gap-4">
      <div className="w-full min-w-0 space-y-2.5">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-mono font-black text-base text-stone-900">{app.applicationId}</span>
            <StatusBadge status={app.status} />
            <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${app.gender === "Female"
                ? "bg-orange-50 text-orange-800 border-orange-200"
                : "bg-stone-100 text-slate-700 border-stone-200"
              }`}>
              {app.gender === "Female" ? "Girls (GH)" : "Boys (BH)"}
            </span>
            <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${app.bookingMode === "group"
                ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                : "bg-slate-50 text-slate-700 border-slate-200"
              }`}>
              {app.bookingMode === "group" ? `Group${app.friendRollNumbers?.length ? ` · ${app.friendRollNumbers.join(", ")}` : ""}` : "Individual"}
            </span>
            {Number(app.cgpa) >= 8.5 && (
              <span className="text-[10px] font-extrabold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                ★ Merit CGPA {app.cgpa}
              </span>
            )}
          </div>
          {app.submittedAt && (
            <span className="text-[11px] font-medium text-stone-400">
              Submitted {new Date(app.submittedAt).toLocaleDateString()}
            </span>
          )}
        </div>
        {app.status === "ALLOCATED" && (
          <div className="px-3 py-1.5 rounded-lg bg-emerald-50 border border-emerald-200 text-xs font-bold text-emerald-800 inline-block">
            ✓ Allotted: {app.assignedHostelName || app.preferences?.[0]?.hostelCode} · Floor {app.assignedFloor ?? String(app.assignedRoomNumber || "1").charAt(0)} · Room {app.assignedRoomNumber} · Bed #{app.assignedBedNumber}
            {app.assignedRoomType ? ` · ${app.assignedAcType || ""} ${app.assignedRoomType}` : ""}
            {app.allotmentSource ? ` · ${app.allotmentSource}` : ""}
          </div>
        )}
        <p className="text-sm text-stone-600 leading-relaxed">
          Applicant: <strong className="text-stone-900">{app.studentName}</strong>{" "}
          (Roll: <span className="font-mono font-semibold text-stone-800">{app.studentRollNumber}</span>) · {app.department} · Year {app.year} · CGPA:{" "}
          <strong className="text-[var(--success)]">{app.cgpa}</strong>
        </p>
        {app.preferences && app.preferences.length > 0 && (
          <div className="flex flex-wrap gap-2 pt-0.5">
            {app.preferences.map((p, idx) => (
              <span key={idx} className="chip whitespace-nowrap">
                Target {idx + 1}: <strong>{p.hostelCode || p.hostelName}</strong> ({p.roomType || "Room"} · {p.acPreference || "AC"})
              </span>
            ))}
          </div>
        )}
      </div>
      <div className="pt-3 border-t border-stone-100 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={async () => {
              const res = await fetch(`${API}/applications/${app._id}/verify-document`, {
                method: "PATCH",
                headers: getAdminHeaders(true),
                body: JSON.stringify({ status: "VERIFIED", remarks: "Verified by Warden" }),
              });
              const d = await res.json().catch(() => ({}));
              if (d.success && d.data) {
                setApplications((prev) => prev.map((x) => (x._id === app._id ? d.data : x)));
              }
              showToast(d.message || "Documents verified", d.success ? "success" : "error");
            }}
            className="text-xs font-semibold px-3 py-1.5 rounded-xl border border-blue-200 bg-blue-50 text-blue-700 hover:bg-blue-100 transition-colors"
          >
            {app.documents?.some((d) => d.status === "VERIFIED") ? "Docs Verified" : "Verify Docs"}
          </button>
          <button
            type="button"
            onClick={async () => {
              const note = window.prompt("Enter correction note for student (or priority score 1-100):", app.correctionNote || "");
              if (!note) return;
              const res = await fetch(`${API}/applications/${app._id}/priority`, {
                method: "PATCH",
                headers: getAdminHeaders(true),
                body: JSON.stringify({ correctionNote: note, requestCorrection: true }),
              });
              const d = await res.json().catch(() => ({}));
              if (d.success && d.data) {
                setApplications((prev) => prev.map((x) => (x._id === app._id ? d.data : x)));
              }
              showToast(d.message || "Correction requested", d.success ? "success" : "error");
            }}
            className="text-xs font-semibold px-3 py-1.5 rounded-xl border border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100 transition-colors"
          >
            Request Fix
          </button>
          <button
            type="button"
            onClick={async () => {
              const p = window.prompt("Set application priority score (0-100):", String(app.priorityScore || 0));
              if (p === null) return;
              const res = await fetch(`${API}/applications/${app._id}/priority`, {
                method: "PATCH",
                headers: getAdminHeaders(true),
                body: JSON.stringify({ priorityScore: Number(p) || 0 }),
              });
              const d = await res.json().catch(() => ({}));
              if (d.success && d.data) setApplications((prev) => prev.map((x) => (x._id === app._id ? d.data : x)));
              showToast(d.message || "Priority updated", d.success ? "success" : "error");
            }}
            className="text-xs font-semibold px-3 py-1.5 rounded-xl border border-stone-200 bg-stone-50 text-stone-700 hover:bg-stone-100 transition-colors"
          >
            Priority ({app.priorityScore || 0})
          </button>
          <button
            type="button"
            onClick={() => setAuditApp(app)}
            className="text-xs font-semibold px-3 py-1.5 rounded-xl border border-stone-200 bg-white text-stone-700 hover:bg-stone-50 transition-colors"
          >
            Details / Log
          </button>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          {app.status !== "UNDER_REVIEW" && app.status !== "ALLOCATED" && app.status !== "REJECTED" && (
            <button onClick={() => updateAppStatus(app, "UNDER_REVIEW")} className="text-xs font-semibold px-3 py-1.5 rounded-xl border border-stone-200 bg-stone-50 text-stone-700 hover:bg-stone-100 transition-colors">
              Review
            </button>
          )}
          {app.status !== "ALLOCATED" && app.status !== "REJECTED" && app.status !== "CANCELLED" && (
            <>
              <button
                type="button"
                onClick={() => openManualAllot(app, false)}
                className="text-xs font-bold px-3 py-1.5 rounded-xl border border-emerald-300 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 transition-colors"
              >
                Manual Allot
              </button>
              <button
                type="button"
                onClick={() => openManualAllot(app, true)}
                className="text-xs font-bold px-3 py-1.5 rounded-xl border border-orange-300 bg-orange-50 text-orange-800 hover:bg-orange-100 transition-colors"
              >
                Allot Another Hostel
              </button>
              <button onClick={() => updateAppStatus(app, "ALLOCATED")} className="btn-primary text-xs px-3.5 py-1.5 rounded-xl">
                Quick Allocate
              </button>
            </>
          )}
          {app.status !== "REJECTED" && app.status !== "CANCELLED" && (
            <button onClick={() => updateAppStatus(app, "REJECTED")} className="text-xs font-semibold px-3 py-1.5 rounded-xl border border-red-200 bg-red-50 text-red-700 hover:bg-red-100 transition-colors">
              Reject
            </button>
          )}
          {(app.status === "ALLOCATED" || app.status === "REJECTED") && (
            <button onClick={() => updateAppStatus(app, "SUBMITTED")} className="text-xs font-semibold px-3 py-1.5 rounded-xl border border-stone-200 bg-stone-50 text-stone-600 hover:bg-stone-100 transition-colors">
              Reopen
            </button>
          )}
        </div>
      </div>
    </div>
  );

  const vacantBeds = liveStats?.availableBeds ?? hostels.reduce((s, h) => s + (h.availableBeds || h.availableCapacity || 0), 0);
  const totalRoomsN = liveStats?.totalRooms ?? hostels.reduce((s, h) => s + (h.totalRooms || 0), 0);

  return (
    <div className="min-h-screen bg-[#FBF8F3] text-slate-900">

      {toast && (
        <div className={`fixed top-5 right-5 z-[9999] px-5 py-3.5 rounded-2xl text-sm font-semibold shadow-xl flex items-center gap-3 ${toast.type === "error" ? "toast-error" : "toast-success"}`}>
          <span>{toast.type === "error" ? "!" : "+"}</span>
          <span>{toast.msg}</span>
        </div>
      )}

      <nav className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-orange-200/70 shadow-[0_1px_6px_rgba(15,23,42,0.05)] px-6 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-3 group">
          <LpuLogo size={38} showText={true} subtitle="Warden Office · Admin Panel" />
        </Link>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => {
              setEnrollStudentForm((prev) => ({ ...prev, gender: wardenScope || prev.gender || "Male" }));
              setShowEnrollStudent(true);
            }}
            className="inline-flex items-center gap-1.5 text-xs font-extrabold px-3 py-1.5 rounded-lg border border-orange-300 bg-orange-50 text-orange-800 hover:bg-orange-100 transition-colors"
          >
            <span>+ Enroll Student</span>
          </button>
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowAdminNotifs((v) => !v)}
              className="relative inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-lg border border-[#E5DFD3] bg-[#FFFDF9] text-slate-800 hover:border-orange-300 transition-colors"
            >
              <span>🔔</span>
              <span className="hidden sm:inline">Alerts</span>
              {adminUnreadNotifs > 0 && (
                <span className="px-1.5 py-0.5 text-[10px] font-black rounded-full bg-[var(--primary)] text-white">
                  {adminUnreadNotifs}
                </span>
              )}
            </button>
            {showAdminNotifs && (
              <div className="absolute right-0 mt-2 w-80 rounded-2xl border border-[#E5DFD3] bg-[#FFFDF9] shadow-xl p-3 z-50">
                <div className="flex items-center justify-between pb-2 mb-2 border-b border-[#E5DFD3]">
                  <span className="text-xs font-extrabold text-slate-900">Warden Alerts</span>
                  <button
                    type="button"
                    onClick={async () => {
                      await fetch(`${API}/notifications/admin/read-all`, {
                        method: "PATCH",
                        headers: getAdminHeaders(),
                      }).catch(() => { });
                      setAdminUnreadNotifs(0);
                      setAdminNotifs((prev) => prev.map((n) => ({ ...n, isRead: true })));
                    }}
                    className="text-[11px] font-bold text-[var(--primary)] hover:underline"
                  >
                    Mark all read
                  </button>
                </div>
                <div className="max-h-64 overflow-y-auto space-y-2">
                  {adminNotifs.length === 0 ? (
                    <p className="text-xs text-slate-500 py-4 text-center">No alerts yet.</p>
                  ) : (
                    adminNotifs.slice(0, 12).map((n) => (
                      <div
                        key={n._id}
                        className={`rounded-xl p-2.5 border text-xs ${n.isRead
                            ? "bg-[#FBF8F3] border-[#E5DFD3] text-slate-600"
                            : "bg-orange-50/80 border-orange-200 text-slate-900"
                          }`}
                      >
                        <div className="font-bold">{n.title}</div>
                        <div className="text-[11px] mt-0.5">{n.message}</div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
          <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-orange-50 border border-orange-200/80 text-xs font-semibold text-orange-900">
            <span className="w-1.5 h-1.5 rounded-full bg-[var(--primary)] animate-pulse inline-block" />
            {wardenScope === "Male" ? "Boys Hostel Warden" : wardenScope === "Female" ? "Girls Hostel Warden" : "Hostel Administrator"}
          </div>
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
        <aside className="hidden lg:flex lg:flex-col w-64 shrink-0 bg-gradient-to-b from-[#FFF7ED] via-[#FFFBF5] to-[#FEF3C7]/45 border-r border-orange-200/80 shadow-[2px_0_12px_rgba(234,88,12,0.05)] sticky top-16 h-[calc(100vh-4rem)] overflow-y-auto px-3.5 py-5">
          <div>
            <div className="px-3 mb-3 text-[10px] font-extrabold uppercase tracking-wider text-orange-900/55">
              Warden Control Menu
            </div>
            <nav className="space-y-1.5">
              {[
                { id: "hostels", label: "Hostels", count: hostels.length, icon: "M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" },
                { id: "rooms", label: "Room Management", count: null, icon: "M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" },
                { id: "applications", label: "Applications", count: applications.length, icon: "M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" },
                { id: "smart-allocation", label: "Smart Allocation", count: null, icon: "M13 10V3L4 14h7v7l9-11h-7z" },
                { id: "matching", label: "Roommate Matching", count: matchingRequests.length, icon: "M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" },
                { id: "floor-heatmap", label: "Floor Occupancy Heatmap", count: null, icon: "M4 5a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1H5a1 1 0 01-1-1V5zm10 0a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1h-4a1 1 0 01-1-1V5zM4 15a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1H5a1 1 0 01-1-1v-4zm10 0a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1h-4a1 1 0 01-1-1v-4z" },
                { id: "room-swaps", label: "Room Swaps", count: roomSwaps.length, icon: "M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" },
                { id: "payments", label: "Fee Payments", count: payments.length, icon: "M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" },
                { id: "mess", label: "Mess Management", count: messSubs.length, icon: "M11 9H9V2H7v7H5V2H3v7c0 2.12 1.66 3.84 3.75 3.97V22h2.5v-9.03C11.34 12.84 13 11.12 13 9V2h-2v7zm5-3v8h2.5v8H21V2c-2.76 0-5 2.24-5 4z" },
                { id: "operations", label: "Operations & Staff", count: null, icon: "M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" },
                { id: "complaints", label: "Complaint Center", count: null, icon: "M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" },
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
                    className={`w-full flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-xl text-xs font-bold transition-all text-left ${active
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
                        className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full shrink-0 ${active ? "bg-white/25 text-white" : "bg-white/90 text-orange-800 border border-orange-200/80"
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

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            {[
              { label: "Active Hostels", value: liveStats?.totalHostels ?? hostels.length, sub: `${hostels.filter((h) => h.genderAllowed === "Male").length} BH · ${hostels.filter((h) => h.genderAllowed === "Female").length} GH`, accent: "text-[var(--primary)]", borderTop: "border-t-orange-500" },
              { label: "Total Rooms", value: totalRoomsN.toLocaleString(), sub: `${(liveStats?.totalBeds ?? 0).toLocaleString()} total beds`, accent: "text-slate-700", borderTop: "border-t-slate-500" },
              { label: "Vacant Beds", value: vacantBeds.toLocaleString(), sub: `${(liveStats?.occupiedBeds ?? 0).toLocaleString()} occupied live`, accent: "text-[var(--success)]", borderTop: "border-t-emerald-500" },
              { label: "Student Queue", value: applications.length, sub: `${applications.filter((a) => ["SUBMITTED", "UNDER_REVIEW"].includes(a.status)).length} pending review`, accent: "text-amber-600", borderTop: "border-t-amber-500" },
            ].map((m, i) => (
              <div key={i} className={`bg-[#FFFDF9] rounded-2xl p-5 border border-[#E5DFD3] border-t-[3px] ${m.borderTop} shadow-sm hover:shadow-md transition-all`}>
                <div className="text-[28px] font-black text-slate-900 leading-none">{m.value}</div>
                <div className={`text-xs font-bold mt-1.5 ${m.accent}`}>{m.label}</div>
                <div className="text-[11px] text-slate-500 mt-0.5">{m.sub}</div>
              </div>
            ))}
          </div>

          <div className="grid md:grid-cols-3 gap-6 mb-8">
            <div className="bg-[#FFFDF9] border border-[#E5DFD3] rounded-2xl p-6 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-slate-900 text-sm">Live Bed Occupancy</h3>
                <span className="text-xs text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full font-bold">
                  {liveStats?.occupancyRate ?? 0}% Overall
                </span>
              </div>
              <div className="space-y-3">
                {[
                  { label: `Boys Hostels (BH · ${liveStats?.bh?.occupiedBeds ?? 0}/${liveStats?.bh?.totalBeds ?? 0})`, value: liveStats?.bh?.occupancyPct ?? 0, color: "bg-[var(--primary)]" },
                  { label: `Girls Hostels (GH · ${liveStats?.gh?.occupiedBeds ?? 0}/${liveStats?.gh?.totalBeds ?? 0})`, value: liveStats?.gh?.occupancyPct ?? 0, color: "bg-emerald-600" },
                  { label: `AC Rooms (${liveStats?.ac?.occupiedBeds ?? 0}/${liveStats?.ac?.totalBeds ?? 0})`, value: liveStats?.ac?.occupancyPct ?? 0, color: "bg-orange-400" },
                ].map((item, i) => (
                  <div key={i}>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-slate-600">{item.label}</span>
                      <span className="font-bold text-slate-900">{item.value}%</span>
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
                  { status: "Submitted", count: applications.filter(a => a.status === "SUBMITTED").length, color: "bg-amber-100 text-amber-700" },
                  { status: "Under Review", count: applications.filter(a => a.status === "UNDER_REVIEW").length, color: "bg-blue-100 text-blue-700" },
                  { status: "Allocated", count: applications.filter(a => a.status === "ALLOCATED").length, color: "bg-green-100 text-green-700" },
                  { status: "Rejected", count: applications.filter(a => a.status === "REJECTED").length, color: "bg-red-100 text-red-700" },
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
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setEnrollStudentForm((prev) => ({ ...prev, gender: wardenScope || prev.gender || "Male" }));
                      setShowEnrollStudent(true);
                    }}
                    className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-orange-50 text-orange-800 border border-orange-200 hover:bg-orange-100"
                  >
                    + Enroll Student
                  </button>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                    Live ({recentActivity.length})
                  </span>
                </div>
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

          <div id="admin-tabs-section" className="scroll-mt-20">
            <div className="lg:hidden filter-bar mb-8 overflow-x-auto">
              {[
                { id: "hostels", label: `Hostels (${hostels.length})` },
                { id: "rooms", label: "Room Management" },
                { id: "applications", label: `Applications (${applications.length})` },
                { id: "smart-allocation", label: "Smart Allocation" },
                { id: "floor-heatmap", label: "Floor Occupancy Heatmap" },
                { id: "room-swaps", label: `Room Swaps (${roomSwaps.length})` },
                { id: "payments", label: `Fee Payments (${payments.length})` },
                { id: "operations", label: "Operations & Staff" },
                { id: "complaints", label: "Complaint Center" },
              ].map((t) => (
                <button key={t.id} onClick={() => setTab(t.id)} className={`admin-tab ${tab === t.id ? "active" : ""}`}>
                  {t.label}
                </button>
              ))}
            </div>
          </div>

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
                  const occ = Math.min(100, Math.round(((totalB - availB) / totalB) * 100));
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

                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={async () => {
                                const newName = window.prompt("Edit hostel name:", h.name);
                                if (!newName) return;
                                const amenitiesStr = window.prompt("Facilities (comma-separated):", (h.amenities || []).join(", "));
                                const res = await fetch(`${API}/hostels/${h._id}`, {
                                  method: "PATCH",
                                  headers: getAdminHeaders(true),
                                  body: JSON.stringify({
                                    name: newName,
                                    amenities: amenitiesStr !== null ? amenitiesStr.split(",").map((s) => s.trim()).filter(Boolean) : h.amenities,
                                  }),
                                });
                                const d = await res.json().catch(() => ({}));
                                if (d.success && d.data) {
                                  setHostels((prev) => prev.map((x) => (x._id === h._id ? { ...x, ...d.data } : x)));
                                  showToast(d.message || "Hostel updated", "success");
                                }
                              }}
                              className="px-3 py-2.5 rounded-[10px] border border-stone-200 bg-stone-50 text-stone-700 text-xs font-bold hover:bg-stone-100"
                            >
                              Edit
                            </button>
                            <button
                              onClick={() => { selectHostel(h); setTab("rooms"); }}
                              className="btn-secondary flex-1 text-sm py-2.5 rounded-[10px]"
                            >
                              Manage Rooms ({h.totalRooms || 0}) →
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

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
                    <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
                      <div>
                        <h2 className="text-lg font-bold text-stone-900">{selectedHostel.code} — Rooms Inventory</h2>
                        <p className="text-xs text-stone-500 mt-0.5">{selectedHostel.name} · {hostelRooms.length} rooms configured</p>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={async () => {
                            const floor = window.prompt("Generate 5 rooms on which floor (1-6)?", "1");
                            if (!floor) return;
                            const rType = window.prompt("Room type (Single, Double, Triple, Quad)?", "Double") || "Double";
                            const ac = window.prompt("AC type (AC or Non-AC)?", "AC") || "AC";
                            const res = await fetch(`${API}/rooms/bulk-generate`, {
                              method: "POST",
                              headers: getAdminHeaders(true),
                              body: JSON.stringify({ hostelId: selectedHostel._id, floor: Number(floor), count: 5, roomType: rType, acType: ac }),
                            });
                            const d = await res.json().catch(() => ({}));
                            showToast(d.message || "Rooms generated", d.success ? "success" : "error");
                            if (d.success) selectHostel(selectedHostel);
                          }}
                          className="px-3.5 py-2.5 rounded-[10px] border border-orange-300 bg-orange-50 text-orange-800 text-xs font-bold hover:bg-orange-100"
                        >
                          Auto-Generate Floor Rooms
                        </button>
                        <button onClick={() => { setAddRoomForm({ roomNumber: "", floor: "1", roomType: "Double", acType: "AC", totalBeds: "2", isPwDAccessible: false }); setShowAddRoom(true); }} className="btn-primary text-sm px-4 py-2.5 rounded-[10px]">
                          + Add Room to {selectedHostel.code}
                        </button>
                      </div>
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
                                {room.isUnderMaintenance && (
                                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-amber-100 text-amber-800 border border-amber-200">Maintenance</span>
                                )}
                                {room.isBlocked && (
                                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-red-100 text-red-800 border border-red-200">Blocked</span>
                                )}
                              </div>
                              <div className="flex flex-wrap gap-1.5 mb-2">
                                <button
                                  type="button"
                                  onClick={async () => {
                                    const res = await fetch(`${API}/rooms/${room._id}`, {
                                      method: "PATCH",
                                      headers: getAdminHeaders(true),
                                      body: JSON.stringify({ isUnderMaintenance: !room.isUnderMaintenance }),
                                    });
                                    const d = await res.json().catch(() => ({}));
                                    if (d.success) {
                                      setHostelRooms((prev) => prev.map((r) => (r._id === room._id ? { ...r, isUnderMaintenance: !room.isUnderMaintenance } : r)));
                                      showToast(d.message, "success");
                                    }
                                  }}
                                  className="text-[10px] font-bold px-2 py-1 rounded border border-stone-200 bg-stone-50 text-stone-700 hover:bg-amber-50"
                                >
                                  {room.isUnderMaintenance ? "Clear Maint." : "Maintenance"}
                                </button>
                                <button
                                  type="button"
                                  onClick={async () => {
                                    const res = await fetch(`${API}/rooms/${room._id}`, {
                                      method: "PATCH",
                                      headers: getAdminHeaders(true),
                                      body: JSON.stringify({ isBlocked: !room.isBlocked }),
                                    });
                                    const d = await res.json().catch(() => ({}));
                                    if (d.success) {
                                      setHostelRooms((prev) => prev.map((r) => (r._id === room._id ? { ...r, isBlocked: !room.isBlocked } : r)));
                                      showToast(d.message, "success");
                                    }
                                  }}
                                  className="text-[10px] font-bold px-2 py-1 rounded border border-stone-200 bg-stone-50 text-stone-700 hover:bg-red-50"
                                >
                                  {room.isBlocked ? "Unblock" : "Block Room"}
                                </button>
                                <button
                                  type="button"
                                  onClick={async () => {
                                    const rent = window.prompt("Semester rent (INR):", String(room.rentPerSemester || 95000));
                                    if (rent === null) return;
                                    const assetsStr = window.prompt("Furniture & room assets (comma-separated):", (room.assets || ["Bed", "Study Table", "Chair", "Wardrobe"]).join(", "));
                                    const res = await fetch(`${API}/rooms/${room._id}`, {
                                      method: "PATCH",
                                      headers: getAdminHeaders(true),
                                      body: JSON.stringify({
                                        rentPerSemester: Number(rent) || room.rentPerSemester,
                                        assets: assetsStr ? assetsStr.split(",").map((s) => s.trim()).filter(Boolean) : room.assets,
                                      }),
                                    });
                                    const d = await res.json().catch(() => ({}));
                                    if (d.success) {
                                      setHostelRooms((prev) => prev.map((r) => (r._id === room._id ? { ...r, ...d.data } : r)));
                                      showToast(d.message, "success");
                                    }
                                  }}
                                  className="text-[10px] font-bold px-2 py-1 rounded border border-stone-200 bg-stone-50 text-stone-700 hover:bg-stone-100"
                                >
                                  Price / Assets
                                </button>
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

          {tab === "applications" && (
            <div>
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
                <div>
                  <h2 className="text-lg font-bold text-stone-900">Student Room Applications Queue</h2>
                  <p className="text-xs text-stone-500 mt-0.5">Review student profiles, verify CGPA, allocate rooms, or export official CSV report.</p>
                </div>
                <div className="flex items-center gap-2 flex-wrap">
                  <button
                    type="button"
                    onClick={async () => {
                      const ids = applications.filter((a) => ["SUBMITTED", "CORRECTION_REQUIRED"].includes(a.status)).map((a) => a._id);
                      if (ids.length === 0) return showToast("No pending applications to approve.", "info");
                      const res = await fetch(`${API}/applications/bulk-action`, {
                        method: "POST",
                        headers: getAdminHeaders(true),
                        body: JSON.stringify({ action: "APPROVE_REVIEW", applicationIds: ids }),
                      });
                      const d = await res.json().catch(() => ({}));
                      if (d.success) {
                        setApplications((prev) => prev.map((a) => (ids.includes(a._id) ? { ...a, status: "UNDER_REVIEW" } : a)));
                      }
                      showToast(d.message || "Bulk review approval complete", d.success ? "success" : "error");
                    }}
                    className="text-xs font-bold px-3 py-2 rounded-xl border border-blue-300 bg-blue-50 text-blue-800 hover:bg-blue-100"
                  >
                    Bulk Approve Review
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      const ids = applications.filter((a) => ["SUBMITTED", "UNDER_REVIEW"].includes(a.status)).map((a) => a._id);
                      if (ids.length === 0) return showToast("No pending applications to verify.", "info");
                      const res = await fetch(`${API}/applications/bulk-action`, {
                        method: "POST",
                        headers: getAdminHeaders(true),
                        body: JSON.stringify({ action: "VERIFY_DOCS", applicationIds: ids }),
                      });
                      const d = await res.json().catch(() => ({}));
                      showToast(d.message || "Bulk document verification complete", d.success ? "success" : "error");
                    }}
                    className="text-xs font-bold px-3 py-2 rounded-xl border border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-100"
                  >
                    Bulk Verify Docs
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      const res = await fetch(`${API}/applications/duplicates`, { headers: getAdminHeaders() });
                      const d = await res.json().catch(() => ({}));
                      showToast(d.count > 0 ? `Found ${d.count} duplicate roll number(s)!` : "No duplicate applications detected.", d.count > 0 ? "error" : "success");
                    }}
                    className="text-xs font-bold px-3 py-2 rounded-xl border border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100"
                  >
                    Check Duplicates
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      const msg = window.prompt("Send broadcast notice to all filtered students:");
                      if (!msg) return;
                      const ids = applications.map((a) => a._id);
                      const res = await fetch(`${API}/applications/bulk-action`, {
                        method: "POST",
                        headers: getAdminHeaders(true),
                        body: JSON.stringify({ action: "NOTIFY", applicationIds: ids, message: msg }),
                      });
                      const d = await res.json().catch(() => ({}));
                      showToast(d.message || "Notifications sent", "success");
                    }}
                    className="text-xs font-bold px-3 py-2 rounded-xl border border-stone-300 bg-white text-stone-800 hover:bg-stone-50"
                  >
                    Notify Students
                  </button>
                  <button
                    type="button"
                    onClick={handleExportCsv}
                    className="btn-secondary text-xs font-bold px-3.5 py-2 rounded-xl border border-stone-300 flex items-center gap-1.5"
                  >
                    Export CSV Report
                  </button>
                  <div className="filter-bar overflow-x-auto">
                    {["ALL", "SUBMITTED", "UNDER_REVIEW", "WAITLISTED", "CORRECTION_REQUIRED", "ALLOCATED", "REJECTED"].map((s) => (
                      <button key={s} onClick={() => setAppStatusFilter(s)} className={`filter-tab whitespace-nowrap ${appStatusFilter === s ? "active" : ""}`}>
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 mb-6">
                <div className="relative w-full sm:w-64">
                  <input
                    type="text"
                    placeholder="Search by name, roll no, ID…"
                    value={appSearch}
                    onChange={(e) => setAppSearch(e.target.value)}
                    className="input-light pl-4"
                  />
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  {[
                    ...(!wardenScope ? [{ id: "ALL", label: "All Wings" }] : []),
                    ...(!wardenScope || wardenScope === "Male" ? [{ id: "Male", label: "Boys Hostels (BH)" }] : []),
                    ...(!wardenScope || wardenScope === "Female" ? [{ id: "Female", label: "Girls Hostels (GH)" }] : []),
                  ].map((w) => (
                    <button
                      key={w.id}
                      type="button"
                      onClick={() => setAppWingFilter(w.id)}
                      className={`text-xs font-bold px-3 py-1.5 rounded-xl border transition-colors ${appWingFilter === w.id
                          ? "bg-[var(--primary)] text-white border-[var(--primary)]"
                          : "bg-[#FFFDF9] text-slate-700 border-[#E5DFD3]"
                        }`}
                    >
                      {w.label}
                    </button>
                  ))}
                </div>
                <select
                  value={appHostelFilter}
                  onChange={(e) => setAppHostelFilter(e.target.value)}
                  className="text-xs font-semibold px-3 py-2 rounded-xl border border-[#E5DFD3] bg-[#FFFDF9] text-slate-700"
                >
                  <option value="ALL">All Hostels</option>
                  {hostels.map((h) => (
                    <option key={h._id || h.code} value={h.code}>{h.code} · {h.name}</option>
                  ))}
                </select>
                <select
                  value={appCategoryFilter}
                  onChange={(e) => setAppCategoryFilter(e.target.value)}
                  className="text-xs font-semibold px-3 py-2 rounded-xl border border-[#E5DFD3] bg-[#FFFDF9] text-slate-700"
                >
                  <option value="ALL">All Categories</option>
                  {["Single", "Double", "Triple", "Quad"].map((c) => (
                    <option key={c} value={c}>{c} Seater</option>
                  ))}
                </select>
                <div className="flex items-center gap-1.5">
                  {[
                    { id: "ALL", label: "All Modes" },
                    { id: "individual", label: "Individual" },
                    { id: "group", label: "Group" },
                  ].map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setAppModeFilter(m.id)}
                      className={`text-xs font-bold px-3 py-1.5 rounded-xl border transition-colors ${appModeFilter === m.id
                          ? "bg-slate-800 text-white border-slate-800"
                          : "bg-[#FFFDF9] text-slate-700 border-[#E5DFD3]"
                        }`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>
                <label className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-700 bg-[#FFFDF9] border border-[#E5DFD3] px-3 py-1.5 rounded-xl cursor-pointer">
                  <input
                    type="checkbox"
                    checked={groupSameBlockCat}
                    onChange={(e) => setGroupSameBlockCat(e.target.checked)}
                  />
                  <span>Group Same Block &amp; Category (CGPA ↓)</span>
                </label>
              </div>

              {filteredApps.length === 0 ? (
                <div className="text-center py-20 bg-white border border-[var(--border)] rounded-2xl">
                  <h3 className="text-base font-bold text-stone-800">No Applications Found</h3>
                  <p className="text-sm text-stone-500 mt-1">No applications match the current filter.</p>
                </div>
              ) : groupSameBlockCat ? (
                <div className="space-y-5">
                  {groupedApps.map((group) => {
                    const board = group.board;
                    const pendingCount = group.apps.filter((a) => ["SUBMITTED", "UNDER_REVIEW"].includes(a.status)).length;
                    const meritCount = group.apps.filter((a) => Number(a.cgpa) >= 8.5).length;
                    return (
                      <div key={group.key} className="bg-white border border-[var(--border)] rounded-2xl overflow-hidden shadow-sm">
                        <div className="px-5 py-4 bg-[#FBF8F3] border-b border-[#E5DFD3] flex flex-wrap items-center justify-between gap-3">
                          <div className="flex flex-wrap items-center gap-2 min-w-0">
                            <span className="text-sm font-black text-slate-900">
                              {group.blockCode} · {group.category} Seater · {group.acPreference}
                            </span>
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${group.wing === "GH" ? "bg-orange-50 text-orange-800 border-orange-200" : "bg-slate-100 text-slate-700 border-slate-200"
                              }`}>
                              {group.wing === "GH" ? "Girls (GH)" : "Boys (BH)"}
                            </span>
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
                              {pendingCount} pending
                            </span>
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                              {board?.vacantBedCount ?? roomIndex.filter((r) => String(r.hostelCode || "").toUpperCase().replace(/-/g, "") === String(group.blockCode || "").toUpperCase().replace(/-/g, "") && r.roomType === group.category && (group.acPreference === "Either" || r.acType === group.acPreference) && (!r.occupancyGender || r.occupancyGender === group.gender) && (r.availableBeds || 0) > 0).reduce((s, r) => s + (r.vacantBedCount || 0), 0)} vacant beds
                            </span>
                            {meritCount > 0 && (
                              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                                ★ {meritCount} merit CGPA ≥ 8.5
                              </span>
                            )}
                          </div>
                          <button
                            type="button"
                            disabled={submitting || !board?.canFillRoom}
                            onClick={() => handleRunSmartGroup(group)}
                            className="btn-primary text-xs px-3.5 py-2 rounded-xl disabled:opacity-50"
                          >
                            Smart Allot Same Block &amp; Room
                          </button>
                        </div>
                        {board?.vacantRooms?.length > 0 && (
                          <div className="px-5 py-2.5 border-b border-[#E5DFD3] text-[11px] text-slate-600 bg-[#FFFDF9]">
                            <strong className="text-emerald-700">Vacant compatible rooms:</strong>{" "}
                            {board.vacantRooms.slice(0, 6).map((r) => (
                              <span key={r._id} className="inline-block mr-2 mb-1 px-2 py-0.5 rounded-md bg-emerald-50 border border-emerald-200 text-emerald-800 font-semibold">
                                Room {r.roomNumber} (F{r.floor}) · {r.availableBeds} free
                              </span>
                            ))}
                            {board.vacantRooms.length > 6 && <span>+{board.vacantRooms.length - 6} more rooms</span>}
                          </div>
                        )}
                        <div className="p-4 space-y-3">
                          {group.apps.map(renderApplicationCard)}
                        </div>
                      </div>
                    );
                  })}
                  {boardUnassigned.length > 0 && (
                    <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 text-xs text-amber-900">
                      {boardUnassigned.length} pending application(s) have no block/seater preference and cannot be auto-grouped. Use Manual Allot.
                    </div>
                  )}
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredApps.map(renderApplicationCard)}
                </div>
              )}
            </div>
          )}

          {tab === "smart-allocation" && (
            <div>
              <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold text-stone-900">Smart Allocation System</h2>
                  <p className="text-xs text-stone-500 mt-0.5">Automated preference-based room allocation with gender verification, alternate hostel fallback, friend grouping, waitlist handling, and CGPA priority.</p>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    const res = await fetch(`${API}/allocations/simulate`, { headers: getAdminHeaders() });
                    const d = await res.json().catch(() => ({}));
                    if (d.success && d.data) {
                      setSimReport(d.data);
                      showToast(`Simulation: ${d.data.totalApplications} applications · ${d.data.availableBeds} available beds · ${d.data.eligibleForAllocation} eligible · ${d.data.waitlisted} waitlisted`, "success");
                    }
                  }}
                  className="px-3.5 py-2 rounded-xl border border-orange-300 bg-orange-50 text-orange-900 text-xs font-bold hover:bg-orange-100"
                >
                  Run Capacity Simulation
                </button>
              </div>

              {simReport && (
                <div className="mb-6 rounded-2xl border border-orange-200 bg-orange-50/60 p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-extrabold text-stone-900">Smart Allocation Simulation (Dry Run)</h3>
                    <button type="button" onClick={() => setSimReport(null)} className="text-xs font-bold text-stone-500">Dismiss</button>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                    <div className="rounded-xl bg-white border border-stone-200 p-3"><div className="text-stone-500">Applications</div><div className="text-xl font-black text-stone-900">{simReport.totalApplications}</div></div>
                    <div className="rounded-xl bg-white border border-stone-200 p-3"><div className="text-stone-500">Available Beds</div><div className="text-xl font-black text-blue-700">{simReport.availableBeds}</div></div>
                    <div className="rounded-xl bg-white border border-emerald-200 p-3"><div className="text-emerald-700">Eligible for Allocation</div><div className="text-xl font-black text-emerald-700">{simReport.eligibleForAllocation}</div></div>
                    <div className="rounded-xl bg-white border border-amber-200 p-3"><div className="text-amber-700">Waitlisted</div><div className="text-xl font-black text-amber-700">{simReport.waitlisted}</div></div>
                  </div>
                  {simReport.byHostel?.length > 0 && (
                    <div className="flex flex-wrap gap-2 text-[11px]">
                      {simReport.byHostel.map((h) => (
                        <span key={h.code} className="px-2.5 py-1 rounded-lg bg-white border border-stone-200 font-semibold text-stone-700">
                          {h.code}: {h.demand} demand / {h.freeBeds} free {h.overflow > 0 ? `(overflow ${h.overflow} → fallback)` : ""}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              )}

              <div className="grid md:grid-cols-3 gap-5 mb-8">
                {[
                  { title: "Gender & Preference Matching", desc: "Recommends BH-1 to BH-9 to boys and GH-1 to GH-3 to girls, matching room and AC preferences", color: "bg-stone-50 border-stone-200" },
                  { title: "Friend Grouping", desc: "Automatically groups students who requested to room together when all parties apply", color: "bg-orange-50 border-orange-200" },
                  { title: "CGPA Priority", desc: "Higher CGPA students get priority for premium rooms and first-choice allocations", color: "bg-stone-50 border-stone-200" },
                ].map((s, i) => (
                  <div key={i} className={`card-glow p-6 ${s.color} border rounded-2xl`}>
                    <div className="w-10 h-10 rounded-xl bg-white border border-stone-200 flex items-center justify-center font-black text-[var(--primary)] text-lg mb-3">{i + 1}</div>
                    <h3 className="font-bold text-stone-900 text-sm mb-2">{s.title}</h3>
                    <p className="text-xs text-stone-600 leading-relaxed">{s.desc}</p>
                  </div>
                ))}
              </div>

              <div className="bg-[#FFFDF9] border border-[#E5DFD3] rounded-2xl p-6 shadow-sm mb-6 space-y-5">
                {(() => {
                  const appsMeta = liveStats?.applications || {};
                  const progress = liveStats?.allocationProgress || {};
                  const overallPct = Number(progress.overall ?? liveStats?.occupancyRate ?? 0);
                  const pendingN = appsMeta.pending ?? applications.filter((a) => ["SUBMITTED", "UNDER_REVIEW"].includes(a.status)).length;
                  const pendingIndividual = appsMeta.pendingIndividual ?? applications.filter((a) => ["SUBMITTED", "UNDER_REVIEW"].includes(a.status) && (a.bookingMode || "individual") === "individual").length;
                  const pendingGroup = appsMeta.pendingGroup ?? applications.filter((a) => ["SUBMITTED", "UNDER_REVIEW"].includes(a.status) && a.bookingMode === "group").length;
                  const allottedStudents = appsMeta.allottedStudents ?? applications.filter((a) => a.status === "ALLOCATED").length;
                  const vacantNow = liveStats?.availableBeds ?? 0;
                  return (
                    <>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <h3 className="font-extrabold text-slate-900">Live Allocation Progress</h3>
                          <p className="text-xs text-slate-500">Calculated live from occupied beds ÷ total beds — no hardcoded value.</p>
                        </div>
                        <span className="text-sm font-black text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full">
                          {overallPct}% Beds Allocated ({liveStats?.occupiedBeds ?? 0}/{liveStats?.totalBeds ?? 0})
                        </span>
                      </div>
                      <div className="space-y-2.5">
                        {[
                          { label: `Overall · ${liveStats?.occupiedBeds ?? 0}/${liveStats?.totalBeds ?? 0} beds`, pct: overallPct, cls: "from-[#EA580C] to-[#F97316]" },
                          { label: `Boys Hostels BH · ${liveStats?.bh?.occupiedBeds ?? 0}/${liveStats?.bh?.totalBeds ?? 0} beds`, pct: Number(progress.bh ?? liveStats?.bh?.occupancyPct ?? 0), cls: "from-orange-500 to-amber-500" },
                          { label: `Girls Hostels GH · ${liveStats?.gh?.occupiedBeds ?? 0}/${liveStats?.gh?.totalBeds ?? 0} beds`, pct: Number(progress.gh ?? liveStats?.gh?.occupancyPct ?? 0), cls: "from-emerald-600 to-emerald-500" },
                        ].map((row) => (
                          <div key={row.label}>
                            <div className="flex justify-between text-[11px] font-semibold text-slate-600 mb-1">
                              <span>{row.label}</span>
                              <span className="font-black text-slate-900">{row.pct}%</span>
                            </div>
                            <div className="w-full h-2.5 rounded-full bg-[#F3EFE6] overflow-hidden border border-[#E5DFD3]">
                              <div className={`h-full bg-gradient-to-r ${row.cls} transition-all duration-500`} style={{ width: `${Math.min(100, row.pct)}%` }} />
                            </div>
                          </div>
                        ))}
                      </div>
                      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                        {[
                          { label: "Pending Queue", value: pendingN, color: "text-amber-700", bg: "bg-amber-50/70 border-amber-200" },
                          { label: "Individual Pending", value: pendingIndividual, color: "text-[#EA580C]", bg: "bg-orange-50/70 border-orange-200" },
                          { label: "Group Pending", value: pendingGroup, color: "text-stone-700", bg: "bg-stone-50 border-stone-200" },
                          { label: "Allotted Students", value: allottedStudents, color: "text-emerald-700", bg: "bg-emerald-50/70 border-emerald-200" },
                          { label: "Vacant Beds", value: vacantNow, color: "text-slate-700", bg: "bg-white border-[#E5DFD3]" },
                        ].map((stat, i) => (
                          <div key={i} className={`rounded-xl p-3.5 text-center border ${stat.bg}`}>
                            <div className={`text-2xl font-black ${stat.color}`}>{stat.value}</div>
                            <div className="text-[11px] font-bold text-slate-600 mt-1">{stat.label}</div>
                          </div>
                        ))}
                      </div>
                    </>
                  );
                })()}
                <div className="grid sm:grid-cols-3 gap-3 pt-1">
                  <select
                    value={smartScopeWing}
                    onChange={(e) => setSmartScopeWing(e.target.value)}
                    disabled={Boolean(wardenScope)}
                    className="text-xs font-semibold px-3 py-2.5 rounded-xl border border-[#E5DFD3] bg-[#FBF8F3] text-slate-700 disabled:opacity-80"
                  >
                    {!wardenScope && <option value="ALL">All Wings (Boys BH + Girls GH)</option>}
                    {(!wardenScope || wardenScope === "Male") && <option value="Male">Boys Wing Only (BH)</option>}
                    {(!wardenScope || wardenScope === "Female") && <option value="Female">Girls Wing Only (GH)</option>}
                  </select>
                  <select
                    value={smartScopeHostel}
                    onChange={(e) => setSmartScopeHostel(e.target.value)}
                    className="text-xs font-semibold px-3 py-2.5 rounded-xl border border-[#E5DFD3] bg-[#FBF8F3] text-slate-700"
                  >
                    <option value="ALL">All Hostel Blocks</option>
                    {hostels
                      .filter((h) => smartScopeWing === "ALL" || h.genderAllowed === smartScopeWing)
                      .map((h) => (
                        <option key={h._id || h.code} value={h.code}>{h.code} · {h.name}</option>
                      ))}
                  </select>
                  <select
                    value={smartScopeCategory}
                    onChange={(e) => setSmartScopeCategory(e.target.value)}
                    className="text-xs font-semibold px-3 py-2.5 rounded-xl border border-[#E5DFD3] bg-[#FBF8F3] text-slate-700"
                  >
                    <option value="ALL">All Seater Categories</option>
                    {["Single", "Double", "Triple", "Quad"].map((c) => (
                      <option key={c} value={c}>{c} Seater</option>
                    ))}
                  </select>
                </div>
                <button
                  onClick={handleRunSmartAllocation}
                  disabled={submitting}
                  className="btn-primary w-full py-3.5 rounded-xl text-sm font-extrabold disabled:opacity-60"
                >
                  {submitting ? "Running Allocation..." : "Run Smart Allocation Algorithm →"}
                </button>

                {smartReport && (
                  <div className="pt-4 border-t border-[#E5DFD3] space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h4 className="text-sm font-extrabold text-slate-900">Last Smart Allocation Audit Report</h4>
                      <span className="text-xs font-bold text-emerald-700">
                        ✓ {smartReport.allocated?.length || 0} Allotted · {smartReport.notAllocated?.length || 0} Waitlisted
                      </span>
                    </div>
                    {smartReport.allocated?.length > 0 && (
                      <div className="grid sm:grid-cols-2 gap-2 text-xs">
                        {smartReport.allocated.map((item, idx) => (
                          <div key={idx} className="rounded-xl p-3 bg-emerald-50/70 border border-emerald-200 text-emerald-950">
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-extrabold">{item.studentName} ({item.studentRollNumber})</span>
                              {item.cgpa && <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white text-emerald-800">CGPA {item.cgpa}</span>}
                            </div>
                            <div className="text-[11px] mt-0.5">
                              → {item.hostelCode || ""} {item.hostelName} · Floor {item.floor || 1} · Room {item.roomNumber} · Bed #{item.bedNumber} ({item.acType || ""} {item.roomType || ""})
                            </div>
                            {item.allotmentMethod && (
                              <div className="text-[10px] text-emerald-700 font-bold mt-0.5">{item.allotmentMethod}</div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                    {smartReport.notAllocated?.length > 0 && (
                      <div className="grid sm:grid-cols-2 gap-2 text-xs">
                        {smartReport.notAllocated.map((item, idx) => (
                          <div key={idx} className="rounded-xl p-3 bg-amber-50/80 border border-amber-200 text-amber-950">
                            <div className="font-extrabold">{item.studentName} ({item.studentRollNumber})</div>
                            <div className="text-[11px] mt-0.5">{item.reason}</div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}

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

              <div className="flex flex-wrap items-center gap-2 mb-4">
                {[
                  ...(!wardenScope ? [{ id: "ALL", label: "All Hostels (BH + GH)" }] : []),
                  ...(!wardenScope || wardenScope === "Male" ? [{ id: "Male", label: "Boys Hostels (BH)" }] : []),
                  ...(!wardenScope || wardenScope === "Female" ? [{ id: "Female", label: "Girls Hostels (GH)" }] : []),
                ].map((w) => (
                  <button
                    key={w.id}
                    type="button"
                    onClick={() => setHeatmapWingFilter(w.id)}
                    className={`text-xs font-bold px-3.5 py-2 rounded-xl border transition-colors ${heatmapWingFilter === w.id
                        ? "bg-[var(--primary)] text-white border-[var(--primary)]"
                        : "bg-[#FFFDF9] text-slate-700 border-[#E5DFD3]"
                      }`}
                  >
                    {w.label}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-2 mb-4">
                <select
                  value={hmBlockFilter}
                  onChange={(e) => {
                    const v = e.target.value;
                    setHmBlockFilter(v);
                    setHmFloorFilter("ALL");
                    if (v !== "ALL") loadHeatmapRooms(v, "ALL", hmCategoryFilter);
                    else setHmRooms([]);
                  }}
                  className="text-xs font-semibold px-3 py-2 rounded-xl border border-[#E5DFD3] bg-[#FFFDF9] text-slate-700"
                >
                  <option value="ALL">All Blocks</option>
                  {hostels
                    .filter((h) => (wardenScope || heatmapWingFilter) === "ALL" || h.genderAllowed === (wardenScope || heatmapWingFilter))
                    .map((h) => (
                      <option key={h._id || h.code} value={h.code}>{h.code} · {h.name}</option>
                    ))}
                </select>
                <select
                  value={hmFloorFilter}
                  onChange={(e) => {
                    const v = e.target.value;
                    setHmFloorFilter(v);
                    if (hmBlockFilter !== "ALL") loadHeatmapRooms(hmBlockFilter, v, hmCategoryFilter);
                  }}
                  className="text-xs font-semibold px-3 py-2 rounded-xl border border-[#E5DFD3] bg-[#FFFDF9] text-slate-700"
                >
                  <option value="ALL">All Floors</option>
                  {[1, 2, 3, 4, 5, 6].map((f) => <option key={f} value={f}>Floor {f}</option>)}
                </select>
                <select
                  value={hmCategoryFilter}
                  onChange={(e) => {
                    const v = e.target.value;
                    setHmCategoryFilter(v);
                    if (hmBlockFilter !== "ALL") loadHeatmapRooms(hmBlockFilter, hmFloorFilter, v);
                  }}
                  className="text-xs font-semibold px-3 py-2 rounded-xl border border-[#E5DFD3] bg-[#FFFDF9] text-slate-700"
                >
                  <option value="ALL">All Seater Categories</option>
                  {["Single", "Double", "Triple", "Quad"].map((c) => <option key={c} value={c}>{c} Seater</option>)}
                </select>
                <span className="text-[11px] text-slate-500">Select a block or click any floor cell to inspect live rooms, students, CGPA and categories.</span>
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
                    {heatmapData.filter((row) => heatmapWingFilter === "ALL" || row.genderAllowed === heatmapWingFilter).map((row) => (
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
                              <button
                                type="button"
                                onClick={() => {
                                  setHmBlockFilter(row.code);
                                  setHmFloorFilter(String(f.floor));
                                  setHeatmapFloorDetail(null);
                                  loadHeatmapRooms(row.code, String(f.floor), hmCategoryFilter);
                                  setTimeout(() => {
                                    document.getElementById("hm-room-grid")?.scrollIntoView({ behavior: "smooth", block: "start" });
                                  }, 80);
                                }}
                                className={`w-full rounded-lg py-1.5 px-2 transition-transform hover:scale-[1.03] cursor-pointer ${cellCls}`}
                                title={`Inspect ${row.code} Floor ${f.floor} rooms & beds`}
                              >
                                <div>{f.occupiedBeds ? `${f.occupancyPct}% occupied` : "—"}</div>
                                <div className="text-[10px] opacity-85">{f.occupiedBeds ? `${f.occupiedBeds} students · ${f.rooms} rooms` : "No allotments"}</div>
                              </button>
                            </td>
                          );
                        })}
                        <td className="py-3 px-3 text-right font-black text-stone-900">{row.overallOccupancyPct}%</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {hmBlockFilter !== "ALL" && (
                <div className="mt-6 bg-[#FFFDF9] border border-[#E5DFD3] rounded-2xl p-5 shadow-sm space-y-4" id="hm-room-grid">
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#E5DFD3]">
                    <div>
                      <h3 className="text-base font-extrabold text-slate-900">
                        {hmBlockFilter} — Live Room &amp; Bed Occupancy
                      </h3>
                      <p className="text-xs text-slate-500">
                        {hmRooms.filter((r) => (r.occupiedBeds || 0) > 0).length} occupied rooms · {hmRooms.reduce((s, r) => s + (r.occupiedBeds || 0), 0)} occupied of {hmRooms.reduce((s, r) => s + (r.totalBeds || 0), 0)} beds. Vacant rooms and bed slots are included.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => loadHeatmapRooms(hmBlockFilter, hmFloorFilter, hmCategoryFilter)}
                      className="text-xs font-bold px-3 py-1.5 rounded-xl border border-[#E5DFD3] bg-[#FBF8F3] text-slate-700"
                    >
                      Refresh Live Rooms
                    </button>
                  </div>

                  <p className="text-xs text-slate-600">{hostels.find((h) => h.code === hmBlockFilter)?.name || hmBlockFilter} · {hmBlockFilter.startsWith("GH") ? "Girls (GH)" : "Boys (BH)"} · {hmFloorFilter === "ALL" ? "All floors" : `Floor ${hmFloorFilter}`} · {hmRooms.length} rooms · {hmRooms.reduce((n, r) => n + (r.occupiedBeds || 0), 0)} occupied / {hmRooms.reduce((n, r) => n + (r.totalBeds || 0), 0)} beds</p>
                  <div className="flex flex-wrap gap-2 text-[11px] font-semibold text-slate-700">
                    <span className="rounded-lg border border-[#E5DFD3] bg-white px-2.5 py-1">Wing: {hmBlockFilter.startsWith("GH") ? "GH" : "BH"}</span>
                    <span className="rounded-lg border border-[#E5DFD3] bg-white px-2.5 py-1">Occupied: {hmRooms.reduce((n, r) => n + (r.occupiedBeds || 0), 0)}</span>
                    <span className="rounded-lg border border-[#E5DFD3] bg-white px-2.5 py-1">Vacant: {hmRooms.reduce((n, r) => n + Math.max(0, (r.totalBeds || r.capacity || 0) - (r.occupiedBeds || 0)), 0)}</span>
                  </div>
                  <p className="text-[11px] text-slate-500">Categories in occupied beds: {[...new Set(hmRooms.flatMap((r) => (r.beds || []).filter((b) => b.isOccupied).map((b) => b.student?.category || "General")))].map((c) => `${c} (${hmRooms.reduce((n, r) => n + (r.beds || []).filter((b) => b.isOccupied && (b.student?.category || "General") === c).length, 0)})`).join(" · ") || "No occupied categories yet"}</p>
                  <div className="flex flex-wrap items-center gap-2">
                    {["ALL", "PARTIAL", "FULL", "VACANT"].map((status) => (
                      <button key={status} type="button" onClick={() => setHmRoomStatusFilter(status)} className={`rounded-full border px-3 py-1.5 text-[11px] font-bold ${hmRoomStatusFilter === status ? "border-orange-500 bg-orange-500 text-white" : "border-[#E5DFD3] bg-white text-slate-700"}`}>
                        {status === "ALL" ? "All Rooms" : status === "PARTIAL" ? "Partially Occupied" : status === "FULL" ? "Full Rooms" : "Vacant Rooms"}
                      </button>
                    ))}
                    <input value={hmStudentSearch} onChange={(e) => setHmStudentSearch(e.target.value)} placeholder="Search student, roll, or room" className="min-w-[220px] flex-1 rounded-xl border border-[#E5DFD3] bg-white px-3 py-2 text-xs" />
                  </div>

                  {hmRoomsLoading ? (
                    <p className="text-xs text-slate-500 py-6 text-center">Loading live rooms and beds...</p>
                  ) : hmRooms.length === 0 ? (
                    <p className="text-xs text-slate-500 py-6 text-center">No rooms matched this block / floor / category.</p>
                  ) : (
                    <div className="space-y-5">
                      {[1, 2, 3, 4, 5, 6].map((fl) => {
                        const floorRooms = hmRooms.filter((r) => Number(r.floor) === fl).filter((r) => {
                          const occupied = r.occupiedBeds || 0;
                          const capacity = r.totalBeds || r.capacity || 0;
                          const statusMatch = hmRoomStatusFilter === "ALL" || (hmRoomStatusFilter === "PARTIAL" && occupied > 0 && occupied < capacity) || (hmRoomStatusFilter === "FULL" && occupied >= capacity && capacity > 0) || (hmRoomStatusFilter === "VACANT" && occupied === 0);
                          const q = hmStudentSearch.trim().toLowerCase();
                          const searchMatch = !q || String(r.roomNumber).toLowerCase().includes(q) || (r.beds || []).some((b) => `${b.student?.name || b.occupiedBy?.name || ""} ${b.student?.rollNo || b.occupiedBy?.rollNumber || ""}`.toLowerCase().includes(q));
                          return statusMatch && searchMatch;
                        });
                        if (floorRooms.length === 0) return null;
                        const occBeds = floorRooms.reduce((s, r) => s + (r.occupiedBeds || 0), 0);
                        return (
                          <div key={fl}>
                            <div className="flex items-center gap-2 mb-2">
                              <span className="text-xs font-black text-slate-900">Floor {fl}</span>
                              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-orange-100 text-orange-900">
                                {floorRooms.length} rooms · {occBeds} occupied beds · {floorRooms.reduce((n, r) => n + Math.max(0, (r.totalBeds || r.capacity || 0) - (r.occupiedBeds || 0)), 0)} vacant
                              </span>
                            </div>
                            <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-3">
                              {floorRooms.map((rm) => (
                                <div key={rm._id} className="rounded-xl border border-[#E5DFD3] bg-[#FBF8F3] p-3.5 space-y-2">
                                  <div className="flex items-start justify-between gap-2">
                                    <div>
                                      <div className="font-extrabold text-sm text-slate-900">Room {rm.roomNumber}</div>
                                      <div className="text-[10px] font-bold text-slate-500">
                                        {rm.acType} · {rm.seaterLabel || `${rm.roomType} Seater`} · {rm.occupiedBeds}/{rm.totalBeds} allotted
                                      </div>
                                    </div>
                                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                                      {(rm.occupiedBeds || 0) === 0 ? "Vacant" : (rm.occupiedBeds || 0) >= (rm.totalBeds || rm.capacity || 0) ? "Full" : "Partial"}
                                    </span>
                                  </div>
                                  <div className="space-y-1.5">
                                    <div className="flex flex-wrap gap-1">{[...new Set((rm.beds || []).filter((bed) => bed.isOccupied).map((bed) => bed.student?.category || "General"))].map((category) => <span key={category} className="rounded-full border border-sky-200 bg-sky-50 px-2 py-0.5 text-[9px] font-bold text-sky-800">{category}</span>)}</div>
                                    {(rm.beds || []).map((b, bedIndex) => (
                                      <div
                                        key={b._id}
                                        className={`rounded-lg px-2.5 py-1.5 border text-[11px] flex items-center justify-between gap-2 ${b.isOccupied ? "bg-emerald-50 border-emerald-200" : "bg-white border-stone-200"}`}
                                      >
                                        <div className="min-w-0">
                                          <span className="font-bold text-slate-900">Bed {b.bedCode || (/^\d+$/.test(String(b.bedNumber)) ? String.fromCharCode(64 + Number(b.bedNumber)) : (b.bedNumber || String.fromCharCode(65 + bedIndex)))}:</span>{" "}
                                          <span className="font-semibold text-slate-800">
                                            {b.isOccupied ? `${b.student?.name || b.occupiedBy?.name || b.studentName || "Student"} (${b.student?.rollNo || b.occupiedBy?.rollNumber || ""})` : "Vacant"}
                                            {b.isOccupied && b.student?.cgpa !== null && b.student?.cgpa !== undefined ? ` · CGPA ${b.student.cgpa}` : ""}
                                            {b.isOccupied && b.student?.branch ? ` · ${b.student.branch}` : ""}
                                            {b.isOccupied && b.student?.year ? ` · Year ${b.student.year}` : ""}
                                          </span>
                                          {b.isOccupied && <span className="ml-2 rounded-full bg-sky-50 px-2 py-0.5 text-[10px] font-bold text-sky-800">{b.student?.category || "General"}</span>}
                                        </div>
                                        {b.isOccupied ? <div className="flex shrink-0 gap-1"><button type="button" onClick={() => { setTab("applications"); setAppStatusFilter("ALL"); setAppSearch(b.student?.rollNo || b.occupiedBy?.rollNumber || ""); document.getElementById("admin-tabs-section")?.scrollIntoView({ behavior: "smooth", block: "start" }); }} className="text-[10px] font-bold px-2 py-1 rounded-md bg-sky-50 text-sky-800 border border-sky-200 hover:bg-sky-100">Profile / App</button><button type="button" onClick={() => { setTab("room-swaps"); document.getElementById("admin-tabs-section")?.scrollIntoView({ behavior: "smooth", block: "start" }); }} className="text-[10px] font-bold px-2 py-1 rounded-md bg-amber-50 text-amber-800 border border-amber-200 hover:bg-amber-100">Swap</button><button
                                          type="button"
                                          onClick={async () => {
                                            if (!window.confirm(`Release Bed ${b.bedCode || b.bedNumber} from ${b.occupiedBy?.rollNumber}?`)) return;
                                            const res = await fetch(`${API}/allocations/release`, {
                                              method: "POST",
                                              headers: getAdminHeaders(true),
                                              body: JSON.stringify({ bedId: b._id, reason: "Released by Warden from Heatmap" }),
                                            });
                                            const d = await res.json().catch(() => ({}));
                                            if (res.ok && d.success) {
                                              showToast(d.message || "Bed released.");
                                              loadHeatmapRooms(hmBlockFilter, hmFloorFilter, hmCategoryFilter);
                                              fetch(`${API}/applications`, { headers: getAdminHeaders() }).then((r) => r.json()).then((x) => x?.success && setApplications(x.data)).catch(() => { });
                                            } else {
                                              showToast(d.message || "Could not release bed.", "error");
                                            }
                                          }}
                                          className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-red-50 text-red-700 border border-red-200 hover:bg-red-100 shrink-0"
                                        >
                                          Vacate
                                        </button></div> : <button type="button" disabled={!b._id} onClick={() => openQuickAllot(rm, b)} className="text-[10px] font-bold px-2 py-1 rounded-md bg-orange-50 text-orange-800 border border-orange-200 hover:bg-orange-100 disabled:opacity-40">Quick Allot</button>}
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

            </div>
          )}

          {tab === "room-swaps" && (() => {
            const pendingSwaps = roomSwaps.filter((s) => s.status === "PENDING").length;
            const approvedSwaps = roomSwaps.filter((s) => ["APPROVED", "COMPLETED"].includes(s.status)).length;
            const rejectedSwaps = roomSwaps.filter((s) => s.status === "REJECTED").length;
            const visibleSwaps = roomSwaps.filter((s) => swapStatusFilter === "ALL" || s.status === swapStatusFilter);
            return (
              <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-extrabold text-slate-900">Mutual Roommate &amp; Room Swap Approvals</h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Review student room swap requests verified against gender policy and same-wing constraints. Approving swaps live beds in MongoDB.
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {["ALL", "PENDING", "APPROVED", "COMPLETED", "REJECTED"].map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => setSwapStatusFilter(st)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors ${swapStatusFilter === st ? "bg-[var(--primary)] text-white border-[var(--primary)]" : "bg-[#FFFDF9] text-slate-700 border-[#E5DFD3]"
                          }`}
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {[
                    { label: "Total Requests", value: roomSwaps.length, cls: "text-slate-900" },
                    { label: "Pending Review", value: pendingSwaps, cls: "text-amber-600" },
                    { label: "Approved / Executed", value: approvedSwaps, cls: "text-emerald-600" },
                    { label: "Rejected", value: rejectedSwaps, cls: "text-red-600" },
                  ].map((kpi) => (
                    <div key={kpi.label} className="bg-[#FFFDF9] border border-[#E5DFD3] rounded-2xl p-4 shadow-xs">
                      <div className={`text-2xl font-black ${kpi.cls}`}>{kpi.value}</div>
                      <div className="text-[11px] font-semibold text-slate-500 mt-1">{kpi.label}</div>
                    </div>
                  ))}
                </div>

                {visibleSwaps.length === 0 ? (
                  <div className="bg-[#FFFDF9] border border-[#E5DFD3] rounded-2xl p-12 text-center text-stone-500">
                    <p className="font-bold text-stone-800">No Room Swap Requests in {swapStatusFilter}</p>
                    <p className="text-xs mt-1">Student swap requests submitted from the Student Portal appear here for Warden approval.</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {visibleSwaps.map((sw) => (
                      <div key={sw._id} className="bg-[#FFFDF9] border border-[#E5DFD3] rounded-2xl p-5 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div className="space-y-1.5">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-extrabold text-sm text-slate-900">{sw.requestedByName}</span>
                            <span className="font-mono text-xs text-slate-500">({sw.requestedByRoll})</span>
                            <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${sw.requestedByGender === "Female" ? "bg-pink-100 text-pink-700" : "bg-blue-100 text-blue-700"}`}>
                              {sw.requestedByGender === "Female" ? "Girls (GH)" : "Boys (BH)"}
                            </span>
                            <span className={`text-[11px] px-2.5 py-0.5 rounded-full font-bold ${sw.status === "APPROVED" || sw.status === "COMPLETED" ? "bg-emerald-100 text-emerald-800" :
                                sw.status === "REJECTED" ? "bg-red-100 text-red-700" :
                                  "bg-amber-100 text-amber-800"
                              }`}>{sw.status}</span>
                          </div>
                          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-700">
                            <span className="rounded-lg bg-[#FBF8F3] border border-[#E5DFD3] px-2.5 py-1 font-semibold">
                              From: {sw.currentHostel} · Room {sw.currentRoom}{sw.currentBedNumber ? ` · Bed ${sw.currentBedNumber}` : ""}
                            </span>
                            <span className="text-slate-400 font-bold">→</span>
                            <span className="rounded-lg bg-orange-50/70 border border-orange-200 px-2.5 py-1 font-semibold text-orange-950">
                              Target: {sw.targetStudentRoll ? `${sw.targetStudentName || "Peer"} (${sw.targetStudentRoll})` : sw.targetHostel || "Any Compatible Peer"}
                              {sw.targetRoomType ? ` · ${sw.targetRoomType}` : ""}
                            </span>
                          </div>
                          <p className="text-xs text-slate-500">Reason: {sw.reason}</p>
                          {sw.adminNotes && <p className="text-[11px] font-semibold text-emerald-700">Warden Note: {sw.adminNotes}</p>}
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          {sw.status === "PENDING" && (
                            <>
                              <button
                                onClick={async () => {
                                  try {
                                    const res = await fetch(`${API}/room-swaps/${sw._id}/status`, {
                                      method: "PUT",
                                      headers: getAdminHeaders(true),
                                      body: JSON.stringify({ status: "APPROVED", adminNotes: "Approved by Warden" }),
                                    });
                                    const data = await res.json().catch(() => ({}));
                                    if (!res.ok || !data.success) return showToast(data.message || "Could not approve swap request.", "error");
                                    setRoomSwaps((prev) => prev.map((x) => (x._id === sw._id ? data.data : x)));
                                    showToast(data.message || `Swap request for ${sw.requestedByRoll} APPROVED`);
                                    if (hmBlockFilter !== "ALL") loadHeatmapRooms(hmBlockFilter, hmFloorFilter, hmCategoryFilter);
                                  } catch (_) { return showToast("Network error while approving swap request.", "error"); }
                                }}
                                className="btn-primary text-xs px-3.5 py-2 rounded-xl"
                              >
                                Approve &amp; Execute Swap
                              </button>
                              <button
                                onClick={async () => {
                                  try {
                                    const res = await fetch(`${API}/room-swaps/${sw._id}/status`, {
                                      method: "PUT",
                                      headers: getAdminHeaders(true),
                                      body: JSON.stringify({ status: "REJECTED", adminNotes: "Rejected by Warden" }),
                                    });
                                    const data = await res.json().catch(() => ({}));
                                    if (!res.ok || !data.success) return showToast(data.message || "Could not reject swap request.", "error");
                                    setRoomSwaps((prev) => prev.map((x) => (x._id === sw._id ? data.data : x)));
                                    showToast(`Swap request REJECTED`, "error");
                                  } catch (_) { return showToast("Network error while rejecting swap request.", "error"); }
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
            );
          })()}

          {tab === "payments" && (
            <div>
              <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold text-stone-900">Hostel Fee Payments &amp; Verification</h2>
                  <p className="text-xs text-stone-500 mt-0.5">
                    Configure hostel fees, generate student invoices, send reminders, apply late penalties, process refunds, and verify payments.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={async () => {
                      const next = !showFeeConfig;
                      setShowFeeConfig(next);
                      if (next && feeConfigs.length === 0) {
                        const r = await fetch(`${API}/payments/fee-config`, { headers: getAdminHeaders() });
                        const d = await r.json().catch(() => ({}));
                        if (d.success) setFeeConfigs(d.data || []);
                      }
                    }}
                    className="px-3.5 py-2 rounded-xl border border-stone-300 bg-white text-stone-800 text-xs font-bold hover:bg-stone-50"
                  >
                    {showFeeConfig ? "Hide Fee Config" : "Configure Hostel Fees"}
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      const roll = window.prompt("Enter Student Roll Number (8 digits) to generate fee invoice:");
                      if (!roll) return;
                      const res = await fetch(`${API}/payments/invoice`, {
                        method: "POST",
                        headers: getAdminHeaders(true),
                        body: JSON.stringify({ studentRollNumber: roll }),
                      });
                      const d = await res.json().catch(() => ({}));
                      showToast(d.message || "Invoice generated", d.success ? "success" : "error");
                      if (d.success && d.data) setPayments((prev) => [d.data, ...prev]);
                    }}
                    className="btn-primary text-xs px-3.5 py-2 rounded-xl font-bold"
                  >
                    + Generate Student Invoice
                  </button>
                </div>
              </div>

              {showFeeConfig && (
                <div className="mb-6 rounded-2xl border border-stone-200 bg-white p-5 space-y-3">
                  <h3 className="text-sm font-extrabold text-stone-900">Configured Hostel Fee Structure</h3>
                  <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
                    {feeConfigs.map((cfg) => (
                      <div key={cfg.key} className="rounded-xl border border-stone-200 bg-stone-50 p-3 space-y-1.5">
                        <div className="font-extrabold text-stone-900">{cfg.roomType} · {cfg.acType}</div>
                        <div className="text-stone-600">Hostel: ₹{Number(cfg.hostelFee).toLocaleString("en-IN")}</div>
                        <div className="text-stone-600">Mess: ₹{Number(cfg.messFee).toLocaleString("en-IN")} · Dep: ₹{Number(cfg.securityDeposit).toLocaleString("en-IN")}</div>
                        <button
                          type="button"
                          onClick={async () => {
                            const newHostelFee = window.prompt(`New annual hostel fee for ${cfg.key} (INR):`, String(cfg.hostelFee));
                            if (!newHostelFee) return;
                            const r = await fetch(`${API}/payments/fee-config`, {
                              method: "POST",
                              headers: getAdminHeaders(true),
                              body: JSON.stringify({ ...cfg, hostelFee: Number(newHostelFee) }),
                            });
                            const d = await r.json().catch(() => ({}));
                            if (d.success && d.data) {
                              setFeeConfigs((prev) => prev.map((x) => (x.key === cfg.key ? d.data : x)));
                              showToast(d.message, "success");
                            }
                          }}
                          className="mt-1 px-2.5 py-1 rounded-lg bg-orange-50 border border-orange-200 text-orange-800 font-bold"
                        >
                          Edit Fee
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                {[
                  { label: "Total Collected", value: `₹${Number(paymentSummary.totalCollected || 0).toLocaleString("en-IN")}`, color: "text-emerald-600" },
                  { label: "Verified", value: paymentSummary.verifiedCount || 0, color: "text-green-600" },
                  { label: "Awaiting Verification", value: paymentSummary.awaitingVerificationCount || 0, color: "text-blue-600" },
                  { label: "Total Transactions", value: payments.length, color: "text-stone-900" },
                ].map((st, idx) => (
                  <div key={idx} className="bg-white border border-[var(--border)] rounded-2xl p-4 shadow-sm">
                    <div className={`text-2xl font-black ${st.color}`}>{st.value}</div>
                    <div className="text-xs text-stone-500 mt-1">{st.label}</div>
                  </div>
                ))}
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 mb-5">
                <div className="flex items-center gap-1.5 flex-wrap">
                  {["ALL", "PAID", "VERIFIED", "DISAPPROVED", "FAILED", "PENDING"].map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setPaymentFilter(s)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${paymentFilter === s ? "bg-[var(--primary)] text-white" : "bg-white border border-stone-200 text-stone-600 hover:bg-stone-50"
                        }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
                <input
                  type="text"
                  value={paymentSearch}
                  onChange={(e) => setPaymentSearch(e.target.value)}
                  placeholder="Search roll no, name, or payment ID..."
                  className="px-3.5 py-2 rounded-xl border border-stone-200 text-xs bg-white sm:w-64"
                />
              </div>

              {(() => {
                const filtered = payments.filter((p) => {
                  if (paymentFilter !== "ALL" && p.status !== paymentFilter) return false;
                  if (paymentSearch.trim()) {
                    const q = paymentSearch.trim().toLowerCase();
                    return (
                      (p.paymentId || "").toLowerCase().includes(q) ||
                      (p.studentRollNumber || "").toLowerCase().includes(q) ||
                      (p.studentName || "").toLowerCase().includes(q) ||
                      (p.applicationId || "").toLowerCase().includes(q)
                    );
                  }
                  return true;
                });

                if (filtered.length === 0) {
                  return (
                    <div className="bg-white border border-[var(--border)] rounded-2xl p-12 text-center text-stone-500">
                      <p className="font-bold text-stone-800">No Payment Records Found</p>
                      <p className="text-xs mt-1">Student fee payments submitted from the Student Portal will appear here.</p>
                    </div>
                  );
                }

                const updatePaymentStatus = async (paymentId, status, remarks) => {
                  try {
                    const res = await fetch(`${API}/payments/${paymentId}/status`, {
                      method: "PATCH",
                      headers: getAdminHeaders(true),
                      body: JSON.stringify({ status, ...(remarks ? { remarks } : {}) }),
                    });
                    const data = await res.json();
                    if (data.success) {
                      setPayments((prev) => {
                        const next = prev.map((x) => (x.paymentId === paymentId ? data.data : x));
                        setPaymentSummary({
                          totalCollected: next.filter((p) => p.status === "PAID" || p.status === "VERIFIED").reduce((s, p) => s + (p.totalAmount || 0), 0),
                          verifiedCount: next.filter((p) => p.status === "VERIFIED").length,
                          awaitingVerificationCount: next.filter((p) => p.status === "PAID").length,
                          pendingCount: next.filter((p) => p.status === "PENDING").length,
                          totalCount: next.length,
                        });
                        return next;
                      });
                      showToast(`Payment ${paymentId} marked as ${status}`, "success");
                    } else {
                      showToast(data.message || "Failed to update payment", "error");
                    }
                  } catch (_) {
                    showToast("Failed to update payment status", "error");
                  }
                };

                return (
                  <div className="space-y-3">
                    {filtered.map((p) => (
                      <div key={p.paymentId} className="bg-white border border-[var(--border)] rounded-2xl p-5 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div>
                          <div className="flex items-center gap-2.5 flex-wrap mb-1">
                            <span className="font-mono font-bold text-stone-900">{p.paymentId}</span>
                            <span className={`text-xs px-2.5 py-0.5 rounded-full font-bold ${p.status === "VERIFIED" ? "bg-emerald-100 text-emerald-800" :
                                p.status === "PAID" ? "bg-blue-100 text-blue-800" :
                                  p.status === "DISAPPROVED" ? "bg-rose-100 text-rose-800" :
                                    p.status === "FAILED" ? "bg-red-100 text-red-700" : "bg-amber-100 text-amber-800"
                              }`}>{p.status}</span>
                            <span className="text-xs font-bold text-stone-700">₹{Number(p.totalAmount || 0).toLocaleString("en-IN")}</span>
                          </div>
                          <p className="text-xs text-stone-600">
                            <strong>{p.studentName}</strong> ({p.studentRollNumber}) · {p.applicationId || "General"} · {p.hostelName || "LPU Hostel"}
                          </p>
                          <p className="text-[11px] text-stone-400 mt-1">
                            Method: {p.paymentMethod} · Ref: {p.transactionRef || "—"}{p.remarks ? ` · ${p.remarks}` : ""}
                          </p>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                          {p.status !== "VERIFIED" && (
                            <button
                              type="button"
                              onClick={() => updatePaymentStatus(p.paymentId, "VERIFIED")}
                              className="text-xs font-bold px-3.5 py-2 rounded-xl bg-emerald-600 text-white hover:bg-emerald-700"
                            >
                              Verify Payment
                            </button>
                          )}
                          {p.status === "PENDING" && (
                            <>
                              <button
                                type="button"
                                onClick={() => updatePaymentStatus(p.paymentId, "PAID")}
                                className="text-xs font-bold px-3 py-2 rounded-xl bg-blue-600 text-white hover:bg-blue-700"
                              >
                                Mark Paid
                              </button>
                              <button
                                type="button"
                                onClick={async () => {
                                  const res = await fetch(`${API}/payments/${p.paymentId}/remind`, { method: "POST", headers: getAdminHeaders(true) });
                                  const d = await res.json().catch(() => ({}));
                                  showToast(d.message || "Reminder sent", "success");
                                }}
                                className="text-xs font-bold px-3 py-2 rounded-xl border border-amber-300 bg-amber-50 text-amber-800"
                              >
                                Remind
                              </button>
                              <button
                                type="button"
                                onClick={async () => {
                                  const res = await fetch(`${API}/payments/${p.paymentId}/penalty`, {
                                    method: "PATCH",
                                    headers: getAdminHeaders(true),
                                    body: JSON.stringify({ penalty: 500 }),
                                  });
                                  const d = await res.json().catch(() => ({}));
                                  if (d.success && d.data) {
                                    setPayments((prev) => prev.map((x) => (x.paymentId === p.paymentId ? d.data : x)));
                                    showToast(d.message, "success");
                                  }
                                }}
                                className="text-xs font-bold px-3 py-2 rounded-xl border border-stone-300 bg-stone-50 text-stone-700"
                              >
                                +₹500 Late Fee
                              </button>
                            </>
                          )}
                          {p.status === "REFUND_REQUESTED" && (
                            <button
                              type="button"
                              onClick={async () => {
                                const res = await fetch(`${API}/payments/${p.paymentId}/refund`, {
                                  method: "POST",
                                  headers: getAdminHeaders(true),
                                  body: JSON.stringify({ approve: true }),
                                });
                                const d = await res.json().catch(() => ({}));
                                if (d.success && d.data) {
                                  setPayments((prev) => prev.map((x) => (x.paymentId === p.paymentId ? d.data : x)));
                                  showToast(d.message, "success");
                                }
                              }}
                              className="text-xs font-bold px-3 py-2 rounded-xl bg-purple-600 text-white"
                            >
                              Approve Refund
                            </button>
                          )}
                          {p.status !== "DISAPPROVED" && p.status !== "FAILED" && (
                            <button
                              type="button"
                              onClick={() => {
                                const reason = window.prompt(
                                  `Reason for disapproving ${p.paymentId} (optional — allows student to pay again):`,
                                  ""
                                );
                                if (reason === null) return;
                                updatePaymentStatus(p.paymentId, "DISAPPROVED", reason.trim());
                              }}
                              className="text-xs font-semibold px-3.5 py-2 rounded-xl border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100"
                            >
                              Disapprove
                            </button>
                          )}
                          {p.status !== "FAILED" && p.status !== "VERIFIED" && (
                            <button
                              type="button"
                              onClick={() => updatePaymentStatus(p.paymentId, "FAILED")}
                              className="text-xs font-semibold px-3.5 py-2 rounded-xl border border-red-200 bg-red-50 text-red-600"
                            >
                              Mark Failed
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                );
              })()}
            </div>
          )}

          {tab === "matching" && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-extrabold text-slate-900">Roommate Matching Management</h2>
                  <p className="text-xs text-slate-500">
                    View matching requests, lifestyle preferences, linked applications, and allot mutually accepted pairs to the same room.
                  </p>
                </div>
                <span className="text-xs font-bold px-3 py-1.5 rounded-full bg-orange-50 border border-orange-200 text-[#EA580C]">
                  {matchingRequests.length} Total Requests
                </span>
              </div>

              {matchingRequests.length === 0 ? (
                <div className="bg-[#FFFDF9] border border-[#E5DFD3] rounded-2xl p-12 text-center">
                  <h3 className="text-base font-bold text-slate-800">No Roommate Matching Requests Yet</h3>
                  <p className="text-xs text-slate-500 mt-1">Requests sent by students in Matchmaker will appear here with linked applications.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {matchingRequests.map((mr) => {
                    const live = mr.liveAllocation || {};
                    const effectiveStatus = mr.liveStatus || mr.status;
                    const canAllotTogether =
                      !live.bothAllotted &&
                      ["accepted", "pending"].includes(effectiveStatus) &&
                      mr.fromApplication &&
                      mr.toApplication &&
                      mr.fromApplication.status !== "ALLOCATED" &&
                      mr.toApplication.status !== "ALLOCATED";
                    return (
                      <div key={mr._id} className="bg-[#FFFDF9] border border-[#E5DFD3] rounded-2xl p-5 shadow-xs space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div className="flex items-center gap-2.5 flex-wrap">
                            <span className="font-mono text-xs font-black text-slate-900">{mr.pairingToken}</span>
                            <span className={`text-[11px] font-extrabold px-2.5 py-0.5 rounded-full border ${effectiveStatus === "allocated"
                                ? "bg-emerald-100 text-emerald-800 border-emerald-300"
                                : effectiveStatus === "allotted-separately"
                                  ? "bg-amber-100 text-amber-800 border-amber-300"
                                  : effectiveStatus === "accepted"
                                    ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                    : effectiveStatus === "rejected"
                                      ? "bg-red-50 text-red-700 border-red-200"
                                      : "bg-amber-50 text-amber-800 border-amber-200"
                              }`}>
                              {effectiveStatus === "allocated"
                                ? "ALLOTTED TOGETHER"
                                : effectiveStatus === "allotted-separately"
                                  ? "ALLOTTED SEPARATELY"
                                  : String(effectiveStatus).toUpperCase()}
                            </span>
                            <span className="text-xs font-bold text-[#EA580C]">{mr.compatibilityScore || 88}% Match</span>
                          </div>
                          {effectiveStatus === "allocated" ? (
                            <span className="text-xs font-bold text-emerald-700">
                              ✓ {live.hostelName} · Room {live.roomNumber} · {live.acType} {live.category} Seater
                            </span>
                          ) : (
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                disabled={!canAllotTogether}
                                onClick={async () => {
                                  const res = await fetch(`${API}/allocations/allocate-pair`, {
                                    method: "POST",
                                    headers: getAdminHeaders(true),
                                    body: JSON.stringify({
                                      friendRequestId: mr._id,
                                      rollA: mr.fromRollNumber,
                                      rollB: mr.toRollNumber,
                                      allowFallback: true,
                                    }),
                                  });
                                  const d = await res.json().catch(() => ({}));
                                  if (res.ok && d.success) {
                                    showToast(d.message || "Pair allotted to same room!");
                                    setMatchingRequests((prev) =>
                                      prev.map((x) =>
                                        x._id === mr._id
                                          ? {
                                            ...x,
                                            status: "allocated",
                                            allocatedHostelName: d.data?.hostelName,
                                            allocatedRoomNumber: d.data?.roomNumber,
                                          }
                                          : x
                                      )
                                    );
                                  } else {
                                    showToast(d.message || "Could not allot pair.", "error");
                                  }
                                }}
                                className="btn-primary text-xs px-3.5 py-2 rounded-xl disabled:opacity-50"
                              >
                                Allot Both to Same Room
                              </button>
                            </div>
                          )}
                        </div>

                        <div className="grid md:grid-cols-2 gap-3 text-xs">
                          {[
                            { role: "Sender", roll: mr.fromRollNumber, name: mr.fromName, prof: mr.fromProfile, app: mr.fromApplication },
                            { role: "Partner", roll: mr.toRollNumber, name: mr.toName, prof: mr.toProfile, app: mr.toApplication },
                          ].map((side) => (
                            <div key={side.roll} className="rounded-xl border border-[#E5DFD3] bg-[#FBF8F3] p-3">
                              <div className="flex items-center justify-between mb-1">
                                <span className="font-extrabold text-slate-900">{side.name} ({side.roll})</span>
                                <span className="text-[10px] font-bold uppercase text-slate-500">{side.role}</span>
                              </div>
                              {side.prof && (
                                <div className="text-[11px] text-slate-600">
                                  Sleep: {side.prof.sleepSchedule} · Study: {side.prof.studyHabits} · Clean: {side.prof.cleanliness}
                                </div>
                              )}
                              <div className="text-[11px] mt-1 font-semibold text-slate-700">
                                Application:{" "}
                                {side.app ? (
                                  <span className="text-emerald-700">
                                    #{side.app.applicationId} ({side.app.status} · {side.app.preferences?.[0]?.hostelCode || "Any"} {side.app.preferences?.[0]?.roomType || ""})
                                  </span>
                                ) : (
                                  <span className="text-amber-700">Not submitted yet</span>
                                )}
                              </div>
                              {(() => {
                                const liveSide = side.role === "Sender" ? live.from : live.to;
                                if (!liveSide) return null;
                                return (
                                  <div className={`mt-1 rounded-md px-2 py-1 text-[10px] font-bold ${liveSide.status === "ALLOCATED" ? "bg-emerald-50 text-emerald-800" : "bg-amber-50 text-amber-800"
                                    }`}>
                                    {liveSide.status === "ALLOCATED"
                                      ? `Allotted: ${liveSide.hostelName} · Floor ${liveSide.floor ?? "-"} · Room ${liveSide.roomNumber} · Bed #${liveSide.bedNumber} · ${liveSide.acType} ${liveSide.category}${liveSide.allotmentSource ? ` · ${liveSide.allotmentSource}` : ""}`
                                      : "Live status: waiting for room allotment"}
                                  </div>
                                );
                              })()}
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {tab === "mess" && (
            <div className="space-y-6">
              <div>
                <h2 className="text-lg font-extrabold text-slate-900">Block-Wise Mess Management &amp; Activation</h2>
                <p className="text-xs text-slate-500">Each BH and GH block has its own mess. Filter by block, inspect meals per day, and activate to notify the student.</p>
              </div>
              {messByBlock.length > 0 && (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setMessBlockFilter("ALL")}
                    className={`rounded-xl border p-3 text-left transition-all ${messBlockFilter === "ALL" ? "border-orange-500 bg-orange-50 ring-2 ring-orange-200" : "border-[#E5DFD3] bg-[#FFFDF9]"
                      }`}
                  >
                    <div className="text-xs font-extrabold text-slate-900">All Blocks</div>
                    <div className="text-[11px] text-slate-500 mt-0.5">{messSubs.length} requests</div>
                  </button>
                  {messByBlock.map((b) => (
                    <button
                      key={b.hostelCode}
                      type="button"
                      onClick={() => setMessBlockFilter(b.hostelCode)}
                      className={`rounded-xl border p-3 text-left transition-all ${messBlockFilter === b.hostelCode ? "border-orange-500 bg-orange-50 ring-2 ring-orange-200" : "border-[#E5DFD3] bg-[#FFFDF9]"
                        }`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-xs font-extrabold text-slate-900">{b.hostelCode} Mess</span>
                        <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full ${b.wing === "GH" ? "bg-pink-100 text-pink-700" : "bg-blue-100 text-blue-700"}`}>{b.wing}</span>
                      </div>
                      <div className="text-[11px] text-slate-600 mt-1">{b.pendingCount} pending · <span className="text-emerald-700 font-bold">{b.activeCount} active</span></div>
                    </button>
                  ))}
                </div>
              )}
              <label className="block max-w-sm text-xs font-bold text-slate-700">Filter requests by block
                <select value={messBlockFilter} onChange={(e) => setMessBlockFilter(e.target.value)} className="mt-1 block w-full rounded-xl border border-[#E5DFD3] bg-white px-3 py-2"><option value="ALL">All blocks ({wardenScope === "Male" ? "BH" : wardenScope === "Female" ? "GH" : "BH and GH"})</option>{[...new Set([...messByBlock.map((b) => b.hostelCode), ...messSubs.map((s) => s.hostelCode)].filter(Boolean))].sort().map((code) => <option key={code} value={code}>{code} Mess</option>)}</select>
              </label>

              {messSummary.length > 0 && (
                <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  {messSummary.map((ms) => (
                    <div key={ms.planId} className="bg-[#FFFDF9] border border-[#E5DFD3] rounded-2xl p-4">
                      <div className="text-xs font-extrabold text-slate-900 truncate">{ms.planName}</div>
                      <div className="text-2xl font-black text-[var(--primary)] mt-1">{ms.count}</div>
                      <div className="text-[11px] text-emerald-700 font-semibold">{ms.activeCount} active</div>
                    </div>
                  ))}
                </div>
              )}

              {messSubs.length === 0 ? (
                <div className="bg-[#FFFDF9] border border-[#E5DFD3] rounded-2xl p-12 text-center text-xs text-slate-500">
                  No mess subscriptions submitted yet.
                </div>
              ) : (
                <div className="space-y-3">
                  {messSubs.filter((s) => messBlockFilter === "ALL" || s.hostelCode === messBlockFilter).map((sub) => (
                    <div key={sub._id} className="bg-[#FFFDF9] border border-[#E5DFD3] rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-extrabold text-sm text-slate-900">{sub.studentName}</span>
                          <span className="font-mono text-xs text-slate-500">({sub.studentRollNumber})</span>
                          <span className={`text-[10px] font-extrabold px-2.5 py-0.5 rounded-full ${sub.status === "ACTIVE" ? "bg-emerald-100 text-emerald-800" :
                              sub.status === "CANCELLED" ? "bg-red-50 text-red-700" : "bg-amber-100 text-amber-800"
                            }`}>
                            {sub.status}
                          </span>
                        </div>
                        <div className="text-xs text-slate-600 mt-1">
                          {sub.planName} ({sub.dietType}) · ₹{Number(sub.annualFee).toLocaleString("en-IN")}/yr · {sub.hostelCode || sub.messBlock} · {sub.wing || "BH"} · {sub.mealsPerDay || 4} meals/day ({(sub.mealSelection || []).join(", ") || "all meals"})
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {sub.status !== "ACTIVE" && (
                          <button
                            type="button"
                            onClick={async () => {
                              const r = await fetch(`${API}/mess/admin/${sub._id}/status`, {
                                method: "PATCH",
                                headers: getAdminHeaders(true),
                                body: JSON.stringify({ status: "ACTIVE" }),
                              });
                              const d = await r.json().catch(() => ({}));
                              if (r.ok && d.success) {
                                setMessSubs((prev) => prev.map((x) => x._id === sub._id ? { ...x, status: "ACTIVE" } : x));
                                showToast(`Activated mess plan for ${sub.studentRollNumber}`);
                              } else showToast(d.message || "Could not activate mess plan.", "error");
                            }}
                            className="text-xs font-bold px-3.5 py-2 rounded-xl bg-emerald-600 text-white hover:bg-emerald-700"
                          >
                            Verify &amp; Activate
                          </button>
                        )}
                        {sub.status !== "CANCELLED" && (
                          <button
                            type="button"
                            onClick={async () => {
                              const r = await fetch(`${API}/mess/admin/${sub._id}/status`, {
                                method: "PATCH",
                                headers: getAdminHeaders(true),
                                body: JSON.stringify({ status: "CANCELLED" }),
                              });
                              const d = await r.json().catch(() => ({}));
                              if (r.ok && d.success) {
                                setMessSubs((prev) => prev.map((x) => x._id === sub._id ? { ...x, status: "CANCELLED" } : x));
                                showToast(`Cancelled mess plan for ${sub.studentRollNumber}`);
                              } else showToast(d.message || "Could not cancel mess plan.", "error");
                            }}
                            className="text-xs font-semibold px-3 py-2 rounded-xl border border-red-200 bg-red-50 text-red-600"
                          >
                            Cancel
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {tab === "operations" && (
            <AdminOperationsTab wardenScope={wardenScope} hostels={hostels} showToast={showToast} />
          )}

          {tab === "complaints" && (
            <AdminComplaintsTab showToast={showToast} />
          )}

          {quickAllot && (
            <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && setQuickAllot(null)}>
              <div className="modal-card w-full max-w-lg bg-[#FFFDF9] border border-[#E5DFD3] rounded-2xl overflow-hidden shadow-2xl">
                <div className="flex items-center justify-between px-6 py-4 border-b border-[#E5DFD3] bg-[#FBF8F3]">
                  <div>
                    <h3 className="text-base font-black text-slate-900">Quick Allot Vacant Bed</h3>
                    <p className="text-xs text-slate-500">
                      {quickAllot.room.hostelCode} · Room {quickAllot.room.roomNumber} · Bed {quickAllot.bed.bedCode || (/^\d+$/.test(String(quickAllot.bed.bedNumber)) ? String.fromCharCode(64 + Number(quickAllot.bed.bedNumber)) : quickAllot.bed.bedNumber)} · {quickAllot.room.acType} {quickAllot.room.seaterLabel || quickAllot.room.roomType}
                    </p>
                  </div>
                  <button onClick={() => setQuickAllot(null)} className="text-slate-400 hover:text-slate-700 text-xl leading-none">✕</button>
                </div>
                <div className="p-6 space-y-3 text-xs max-h-[70vh] overflow-y-auto">
                  <label className="flex items-center gap-2 font-semibold text-slate-700 bg-orange-50/70 border border-orange-200 rounded-xl px-3 py-2">
                    <input
                      type="checkbox"
                      checked={quickShowFallback}
                      onChange={(e) => setQuickShowFallback(e.target.checked)}
                    />
                    <span>Include same-wing fallback applicants (when preferred block is full)</span>
                  </label>
                  {(() => {
                    const wingGender = quickAllot.room.genderAllowed || (quickAllot.room.wing === "GH" ? "Female" : "Male");
                    const pool = applications
                      .filter((a) => ["SUBMITTED", "UNDER_REVIEW", "WAITLISTED"].includes(a.status))
                      .filter((a) => (a.gender || "") === wingGender || (!a.gender && wingGender))
                      .sort((a, b) => (b.priorityScore || 0) - (a.priorityScore || 0) || (b.cgpa || 0) - (a.cgpa || 0));
                    const exact = pool.filter((a) => {
                      const p = a.preferences?.[0] || {};
                      const sameBlock = !p.hostelCode || String(p.hostelCode).toUpperCase().replace(/-/g, "") === String(quickAllot.room.hostelCode).toUpperCase().replace(/-/g, "");
                      const sameCat = !p.roomType || p.roomType === quickAllot.room.roomType;
                      return sameBlock && sameCat;
                    });
                    const candidates = quickShowFallback || exact.length === 0 ? pool : exact;
                    if (candidates.length === 0) {
                      return <p className="text-slate-500 py-4 text-center">No pending or waitlisted application matches this wing.</p>;
                    }
                    return (
                      <>
                        {!quickShowFallback && exact.length === 0 && (
                          <p className="text-[11px] font-bold text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
                            No exact block/category match — showing same-wing alternate hostel fallback candidates.
                          </p>
                        )}
                        {candidates.slice(0, 25).map((a) => {
                          const picked = quickApplicantId === a.applicationId;
                          return (
                            <button
                              key={a._id}
                              type="button"
                              onClick={() => setQuickApplicantId(a.applicationId)}
                              className={`w-full text-left rounded-xl border p-3 transition-all ${picked ? "border-emerald-600 bg-emerald-50/70 ring-2 ring-emerald-200" : "border-[#E5DFD3] bg-[#FBF8F3] hover:border-orange-300"
                                }`}
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="font-extrabold text-slate-900">{a.studentName} ({a.studentRollNumber})</span>
                                <span className="font-bold text-emerald-700">CGPA {a.cgpa} · {a.status}</span>
                              </div>
                              <div className="text-[11px] text-slate-600 mt-1">
                                #{a.applicationId} · {a.bookingMode === "group" ? "Group" : "Individual"} · Pref: {a.preferences?.[0]?.hostelCode} {a.preferences?.[0]?.roomType} {a.preferences?.[0]?.acPreference}
                              </div>
                            </button>
                          );
                        })}
                      </>
                    );
                  })()}
                  <div className="flex justify-end gap-2 pt-2 border-t border-[#E5DFD3]">
                    <button type="button" onClick={() => setQuickAllot(null)} className="px-4 py-2 rounded-xl border border-[#E5DFD3] font-bold text-slate-700">
                      Cancel
                    </button>
                    <button
                      type="button"
                      disabled={!quickApplicantId}
                      onClick={async () => {
                        const chosen = applications.find((a) => a.applicationId === quickApplicantId);
                        const p = chosen?.preferences?.[0] || {};
                        const differs =
                          (p.hostelCode && String(p.hostelCode).toUpperCase().replace(/-/g, "") !== String(quickAllot.room.hostelCode).toUpperCase().replace(/-/g, "")) ||
                          (p.roomType && p.roomType !== quickAllot.room.roomType) ||
                          (p.acPreference && p.acPreference !== "Either" && p.acPreference !== quickAllot.room.acType);
                        const res = await fetch(`${API}/allocations/manual`, {
                          method: "POST",
                          headers: getAdminHeaders(true),
                          body: JSON.stringify({
                            applicationId: quickApplicantId,
                            roomId: quickAllot.room._id,
                            bedId: quickAllot.bed._id,
                            ...(differs ? { overrideReason: "Alternate hostel/room fallback via Quick Allot" } : {}),
                          }),
                        });
                        const d = await res.json().catch(() => ({}));
                        if (res.ok && d.success) {
                          showToast(d.message || "Bed allotted.");
                          setQuickAllot(null);
                          Promise.all([
                            fetch(`${API}/applications`, { headers: getAdminHeaders() }).then((r) => r.json()).catch(() => null),
                            fetch(`${API}/stats/allocation-board`, { headers: getAdminHeaders() }).then((r) => r.json()).catch(() => null),
                            fetch(`${API}/stats/rooms`, { headers: getAdminHeaders() }).then((r) => r.json()).catch(() => null),
                            fetch(`${API}/stats`, { headers: getAdminHeaders() }).then((r) => r.json()).catch(() => null),
                          ]).then(([aRes, bRes, rRes, sRes]) => {
                            if (aRes?.success) setApplications(aRes.data);
                            if (bRes?.success) {
                              setBoardData(bRes.data || []);
                              setBoardUnassigned(bRes.unassigned || []);
                              setBoardTotals(bRes.totals || null);
                            }
                            if (rRes?.success) setRoomIndex(rRes.data || []);
                            if (sRes?.success) setLiveStats(sRes.data);
                            loadHeatmapRooms(hmBlockFilter, hmFloorFilter, hmCategoryFilter);
                          });
                        } else {
                          showToast(d.message || "Quick allotment failed.", "error");
                        }
                      }}
                      className="btn-primary px-5 py-2 rounded-xl font-extrabold disabled:opacity-50"
                    >
                      Confirm Allotment
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {manualAllotApp && (
            <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && setManualAllotApp(null)}>
              <div className="modal-card w-full max-w-2xl bg-[#FFFDF9] border border-[#E5DFD3] rounded-2xl overflow-hidden shadow-2xl">
                <div className="flex items-center justify-between px-6 py-4 border-b border-[#E5DFD3] bg-[#FBF8F3]">
                  <div>
                    <h3 className="text-base font-black text-slate-900">Manual Room &amp; Bed Allotment</h3>
                    <p className="text-xs text-slate-500">
                      {manualAllotApp.studentName} ({manualAllotApp.studentRollNumber}) · {manualAllotApp.gender} Wing · CGPA {manualAllotApp.cgpa}
                    </p>
                  </div>
                  <button onClick={() => setManualAllotApp(null)} className="text-slate-400 hover:text-slate-700 text-xl leading-none">✕</button>
                </div>
                <div className="p-6 space-y-4 max-h-[75vh] overflow-y-auto text-xs">
                  <div className="rounded-xl p-3.5 bg-orange-50/70 border border-orange-200 text-slate-800">
                    <strong>Student Preference:</strong>{" "}
                    {manualAllotApp.preferences?.[0]?.hostelCode || "Any"} ·{" "}
                    {manualAllotApp.preferences?.[0]?.acPreference || "AC"} ·{" "}
                    {manualAllotApp.preferences?.[0]?.roomType || "Double"} Seater
                  </div>

                  <div className="flex flex-wrap gap-4">
                    <label className="flex items-center gap-2 font-semibold text-orange-800">
                      <input
                        type="checkbox"
                        checked={manualAltHostel}
                        onChange={(e) => setManualAltHostel(e.target.checked)}
                      />
                      <span>Allot Another Hostel (same seater &amp; AC category)</span>
                    </label>
                    <label className="flex items-center gap-2 font-semibold text-slate-700">
                      <input
                        type="checkbox"
                        checked={manualOverride}
                        onChange={(e) => setManualOverride(e.target.checked)}
                      />
                      <span>Allow category/AC override (requires reason)</span>
                    </label>
                  </div>
                  {manualOverride && (
                    <input
                      type="text"
                      value={manualOverrideReason}
                      onChange={(e) => setManualOverrideReason(e.target.value)}
                      placeholder="Enter mandatory override reason..."
                      className="input-light w-full"
                    />
                  )}

                  {(() => {
                    const exactRooms = roomsForApp(manualAllotApp, manualOverride, manualAltHostel);
                    const fallbackAltRooms = !manualOverride && !manualAltHostel && exactRooms.length === 0
                      ? roomsForApp(manualAllotApp, false, true)
                      : [];
                    const compatibleRooms = exactRooms.length > 0 ? exactRooms : fallbackAltRooms;
                    return (
                      <>
                        <div className="text-[11px] font-semibold text-slate-600">
                          {exactRooms.length === 0 && fallbackAltRooms.length > 0
                            ? `Preferred block (${manualAllotApp.preferences?.[0]?.hostelCode || "Block"}) is full for this category — showing ${compatibleRooms.length} vacant same-category room(s) in alternate hostels.`
                            : `Showing ${compatibleRooms.length} vacant room(s) ${manualAltHostel ? "in alternate same-wing hostels (same seater & AC)" : "in the same block, seater category and AC type"}.`}
                        </div>
                        {compatibleRooms.length === 0 ? (
                          <p className="text-slate-500 py-4 text-center">No vacant compatible room in this block/category. Enable override or add capacity.</p>
                        ) : (
                          <div className="space-y-2 max-h-64 overflow-y-auto">
                            {compatibleRooms.slice(0, 40).map((r) => {
                              const isPicked = manualSelectedRoomId === r._id;
                              const vacantBeds = (r.beds || []).filter((b) => !b.isOccupied);
                              return (
                                <div
                                  key={r._id}
                                  onClick={() => {
                                    setManualSelectedRoomId(r._id);
                                    setManualSelectedBedId(vacantBeds[0]?._id || "");
                                  }}
                                  className={`rounded-xl p-3 border cursor-pointer transition-all ${isPicked
                                      ? "border-emerald-600 bg-emerald-50/70 ring-2 ring-emerald-200"
                                      : "border-[#E5DFD3] bg-[#FBF8F3] hover:border-orange-300"
                                    }`}
                                >
                                  <div className="flex items-center justify-between font-bold text-slate-900">
                                    <span>{r.hostelCode} · Room {r.roomNumber} (Floor {r.floor}) · {r.acType} {r.roomType}</span>
                                    <span className="text-emerald-700">{vacantBeds.length} vacant</span>
                                  </div>
                                  <div className="text-[10px] text-slate-500 mt-0.5">
                                    {r.seaterLabel || `${r.totalBeds}-Seater`} · {r.occupiedBeds || 0}/{r.totalBeds} beds occupied
                                  </div>
                                  {isPicked && vacantBeds.length > 0 && (
                                    <div className="mt-2 flex flex-wrap gap-1.5">
                                      {vacantBeds.map((b) => (
                                        <button
                                          key={b._id}
                                          type="button"
                                          onClick={(ev) => { ev.stopPropagation(); setManualSelectedBedId(b._id); }}
                                          className={`px-2.5 py-1 rounded-lg font-bold border ${manualSelectedBedId === b._id
                                              ? "bg-emerald-600 text-white border-emerald-600"
                                              : "bg-white text-slate-700 border-[#E5DFD3]"
                                            }`}
                                        >
                                          Bed #{b.bedNumber}
                                        </button>
                                      ))}
                                    </div>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </>
                    );
                  })()}

                  <div className="flex justify-end gap-2 pt-2 border-t border-[#E5DFD3]">
                    <button type="button" onClick={() => setManualAllotApp(null)} className="px-4 py-2 rounded-xl border border-[#E5DFD3] font-bold text-slate-700">
                      Cancel
                    </button>
                    <button
                      type="button"
                      disabled={!manualSelectedRoomId || (manualOverride && !manualOverrideReason.trim())}
                      onClick={async () => {
                        const res = await fetch(`${API}/allocations/manual`, {
                          method: "POST",
                          headers: getAdminHeaders(true),
                          body: JSON.stringify({
                            applicationId: manualAllotApp.applicationId,
                            roomId: manualSelectedRoomId,
                            bedId: manualSelectedBedId || undefined,
                            overrideReason: manualOverride ? manualOverrideReason : undefined,
                          }),
                        });
                        const d = await res.json().catch(() => ({}));
                        if (res.ok && d.success) {
                          showToast(d.message || "Allotted successfully!");
                          setApplications((prev) => prev.map((a) => (a._id === manualAllotApp._id ? d.data : a)));
                          setManualAllotApp(null);
                          Promise.all([
                            fetch(`${API}/stats/allocation-board`, { headers: getAdminHeaders() }).then((r) => r.json()).catch(() => null),
                            fetch(`${API}/stats/rooms`, { headers: getAdminHeaders() }).then((r) => r.json()).catch(() => null),
                            fetch(`${API}/stats`, { headers }).then((r) => r.json()).catch(() => null),
                          ]).then(([bRes, rRes, sRes]) => {
                            if (bRes?.success) {
                              setBoardData(bRes.data || []);
                              setBoardUnassigned(bRes.unassigned || []);
                              setBoardTotals(bRes.totals || null);
                            }
                            if (rRes?.success) setRoomIndex(rRes.data || []);
                            if (sRes?.success) setLiveStats(sRes.data);
                            if (hmBlockFilter !== "ALL") loadHeatmapRooms(hmBlockFilter, hmFloorFilter, hmCategoryFilter);
                          });
                        } else {
                          showToast(d.message || "Manual allotment failed.", "error");
                        }
                      }}
                      className="btn-primary px-5 py-2 rounded-xl font-extrabold disabled:opacity-50"
                    >
                      Confirm Manual Allotment
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

        </main>
      </div>

      {showEnrollStudent && (
        <div className="modal-overlay" onClick={() => setShowEnrollStudent(false)}>
          <div className="modal-card w-full max-w-md p-6" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-5">
              <div>
                <h3 className="text-lg font-extrabold text-stone-900">Enroll LPU Student</h3>
                <p className="text-xs text-stone-500 mt-0.5">
                  Create verified UMS login credentials saved directly in MongoDB Atlas
                </p>
              </div>
              <button type="button" onClick={() => setShowEnrollStudent(false)} className="text-stone-400 hover:text-stone-800 text-xl">✕</button>
            </div>
            <form onSubmit={handleEnrollStudent} className="space-y-3.5">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-stone-600 mb-1">UMS Registration No *</label>
                  <input
                    type="text"
                    required
                    maxLength={8}
                    placeholder="e.g. 12407676"
                    value={enrollStudentForm.rollNumber}
                    onChange={(e) => setEnrollStudentForm({ ...enrollStudentForm, rollNumber: e.target.value })}
                    className="input-light font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-stone-600 mb-1">Portal Password *</label>
                  <input
                    type="text"
                    required
                    minLength={5}
                    placeholder="Min 5 characters"
                    value={enrollStudentForm.password}
                    onChange={(e) => setEnrollStudentForm({ ...enrollStudentForm, password: e.target.value })}
                    className="input-light"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-stone-600 mb-1">Student Full Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Aarav Verma"
                    value={enrollStudentForm.name}
                    onChange={(e) => setEnrollStudentForm({ ...enrollStudentForm, name: e.target.value })}
                    className="input-light"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-stone-600 mb-1">Gender / Wing *</label>
                  {wardenScope ? (
                    <input
                      type="text"
                      readOnly
                      value={`${wardenScope} (${wardenScope === "Female" ? "GH" : "BH"} Wing)`}
                      className="input-light bg-stone-50 text-stone-600 cursor-not-allowed"
                    />
                  ) : (
                    <select
                      value={enrollStudentForm.gender}
                      onChange={(e) => setEnrollStudentForm({ ...enrollStudentForm, gender: e.target.value })}
                      className="input-light"
                    >
                      <option value="Male">Male (BH Wing)</option>
                      <option value="Female">Female (GH Wing)</option>
                    </select>
                  )}
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-stone-600 mb-1">Department / Program</label>
                <input
                  type="text"
                  placeholder="Computer Science"
                  value={enrollStudentForm.department}
                  onChange={(e) => setEnrollStudentForm({ ...enrollStudentForm, department: e.target.value })}
                  className="input-light"
                />
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div className="col-span-2">
                  <label className="block text-xs font-semibold text-stone-600 mb-1">Email (Optional)</label>
                  <input
                    type="email"
                    placeholder="12407676@student.lpu.co.in"
                    value={enrollStudentForm.email}
                    onChange={(e) => setEnrollStudentForm({ ...enrollStudentForm, email: e.target.value })}
                    className="input-light"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-stone-600 mb-1">CGPA</label>
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    max="10"
                    value={enrollStudentForm.cgpa}
                    onChange={(e) => setEnrollStudentForm({ ...enrollStudentForm, cgpa: e.target.value })}
                    className="input-light"
                  />
                </div>
              </div>
              <button type="submit" disabled={submitting} className="btn-primary w-full py-3 rounded-[10px] text-sm font-bold disabled:opacity-60">
                {submitting ? "Enrolling Student…" : "Enroll Student in UMS Portal"}
              </button>
            </form>
          </div>
        </div>
      )}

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

      {auditApp && (
        <div className="modal-overlay" onClick={() => setAuditApp(null)}>
          <div className="modal-card w-full max-w-xl bg-[#FFFDF9] border border-[#E5DFD3] rounded-2xl overflow-hidden shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#E5DFD3] bg-[#FBF8F3]">
              <div>
                <h3 className="text-base font-black text-slate-900">Application Details &amp; Audit History</h3>
                <p className="text-xs text-slate-500">{auditApp.applicationId} · {auditApp.studentName} ({auditApp.studentRollNumber})</p>
              </div>
              <button onClick={() => setAuditApp(null)} className="text-slate-400 hover:text-slate-700 text-xl leading-none">✕</button>
            </div>
            <div className="p-6 space-y-4 text-xs max-h-[70vh] overflow-y-auto">
              <div className="grid grid-cols-2 gap-2 rounded-xl bg-stone-50 border border-stone-200 p-3">
                <div><span className="text-stone-500">Email:</span> <strong>{auditApp.studentEmail}</strong></div>
                <div><span className="text-stone-500">Department:</span> <strong>{auditApp.department} (Yr {auditApp.year})</strong></div>
                <div><span className="text-stone-500">CGPA:</span> <strong>{auditApp.cgpa}</strong></div>
                <div><span className="text-stone-500">Category:</span> <strong>{auditApp.category || "General"}</strong></div>
                <div><span className="text-stone-500">Priority Score:</span> <strong>{auditApp.priorityScore || 0}</strong></div>
                <div><span className="text-stone-500">Status:</span> <strong>{auditApp.status}</strong></div>
              </div>
              {auditApp.correctionNote && (
                <div className="rounded-xl bg-amber-50 border border-amber-200 p-3 text-amber-900">
                  <strong>Correction / Edit Note:</strong> {auditApp.correctionNote}
                </div>
              )}
              <div>
                <div className="font-extrabold text-stone-900 mb-1.5">Submitted Documents</div>
                {(auditApp.documents || []).length === 0 ? (
                  <p className="text-stone-500">No documents attached yet.</p>
                ) : (
                  <div className="space-y-1.5">
                    {auditApp.documents.map((doc, i) => (
                      <div key={i} className="flex items-center justify-between rounded-lg border border-stone-200 bg-white px-3 py-2">
                        <span>{doc.docType} — {doc.fileName}</span>
                        <span className="font-bold text-emerald-700">{doc.status}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              <div>
                <div className="font-extrabold text-stone-900 mb-1.5">Application Audit Trail</div>
                {(auditApp.auditLogs || []).length === 0 ? (
                  <p className="text-stone-500">Submitted on {new Date(auditApp.submittedAt || Date.now()).toLocaleString()}</p>
                ) : (
                  <div className="space-y-1.5">
                    {auditApp.auditLogs.map((log, i) => (
                      <div key={i} className="rounded-lg border border-stone-200 bg-white px-3 py-2">
                        <div className="font-bold text-stone-900">{log.action} · <span className="text-stone-500 font-normal">{log.actor}</span></div>
                        {log.note && <div className="text-stone-600">{log.note}</div>}
                        <div className="text-[10px] text-stone-400">{log.timestamp ? new Date(log.timestamp).toLocaleString() : ""}</div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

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
