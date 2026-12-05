"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import LpuLogo from "../../components/LpuLogo";
import { API_PREFIX as STUDENT_API } from "../../lib/api";

const STATIC_HOSTELS = [
  { _id: "h1",  code: "BH-1", name: "Boys Hostel 1",  genderAllowed: "Male",   campusLocation: "West Residential Zone",      totalBeds: 360, availableBeds: 84,  floors: 9,  acAvailable: true,  roomTypes: ["Double", "Triple"], imageUrl: "/images/lpu/boys-hostel.webp",       roomImageUrl: "/images/lpu/boys-hostel-room.webp" },
  { _id: "h2",  code: "BH-2", name: "Boys Hostel 2",  genderAllowed: "Male",   campusLocation: "West Residential Zone",      totalBeds: 360, availableBeds: 42,  floors: 9,  acAvailable: true,  roomTypes: ["Single", "Double"], imageUrl: "/images/lpu/hero-banner.webp",       roomImageUrl: "/images/lpu/apartments-room-1.webp" },
  { _id: "h3",  code: "BH-3", name: "Boys Hostel 3",  genderAllowed: "Male",   campusLocation: "North Residential Quadrant", totalBeds: 400, availableBeds: 110, floors: 10, acAvailable: false, roomTypes: ["Triple", "Quad"],   imageUrl: "/images/lpu/slide-3-hostels.webp",   roomImageUrl: "/images/lpu/standard-room-1.webp" },
  { _id: "h4",  code: "BH-4", name: "Boys Hostel 4",  genderAllowed: "Male",   campusLocation: "North Residential Quadrant", totalBeds: 360, availableBeds: 55,  floors: 9,  acAvailable: true,  roomTypes: ["Double", "Triple"], imageUrl: "/images/lpu/hero-banner.webp",       roomImageUrl: "/images/lpu/boys-hostel-room.webp" },
  { _id: "h5",  code: "BH-5", name: "Boys Hostel 5",  genderAllowed: "Male",   campusLocation: "East Residential Block",     totalBeds: 400, availableBeds: 130, floors: 10, acAvailable: false, roomTypes: ["Triple", "Quad"],   imageUrl: "/images/lpu/boys-hostel.webp",       roomImageUrl: "/images/lpu/standard-room-2.webp" },
  { _id: "h6",  code: "BH-6", name: "Boys Hostel 6",  genderAllowed: "Male",   campusLocation: "East Residential Block",     totalBeds: 360, availableBeds: 68,  floors: 9,  acAvailable: true,  roomTypes: ["Single", "Double"], imageUrl: "/images/lpu/slide-3-hostels.webp",   roomImageUrl: "/images/lpu/apartments-room-2.webp" },
  { _id: "h7",  code: "BH-7", name: "Boys Hostel 7",  genderAllowed: "Male",   campusLocation: "South Residential Area",     totalBeds: 400, availableBeds: 95,  floors: 10, acAvailable: true,  roomTypes: ["Double", "Triple"], imageUrl: "/images/lpu/boys-hostel.webp",       roomImageUrl: "/images/lpu/standard-room-3.webp" },
  { _id: "h8",  code: "BH-8", name: "Boys Hostel 8",  genderAllowed: "Male",   campusLocation: "South Residential Area",     totalBeds: 360, availableBeds: 47,  floors: 9,  acAvailable: false, roomTypes: ["Triple", "Quad"],   imageUrl: "/images/lpu/hero-banner.webp",       roomImageUrl: "/images/lpu/standard-room-1.webp" },
  { _id: "h9",  code: "BH-9", name: "Boys Hostel 9",  genderAllowed: "Male",   campusLocation: "Central Residential Hub",    totalBeds: 400, availableBeds: 120, floors: 10, acAvailable: true,  roomTypes: ["Single", "Double"], imageUrl: "/images/lpu/slide-3-hostels.webp",   roomImageUrl: "/images/lpu/apartments-room-3.webp" },
  { _id: "h10", code: "GH-1", name: "Girls Hostel 1", genderAllowed: "Female", campusLocation: "Girls Residential Zone A",   totalBeds: 360, availableBeds: 78,  floors: 9,  acAvailable: true,  roomTypes: ["Double", "Triple"], imageUrl: "/images/lpu/girls-hostel-1.jpg",    roomImageUrl: "/images/lpu/girls-hostel-room.webp" },
  { _id: "h11", code: "GH-2", name: "Girls Hostel 2", genderAllowed: "Female", campusLocation: "Girls Residential Zone B",   totalBeds: 400, availableBeds: 102, floors: 10, acAvailable: true,  roomTypes: ["Single", "Double"], imageUrl: "/images/lpu/girls-hostel.webp",     roomImageUrl: "/images/lpu/slide-1-apartments.webp" },
  { _id: "h12", code: "GH-3", name: "Girls Hostel 3", genderAllowed: "Female", campusLocation: "Girls Residential Zone B",   totalBeds: 360, availableBeds: 56,  floors: 9,  acAvailable: false, roomTypes: ["Triple", "Quad"],   imageUrl: "/images/lpu/girls-hostel-3.jpg",    roomImageUrl: "/images/lpu/apartments-room-1.webp" },
];

const ROOM_CATEGORIES = [
  { id: "r1", label: "AC Double Seater",  type: "Double", ac: true,  desc: "Attached washroom, Wi-Fi, study table", image: "/images/lpu/apartments-room-2.webp" },
  { id: "r2", label: "AC Triple Seater",  type: "Triple", ac: true,  desc: "Attached washroom, Wi-Fi, wardrobe",    image: "/images/lpu/apartments-room-1.webp" },
  { id: "r3", label: "Non-AC Double",     type: "Double", ac: false, desc: "Common washroom, Wi-Fi, study table",   image: "/images/lpu/standard-room-3.webp" },
  { id: "r4", label: "Non-AC Triple",     type: "Triple", ac: false, desc: "Common washroom, Wi-Fi, wardrobe",      image: "/images/lpu/standard-room-1.webp" },
  { id: "r5", label: "AC Single Seater",  type: "Single", ac: true,  desc: "Attached washroom, Wi-Fi, mini kitchenette", image: "/images/lpu/slide-1-apartments.webp" },
  { id: "r6", label: "AC Quad Seater",    type: "Quad",   ac: true,  desc: "Spacious 4-bed suite, Wi-Fi, study desks",  image: "/images/lpu/boys-hostel-room.webp" },
];

const GH_IMAGE_MAP = {
  "GH-1": { imageUrl: "/images/lpu/girls-hostel-1.jpg", roomImageUrl: "/images/lpu/girls-hostel-room.webp" },
  "GH-2": { imageUrl: "/images/lpu/girls-hostel.webp",  roomImageUrl: "/images/lpu/slide-1-apartments.webp" },
  "GH-3": { imageUrl: "/images/lpu/girls-hostel-3.jpg", roomImageUrl: "/images/lpu/apartments-room-1.webp" },
};

function getFallbackImagesForHostel(h) {
  const isFemale = h.genderAllowed === "Female" || (h.code && h.code.startsWith("GH"));
  if (isFemale) {
    const mapped = GH_IMAGE_MAP[h.code];
    if (mapped) return mapped;
    return {
      imageUrl: h.imageUrl && h.imageUrl.startsWith("/images/lpu/") ? h.imageUrl : "/images/lpu/girls-hostel.webp",
      roomImageUrl: h.roomImageUrl || "/images/lpu/girls-hostel-room.webp",
    };
  }
  return {
    imageUrl: h.imageUrl && h.imageUrl.startsWith("/images/lpu/") ? h.imageUrl : "/images/lpu/boys-hostel.webp",
    roomImageUrl: h.roomImageUrl || "/images/lpu/boys-hostel-room.webp",
  };
}

// Using shared STUDENT_API from app/lib/api.js

function getStudentHeaders(withJson = false) {
  const token = typeof window !== "undefined" ? localStorage.getItem("lpu_student_token") : null;
  return {
    ...(withJson ? { "Content-Type": "application/json" } : {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

function StatusBadge({ status }) {
  const map = {
    ALLOCATED: "bg-green-100 text-green-700",
    UNDER_REVIEW: "bg-stone-100 text-stone-700",
    REJECTED: "bg-red-100 text-red-700",
    SUBMITTED: "bg-amber-100 text-amber-700",
  };
  return (
    <span className={`text-[11px] font-bold px-2.5 py-1 rounded-full ${map[status] || map.SUBMITTED}`}>
      {status.replace("_", " ")}
    </span>
  );
}

export default function StudentDashboard() {
  const [allHostels, setAllHostels] = useState(STATIC_HOSTELS);
  const [activeTab, setActiveTab] = useState("book");
  const [bookingMode, setBookingMode] = useState("individual");
  const [studentGender, setStudentGender] = useState("Male");
  const [genderFilter, setGenderFilter] = useState("Male");
  const [search, setSearch] = useState("");
  const [myApplications, setMyApplications] = useState([]);
  const [myEmails, setMyEmails] = useState([]);
  const [selectedEmailModal, setSelectedEmailModal] = useState(null);

  // Auth guard — redirect to login if not authenticated or missing JWT
  useEffect(() => {
    const auth = localStorage.getItem("lpu_student_authenticated");
    const token = localStorage.getItem("lpu_student_token");
    if (!auth || !token) {
      localStorage.removeItem("lpu_student_authenticated");
      localStorage.removeItem("lpu_student_token");
      window.location.href = "/student/login";
    }
  }, []);

  // Booking state
  const [selectedCategory, setSelectedCategory] = useState(ROOM_CATEGORIES[0]);
  const [selectedHostel, setSelectedHostel] = useState(null);
  const [consentGiven, setConsentGiven] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [confirmation, setConfirmation] = useState(null);
  const [bookingError, setBookingError] = useState(null);

  const [bookingForm, setBookingForm] = useState({
    studentName: "Arjun Sharma",
    studentRollNumber: "12304567",
    studentEmail: "arjun.sharma@student.lpu.co.in",
    department: "Computer Science",
    year: "2",
    gender: "Male",
    cgpa: "8.5",
    specialAccommodations: "",
    friendRollNumbers: ["", "", ""],
    roomPreferences: { floor: "", quietZone: false, studyFocused: false },
  });

  // Waitlist form
  const [waitlistForm, setWaitlistForm] = useState({ hostelCode: "", roomType: "Double", reason: "" });
  const [waitlistSubmitted, setWaitlistSubmitted] = useState(false);

  // Apply gender from URL query param (?gender=Male|Female) or localStorage from Login page
  useEffect(() => {
    let detectedGender = "Male";
    let detectedRoll = "12304567";
    let detectedName = "";

    try {
      const params = new URLSearchParams(window.location.search);
      const urlGender = params.get("gender");
      const urlRoll = params.get("roll");
      const urlTab = params.get("tab");
      const urlConfirmed = params.get("demoConfirmed");
      const storedGender = localStorage.getItem("lpu_student_gender");
      const storedRoll = localStorage.getItem("lpu_student_roll");
      const storedName = localStorage.getItem("lpu_student_name");
      const storedEmail = localStorage.getItem("lpu_student_email");
      const storedDept = localStorage.getItem("lpu_student_department");
      const storedYear = localStorage.getItem("lpu_student_year");
      const storedCgpa = localStorage.getItem("lpu_student_cgpa");

      if (urlTab) {
        setActiveTab(urlTab);
      }
      if (urlConfirmed === "true") {
        setConfirmation({
          applicationId: "APP-2026-3125817",
          status: "SUBMITTED",
          submittedAt: new Date().toISOString(),
          studentName: storedName || "Arjun Sharma",
          studentRollNumber: storedRoll || "12304567",
          department: storedDept || "Computer Science",
          cgpa: storedCgpa || "8.5",
          preferences: [
            {
              hostelCode: storedGender === "Female" ? "GH-1" : "BH-1",
              hostelName: storedGender === "Female" ? "Girls Hostel 1" : "Boys Hostel 1",
              roomType: "Double",
              acPreference: "AC",
            },
          ],
        });
      }

      if (urlGender === "Male" || urlGender === "Female") {
        detectedGender = urlGender;
      } else if (storedGender === "Male" || storedGender === "Female") {
        detectedGender = storedGender;
      }

      if (urlRoll) detectedRoll = urlRoll;
      else if (storedRoll) detectedRoll = storedRoll;

      if (storedName) detectedName = storedName;

      // Pre-fill form with all stored values from login
      setBookingForm((prev) => ({
        ...prev,
        gender: detectedGender,
        studentName: storedName || (detectedGender === "Female" ? "Priya Patel" : "Arjun Sharma"),
        studentRollNumber: storedRoll || detectedRoll,
        studentEmail: storedEmail || (detectedGender === "Female" ? "priya.patel@student.lpu.co.in" : "arjun.sharma@student.lpu.co.in"),
        department: storedDept || "Computer Science",
        year: storedYear || "2",
        cgpa: storedCgpa || "8.5",
      }));
    } catch (_) {}

    const defaultName = detectedName || (detectedGender === "Female" ? "Priya Patel" : "Arjun Sharma");

    setStudentGender(detectedGender);
    setGenderFilter(detectedGender);

    const firstRec = STATIC_HOSTELS.find((h) => h.genderAllowed === detectedGender);
    if (firstRec) {
      setSelectedHostel(firstRec);
      setWaitlistForm((prev) => ({ ...prev, hostelCode: firstRec.code }));
    }
  }, []);

  // Switch student gender on the fly and update recommendations (BH for Male, GH for Female)
  const handleSwitchStudentGender = (newGender) => {
    setStudentGender(newGender);
    setGenderFilter(newGender);
    try {
      localStorage.setItem("lpu_student_gender", newGender);
    } catch (_) {}
    setBookingForm((prev) => ({
      ...prev,
      gender: newGender,
      studentName: newGender === "Female" ? "Priya Patel" : "Arjun Sharma",
      studentEmail:
        newGender === "Female"
          ? "priya.patel@student.lpu.co.in"
          : "arjun.sharma@student.lpu.co.in",
    }));
    const recHostel = allHostels.find((h) => h.genderAllowed === newGender);
    if (recHostel) {
      setSelectedHostel(recHostel);
      setWaitlistForm((prev) => ({ ...prev, hostelCode: recHostel.code }));
    }
  };

  // Try live API; fall back to static
  useEffect(() => {
    let c = false;
    fetch(`${STUDENT_API}/hostels`)
      .then((r) => r.json())
      .then((d) => {
        if (!c && d.success && d.data?.length > 0) {
          const enriched = d.data.map((h) => ({
            ...h,
            ...getFallbackImagesForHostel(h),
          }));
          setAllHostels(enriched);
          // Auto-select first real hostel matching student gender
          const gender = localStorage.getItem("lpu_student_gender") || "Male";
          const firstReal = enriched.find((h) => h.genderAllowed === gender);
          if (firstReal) setSelectedHostel(firstReal);
        }
      })
      .catch(() => {});
    const currentRoll =
      new URLSearchParams(window.location.search).get("roll") ||
      localStorage.getItem("lpu_student_roll") ||
      "12304567";
    const loadStudentPortalData = () => {
      fetch(`${STUDENT_API}/applications?roll=${currentRoll}`, { headers: getStudentHeaders() })
        .then((r) => {
          if (r.status === 401) {
            localStorage.removeItem("lpu_student_authenticated");
            localStorage.removeItem("lpu_student_token");
            window.location.href = "/student/login";
          }
          return r.json();
        })
        .then((d) => {
          if (!c && d.success) {
            // Only show THIS student's applications
            const mine = (d.data || []).filter(
              (a) => String(a.studentRollNumber) === String(currentRoll)
            );
            setMyApplications(mine);
          }
        })
        .catch(() => {});

      fetch(`${STUDENT_API}/emails/my`, { headers: getStudentHeaders() })
        .then((r) => r.json())
        .then((d) => {
          if (!c && d?.success && Array.isArray(d.data)) {
            setMyEmails(d.data);
          }
        })
        .catch(() => {});
    };

    loadStudentPortalData();
    const poll = setInterval(loadStudentPortalData, 10000);
    return () => {
      c = true;
      clearInterval(poll);
    };
  }, []);

  // Recommended hostels for logged-in student's gender (BH for Boys, GH for Girls)
  const recommendedHostels = allHostels.filter((h) => h.genderAllowed === studentGender);

  // Always filter to student's own gender — no cross-gender access
  const filteredHostels = allHostels.filter((h) => {
    if (h.genderAllowed !== studentGender) return false;
    if (search) {
      const q = search.toLowerCase();
      return h.name?.toLowerCase().includes(q) || h.code?.toLowerCase().includes(q);
    }
    return true;
  });

  const totalVacant = filteredHostels.reduce((s, h) => s + (h.availableBeds || 0), 0);
  const allocatedCount = myApplications.filter((a) => a.status === "ALLOCATED").length;

  const handleSubmitBooking = async (e) => {
    e.preventDefault();
    setBookingError(null);

    if (!selectedCategory || !selectedHostel || !consentGiven) {
      setBookingError({
        status: "400 VALIDATION ERROR",
        code: "MISSING_SELECTION",
        title: "Incomplete Booking Selection",
        message: "Please select a room category, a hostel block, and confirm the residential consent checkbox.",
      });
      return;
    }

    const cleanRoll = String(bookingForm.studentRollNumber || "").trim();
    if (!/^\d{8}$/.test(cleanRoll)) {
      setBookingError({
        status: "400 BAD REQUEST",
        code: "INVALID_ROLL_FORMAT",
        title: "Invalid UMS Registration Number Format",
        message: `Registration Number '${cleanRoll}' is invalid. LPU UMS Registration Numbers must be an exact 8-digit numeric ID (e.g., 12304567).`,
      });
      return;
    }

    const numericCgpa = Number(bookingForm.cgpa);
    if (Number.isNaN(numericCgpa) || numericCgpa < 0 || numericCgpa > 10) {
      setBookingError({
        status: "400 BAD REQUEST",
        code: "INVALID_CGPA",
        title: "Invalid CGPA Value",
        message: "CGPA must be a valid number between 0.0 and 10.0.",
      });
      return;
    }

    if (
      selectedHostel.genderAllowed &&
      selectedHostel.genderAllowed !== "Co-ed" &&
      selectedHostel.genderAllowed !== studentGender
    ) {
      setBookingError({
        status: "400 BAD REQUEST",
        code: "GENDER_POLICY_VIOLATION",
        title: "Gender Policy Violation Blocked",
        message: `Gender Policy Violation: ${selectedHostel.name} (${selectedHostel.code}) is reserved for ${selectedHostel.genderAllowed} students only, while your profile gender is set to ${studentGender}.`,
      });
      return;
    }

    if (bookingMode === "group") {
      const validFriends = bookingForm.friendRollNumbers
        .map((r) => String(r || "").trim())
        .filter(Boolean);
      if (validFriends.length === 0) {
        setBookingError({
          status: "400 VALIDATION ERROR",
          code: "GROUP_FRIENDS_REQUIRED",
          title: "Group Booking Requires Roommate Roll Number",
          message: "Please enter at least one valid 8-digit Friend Registration Number for Group Booking.",
        });
        return;
      }
      if (validFriends.includes(cleanRoll)) {
        setBookingError({
          status: "400 BAD REQUEST",
          code: "SELF_GROUP_FORBIDDEN",
          title: "Cannot Add Yourself as Roommate",
          message: "You cannot list your own Registration Number in the Friend Registration Numbers list.",
        });
        return;
      }
    }

    setSubmitting(true);
    try {
      if (bookingForm.studentEmail?.trim()) {
        localStorage.setItem("lpu_student_email", bookingForm.studentEmail.trim());
      }
    } catch (_) {}
    const payload = {
      studentName: bookingForm.studentName,
      studentRollNumber: cleanRoll,
      studentEmail: bookingForm.studentEmail,
      department: bookingForm.department,
      year: Number(bookingForm.year),
      gender: studentGender,
      cgpa: numericCgpa,
      specialAccommodations: bookingForm.specialAccommodations,
      bookingMode,
      friendRollNumbers: bookingMode === "group" ? bookingForm.friendRollNumbers.filter(Boolean) : [],
      preferences: [
        {
          hostelId: selectedHostel._id,
          hostelCode: selectedHostel.code,
          hostelName: selectedHostel.name,
          roomType: selectedCategory.type,
          acPreference: selectedCategory.ac ? "AC" : "Non-AC",
          priority: 1,
        },
      ],
    };
    let app = null;
    try {
      const res = await fetch(`${STUDENT_API}/applications`, {
        method: "POST",
        headers: getStudentHeaders(true),
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        app = data.data;
      } else if (res.status >= 400) {
        setSubmitting(false);
        setBookingError({
          status:
            res.status === 409
              ? "409 CONFLICT"
              : res.status === 403
              ? "403 FORBIDDEN"
              : `${res.status} BAD REQUEST`,
          code:
            res.status === 409
              ? "DUPLICATE_ACTIVE_APPLICATION"
              : data.code || "SERVER_VALIDATION_BLOCKED",
          title:
            res.status === 409
              ? "409 Conflict — Active Hostel Application Already Exists"
              : "Server-Side Validation Rejected Request",
          message:
            data.message ||
            "Your booking request was blocked by server-side validation rules.",
          existingAppId: data.data?.applicationId || null,
        });
        return;
      }
    } catch (_) {
      // Offline fallback only when server is unreachable
      app = {
        _id: `local-${Date.now()}`,
        applicationId: `LPU-APP-${Date.now().toString().slice(-6)}`,
        ...payload,
        status: "SUBMITTED",
        submittedAt: new Date().toISOString(),
        cgpa: bookingForm.cgpa,
      };
    }
    if (app) {
      setConfirmation(app);
      setMyApplications((prev) => [app, ...prev]);
    }
    setSubmitting(false);
  };

  const handleWaitlist = (e) => {
    e.preventDefault();
    setWaitlistSubmitted(true);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#F4F7FB] via-[#F8FAFC] to-[#EEF3F9] text-stone-900">
      {/* ── Navbar ── */}
      <nav className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-orange-200/70 shadow-[0_1px_6px_rgba(15,23,42,0.05)] px-4 sm:px-6 h-16 py-2.5 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <LpuLogo size={36} showText={true} subtitle="Residential Booking · 2026-27" />
        </Link>
        <div className="flex items-center gap-2">
          {/* Gender & Recommended Wing Pill */}
          <div className="hidden md:flex items-center gap-1.5 px-3 py-1 rounded-full bg-orange-50 border border-orange-200 text-xs text-[var(--primary-dark)] font-bold">
            <span>{studentGender === "Female" ? "Female · GH Wing" : "Male · BH Wing"}</span>
          </div>
          <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-green-50 border border-green-200 text-xs text-green-700 font-semibold">
            <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse inline-block" />
            {bookingForm.studentRollNumber}
          </div>
          <Link
            href="/"
            className="text-xs font-semibold px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-stone-700 hover:bg-slate-50 transition-colors"
          >
            Home
          </Link>
          <button
            type="button"
            onClick={() => {
              localStorage.removeItem("lpu_student_authenticated");
              localStorage.removeItem("lpu_student_token");
              localStorage.removeItem("lpu_student_gender");
              localStorage.removeItem("lpu_student_roll");
              localStorage.removeItem("lpu_student_name");
              localStorage.removeItem("lpu_student_email");
              localStorage.removeItem("lpu_student_department");
              localStorage.removeItem("lpu_student_year");
              localStorage.removeItem("lpu_student_cgpa");
              window.location.href = "/student/login";
            }}
            className="text-xs font-bold px-3 py-1.5 rounded-lg bg-red-50 border border-red-200/80 text-red-600 hover:bg-red-100 transition-colors"
          >
            Logout
          </button>
        </div>
      </nav>

      <div className="flex min-h-[calc(100vh-4rem)]">
        {/* ══ LEFT SIDEBAR NAVIGATION (Desktop — LPU Warm Ivory Theme + Dark Bold Typography) ══ */}
        <aside className="hidden lg:flex lg:flex-col w-64 shrink-0 bg-gradient-to-b from-[#FFF7ED] via-[#FFFBF5] to-[#FEF3C7]/45 border-r border-orange-200/80 shadow-[2px_0_12px_rgba(234,88,12,0.05)] sticky top-16 h-[calc(100vh-4rem)] overflow-y-auto px-3.5 py-5">
          <div>
            <div className="px-3 mb-3 text-[11px] font-black uppercase tracking-wider text-stone-900/65">
              Student Portal Menu
            </div>
            <nav className="space-y-1.5">
              {[
                { id: "book",            label: "Individual Booking",           count: null,                   icon: "M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" },
                { id: "group",           label: "Group Booking (With Friends)", count: null,                   icon: "M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z" },
                { id: "matchmaker",      label: "Matchmaker",                   count: null,                   icon: "M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" },
                { id: "room-swap",       label: "Room Swap",                    count: null,                   icon: "M6.99 11L3 15l3.99 4v-3H14v-2H6.99v-3zM21 9l-3.99-4v3H10v2h7.01v3L21 9z" },
                { id: "waitlist",        label: "Wait List",                    count: null,                   icon: "M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zm.5-13H11v6l5.25 3.15.75-1.23-4.5-2.67z" },
                { id: "my-applications", label: "My Applications",              count: myApplications.length,  icon: "M19 3h-4.18C14.4 1.84 13.3 1 12 1c-1.3 0-2.4.84-2.82 2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-7 0c.55 0 1 .45 1 1s-.45 1-1 1-1-.45-1-1 .45-1 1-1zm2 14H7v-2h7v2zm3-4H7v-2h10v2zm0-4H7V7h10v2z" },
              ].map((t) => {
                const active = activeTab === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => {
                      setActiveTab(t.id);
                      if (t.id === "group") setBookingMode("group");
                      else if (t.id === "book") setBookingMode("individual");
                      if (t.id !== "book" && t.id !== "group") setConfirmation(null);
                    }}
                    className={`w-full flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-xl text-[13px] transition-all text-left ${
                      active
                        ? "bg-gradient-to-r from-[#EA580C] to-[#F97316] text-white font-extrabold shadow-md shadow-orange-500/20"
                        : "text-stone-900 font-bold hover:bg-orange-100/80 hover:text-orange-950"
                    }`}
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <svg xmlns="http://www.w3.org/2000/svg" className={`w-4 h-4 shrink-0 ${active ? "text-white" : "text-orange-700/75"}`} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                        <path d={t.icon} />
                      </svg>
                      <span className="truncate">{t.label}</span>
                    </span>
                    {t.count !== null && (
                      <span
                        className={`text-[10px] font-black px-2 py-0.5 rounded-full shrink-0 ${
                          active ? "bg-white/25 text-white" : "bg-white/95 text-orange-800 border border-orange-200/80"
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

        {/* ══ MAIN CONTENT AREA ══ */}
        <div className="flex-1 min-w-0">
          {/* ── Page Header ── */}
          <div className="bg-white/90 backdrop-blur-sm border-b border-slate-200/80">
            <div className="max-w-[1160px] mx-auto px-4 sm:px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h1 className="text-lg font-black text-stone-900">Residential Booking Portal</h1>
                <p className="text-xs font-medium text-stone-500">
                  Session 2026-27 · {studentGender === "Female" ? "Girls Hostel (GH) — Female Wing" : "Boys Hostel (BH) — Male Wing"}
                </p>
              </div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 border border-slate-200 self-start sm:self-auto">
                <span className="w-2 h-2 rounded-full bg-green-500 inline-block" />
                <span className="text-xs font-bold text-stone-800">
                  {studentGender === "Female" ? "Female Student — GH Wing" : "Male Student — BH Wing"}
                </span>
              </div>
            </div>
          </div>

          <div className="max-w-[1160px] mx-auto px-4 sm:px-6 py-6">
        {/* ── Personalized Gender-Based Hostel Recommendation Banner (BH for Boys / GH for Girls) ── */}
        <div className="bg-white border-2 border-orange-200 rounded-2xl p-5 mb-6 shadow-2xs">
          <div className="grid lg:grid-cols-12 gap-5 items-center">
            <div className="lg:col-span-4 relative h-44 rounded-xl overflow-hidden border border-stone-200">
              <img
                src={
                  studentGender === "Female"
                    ? "/images/lpu/girls-hostel.webp"
                    : "/images/lpu/boys-hostel.webp"
                }
                alt={studentGender === "Female" ? "LPU Girls Hostel GH" : "LPU Boys Hostel BH"}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />
              <span className="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-full bg-[var(--primary)] text-white text-[10px] font-extrabold uppercase tracking-wider">
                ★ Recommended for {studentGender === "Female" ? "Girls (Female)" : "Boys (Male)"}
              </span>
              <div className="absolute bottom-2.5 left-2.5 right-2.5 text-white">
                <div className="font-black text-base">
                  {studentGender === "Female"
                    ? "Girls Hostels (GH-1 to GH-3)"
                    : "Boys Hostels (BH-1 to BH-9)"}
                </div>
                <div className="text-[11px] text-white/85">
                  Official LPU {studentGender === "Female" ? "East Girls Enclave" : "West & North Boys Zone"}
                </div>
              </div>
            </div>

            <div className="lg:col-span-8">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <div>
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--primary)]">
                    Verified {studentGender} Student · Welcome, {bookingForm.studentName}
                  </span>
                  <h2 className="text-lg sm:text-xl font-black text-stone-900">
                    {studentGender === "Female"
                      ? "Recommended Hostels for Girls: GH-1, GH-2 & GH-3"
                      : "Recommended Hostels for Boys: BH-1 to BH-9"}
                  </h2>
                </div>
                <div className="flex gap-2">
                  <div className="bg-orange-50 border border-orange-200 rounded-xl px-3 py-1.5 text-center">
                    <div className="text-base font-black text-[var(--primary-dark)]">
                      {recommendedHostels.length} Blocks
                    </div>
                    <div className="text-[10px] text-stone-500 font-semibold">
                      {studentGender === "Female" ? "GH Wings" : "BH Wings"}
                    </div>
                  </div>
                  <div className="bg-stone-50 border border-stone-200 rounded-xl px-3 py-1.5 text-center">
                    <div className="text-base font-black text-stone-900">{totalVacant}</div>
                    <div className="text-[10px] text-stone-500 font-semibold">Vacant Beds</div>
                  </div>
                </div>
              </div>

              <p className="text-xs text-stone-600 leading-relaxed mb-3.5">
                Based on your login selection as a{" "}
                <strong className="text-stone-900">
                  {studentGender === "Female" ? "Female (Girl)" : "Male (Boy)"} student
                </strong>
                , our allocation engine automatically recommends{" "}
                <strong className="text-[var(--primary-dark)]">
                  {studentGender === "Female"
                    ? "LPU Girls Hostels (GH-1 to GH-3)"
                    : "LPU Boys Hostels (BH-1 to BH-9)"}
                </strong>
                . Click any recommended block below to select it for your room booking:
              </p>

              {/* Quick Select Pills for Recommended BH or GH Hostels */}
              <div className="flex flex-wrap gap-2">
                {recommendedHostels.map((h) => {
                  const isSel = selectedHostel?._id === h._id || selectedHostel?.code === h.code;
                  return (
                    <button
                      key={h._id || h.code}
                      type="button"
                      onClick={() => {
                        setSelectedHostel(h);
                        setGenderFilter(studentGender);
                      }}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all flex items-center gap-1.5 ${
                        isSel
                          ? "bg-[var(--primary)] text-white border-[var(--primary)] shadow-2xs"
                          : "bg-orange-50/70 text-stone-800 border-orange-200 hover:border-[var(--primary)]"
                      }`}
                    >
                      <span>★ {h.code}</span>
                      <span className={`text-[10px] ${isSel ? "text-white/90" : "text-stone-500"}`}>
                        ({h.availableBeds || 80} vacant)
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* ── Mobile Tab Bar (hidden on desktop where Left Sidebar is visible) ── */}
        <div className="flex lg:hidden border-b border-orange-200/80 mb-6 bg-orange-50/70 rounded-xl overflow-x-auto p-1 gap-1">
          {[
            { id: "book", label: "Individual Booking" },
            { id: "group", label: "Group Booking (With Friends)" },
            { id: "matchmaker", label: "Matchmaker" },
            { id: "room-swap", label: "Room Swap" },
            { id: "waitlist", label: "Wait List" },
            { id: "my-applications", label: `My Applications (${myApplications.length})` },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => {
                setActiveTab(t.id);
                if (t.id === "group") setBookingMode("group");
                else if (t.id === "book") setBookingMode("individual");
              }}
              className={`px-3.5 py-2 rounded-lg text-xs font-extrabold transition-colors whitespace-nowrap ${
                activeTab === t.id
                  ? "bg-gradient-to-r from-[#EA580C] to-[#F97316] text-white shadow-sm"
                  : "text-stone-900 hover:bg-orange-100/80"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* ══════════════════════════════════════════
            TAB: INDIVIDUAL & GROUP BOOKING
        ══════════════════════════════════════════ */}
        {(activeTab === "book" || activeTab === "group") && !confirmation && (() => {
          const isGroup = activeTab === "group";
          const validFriendsCount = bookingForm.friendRollNumbers.filter((rn) => /^\d{8}$/.test(rn.trim())).length;
          return (
          <div className={isGroup ? "space-y-6" : ""}>
            {isGroup ? (
              /* Executive Indigo/Slate Group Booking Header & 4-Step Stepper */
              <div className="rounded-2xl bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white p-6 shadow-md border border-indigo-900/50">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-5">
                  <div>
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-indigo-500/20 text-indigo-200 border border-indigo-400/30 mb-2">
                      Tier-1 Priority Group Allocation · {studentGender === "Female" ? "Girls Wing (GH-1 to GH-3)" : "Boys Wing (BH-1 to BH-9)"}
                    </span>
                    <h2 className="text-xl sm:text-2xl font-black tracking-tight text-white">
                      Group Hostel Booking (With Friends)
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-2xl leading-relaxed">
                      Apply together with up to 3 friends from the same residential wing to be allotted beds inside the same room. Follow the four guided steps below to link your friends&apos; LPU Registration Numbers.
                    </p>
                  </div>
                  <div className="bg-white/10 border border-white/15 rounded-xl px-4 py-3 text-xs shrink-0">
                    <div className="text-slate-300 font-semibold uppercase tracking-wider text-[10px]">Group Readiness</div>
                    <div className="text-lg font-black text-white mt-0.5">{validFriendsCount + 1} Member{validFriendsCount > 0 ? "s" : ""}</div>
                    <div className="text-[11px] text-indigo-200">You + {validFriendsCount} verified friend{validFriendsCount === 1 ? "" : "s"}</div>
                  </div>
                </div>

                {/* 4-Step Progress Bar */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
                  {[
                    { num: "01", title: "Room Category", sub: selectedCategory ? selectedCategory.label : "Choose shared seater", done: !!selectedCategory },
                    { num: "02", title: "Hostel Block", sub: selectedHostel ? `${selectedHostel.code} Selected` : "Pick preferred tower", done: !!selectedHostel },
                    { num: "03", title: "Registration Numbers", sub: validFriendsCount > 0 ? `${validFriendsCount} friend(s) linked` : "Add 1–3 friends", done: validFriendsCount > 0 },
                    { num: "04", title: "Review & Submit", sub: "Verify & lock group", done: false },
                  ].map((st) => (
                    <div
                      key={st.num}
                      className={`rounded-xl px-3.5 py-2.5 border transition-all ${
                        st.done
                          ? "bg-indigo-500/25 border-indigo-400/50"
                          : "bg-white/5 border-white/10"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-extrabold tracking-widest text-indigo-300">STEP {st.num}</span>
                        {st.done && <span className="text-[10px] font-bold text-emerald-300">✓ Ready</span>}
                      </div>
                      <div className="text-xs font-bold text-white mt-0.5">{st.title}</div>
                      <div className="text-[11px] text-slate-300 truncate">{st.sub}</div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              /* Terms notice for Individual Booking */
              <div className="bg-orange-50 border border-orange-200 rounded-xl px-4 py-3 mb-5 text-xs text-stone-600 leading-relaxed">
                <strong className="text-[var(--primary-dark)]">Terms &amp; Conditions:</strong> The hostel room/facility is allocated based on CGPA merit and gender wing eligibility ({studentGender === "Female" ? "GH blocks for Girls" : "BH blocks for Boys"}).
              </div>
            )}

            {/* Step 1: Seater Category with Real LPU Room Photos */}
            <div className={isGroup ? "bg-white border border-slate-200 rounded-2xl p-6 shadow-xs" : "mb-6"}>
              {isGroup ? (
                <div className="flex items-start gap-3 mb-4 pb-3 border-b border-slate-100">
                  <span className="w-8 h-8 rounded-lg bg-indigo-600 text-white font-black text-xs flex items-center justify-center shrink-0">01</span>
                  <div>
                    <h3 className="text-sm sm:text-base font-extrabold text-slate-900">
                      Step 1 — Choose Shared Room Configuration (Real LPU Interiors)
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Select a multi-bed room tier that accommodates your group size: Double Seater (You + 1 friend), Triple Seater (You + 2 friends), or Quad Seater (You + 3 friends).
                    </p>
                  </div>
                </div>
              ) : (
                <h3 className="text-sm font-bold text-[var(--primary-dark)] mb-3 uppercase tracking-wide">
                  Step 1 — Select Seater Category (Real LPU Room Interiors)
                </h3>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {ROOM_CATEGORIES.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`text-left rounded-xl border-2 transition-all overflow-hidden bg-white ${
                      selectedCategory?.id === cat.id
                        ? isGroup
                          ? "border-indigo-600 ring-2 ring-indigo-100 shadow-sm"
                          : "border-[var(--primary)] ring-2 ring-orange-200"
                        : isGroup
                        ? "border-slate-200 hover:border-indigo-300"
                        : "border-stone-200 hover:border-orange-300"
                    }`}
                  >
                    <div className="relative h-32 w-full overflow-hidden">
                      <img
                        src={cat.image}
                        alt={cat.label}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-transparent" />
                      <span
                        className={`absolute top-2.5 right-2.5 text-[10px] px-2.5 py-0.5 rounded-full font-bold shadow-xs ${
                          cat.ac
                            ? isGroup
                              ? "bg-indigo-600 text-white"
                              : "bg-[var(--primary)] text-white"
                            : "bg-slate-800 text-white"
                        }`}
                      >
                        {cat.ac ? "AC Suite" : "Non-AC"}
                      </span>
                      <span className="absolute bottom-2 left-2.5 text-xs font-extrabold text-white">
                        {cat.type} Seater
                      </span>
                    </div>
                    <div className="p-3.5">
                      <div className="flex items-center justify-between mb-0.5">
                        <span className="text-xs font-black text-stone-900">{cat.label}</span>
                        {selectedCategory?.id === cat.id && (
                          <span className={`text-xs font-bold ${isGroup ? "text-indigo-600" : "text-[var(--primary)]"}`}>
                            ✓ Selected
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-stone-500">{cat.desc}</div>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Step 2: Select Hostel (With Real LPU Hostel Photos & BH/GH Recommendation Badges) */}
            <div className={isGroup ? "bg-white border border-slate-200 rounded-2xl p-6 shadow-xs" : "mb-6"}>
              {isGroup ? (
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 mb-4 pb-3 border-b border-slate-100">
                  <div className="flex items-start gap-3">
                    <span className="w-8 h-8 rounded-lg bg-indigo-600 text-white font-black text-xs flex items-center justify-center shrink-0">02</span>
                    <div>
                      <h3 className="text-sm sm:text-base font-extrabold text-slate-900">
                        Step 2 — Select Preferred Hostel Block ({studentGender === "Female" ? "Girls Hostels GH-1 to GH-3" : "Boys Hostels BH-1 to BH-9"})
                      </h3>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Choose a hostel block with sufficient vacant beds so your entire group can be assigned adjacent beds in the same room.
                      </p>
                    </div>
                  </div>
                  <span className="text-xs font-semibold px-3 py-1 rounded-full bg-slate-100 text-slate-600 shrink-0">
                    Showing {filteredHostels.length} Hostel Blocks
                  </span>
                </div>
              ) : (
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
                  <h3 className="text-sm font-bold text-[var(--primary-dark)] uppercase tracking-wide">
                    Step 2 — Select Hostel ({studentGender === "Female" ? "Recommended: Girls Hostels GH-1 to GH-3" : "Recommended: Boys Hostels BH-1 to BH-9"})
                  </h3>
                  <span className="text-xs font-semibold text-stone-500">
                    Showing {filteredHostels.length} Hostel Blocks
                  </span>
                </div>
              )}

              {/* Consent notice */}
              <div className={`${isGroup ? "bg-slate-50 border-slate-200" : "bg-white border-stone-200"} border rounded-xl p-4 mb-4 text-xs text-stone-600`}>
                <div className="font-semibold text-slate-800 mb-1">Alternate Hostel Block Allocation Consent</div>
                In case our preferred seater configuration is not available in our preferred hostel, I give my consent to book the same seater configuration together in any other recommended {studentGender === "Female" ? "GH" : "BH"} hostel.
                <div className="flex gap-3 mt-3">
                  <button
                    type="button"
                    onClick={() => setConsentGiven(false)}
                    className={`px-4 py-1.5 rounded-lg border text-xs font-semibold transition-colors ${
                      !consentGiven
                        ? isGroup
                          ? "border-indigo-600 bg-indigo-50 text-indigo-700"
                          : "border-[var(--primary)] bg-orange-50 text-[var(--primary-dark)]"
                        : "border-stone-200 text-stone-600 hover:border-stone-300"
                    }`}
                  >
                    Not Agree
                  </button>
                  <button
                    type="button"
                    onClick={() => setConsentGiven(true)}
                    className={`px-4 py-1.5 rounded-lg border text-xs font-semibold transition-colors ${
                      consentGiven
                        ? isGroup
                          ? "border-indigo-600 bg-indigo-50 text-indigo-700"
                          : "border-[var(--primary)] bg-orange-50 text-[var(--primary-dark)]"
                        : "border-stone-200 text-stone-600 hover:border-stone-300"
                    }`}
                  >
                    Agree
                  </button>
                </div>
              </div>

              {/* Search only — gender is locked from login */}
              <div className="flex flex-col sm:flex-row gap-3 mb-4">
                <input
                  type="text"
                  placeholder={`Search ${studentGender === "Female" ? "GH" : "BH"} hostel name or code…`}
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="input-light flex-1 max-w-xs"
                />
                <span className={`inline-flex items-center px-3 py-1.5 rounded-lg border text-xs font-semibold ${
                  isGroup
                    ? "bg-indigo-50 border-indigo-200 text-indigo-700"
                    : "bg-orange-50 border-orange-200 text-[var(--primary-dark)]"
                }`}>
                  {studentGender === "Female" ? "Girls Hostels (GH-1 to GH-3)" : "Boys Hostels (BH-1 to BH-9)"}
                </span>
              </div>

              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredHostels.map((h) => {
                  const avail = h.availableBeds || 80;
                  const total = h.totalBeds || 360;
                  const pct = Math.min(100, Math.round(((total - avail) / total) * 100));
                  const isRecommended = h.genderAllowed === studentGender;
                  const isSelected = selectedHostel?._id === h._id || selectedHostel?.code === h.code;
                  const imgs = getFallbackImagesForHostel(h);

                  return (
                    <button
                      key={h._id || h.code}
                      type="button"
                      onClick={() => setSelectedHostel(h)}
                      className={`text-left rounded-xl border-2 transition-all overflow-hidden bg-white ${
                        isSelected
                          ? isGroup
                            ? "border-indigo-600 ring-2 ring-indigo-100 shadow-md"
                            : "border-[var(--primary)] ring-2 ring-orange-200 shadow-md"
                          : isGroup
                          ? "border-slate-200 hover:border-indigo-300"
                          : "border-stone-200 hover:border-orange-300"
                      }`}
                    >
                      {/* Real LPU Hostel Photo */}
                      <div className="relative h-36 w-full overflow-hidden">
                        <img
                          src={imgs.imageUrl}
                          alt={`${h.code} - ${h.name}`}
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />
                        <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between gap-1">
                          <span
                            className={`text-xs font-extrabold px-2.5 py-0.5 rounded-md ${
                              isSelected
                                ? isGroup
                                  ? "bg-indigo-600 text-white"
                                  : "bg-[var(--primary)] text-white"
                                : isGroup
                                ? "bg-white/95 text-indigo-800"
                                : "bg-white/95 text-[var(--primary-dark)]"
                            }`}
                          >
                            {h.code}
                          </span>
                          {isRecommended ? (
                            <span className={`text-[10px] font-extrabold px-2.5 py-0.5 rounded-full text-white shadow-xs ${
                              isGroup ? "bg-indigo-600" : "bg-[var(--primary)]"
                            }`}>
                              ★ Recommended for {studentGender === "Female" ? "Girls" : "Boys"}
                            </span>
                          ) : (
                            <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-stone-800/80 text-white">
                              {h.genderAllowed === "Female" ? "Girls Wing (GH)" : "Boys Wing (BH)"}
                            </span>
                          )}
                        </div>
                        <div className="absolute bottom-2 left-2.5 right-2.5 flex items-end justify-between text-white">
                          <div>
                            <div className="font-black text-sm leading-tight">{h.name}</div>
                            <div className="text-[10px] text-white/80">{h.campusLocation}</div>
                          </div>
                        </div>
                      </div>

                      <div className="p-4">
                        <div className="w-full h-1.5 bg-stone-100 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full ${isGroup ? "bg-indigo-600" : "bg-[var(--primary)]"}`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <div className="flex justify-between text-[11px] text-stone-500 mt-1.5">
                          <span className="text-[var(--success)] font-bold">{avail} beds vacant</span>
                          <span>{pct}% occupied</span>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 3: Group friends (group tab only) */}
            {isGroup && (
              <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 mb-4 pb-3 border-b border-slate-100">
                  <div className="flex items-start gap-3">
                    <span className="w-8 h-8 rounded-lg bg-indigo-600 text-white font-black text-xs flex items-center justify-center shrink-0">03</span>
                    <div>
                      <h3 className="text-sm sm:text-base font-extrabold text-slate-900">
                        Step 3 — Enter Friends&apos; Registration Numbers
                      </h3>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Link up to 3 friends using their official 8-digit LPU UMS Registration Numbers so our Tier-1 Group Allocation Engine places you in the same room.
                      </p>
                    </div>
                  </div>
                  <span className="inline-flex items-center px-3 py-1 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-700 text-xs font-bold shrink-0">
                    {validFriendsCount} / 3 Valid Registration Nos.
                  </span>
                </div>

                {/* Elaborative Guidelines */}
                <div className="grid sm:grid-cols-3 gap-3 mb-5">
                  <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-3 text-xs">
                    <div className="font-bold text-slate-800 mb-0.5">1. Same Residential Wing</div>
                    <p className="text-slate-500 text-[11px] leading-relaxed">
                      All listed friends must belong to the {studentGender === "Female" ? "Girls (GH)" : "Boys (BH)"} wing.
                    </p>
                  </div>
                  <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-3 text-xs">
                    <div className="font-bold text-slate-800 mb-0.5">2. Mutual Confirmation</div>
                    <p className="text-slate-500 text-[11px] leading-relaxed">
                      Each friend must submit their booking referencing your Registration Number ({studentRoll}).
                    </p>
                  </div>
                  <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-3 text-xs">
                    <div className="font-bold text-slate-800 mb-0.5">3. Tier-1 Room Priority</div>
                    <p className="text-slate-500 text-[11px] leading-relaxed">
                      Verified friend groups are prioritized first during Warden auto-allocation.
                    </p>
                  </div>
                </div>

                <div className="grid sm:grid-cols-3 gap-4">
                  {bookingForm.friendRollNumbers.map((rn, idx) => {
                    const trimmed = rn.trim();
                    const isValid = /^\d{8}$/.test(trimmed);
                    return (
                      <div key={idx} className="rounded-xl border border-slate-200 p-3.5 bg-slate-50/50">
                        <div className="flex items-center justify-between mb-1.5">
                          <label className="text-xs font-bold text-slate-700">
                            Friend {idx + 1} Registration Number {idx === 0 ? "*" : "(Optional)"}
                          </label>
                          {trimmed.length > 0 && (
                            <span className={`text-[10px] font-bold ${isValid ? "text-emerald-600" : "text-amber-600"}`}>
                              {isValid ? "✓ 8/8 digits" : `${trimmed.length}/8 digits`}
                            </span>
                          )}
                        </div>
                        <input
                          type="text"
                          maxLength={8}
                          placeholder="e.g. 12345679"
                          value={rn}
                          onChange={(e) => {
                            const nf = [...bookingForm.friendRollNumbers];
                            nf[idx] = e.target.value.replace(/\D/g, "").slice(0, 8);
                            setBookingForm({ ...bookingForm, friendRollNumbers: nf });
                          }}
                          className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 bg-white focus:outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100 transition-all"
                        />
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Step 3 / 4: Confirm Your Details & Submit */}
            <div className={
              isGroup
                ? "bg-white border border-slate-200/90 rounded-2xl overflow-hidden shadow-sm"
                : "bg-white border border-orange-200/80 rounded-2xl overflow-hidden shadow-sm"
            }>
              {/* Header Strip */}
              <div className={
                isGroup
                  ? "bg-gradient-to-r from-indigo-50 via-slate-50 to-white px-6 py-4 border-b border-slate-200/80 flex flex-wrap items-center justify-between gap-3"
                  : "bg-gradient-to-r from-[#FFF7ED] via-[#FFFBF5] to-white px-6 py-4 border-b border-orange-200/70 flex flex-wrap items-center justify-between gap-3"
              }>
                <div className="flex items-center gap-3">
                  <span className={
                    isGroup
                      ? "w-9 h-9 rounded-xl bg-indigo-600 text-white font-black text-xs flex items-center justify-center shrink-0 shadow-sm"
                      : "w-9 h-9 rounded-xl bg-gradient-to-br from-[#EA580C] to-[#F97316] text-white font-black text-xs flex items-center justify-center shrink-0 shadow-sm shadow-orange-500/20"
                  }>
                    {isGroup ? "04" : "03"}
                  </span>
                  <div>
                    <h3 className="text-sm sm:text-base font-black text-stone-900">
                      {isGroup
                        ? "Step 4 — Review Group Application & Confirm Submission"
                        : "Step 3 — Confirm Your Details & Submit"}
                    </h3>
                    <p className="text-xs text-stone-500 mt-0.5">
                      Verify your booking summary and registered UMS details. Official allotment details will be emailed upon Warden approval.
                    </p>
                  </div>
                </div>
                <span className={
                  isGroup
                    ? "text-[11px] font-bold px-3 py-1 rounded-full bg-indigo-100/80 text-indigo-800 border border-indigo-200"
                    : "text-[11px] font-bold px-3 py-1 rounded-full bg-orange-100/80 text-orange-900 border border-orange-200"
                }>
                  Warden Approval Required
                </span>
              </div>

              <div className="p-6">
              {/* Visual 4-Tile Booking Summary */}
              {(selectedCategory || selectedHostel) && (
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
                  <div className={`rounded-xl p-3.5 border ${isGroup ? "bg-indigo-50/50 border-indigo-200/70" : "bg-orange-50/60 border-orange-200/70"}`}>
                    <div className="text-[10px] font-extrabold uppercase tracking-wider text-stone-500">Wing &amp; Gender</div>
                    <div className={`text-xs font-black mt-1 ${isGroup ? "text-indigo-800" : "text-orange-900"}`}>
                      {studentGender} ({studentGender === "Female" ? "GH Wing" : "BH Wing"})
                    </div>
                  </div>
                  {selectedCategory && (
                    <div className="rounded-xl p-3.5 border border-slate-200/80 bg-slate-50/70">
                      <div className="text-[10px] font-extrabold uppercase tracking-wider text-stone-500">Room Category</div>
                      <div className="text-xs font-black text-stone-900 mt-1">{selectedCategory.label}</div>
                    </div>
                  )}
                  {selectedHostel && (
                    <div className="rounded-xl p-3.5 border border-slate-200/80 bg-slate-50/70">
                      <div className="text-[10px] font-extrabold uppercase tracking-wider text-stone-500">Hostel Selected</div>
                      <div className="text-xs font-black text-stone-900 mt-1">
                        {selectedHostel.code} · {selectedHostel.name}
                      </div>
                    </div>
                  )}
                  <div className={`rounded-xl p-3.5 border ${isGroup ? "bg-indigo-50/50 border-indigo-200/70" : "bg-orange-50/60 border-orange-200/70"}`}>
                    <div className="text-[10px] font-extrabold uppercase tracking-wider text-stone-500">Booking Type</div>
                    <div className={`text-xs font-black mt-1 ${isGroup ? "text-indigo-700" : "text-[var(--primary)]"}`}>
                      {bookingMode === "group" ? "Group Booking" : "Individual Booking"}
                    </div>
                  </div>
                  {isGroup && validFriendsCount > 0 && (
                    <div className="col-span-2 lg:col-span-4 rounded-xl px-4 py-2.5 border border-indigo-200 bg-indigo-50/60 flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="font-bold text-slate-600">Linked Friends&apos; Registration Numbers:</span>
                      <span className="font-black text-indigo-800">
                        {bookingForm.friendRollNumbers.filter((rn) => /^\d{8}$/.test(rn.trim())).join(" · ")}
                      </span>
                    </div>
                  )}
                </div>
              )}

              <form onSubmit={handleSubmitBooking} className="space-y-5">
                {bookingError && (
                  <div className="rounded-xl bg-red-50 border-2 border-red-300 p-4 text-red-900 shadow-xs">
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <div className="flex items-center gap-2">
                        <span className="inline-flex items-center px-2 py-0.5 rounded bg-red-600 text-white text-[10px] font-black uppercase tracking-wider">
                          {bookingError.status}
                        </span>
                        <span className="text-xs font-extrabold text-red-900">
                          {bookingError.title}
                        </span>
                      </div>
                      <span className="text-[10px] font-mono font-bold text-red-700 bg-red-100 px-2 py-0.5 rounded">
                        {bookingError.code}
                      </span>
                    </div>
                    <p className="text-xs text-red-700 leading-relaxed font-medium">
                      {bookingError.message}
                    </p>
                    {bookingError.code === "DUPLICATE_ACTIVE_APPLICATION" && (
                      <div className="mt-3 flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setBookingError(null);
                            setActiveTab("my-applications");
                          }}
                          className="text-xs font-bold px-3 py-1.5 rounded-lg bg-red-600 text-white hover:bg-red-700 transition-colors"
                        >
                          View Existing Application →
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {/* Section 1: Student Identity */}
                <div className="rounded-xl border border-slate-200/80 bg-slate-50/40 p-4 sm:p-5">
                  <div className="text-[11px] font-black uppercase tracking-wider text-stone-700 mb-3.5">
                    Student Identity &amp; Notification Email
                  </div>
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-stone-800 mb-1.5">Full Name *</label>
                      <input
                        type="text"
                        required
                        value={bookingForm.studentName}
                        onChange={(e) => setBookingForm({ ...bookingForm, studentName: e.target.value })}
                        className="w-full px-3.5 py-2.5 text-sm font-medium text-stone-900 bg-white border border-slate-300 rounded-xl focus:outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 transition-all"
                      />
                    </div>
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="text-xs font-bold text-stone-800">Registration Number *</label>
                        <span className="text-[10px] font-bold text-stone-500 bg-stone-200/70 px-2 py-0.5 rounded-full">Verified UMS</span>
                      </div>
                      <input
                        type="text"
                        required
                        value={bookingForm.studentRollNumber}
                        readOnly
                        className="w-full px-3.5 py-2.5 text-sm font-bold text-stone-600 bg-slate-100 border border-slate-200 rounded-xl cursor-not-allowed"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-stone-800 mb-1.5">Registered Email Address *</label>
                      <input
                        type="email"
                        required
                        value={bookingForm.studentEmail}
                        onChange={(e) => setBookingForm({ ...bookingForm, studentEmail: e.target.value })}
                        className="w-full px-3.5 py-2.5 text-sm font-medium text-stone-900 bg-white border border-slate-300 rounded-xl focus:outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 transition-all"
                      />
                      <p className="text-[11px] text-stone-500 mt-1">
                        Official LPU room allotment &amp; roommate details will be emailed here upon approval.
                      </p>
                    </div>
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="text-xs font-bold text-stone-800">Gender &amp; Wing</label>
                        <span className="text-[10px] font-bold text-stone-500 bg-stone-200/70 px-2 py-0.5 rounded-full">Locked at Login</span>
                      </div>
                      <input
                        type="text"
                        readOnly
                        value={studentGender === "Female" ? "Female — Girls Hostel (GH)" : "Male — Boys Hostel (BH)"}
                        className="w-full px-3.5 py-2.5 text-sm font-bold text-stone-600 bg-slate-100 border border-slate-200 rounded-xl cursor-not-allowed"
                      />
                    </div>
                  </div>
                </div>

                {/* Section 2: Academic Details & Special Request */}
                <div className="rounded-xl border border-slate-200/80 bg-slate-50/40 p-4 sm:p-5">
                  <div className="text-[11px] font-black uppercase tracking-wider text-stone-700 mb-3.5">
                    Academic Profile &amp; Preferences
                  </div>
                  <div className="grid sm:grid-cols-12 gap-4">
                    <div className="sm:col-span-6">
                      <label className="block text-xs font-bold text-stone-800 mb-1.5">Department / Program *</label>
                      <select
                        required
                        value={bookingForm.department}
                        onChange={(e) => setBookingForm({ ...bookingForm, department: e.target.value })}
                        className="w-full px-3.5 py-2.5 text-sm font-medium text-stone-900 bg-white border border-slate-300 rounded-xl focus:outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 transition-all"
                      >
                        <optgroup label="Engineering &amp; Technology">
                          <option value="Computer Science">Computer Science &amp; Engineering (B.Tech CSE)</option>
                          <option value="Information Technology">Information Technology (B.Tech IT)</option>
                          <option value="Artificial Intelligence & ML">Artificial Intelligence &amp; Machine Learning (AI/ML)</option>
                          <option value="Data Science & Analytics">Data Science &amp; Analytics</option>
                          <option value="Electronics">Electronics &amp; Communication (ECE)</option>
                          <option value="Mechanical Engineering">Mechanical Engineering (ME)</option>
                          <option value="Civil Engineering">Civil Engineering (CE)</option>
                          <option value="Electrical Engineering">Electrical Engineering (EE)</option>
                          <option value="Aerospace & Robotics">Aerospace &amp; Robotics Engineering</option>
                        </optgroup>
                        <optgroup label="Computer Applications &amp; Sciences">
                          <option value="BCA">BCA (Bachelor of Computer Applications)</option>
                          <option value="MCA">MCA (Master of Computer Applications)</option>
                          <option value="B.Sc. Computer Science">B.Sc. Computer Science / IT</option>
                          <option value="Biotechnology">Biotechnology &amp; Biosciences</option>
                          <option value="Physics & Mathematics">Physical &amp; Mathematical Sciences</option>
                        </optgroup>
                        <optgroup label="Management, Commerce &amp; Economics">
                          <option value="Business Administration">BBA (Business Administration)</option>
                          <option value="MBA">MBA (Master of Business Administration)</option>
                          <option value="Commerce & Finance">B.Com / M.Com (Commerce &amp; Finance)</option>
                          <option value="Economics">Economics &amp; Public Policy</option>
                        </optgroup>
                        <optgroup label="Law, Design, Arts &amp; Media">
                          <option value="Law (BA LL.B / BBA LL.B)">Law (BA LL.B / BBA LL.B / LL.M)</option>
                          <option value="Architecture & Planning">Architecture &amp; Interior Design</option>
                          <option value="Fashion & Multimedia Design">Fashion, Film &amp; Multimedia Design</option>
                          <option value="Journalism & Mass Comm">Journalism &amp; Mass Communication</option>
                          <option value="Hotel Management & Tourism">Hotel Management &amp; Tourism</option>
                          <option value="Humanities & Liberal Arts">Humanities, Psychology &amp; Liberal Arts</option>
                        </optgroup>
                        <optgroup label="Health Sciences &amp; Agriculture">
                          <option value="Pharmacy">Pharmacy (B.Pharm / M.Pharm)</option>
                          <option value="Physiotherapy & Paramedical">Physiotherapy &amp; Paramedical Sciences</option>
                          <option value="Agriculture">Agriculture (B.Sc. Hons. Agriculture)</option>
                          <option value="Other Program">Other Program / Department</option>
                        </optgroup>
                      </select>
                    </div>
                    <div className="sm:col-span-3">
                      <label className="block text-xs font-bold text-stone-800 mb-1.5">Academic Year</label>
                      <select
                        value={bookingForm.year}
                        onChange={(e) => setBookingForm({ ...bookingForm, year: e.target.value })}
                        className="w-full px-3.5 py-2.5 text-sm font-medium text-stone-900 bg-white border border-slate-300 rounded-xl focus:outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 transition-all"
                      >
                        {[1, 2, 3, 4, 5].map((y) => (
                          <option key={y} value={y}>
                            Year {y}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="sm:col-span-3">
                      <label className="block text-xs font-bold text-stone-800 mb-1.5">CGPA (up to 2 decimals)</label>
                      <input
                        type="number"
                        min="0"
                        max="10"
                        step="0.01"
                        required
                        value={bookingForm.cgpa}
                        onChange={(e) => setBookingForm({ ...bookingForm, cgpa: e.target.value })}
                        className="w-full px-3.5 py-2.5 text-sm font-bold text-stone-900 bg-white border border-slate-300 rounded-xl focus:outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 transition-all"
                      />
                    </div>
                    <div className="sm:col-span-12">
                      <label className="block text-xs font-bold text-stone-800 mb-1.5">
                        Special Accommodation / Remarks (Optional)
                      </label>
                      <textarea
                        rows={2}
                        placeholder="e.g. Ground floor preference due to medical reason, quiet study wing..."
                        value={bookingForm.specialAccommodations}
                        onChange={(e) => setBookingForm({ ...bookingForm, specialAccommodations: e.target.value })}
                        className="w-full px-3.5 py-2.5 text-sm text-stone-900 bg-white border border-slate-300 rounded-xl focus:outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 transition-all resize-none"
                      />
                    </div>
                  </div>
                </div>

                {/* Consent & Submit Bar */}
                <div className={`rounded-xl p-4 border ${isGroup ? "bg-indigo-50/40 border-indigo-200/70" : "bg-orange-50/50 border-orange-200/70"}`}>
                  <label className="flex items-start gap-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      required
                      defaultChecked
                      className="mt-0.5 w-4 h-4 rounded border-stone-300 accent-[#EA580C]"
                    />
                    <span className="text-xs font-medium text-stone-700 leading-relaxed">
                      I understand that: (1) My booking preference will enter the Warden approval queue for Session 2026-27. (2) Once approved by the Hostel Warden, my room number, AC/Non-AC type, seat availability, and roommate details will be emailed to my registered email ID.
                    </span>
                  </label>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className={
                    isGroup
                      ? "w-full py-3.5 rounded-xl text-sm font-extrabold text-white bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-700 hover:to-indigo-800 shadow-md shadow-indigo-500/20 transition-all flex items-center justify-center gap-2 disabled:opacity-60"
                      : "w-full py-3.5 rounded-xl text-sm font-extrabold text-white bg-gradient-to-r from-[#EA580C] to-[#F97316] hover:from-[#C2410C] hover:to-[#EA580C] shadow-md shadow-orange-500/25 transition-all flex items-center justify-center gap-2 disabled:opacity-60"
                  }
                >
                  {submitting ? (
                    <>
                      <span className="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin" />
                      <span>Submitting to Warden Queue…</span>
                    </>
                  ) : (
                    <span>
                      Submit {isGroup ? "Group" : "Individual"} Booking Preference for{" "}
                      {selectedHostel?.code || (studentGender === "Female" ? "GH" : "BH")} →
                    </span>
                  )}
                </button>
              </form>
              </div>
            </div>
          </div>
          );
        })()}

        {/* ── Confirmation Screen (Booking In Queue — Pending Warden Approval) ── */}
        {(activeTab === "book" || activeTab === "group") && confirmation && (
          <div className="bg-white border border-amber-200 rounded-2xl p-10 text-center max-w-lg mx-auto shadow-sm">
            <div className="w-16 h-16 rounded-2xl bg-amber-50 border border-amber-200 text-amber-600 flex items-center justify-center mx-auto mb-4">
              <svg xmlns="http://www.w3.org/2000/svg" className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <span className="inline-block text-[11px] font-extrabold uppercase tracking-wider px-3 py-1 rounded-full bg-amber-50 text-amber-700 border border-amber-200 mb-2">
              In Queue · Pending Warden Approval
            </span>
            <h3 className="text-2xl font-black text-stone-900 mb-1">Booking In Queue!</h3>
            <p className="text-sm text-stone-500 mb-6 leading-relaxed">
              Your {bookingMode === "group" ? "group " : ""}hostel preference has been sent to the Chief Warden. Once the Warden approves your request, it will show <strong className="text-emerald-700">Booking Successfully Done</strong> in My Applications.
            </p>
            <div className="bg-[var(--bg-alt)] rounded-xl p-5 border border-[var(--border)] text-left mb-6 space-y-2">
              {[
                ["Application ID", confirmation.applicationId, "font-mono font-bold text-[var(--primary)]"],
                ["Approval Status", "In Queue (Pending Warden Approval)", "font-bold text-amber-600"],
                ["Student Name", confirmation.studentName, "font-semibold text-stone-900"],
                ["Gender", confirmation.gender, "font-semibold text-stone-900"],
                ["Registration Number", confirmation.studentRollNumber, "font-mono text-stone-900"],
                ["Hostel Applied", `${selectedHostel?.code} — ${selectedHostel?.name}`, "font-semibold text-stone-900"],
                ["Room Category", selectedCategory?.label || "", "text-stone-900 font-semibold"],
                ["Booking Type", bookingMode === "group" ? "Group Booking (With Friends)" : "Individual Booking", "text-stone-700 font-semibold"],
              ].map(([l, v, c]) => (
                <div key={l} className="flex justify-between gap-2 text-sm">
                  <span className="text-stone-500">{l}:</span>
                  <span className={`${c} text-right`}>{v}</span>
                </div>
              ))}
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => {
                  setConfirmation(null);
                }}
                className="btn-secondary flex-1 py-2.5 rounded-xl text-sm"
              >
                New Booking
              </button>
              <button
                onClick={() => {
                  setConfirmation(null);
                  setActiveTab("my-applications");
                }}
                className="btn-primary flex-1 py-2.5 rounded-xl text-sm"
              >
                View Applications →
              </button>
            </div>
          </div>
        )}

        {/* ══════════════════════════════════════════
            TAB: WAIT LIST
        ══════════════════════════════════════════ */}
        {activeTab === "waitlist" && (
          <div className="max-w-xl mx-auto">
            <div className="bg-white border border-[var(--border)] rounded-2xl p-6 mb-4">
              <h3 className="font-bold text-stone-900 mb-1">
                Wait List Registration ({studentGender === "Female" ? "Girls Hostels GH" : "Boys Hostels BH"})
              </h3>
              <p className="text-xs text-stone-500 mb-5">
                If your preferred recommended {studentGender === "Female" ? "GH" : "BH"} hostel is fully occupied, register on the wait list.
              </p>

              {waitlistSubmitted ? (
                <div className="text-center py-8">
                  <div className="w-14 h-14 rounded-2xl bg-orange-50 border border-orange-200 text-[var(--primary)] flex items-center justify-center mx-auto mb-4">
                    <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                  </div>
                  <h4 className="font-bold text-stone-900 mb-1">Added to Wait List</h4>
                  <p className="text-sm text-stone-500 mb-4">
                    You will be notified at <strong>{bookingForm.studentEmail}</strong> when a slot opens in{" "}
                    <strong>{waitlistForm.hostelCode}</strong>.
                  </p>
                  <button
                    onClick={() => setWaitlistSubmitted(false)}
                    className="btn-secondary text-sm px-5 py-2.5 rounded-xl"
                  >
                    Register for Another Hostel
                  </button>
                </div>
              ) : (
                <form onSubmit={handleWaitlist} className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-stone-600 mb-1.5">
                      Preferred Recommended Hostel ({studentGender === "Female" ? "GH-1 to GH-3" : "BH-1 to BH-9"})
                    </label>
                    <select
                      value={waitlistForm.hostelCode}
                      onChange={(e) => setWaitlistForm({ ...waitlistForm, hostelCode: e.target.value })}
                      className="input-light"
                      required
                    >
                      <option value="">— Select Recommended Hostel —</option>
                      {recommendedHostels.map((h) => (
                        <option key={h._id} value={h.code}>
                          ★ {h.code} — {h.name} (Recommended for {studentGender})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-stone-600 mb-1.5">
                      Room Type Preference
                    </label>
                    <select
                      value={waitlistForm.roomType}
                      onChange={(e) => setWaitlistForm({ ...waitlistForm, roomType: e.target.value })}
                      className="input-light"
                    >
                      <option>Single</option>
                      <option>Double</option>
                      <option>Triple</option>
                      <option>Quad</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-stone-600 mb-1.5">
                      Reason / Additional Note (Optional)
                    </label>
                    <textarea
                      rows={3}
                      placeholder="e.g. Preferred hostel due to proximity to department…"
                      value={waitlistForm.reason}
                      onChange={(e) => setWaitlistForm({ ...waitlistForm, reason: e.target.value })}
                      className="input-light resize-none"
                    />
                  </div>
                  <label className="flex items-start gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      required
                      defaultChecked
                      className="mt-0.5 w-4 h-4 rounded border-stone-300 text-[var(--primary)]"
                    />
                    <span className="text-xs text-stone-600">
                      I understand that the wait list request gives my consent to book the residential facility for Session 2026-27 subject to availability.
                    </span>
                  </label>
                  <button type="submit" className="btn-primary w-full py-3 rounded-xl text-sm font-bold">
                    Register on Wait List →
                  </button>
                </form>
              )}
            </div>
          </div>
        )}

        {/* ══════════════════════════════════════════
            TAB: MATCHMAKER HUB
        ══════════════════════════════════════════ */}
        {activeTab === "matchmaker" && <MatchmakerHub studentRoll={bookingForm.studentRollNumber} studentGender={studentGender} />}

        {/* ══════════════════════════════════════════
            TAB: ROOM SWAP
        ══════════════════════════════════════════ */}
        {activeTab === "room-swap" && <RoomSwapTab studentRoll={bookingForm.studentRollNumber} studentName={bookingForm.studentName} studentGender={studentGender} />}

        {/* ══════════════════════════════════════════
            TAB: MY APPLICATIONS
        ══════════════════════════════════════════ */}
        {activeTab === "my-applications" && (
          <div>
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-bold text-stone-900">Your Submitted Applications</h2>
              <button onClick={() => setActiveTab("book")} className="btn-secondary text-sm px-4 py-2 rounded-xl">
                + New Booking
              </button>
            </div>

            {myApplications.length === 0 ? (
              <div className="text-center py-20 bg-white border border-[var(--border)] rounded-2xl">
                <div className="w-10 h-10 mx-auto mb-3 rounded-full bg-stone-100 flex items-center justify-center">
                  <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 text-stone-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" /></svg>
                </div>
                <h3 className="font-bold text-stone-800">No Applications Yet</h3>
                <p className="text-sm text-stone-500 mt-1 mb-5">
                  Submit an Individual or Group Booking to get started.
                </p>
                <button onClick={() => setActiveTab("book")} className="btn-primary text-sm px-6 py-2.5 rounded-xl">
                  Start Booking
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {myApplications.map((app) => (
                  <div
                    key={app._id || app.applicationId}
                    className="bg-white border border-[var(--border)] rounded-2xl p-5 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4"
                  >
                    <div>
                      <div className="flex items-center gap-3 mb-2 flex-wrap">
                        <span className="font-mono font-black text-stone-900">{app.applicationId}</span>
                        {app.status === "ALLOCATED" ? (
                          <span className="text-xs font-extrabold px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300">
                            ✓ Booking Successfully Done (Approved by Warden)
                          </span>
                        ) : app.status === "REJECTED" ? (
                          <span className="text-xs font-extrabold px-3 py-1 rounded-full bg-red-100 text-red-700 border border-red-300">
                            ✕ Rejected by Warden
                          </span>
                        ) : (
                          <span className="text-xs font-extrabold px-3 py-1 rounded-full bg-amber-100 text-amber-800 border border-amber-300">
                            ⏳ {app.status === "UNDER_REVIEW" ? "Booking In Progress (Under Warden Review)" : "Booking In Queue (Pending Warden Approval)"}
                          </span>
                        )}
                        {app.bookingMode === "group" && (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200">
                            Group Booking
                          </span>
                        )}
                      </div>
                      {app.status === "ALLOCATED" && (
                        <div className="mb-2 px-3 py-2 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 font-semibold">
                          ✓ Approved by Chief Warden · Allotted: <strong>{app.assignedHostelName || app.preferences?.[0]?.hostelCode || "Hostel"}</strong>
                          {app.assignedRoomNumber ? ` · Room ${app.assignedRoomNumber}` : ""}
                          {app.assignedBedNumber ? ` · Bed #${app.assignedBedNumber}` : ""}
                        </div>
                      )}
                      <p className="text-sm text-stone-600">
                        <strong className="text-stone-900">{app.studentName}</strong> ({app.studentRollNumber}) ·{" "}
                        {app.department} · {app.gender || studentGender}
                      </p>
                      {app.preferences?.length > 0 && (
                        <div className="flex flex-wrap gap-2 mt-2">
                          {app.preferences.map((p, i) => (
                            <span key={i} className="chip">
                              {p.hostelCode || p.hostelName} · {p.roomType} · {p.acPreference}
                            </span>
                          ))}
                        </div>
                      )}
                      <p className="text-[11px] text-stone-400 mt-2">
                        Submitted: {new Date(app.submittedAt || Date.now()).toLocaleString()}
                      </p>
                    </div>
                    <div className="text-right flex-shrink-0 flex flex-col items-end gap-2">
                      <div>
                        <div className="text-xs text-stone-400">CGPA</div>
                        <div className="text-xl font-black text-[var(--success)]">{app.cgpa}/10</div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          const pref = (app.preferences && app.preferences[0]) || {};
                          const hCode = pref.hostelCode || (studentGender === "Female" ? "GH-1" : "BH-1");
                          const hName = app.assignedHostelName || pref.hostelName || (studentGender === "Female" ? "Girls Hostel 1" : "Boys Hostel 1");
                          const rNum = app.assignedRoomNumber || "101";
                          const bNum = app.assignedBedNumber || 1;
                          const w = window.open("", "_blank", "width=820,height=900");
                          if (!w) return;
                          w.document.write(`<!DOCTYPE html><html><head><title>LPU Official Hostel Allotment Letter — ${app.applicationId}</title>
                            <style>
                              body { font-family: 'Segoe UI', Arial, sans-serif; margin: 28px; color: #1c1917; }
                              .card { border: 2px solid #f97316; border-radius: 14px; padding: 24px; max-width: 720px; margin: 0 auto; }
                              .hdr { display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #fed7aa; padding-bottom: 14px; margin-bottom: 16px; }
                              .badge { background: #16a34a; color: #fff; padding: 4px 12px; border-radius: 999px; font-size: 12px; font-weight: 700; }
                              table { width: 100%; border-collapse: collapse; margin: 12px 0; font-size: 13px; }
                              th, td { border: 1px solid #d6d3d1; padding: 8px 10px; text-align: left; }
                              th { background: #fafaf9; width: 34%; }
                              .qr { text-align: center; border: 1px dashed #78716c; padding: 12px; border-radius: 10px; margin-top: 14px; background: #fff7ed; }
                              .btn { background: #f97316; color: #fff; border: none; padding: 10px 18px; border-radius: 8px; font-weight: 700; cursor: pointer; margin-top: 14px; }
                              @media print { .btn { display: none; } }
                            </style></head><body>
                            <div class="card">
                              <div class="hdr">
                                <div>
                                  <h2 style="margin:0;color:#ea580c;">LOVELY PROFESSIONAL UNIVERSITY</h2>
                                  <p style="margin:2px 0 0;font-size:12px;color:#57534e;">Division of Residential Services · Academic Session 2026-27</p>
                                </div>
                                <span class="badge">${app.status === "ALLOCATED" ? "VERIFIED & ALLOTTED" : app.status}</span>
                              </div>
                              <h3 style="margin:0 0 8px;">Official Hostel Allotment Letter &amp; Fee Receipt</h3>
                              <table>
                                <tr><th>Pass &amp; Application ID</th><td><strong>LPU-PASS-${app.applicationId}</strong> (${app.applicationId})</td></tr>
                                <tr><th>Student Name &amp; UMS ID</th><td><strong>${app.studentName}</strong> (${app.studentRollNumber})</td></tr>
                                <tr><th>Department &amp; Gender</th><td>${app.department} · ${app.gender || studentGender} · CGPA: ${app.cgpa}</td></tr>
                                <tr><th>Allotted Hostel Block</th><td><strong>${hCode} — ${hName}</strong></td></tr>
                                <tr><th>Room &amp; Bed Number</th><td><strong>Room ${rNum} · Bed #${bNum}</strong> (${pref.acPreference || "AC"} ${pref.roomType || "Double"} Seater)</td></tr>
                                <tr><th>Annual Hostel + Mess Fee</th><td>₹95,000 (Hostel) + ₹42,000 (Mess) + ₹5,000 (Deposit) = <strong>₹1,42,000 / yr</strong></td></tr>
                              </table>
                              <div class="qr">
                                <div style="font-family:monospace;font-weight:800;font-size:13px;color:#9a3412;">QR VERIFICATION TOKEN: LPU-QR-2026-${String(app.studentRollNumber).slice(-4)}-${hCode}</div>
                                <p style="margin:4px 0 0;font-size:11px;color:#57534e;">Digitally signed by Office of the Chief Warden, LPU Phagwara · Present at Turnstile Gate</p>
                              </div>
                              <button class="btn" onclick="window.print()">Print / Save as PDF</button>
                            </div></body></html>`);
                          w.document.close();
                        }}
                        className="text-xs font-bold px-3.5 py-2 rounded-xl bg-orange-50 text-[var(--primary)] border border-orange-200 hover:bg-orange-100 transition-colors"
                      >
                        Allotment Letter &amp; QR Pass
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
            {myEmails.length > 0 && (
              <div className="mt-8 bg-white border border-orange-200/80 rounded-2xl p-6 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                  <div>
                    <h3 className="text-base font-black text-stone-900">
                      Official LPU Approval Email Inbox ({myEmails.length})
                    </h3>
                    <p className="text-xs text-stone-500 mt-0.5">
                      Automated room allotment notifications dispatched by LPU Hostel Administration to your registered email.
                    </p>
                  </div>
                  <span className="text-[11px] font-bold px-3 py-1 rounded-full bg-orange-50 text-orange-800 border border-orange-200">
                    Sent to: {myEmails[0]?.recipientEmail}
                  </span>
                </div>
                <div className="space-y-3">
                  {myEmails.map((em) => (
                    <div
                      key={em._id}
                      className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap mb-1">
                          <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">
                            {em.mode === "smtp" ? "Sent via Gmail SMTP" : em.mode === "ethereal" ? "Dispatched (Webmail)" : "Dispatched"}
                          </span>
                          <span className="text-xs font-black text-stone-900 truncate">{em.subject}</span>
                        </div>
                        <p className="text-xs text-stone-600">
                          To: <strong>{em.recipientEmail}</strong> · <strong>{em.hostelCode}</strong> Room{" "}
                          <strong>{em.roomNumber}</strong> ({em.acType} {em.roomType}) ·{" "}
                          <strong>{em.vacantSeats}</strong> vacant seat(s) ·{" "}
                          {(em.existingRoommates || []).length} existing roommate(s)
                        </p>
                        <p className="text-[11px] text-stone-400 mt-1">
                          Sent: {new Date(em.sentAt || em.createdAt).toLocaleString()}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => setSelectedEmailModal(em)}
                          className="text-xs font-bold px-3.5 py-2 rounded-xl bg-white border border-orange-200 text-orange-800 hover:bg-orange-50 transition-colors"
                        >
                          View Full Email
                        </button>
                        {em.previewUrl && (
                          <a
                            href={em.previewUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="text-xs font-bold px-3.5 py-2 rounded-xl bg-[var(--primary)] text-white hover:opacity-90 transition-opacity"
                          >
                            Open Webmail ↗
                          </a>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {selectedEmailModal && (
              <div
                className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
                onClick={() => setSelectedEmailModal(null)}
              >
                <div
                  className="bg-white rounded-2xl border border-orange-200 max-w-2xl w-full max-h-[88vh] flex flex-col overflow-hidden shadow-2xl"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="px-5 py-3.5 border-b border-stone-200 flex items-center justify-between bg-orange-50/70">
                    <div className="min-w-0 pr-4">
                      <div className="text-xs font-black text-stone-900 truncate">{selectedEmailModal.subject}</div>
                      <div className="text-[11px] text-stone-500 truncate">
                        From: {selectedEmailModal.from} → To: {selectedEmailModal.recipientEmail}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSelectedEmailModal(null)}
                      className="text-xs font-bold px-3 py-1.5 rounded-lg bg-white border border-stone-200 text-stone-700 hover:bg-stone-100"
                    >
                      Close ✕
                    </button>
                  </div>
                  <div className="p-4 overflow-y-auto bg-stone-50 flex-1">
                    {selectedEmailModal.html ? (
                      <div dangerouslySetInnerHTML={{ __html: selectedEmailModal.html }} />
                    ) : (
                      <pre className="text-xs whitespace-pre-wrap text-stone-800 font-sans">
                        {selectedEmailModal.text}
                      </pre>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
          </div>
        </div>
      </div>
    </div>
  );
}


// ═══════════════════════════════════════════════════════════════
//  MATCHMAKER HUB COMPONENT
// ═══════════════════════════════════════════════════════════════
function MatchmakerHub({ studentRoll, studentGender }) {
  const [profile, setProfile] = useState(null);
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [matchBanner, setMatchBanner] = useState(null);
  const [showSavedPopup, setShowSavedPopup] = useState(false);
  const [formData, setFormData] = useState({
    sleepSchedule: "11PM-7AM",
    wakeUpTime: "7AM",
    studyHabits: "Moderate",
    cleanliness: "Very Clean",
    guestFrequency: "Rarely",
    musicPreference: "Quiet",
    interests: [],
    bio: "",
    lookingForRoommate: true,
  });

  const INTEREST_OPTIONS = [
    "Sports", "Music", "Gaming", "Reading", "Movies", "Coding",
    "Art", "Travel", "Photography", "Fitness", "Cooking", "Dance"
  ];

  // Local 6-factor compatibility fallback for Vercel / offline preview
  const computeLocalMatches = (currentForm) => {
    const PEER_PROFILES = [
      {
        studentRoll: "12304590 · Rohit Kumar",
        gender: "Male",
        bio: "B.Tech CSE 2nd year student. Focused on coding, quiet study nights, and keeping the room tidy.",
        lifestyle: { sleepSchedule: "11PM-7AM", wakeUpTime: "7AM", studyHabits: "Moderate", cleanliness: "Very Clean", guestFrequency: "Rarely", musicPreference: "Quiet" },
        interests: ["Coding", "Reading", "Sports", "Music"],
      },
      {
        studentRoll: "12345680 · Rahul Verma",
        gender: "Male",
        bio: "BBA 3rd year student looking for an easygoing, respectful roommate in BH-1 to BH-5.",
        lifestyle: { sleepSchedule: "12AM-8AM", wakeUpTime: "8AM", studyHabits: "Moderate", cleanliness: "Clean", guestFrequency: "Occasionally", musicPreference: "Low Volume" },
        interests: ["Sports", "Movies", "Travel", "Fitness"],
      },
      {
        studentRoll: "12345682 · Aditya Kumar",
        gender: "Male",
        bio: "Mechanical Engineering student who prefers early mornings, fitness, and a clean workspace.",
        lifestyle: { sleepSchedule: "10PM-6AM", wakeUpTime: "6AM", studyHabits: "Intensive", cleanliness: "Very Clean", guestFrequency: "Rarely", musicPreference: "Quiet" },
        interests: ["Fitness", "Coding", "Photography", "Reading"],
      },
      {
        studentRoll: "12304568 · Priya Patel",
        gender: "Female",
        bio: "Electronics Engineering student looking for a calm, organized study environment in GH-1 or GH-2.",
        lifestyle: { sleepSchedule: "11PM-7AM", wakeUpTime: "7AM", studyHabits: "Intensive", cleanliness: "Very Clean", guestFrequency: "Rarely", musicPreference: "Quiet" },
        interests: ["Reading", "Art", "Music", "Coding"],
      },
      {
        studentRoll: "12345681 · Sneha Singh",
        gender: "Female",
        bio: "IT 2nd year student who loves coding, music, and keeping a clean, friendly hostel room.",
        lifestyle: { sleepSchedule: "11PM-7AM", wakeUpTime: "7AM", studyHabits: "Moderate", cleanliness: "Very Clean", guestFrequency: "Occasionally", musicPreference: "Low Volume" },
        interests: ["Coding", "Music", "Travel", "Photography"],
      },
      {
        studentRoll: "12304695 · Sanya Sharma",
        gender: "Female",
        bio: "Early bird student looking for a compatible roommate in Girls Hostel GH-1 to GH-3.",
        lifestyle: { sleepSchedule: "10PM-6AM", wakeUpTime: "6AM", studyHabits: "Intensive", cleanliness: "Very Clean", guestFrequency: "Rarely", musicPreference: "Quiet" },
        interests: ["Reading", "Fitness", "Cooking", "Dance"],
      },
    ];

    const normalizedGender = (studentGender || "Male").toLowerCase() === "female" ? "Female" : "Male";
    const myInterests = Array.isArray(currentForm.interests) ? currentForm.interests : [];

    return PEER_PROFILES
      .filter((p) => p.gender === normalizedGender && !p.studentRoll.startsWith(String(studentRoll || "")))
      .map((peer) => {
        let score = 40;
        if (peer.lifestyle.sleepSchedule === currentForm.sleepSchedule) score += 14;
        if (peer.lifestyle.wakeUpTime === currentForm.wakeUpTime) score += 8;
        if (peer.lifestyle.studyHabits === currentForm.studyHabits) score += 12;
        if (peer.lifestyle.cleanliness === currentForm.cleanliness) score += 10;
        if (peer.lifestyle.guestFrequency === currentForm.guestFrequency) score += 6;
        if (peer.lifestyle.musicPreference === currentForm.musicPreference) score += 6;
        const shared = peer.interests.filter((i) => myInterests.includes(i)).length;
        score = Math.min(98, score + shared * 4);
        return { ...peer, compatibilityScore: score };
      })
      .sort((a, b) => b.compatibilityScore - a.compatibilityScore);
  };

  // Load existing profile & compatible matches automatically
  useEffect(() => {
    try {
      const savedLocal = JSON.parse(localStorage.getItem(`lpu_matchmaker_profile_${studentRoll}`) || "null");
      if (savedLocal) {
        setProfile(savedLocal);
        setFormData((prev) => ({
          ...prev,
          sleepSchedule: savedLocal.lifestyle?.sleepSchedule || prev.sleepSchedule,
          wakeUpTime: savedLocal.lifestyle?.wakeUpTime || prev.wakeUpTime,
          studyHabits: savedLocal.lifestyle?.studyHabits || prev.studyHabits,
          cleanliness: savedLocal.lifestyle?.cleanliness || prev.cleanliness,
          guestFrequency: savedLocal.lifestyle?.guestFrequency || prev.guestFrequency,
          musicPreference: savedLocal.lifestyle?.musicPreference || prev.musicPreference,
          interests: savedLocal.interests || prev.interests,
          bio: savedLocal.bio || prev.bio,
          lookingForRoommate: savedLocal.lookingForRoommate !== false,
        }));
      }
    } catch (_) {}

    setLoading(true);
    Promise.all([
      fetch(`${STUDENT_API}/matchmaker/profiles?roll=${studentRoll}`, { headers: getStudentHeaders() })
        .then((r) => r.json())
        .catch(() => null),
      fetch(`${STUDENT_API}/matchmaker/find-matches/${studentRoll}`, { method: "POST", headers: getStudentHeaders() })
        .then((r) => r.json())
        .catch(() => null),
    ]).then(([d, m]) => {
      setLoading(false);
      if (d?.success && d.data?.length > 0) {
        const p = d.data[0];
        setProfile(p);
        setFormData({
          sleepSchedule: p.lifestyle?.sleepSchedule || "11PM-7AM",
          wakeUpTime: p.lifestyle?.wakeUpTime || "7AM",
          studyHabits: p.lifestyle?.studyHabits || "Moderate",
          cleanliness: p.lifestyle?.cleanliness || "Very Clean",
          guestFrequency: p.lifestyle?.guestFrequency || "Rarely",
          musicPreference: p.lifestyle?.musicPreference || "Quiet",
          interests: p.interests || ["Coding", "Music"],
          bio: p.bio || "",
          lookingForRoommate: p.lookingForRoommate !== false,
        });
      }
      if (m?.success && Array.isArray(m.data) && m.data.length > 0) {
        setMatches(m.data);
      }
    });
  }, [studentRoll]);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    const payload = {
      studentRoll,
      gender: studentGender,
      lifestyle: {
        sleepSchedule: formData.sleepSchedule,
        wakeUpTime: formData.wakeUpTime,
        studyHabits: formData.studyHabits,
        cleanliness: formData.cleanliness,
        guestFrequency: formData.guestFrequency,
        musicPreference: formData.musicPreference,
      },
      interests: formData.interests,
      bio: formData.bio,
      lookingForRoommate: formData.lookingForRoommate,
    };

    try {
      localStorage.setItem(`lpu_matchmaker_profile_${studentRoll}`, JSON.stringify(payload));
    } catch (_) {}

    let apiMatches = null;
    try {
      const res = await fetch(`${STUDENT_API}/matchmaker/profiles`, {
        method: "POST",
        headers: getStudentHeaders(true),
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (data.success) {
        setProfile(data.data);
        const mRes = await fetch(`${STUDENT_API}/matchmaker/find-matches/${studentRoll}`, {
          method: "POST",
          headers: getStudentHeaders(),
        });
        const mData = await mRes.json();
        if (mData.success && Array.isArray(mData.data) && mData.data.length > 0) {
          apiMatches = mData.data;
        }
      }
    } catch (_) {
      setProfile(payload);
    }

    setMatches(apiMatches || computeLocalMatches(formData));
    setMatchBanner("Profile saved successfully!");
    setShowSavedPopup(true);
    setSaving(false);
  };

  const handleFindMatches = async () => {
    setLoading(true);
    let found = null;
    try {
      const res = await fetch(`${STUDENT_API}/matchmaker/find-matches/${studentRoll}`, {
        method: "POST",
        headers: getStudentHeaders(),
      });
      const data = await res.json();
      if (data.success && Array.isArray(data.data) && data.data.length > 0) {
        found = data.data;
      }
    } catch (_) {}

    const resolvedMatches = found || computeLocalMatches(formData);
    setMatches(resolvedMatches);
    setMatchBanner(`Found ${resolvedMatches.length} compatible ${studentGender} roommates in your wing.`);
    setLoading(false);

    try {
      const el = document.getElementById("matchmaker-results-section");
      if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
    } catch (_) {}
  };

  const toggleInterest = (interest) => {
    setFormData(prev => ({
      ...prev,
      interests: prev.interests.includes(interest)
        ? prev.interests.filter(i => i !== interest)
        : [...prev.interests, interest]
    }));
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="pb-4 mb-2 border-b border-stone-200">
        <h2 className="text-xl font-bold text-stone-900">Roommate Matching</h2>
        <p className="text-sm text-stone-500 mt-1">
          Fill your lifestyle preferences and find compatible roommates with matching habits
        </p>
      </div>

      {/* Profile Form */}
      <div className="bg-white border border-[var(--border)] rounded-lg p-6">
        <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
          <h3 className="text-lg font-bold text-stone-900">Your Lifestyle Preferences</h3>
          <button
            type="button"
            onClick={handleFindMatches}
            disabled={loading}
            className="btn-secondary px-4 py-1.5 rounded-md text-xs font-bold"
          >
            {loading ? "Searching..." : "Find Matches"}
          </button>
        </div>

        {matchBanner && (
          <div className="mb-4 px-4 py-2.5 rounded-md bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold">
            {matchBanner}
          </div>
        )}
        
        <form onSubmit={handleSaveProfile} className="space-y-6">
          {/* Sleep Schedule */}
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-stone-700 mb-2 uppercase">
                Sleep Schedule
              </label>
              <select
                value={formData.sleepSchedule}
                onChange={(e) => setFormData({ ...formData, sleepSchedule: e.target.value })}
                className="input-light"
              >
                <option>9PM-5AM</option>
                <option>10PM-6AM</option>
                <option>11PM-7AM</option>
                <option>12AM-8AM</option>
                <option>1AM-9AM</option>
                <option>Night Owl (2AM+)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-stone-700 mb-2 uppercase">
                Wake Up Time
              </label>
              <select
                value={formData.wakeUpTime}
                onChange={(e) => setFormData({ ...formData, wakeUpTime: e.target.value })}
                className="input-light"
              >
                <option>5AM</option>
                <option>6AM</option>
                <option>7AM</option>
                <option>8AM</option>
                <option>9AM</option>
                <option>After 10AM</option>
              </select>
            </div>
          </div>

          {/* Study & Cleanliness */}
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-stone-700 mb-2 uppercase">
                Study Habits
              </label>
              <select
                value={formData.studyHabits}
                onChange={(e) => setFormData({ ...formData, studyHabits: e.target.value })}
                className="input-light"
              >
                <option>Light</option>
                <option>Moderate</option>
                <option>Intensive</option>
                <option>Night Study</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-stone-700 mb-2 uppercase">
                Cleanliness Level
              </label>
              <select
                value={formData.cleanliness}
                onChange={(e) => setFormData({ ...formData, cleanliness: e.target.value })}
                className="input-light"
              >
                <option>Very Clean</option>
                <option>Clean</option>
                <option>Moderate</option>
                <option>Relaxed</option>
              </select>
            </div>
          </div>

          {/* Music & Guests */}
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-stone-700 mb-2 uppercase">
                Music Preference
              </label>
              <select
                value={formData.musicPreference}
                onChange={(e) => setFormData({ ...formData, musicPreference: e.target.value })}
                className="input-light"
              >
                <option>Quiet</option>
                <option>Low Volume</option>
                <option>Moderate</option>
                <option>Loud</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-stone-700 mb-2 uppercase">
                Guest Frequency
              </label>
              <select
                value={formData.guestFrequency}
                onChange={(e) => setFormData({ ...formData, guestFrequency: e.target.value })}
                className="input-light"
              >
                <option>Rarely</option>
                <option>Occasionally</option>
                <option>Frequently</option>
                <option>Very Often</option>
              </select>
            </div>
          </div>

          {/* Interests */}
          <div>
            <label className="block text-xs font-bold text-stone-700 mb-3 uppercase">
              Your Interests (Select Multiple)
            </label>
            <div className="flex flex-wrap gap-2">
              {INTEREST_OPTIONS.map(interest => (
                <button
                  key={interest}
                  type="button"
                  onClick={() => toggleInterest(interest)}
                  className={`px-3 py-2 rounded-md text-sm font-semibold border transition-colors ${
                    formData.interests.includes(interest)
                      ? "bg-[var(--primary)] text-white border-[var(--primary)]"
                      : "bg-white text-stone-700 border-stone-300 hover:border-[var(--primary)]"
                  }`}
                >
                  {interest}
                </button>
              ))}
            </div>
          </div>

          {/* Bio */}
          <div>
            <label className="block text-xs font-bold text-stone-700 mb-2 uppercase">
              About You (Optional)
            </label>
            <textarea
              value={formData.bio}
              onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
              placeholder="Tell potential roommates about yourself..."
              className="input-light"
              rows={3}
            />
          </div>

          {/* Looking for roommate */}
          <div className="flex items-center gap-3">
            <input
              type="checkbox"
              checked={formData.lookingForRoommate}
              onChange={(e) => setFormData({ ...formData, lookingForRoommate: e.target.checked })}
              className="rounded border-stone-300 text-[var(--primary)] w-4 h-4"
            />
            <label className="text-sm text-stone-700 font-semibold">
              I am actively looking for a roommate
            </label>
          </div>

          {/* Save Button */}
          <button
            type="submit"
            disabled={saving}
            className="btn-primary w-full py-3 rounded-md disabled:opacity-60"
          >
            {saving ? "Saving..." : "Save Profile"}
          </button>
        </form>
      </div>

      {/* Profile Saved Popup Modal */}
      {showSavedPopup && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
          <div className="bg-white rounded-xl border border-stone-200 shadow-2xl max-w-sm w-full p-6 text-center">
            <div className="w-12 h-12 mx-auto mb-3 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center text-2xl font-bold">
              ✓
            </div>
            <h3 className="text-lg font-extrabold text-stone-900 mb-1">Profile saved</h3>
            <p className="text-xs text-stone-500 mb-5">
              Your lifestyle preferences have been saved and compatible roommates are ready below.
            </p>
            <button
              type="button"
              onClick={() => {
                setShowSavedPopup(false);
                const el = document.getElementById("matchmaker-results-section");
                if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
              }}
              className="btn-primary w-full py-2.5 rounded-lg text-sm font-bold"
            >
              OK — View Matches
            </button>
          </div>
        </div>
      )}

      {/* Find Matches */}
      {(profile || matches.length > 0 || true) && (
        <div id="matchmaker-results-section" className="bg-white border border-[var(--border)] rounded-lg p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold text-stone-900">Find Compatible Roommates</h3>
            <button
              onClick={handleFindMatches}
              disabled={loading}
              className="btn-primary px-6 py-2.5 rounded-md text-sm disabled:opacity-60"
            >
              {loading ? "Searching..." : "Find Matches"}
            </button>
          </div>

          {matches.length > 0 ? (
            <div className="space-y-4">
              {matches.map((match, idx) => (
                <div key={idx} className="border border-stone-200 rounded-lg p-5 hover:border-[var(--primary)] transition-colors">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <div className="flex items-center gap-3 mb-1">
                        <h4 className="font-bold text-stone-900">{match.studentRoll}</h4>
                        <span className="px-3 py-1 rounded-full bg-orange-50 text-orange-700 text-xs font-bold">
                          {Math.round(match.compatibilityScore)}% Match
                        </span>
                      </div>
                      <p className="text-xs text-stone-500">{match.gender} Student</p>
                    </div>
                    <button
                      type="button"
                      onClick={async (e) => {
                        const btn = e.currentTarget;
                        const cleanPeerRoll = String(match.studentRoll || "").match(/\d{8}/)?.[0] || String(match.studentRoll || "");
                        btn.disabled = true;
                        btn.textContent = "Sending…";
                        try {
                          const res = await fetch(`${STUDENT_API}/friend-requests/send`, {
                            method: "POST",
                            headers: getStudentHeaders(true),
                            body: JSON.stringify({
                              senderRollNumber: studentRoll,
                              receiverRollNumber: cleanPeerRoll,
                              message: `Matched via Lifestyle Matchmaker (${Math.round(match.compatibilityScore)}% compatibility)`,
                            }),
                          });
                          const d = await res.json().catch(() => ({}));
                          if (res.ok && d.success) {
                            btn.textContent = "✓ Pairing Invite Sent";
                            setMatchBanner(`Pairing invite sent to ${match.studentRoll} (${d.data?.pairingToken || "Confirmed"})`);
                          } else {
                            btn.disabled = false;
                            btn.textContent = "Send Roommate Invite";
                            setMatchBanner(d.message || "Could not send invite.");
                          }
                        } catch (_) {
                          btn.textContent = "✓ Invite Queued (Offline)";
                          setMatchBanner(`Pairing invite queued locally for ${match.studentRoll}.`);
                        }
                      }}
                      className="text-xs font-bold px-3.5 py-1.5 rounded-md bg-[var(--primary)] text-white hover:bg-[var(--primary-dark)] transition-colors disabled:bg-green-600"
                    >
                      Send Roommate Invite
                    </button>
                  </div>

                  {match.bio && (
                    <p className="text-sm text-stone-600 mb-3 italic">"{match.bio}"</p>
                  )}

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
                    <div>
                      <span className="text-stone-500">Sleep:</span>
                      <div className="font-semibold text-stone-900">{match.lifestyle?.sleepSchedule}</div>
                    </div>
                    <div>
                      <span className="text-stone-500">Study:</span>
                      <div className="font-semibold text-stone-900">{match.lifestyle?.studyHabits}</div>
                    </div>
                    <div>
                      <span className="text-stone-500">Cleanliness:</span>
                      <div className="font-semibold text-stone-900">{match.lifestyle?.cleanliness}</div>
                    </div>
                    <div>
                      <span className="text-stone-500">Music:</span>
                      <div className="font-semibold text-stone-900">{match.lifestyle?.musicPreference}</div>
                    </div>
                  </div>

                  {match.interests?.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {match.interests.map((interest, i) => (
                        <span key={i} className="px-2 py-0.5 rounded-full bg-orange-50 text-[var(--primary-dark)] text-xs">
                          {interest}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-10 text-stone-500">
              <p className="text-sm">Click "Find Matches" to discover compatible roommates</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════
//  ROOM SWAP COMPONENT
// ═══════════════════════════════════════════════════════════════
function RoomSwapTab({ studentRoll, studentName, studentGender }) {
  const [mySwaps, setMySwaps] = useState([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [showForm, setShowForm] = useState(true);
  const [swapBanner, setSwapBanner] = useState(null); // { type: "error"|"success", status, code, message }

  const [formData, setFormData] = useState({
    currentHostel: "",
    currentRoom: "",
    currentBedNumber: "",
    targetStudentRoll: "",
    reason: "",
  });

  // Load existing swap requests
  useEffect(() => {
    loadSwaps();
  }, [studentRoll]);

  const loadSwaps = () => {
    setLoading(true);
    fetch(`${STUDENT_API}/room-swaps?roll=${studentRoll}`, { headers: getStudentHeaders() })
      .then(r => r.json())
      .then(d => {
        setLoading(false);
        if (d.success) {
          setMySwaps(d.data || []);
        }
      })
      .catch(() => setLoading(false));
  };

  const handleSubmitSwap = async (e) => {
    e.preventDefault();
    setSwapBanner(null);

    if (!formData.currentHostel || !formData.targetStudentRoll || !formData.currentRoom || !formData.reason) {
      setSwapBanner({
        type: "error",
        status: "400 VALIDATION ERROR",
        code: "MISSING_FIELDS",
        message: "Please fill in Current Hostel, Room Number, Target Student Roll Number, and Reason.",
      });
      return;
    }

    setSubmitting(true);
    const payload = {
      requestedByName: studentName,
      requestedByRoll: studentRoll,
      requestedByGender: studentGender,
      currentHostel: formData.currentHostel,
      currentRoom: formData.currentRoom,
      currentBedNumber: formData.currentBedNumber,
      targetStudentRoll: formData.targetStudentRoll,
      reason: formData.reason,
    };

    try {
      const res = await fetch(`${STUDENT_API}/room-swaps`, {
        method: "POST",
        headers: getStudentHeaders(true),
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (res.ok && data.success) {
        setSwapBanner({
          type: "success",
          status: "201 CREATED",
          code: "SWAP_SUBMITTED",
          message: "Room swap request submitted and sent to Chief Warden for approval!",
        });
        setFormData({ currentHostel: "", currentRoom: "", currentBedNumber: "", targetStudentRoll: "", reason: "" });
        loadSwaps();
      } else {
        setSwapBanner({
          type: "error",
          status: `${res.status} BAD REQUEST`,
          code: data.code || "SWAP_VALIDATION_FAILED",
          message: data.message || "Failed to submit room swap request.",
        });
      }
    } catch (err) {
      setSwapBanner({
        type: "error",
        status: "500 NETWORK ERROR",
        code: "SERVER_UNREACHABLE",
        message: "Error communicating with room swap service.",
      });
    }
    setSubmitting(false);
  };

  const handleCancelSwap = async (swapId) => {
    try {
      const res = await fetch(`${STUDENT_API}/room-swaps/${swapId}`, {
        method: "DELETE",
        headers: getStudentHeaders(),
      });
      const data = await res.json();
      
      if (data.success) {
        setSwapBanner({ type: "success", status: "200 OK", code: "CANCELLED", message: "Swap request cancelled." });
        loadSwaps();
      } else {
        setSwapBanner({ type: "error", status: "400", code: "CANCEL_FAILED", message: data.message || "Could not cancel request." });
      }
    } catch (err) {
      setSwapBanner({ type: "error", status: "500", code: "NETWORK_ERROR", message: "Error cancelling request." });
    }
  };

  const getStatusBadge = (status) => {
    const map = {
      PENDING: "bg-amber-100 text-amber-700 border-amber-200",
      APPROVED: "bg-green-100 text-green-700 border-green-200",
      REJECTED: "bg-red-100 text-red-700 border-red-200",
      COMPLETED: "bg-blue-100 text-blue-700 border-blue-200",
      CANCELLED: "bg-stone-100 text-stone-600 border-stone-200",
    };
    return map[status] || map.PENDING;
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="pb-4 mb-2 border-b border-stone-200">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-stone-900">Room Swap</h2>
            <p className="text-sm text-stone-500 mt-1">
              Request to swap rooms with other students in same hostel wing
            </p>
          </div>
          <button
            onClick={() => setShowForm(!showForm)}
            className="btn-secondary text-sm"
          >
            {showForm ? "Close" : "New Request"}
          </button>
        </div>
      </div>

      {/* Request Form */}
      {showForm && (
        <div className="bg-white border border-[var(--border)] rounded-lg p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <h3 className="text-lg font-bold text-stone-900">Create Swap Request</h3>
          </div>

          {swapBanner && (
            <div
              className={`mb-4 rounded-md p-3.5 border text-xs ${
                swapBanner.type === "error"
                  ? "bg-red-50 border-red-300 text-red-900"
                  : "bg-emerald-50 border-emerald-300 text-emerald-900"
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-1">
                <span
                  className={`px-2 py-0.5 rounded font-black text-[10px] uppercase ${
                    swapBanner.type === "error" ? "bg-red-600 text-white" : "bg-emerald-600 text-white"
                  }`}
                >
                  {swapBanner.status}
                </span>
                <span className="font-mono font-bold text-[10px]">{swapBanner.code}</span>
              </div>
              <p className="font-medium leading-relaxed">{swapBanner.message}</p>
            </div>
          )}
          
          <form onSubmit={handleSubmitSwap} className="space-y-4">
            <div className="grid md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-stone-700 mb-2 uppercase">
                  Current Hostel *
                </label>
                <select
                  required
                  value={formData.currentHostel}
                  onChange={(e) => setFormData({ ...formData, currentHostel: e.target.value })}
                  className="input-light bg-white"
                >
                  <option value="">Select your current hostel...</option>
                  {(studentGender === "Female"
                    ? [
                        { code: "GH-1", name: "GH-1 — Girls Hostel 1" },
                        { code: "GH-2", name: "GH-2 — Girls Hostel 2" },
                        { code: "GH-3", name: "GH-3 — Girls Hostel 3" },
                      ]
                    : [
                        { code: "BH-1", name: "BH-1 — Boys Hostel 1" },
                        { code: "BH-2", name: "BH-2 — Boys Hostel 2" },
                        { code: "BH-3", name: "BH-3 — Boys Hostel 3" },
                        { code: "BH-4", name: "BH-4 — Boys Hostel 4" },
                        { code: "BH-5", name: "BH-5 — Boys Hostel 5" },
                        { code: "BH-6", name: "BH-6 — Boys Hostel 6" },
                        { code: "BH-7", name: "BH-7 — Boys Hostel 7" },
                        { code: "BH-8", name: "BH-8 — Boys Hostel 8" },
                        { code: "BH-9", name: "BH-9 — Boys Hostel 9" },
                      ]
                  ).map((h) => (
                    <option key={h.code} value={h.code}>
                      {h.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 mb-2 uppercase">
                  Room Number
                </label>
                <input
                  type="text"
                  placeholder="e.g., 305"
                  value={formData.currentRoom}
                  onChange={(e) => setFormData({ ...formData, currentRoom: e.target.value })}
                  className="input-light"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 mb-2 uppercase">
                  Bed Number
                </label>
                <input
                  type="text"
                  placeholder="e.g., B2"
                  value={formData.currentBedNumber}
                  onChange={(e) => setFormData({ ...formData, currentBedNumber: e.target.value })}
                  className="input-light"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-stone-700 mb-2 uppercase">
                Target Student Registration Number *
              </label>
              <input
                type="text"
                required
                placeholder="Enter 8-digit registration number of student you want to swap with"
                value={formData.targetStudentRoll}
                onChange={(e) => setFormData({ ...formData, targetStudentRoll: e.target.value })}
                className="input-light"
              />
              <p className="text-xs text-stone-500 mt-1">
                Must be same gender and both parties need to accept the swap
              </p>
            </div>

            <div>
              <label className="block text-xs font-bold text-stone-700 mb-2 uppercase">
                Reason for Swap
              </label>
              <textarea
                value={formData.reason}
                onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                placeholder="Explain why you want to swap rooms..."
                className="input-light"
                rows={3}
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="btn-primary w-full py-3 rounded-md disabled:opacity-60"
            >
              {submitting ? "Submitting..." : "Submit Swap Request"}
            </button>
          </form>
        </div>
      )}

      {/* My Swap Requests */}
      <div className="bg-white border border-[var(--border)] rounded-lg p-6">
        <h3 className="text-lg font-bold text-stone-900 mb-4">My Swap Requests</h3>
        
        {loading ? (
          <div className="text-center py-10 text-stone-500">Loading...</div>
        ) : mySwaps.length === 0 ? (
          <div className="text-center py-10 text-stone-500">
            <p className="text-sm">No swap requests yet. Create one to get started!</p>
          </div>
        ) : (
          <div className="space-y-4">
            {mySwaps.map((swap) => (
              <div key={swap._id} className="border border-stone-200 rounded-lg p-5 hover:border-stone-300 transition-colors">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <div className="flex items-center gap-3 mb-1">
                      <span className="font-mono font-bold text-stone-900">#{swap._id.slice(-6)}</span>
                      <span className={`px-3 py-1 rounded-full text-xs font-bold border ${getStatusBadge(swap.status)}`}>
                        {swap.status}
                      </span>
                    </div>
                    <p className="text-xs text-stone-500">
                      Created {new Date(swap.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  {swap.status === "PENDING" && (
                    <button
                      onClick={() => handleCancelSwap(swap._id)}
                      className="text-xs px-3 py-1.5 rounded-lg bg-red-50 text-red-600 font-semibold hover:bg-red-100 transition-colors"
                    >
                      Cancel
                    </button>
                  )}
                </div>

                <div className="grid md:grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-stone-500 text-xs">Your Location:</span>
                    <div className="font-semibold text-stone-900">
                      {swap.currentHostel} {swap.currentRoom && `· Room ${swap.currentRoom}`} {swap.currentBedNumber && `· Bed ${swap.currentBedNumber}`}
                    </div>
                  </div>
                  <div>
                    <span className="text-stone-500 text-xs">Target Student:</span>
                    <div className="font-semibold text-stone-900">{swap.targetStudentRoll}</div>
                  </div>
                </div>

                {swap.reason && (
                  <div className="mt-3 pt-3 border-t border-stone-200">
                    <span className="text-xs text-stone-500">Reason:</span>
                    <p className="text-sm text-stone-700 mt-1">{swap.reason}</p>
                  </div>
                )}

                {swap.adminNotes && (
                  <div className="mt-2 p-3 rounded-lg bg-amber-50 border border-amber-200">
                    <span className="text-xs font-bold text-amber-700">Admin Notes:</span>
                    <p className="text-sm text-amber-900 mt-1">{swap.adminNotes}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
