"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import LpuLogo from "../../components/LpuLogo";
import HostelAiBot from "../../components/HostelAiBot";
import StudentServicesTab from "../../components/StudentServicesTab";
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
  const [prefetchedPayments, setPrefetchedPayments] = useState(null);
  const [prefetchedMess, setPrefetchedMess] = useState(null);
  const [prefetchedSwaps, setPrefetchedSwaps] = useState(null);
  const [prefetchedServices, setPrefetchedServices] = useState(null);

  useEffect(() => {
    const auth = localStorage.getItem("lpu_student_authenticated");
    const token = localStorage.getItem("lpu_student_token");
    if (!auth || !token) {
      localStorage.removeItem("lpu_student_authenticated");
      localStorage.removeItem("lpu_student_token");
      window.location.href = "/student/login";
      return;
    }

    const sendHeartbeat = () => {
      const currentToken = localStorage.getItem("lpu_student_token");
      if (!currentToken) return;
      fetch(`${STUDENT_API}/auth/heartbeat`, {
        method: "POST",
        headers: { Authorization: `Bearer ${currentToken}` },
      })
        .then((res) => {
          if (res.status === 401) {
            localStorage.removeItem("lpu_student_authenticated");
            localStorage.removeItem("lpu_student_token");
            window.location.href = "/student/login";
          }
        })
        .catch(() => {});
    };

    sendHeartbeat();
    const hbInterval = setInterval(sendHeartbeat, 25000);
    return () => clearInterval(hbInterval);
  }, []);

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

  const [waitlistForm, setWaitlistForm] = useState({ hostelCode: "", roomType: "Double", reason: "" });
  const [waitlistSubmitted, setWaitlistSubmitted] = useState(false);

  const [showTour, setShowTour] = useState(false);
  const [tourStep, setTourStep] = useState(0);
  const [showFeedback, setShowFeedback] = useState(false);
  const [rating, setRating] = useState(5);
  const [feedbackText, setFeedbackText] = useState("");
  const [feedbackSaved, setFeedbackSaved] = useState(false);
  const [listeningRemarks, setListeningRemarks] = useState(false);
  const [hostelQuery, setHostelQuery] = useState("");
  const [showHostelSuggest, setShowHostelSuggest] = useState(false);

  const [bookingStep, setBookingStep] = useState(2);
  const [rankedChoices, setRankedChoices] = useState(["", ""]);
  const [preferredRoommate, setPreferredRoommate] = useState("");
  const [preferredFloor, setPreferredFloor] = useState("Any");
  const [quietStudy, setQuietStudy] = useState(false);
  const [hostelInventory, setHostelInventory] = useState({ loading: false, rooms: [], lastUpdated: null });
  const [detailHostel, setDetailHostel] = useState(null);
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [draftStatus, setDraftStatus] = useState("");
  const [uploadedDocs, setUploadedDocs] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [unreadNotifs, setUnreadNotifs] = useState(0);
  const [showNotifMenu, setShowNotifMenu] = useState(false);

  useEffect(() => {
    document.documentElement.classList.remove("dark-theme");
    localStorage.removeItem("lpu_theme");
    if (!localStorage.getItem("lpu_tour_done")) {
      setShowTour(true);
    }
    try {
      const savedDraft = JSON.parse(localStorage.getItem("lpu_booking_draft") || "null");
      if (savedDraft) {
        if (savedDraft.specialAccommodations) {
          setBookingForm((prev) => ({ ...prev, specialAccommodations: savedDraft.specialAccommodations }));
        }
        if (savedDraft.rankedChoices) setRankedChoices(savedDraft.rankedChoices);
        if (savedDraft.preferredFloor) setPreferredFloor(savedDraft.preferredFloor);
        if (savedDraft.preferredRoommate) setPreferredRoommate(savedDraft.preferredRoommate);
        if (typeof savedDraft.quietStudy === "boolean") setQuietStudy(savedDraft.quietStudy);
      }
    } catch (_) {}
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(
        "lpu_booking_draft",
        JSON.stringify({
          hostelCode: selectedHostel?.code || "",
          categoryId: selectedCategory?.id || "",
          rankedChoices,
          preferredFloor,
          preferredRoommate,
          quietStudy,
          specialAccommodations: bookingForm.specialAccommodations,
          savedAt: new Date().toISOString(),
        })
      );
    } catch (_) {}
  }, [selectedHostel, selectedCategory, rankedChoices, preferredFloor, preferredRoommate, quietStudy, bookingForm.specialAccommodations]);

  const fetchHostelInventory = async (hostel) => {
    if (!hostel?._id) return;
    setHostelInventory((prev) => ({ ...prev, loading: true }));
    try {
      const res = await fetch(`${STUDENT_API}/rooms?hostelId=${hostel._id}`);
      const data = await res.json();
      if (data.success && Array.isArray(data.data)) {
        setHostelInventory({ loading: false, rooms: data.data, lastUpdated: new Date() });
        return;
      }
    } catch (_) {}
    setHostelInventory({ loading: false, rooms: [], lastUpdated: new Date() });
  };

  useEffect(() => {
    if (!selectedHostel?._id) return;
    fetchHostelInventory(selectedHostel);
    const timer = setInterval(() => fetchHostelInventory(selectedHostel), 30000);
    return () => clearInterval(timer);
  }, [selectedHostel?._id]);

  const startVoiceRemarks = () => {
    if (typeof window === "undefined") return;
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) return;
    const rec = new SR();
    rec.lang = "en-IN";
    rec.onresult = (e) => {
      const t = e.results?.[0]?.[0]?.transcript || "";
      if (t) setBookingForm((prev) => ({ ...prev, specialAccommodations: (prev.specialAccommodations ? prev.specialAccommodations + " " : "") + t }));
    };
    rec.onend = () => setListeningRemarks(false);
    rec.onerror = () => setListeningRemarks(false);
    setListeningRemarks(true);
    rec.start();
  };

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
            const mine = (d.data || []).filter(
              (a) => String(a.studentRollNumber) === String(currentRoll)
            );
            setMyApplications(mine);
          }
        })
        .catch(() => {});
      fetch(`${STUDENT_API}/notifications/my`, { headers: getStudentHeaders() })
        .then((r) => r.json())
        .then((d) => {
          if (!c && d.success) {
            setNotifications(d.data || []);
            setUnreadNotifs(d.unreadCount || 0);
          }
        })
        .catch(() => {});
    };

    loadStudentPortalData();
    const prefGender = localStorage.getItem("lpu_student_gender") || "Male";
    Promise.all([
      fetch(`${STUDENT_API}/payments/my`, { headers: getStudentHeaders() }).then((r) => r.json()).catch(() => null),
      fetch(`${STUDENT_API}/payments/razorpay/config`, { headers: getStudentHeaders() }).then((r) => r.json()).catch(() => null),
      fetch(`${STUDENT_API}/mess/plans?gender=${encodeURIComponent(prefGender)}`).then((r) => r.json()).catch(() => null),
      fetch(`${STUDENT_API}/mess/my`, { headers: getStudentHeaders() }).then((r) => r.json()).catch(() => null),
      fetch(`${STUDENT_API}/room-swaps?roll=${encodeURIComponent(currentRoll)}`, { headers: getStudentHeaders() }).then((r) => r.json()).catch(() => null),
      fetch(`${STUDENT_API}/operations`, { headers: getStudentHeaders() }).then((r) => r.json()).catch(() => null),
      fetch(`${STUDENT_API}/complaints`, { headers: getStudentHeaders() }).then((r) => r.json()).catch(() => null),
      fetch(`${STUDENT_API}/operations/directory`).then((r) => r.json()).catch(() => null),
      fetch(`${STUDENT_API}/allocations/roommates/${encodeURIComponent(currentRoll)}`, { headers: getStudentHeaders() }).then((r) => r.json()).catch(() => null),
    ]).then(([payRes, cfgRes, mpRes, mmRes, swRes, opRes, cmpRes, dirRes, rmRes]) => {
      if (c) return;
      if (payRes?.success) {
        setPrefetchedPayments({
          payments: payRes.data?.payments || [],
          pendingDues: payRes.data?.pendingDues || [],
          razorpayReady: cfgRes?.success ? Boolean(cfgRes.configured) : null,
        });
      }
      if (mpRes?.success || mmRes?.success) {
        setPrefetchedMess({
          plans: mpRes?.data || [],
          hostels: mpRes?.hostels || [],
          mySub: mmRes?.success ? (mmRes.data || null) : null,
        });
      }
      if (swRes?.success) {
        setPrefetchedSwaps(swRes.data || []);
      }
      if (opRes?.success || cmpRes?.success || dirRes?.success || rmRes?.success) {
        setPrefetchedServices({
          operations: opRes?.success ? (opRes.data || []) : [],
          complaints: cmpRes?.success ? (cmpRes.data || []) : [],
          directory: dirRes?.success && dirRes.data ? dirRes.data : { notices: [], rules: [], emergencyContacts: [] },
          roommates: rmRes?.success && Array.isArray(rmRes.data?.roommates) ? rmRes.data.roommates : [],
        });
      }
    }).catch(() => {});
    const poll = setInterval(loadStudentPortalData, 30000);
    return () => {
      c = true;
      clearInterval(poll);
    };
  }, []);

  const recommendedHostels = allHostels.filter((h) => h.genderAllowed === studentGender);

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

    if (hostelInventory.rooms.length > 0) {
      const targetAc = selectedCategory.ac ? "AC" : "Non-AC";
      const matchingAvailable = hostelInventory.rooms.filter(
        (r) => r.roomType === selectedCategory.type && r.acType === targetAc && (r.availableBeds || 0) > 0
      );
      if (matchingAvailable.length === 0) {
        setBookingError({
          status: "409 SOLD OUT",
          code: "NO_ROOMS_AVAILABLE",
          title: "Selected Room Category Sold Out",
          message: `No vacant ${targetAc} ${selectedCategory.type} beds are currently available in ${selectedHostel.code}. Please choose another room category or hostel.`,
        });
        return;
      }
    }

    setSubmitting(true);
    setShowReviewModal(false);
    try {
      if (bookingForm.studentEmail?.trim()) {
        localStorage.setItem("lpu_student_email", bookingForm.studentEmail.trim());
      }
    } catch (_) {}

    const prefNotes = [
      bookingForm.specialAccommodations?.trim(),
      preferredFloor !== "Any" ? `Preferred Floor: ${preferredFloor}` : "",
      quietStudy ? "Quiet study environment requested" : "",
      preferredRoommate.trim() ? `Preferred Roommate Roll: ${preferredRoommate.trim()}` : "",
    ].filter(Boolean).join(" | ");

    const rankedPrefs = [
      {
        hostelId: selectedHostel._id,
        hostelCode: selectedHostel.code,
        hostelName: selectedHostel.name,
        roomType: selectedCategory.type,
        acPreference: selectedCategory.ac ? "AC" : "Non-AC",
        priority: 1,
      },
    ];
    rankedChoices.forEach((code, idx) => {
      if (code && code !== selectedHostel.code) {
        const hObj = allHostels.find((x) => x.code === code);
        if (hObj) {
          rankedPrefs.push({
            hostelId: hObj._id,
            hostelCode: hObj.code,
            hostelName: hObj.name,
            roomType: selectedCategory.type,
            acPreference: selectedCategory.ac ? "AC" : "Non-AC",
            priority: idx + 2,
          });
        }
      }
    });

    const payload = {
      studentName: bookingForm.studentName,
      studentRollNumber: cleanRoll,
      studentEmail: bookingForm.studentEmail,
      department: bookingForm.department,
      year: Number(bookingForm.year),
      gender: studentGender,
      cgpa: numericCgpa,
      specialAccommodations: prefNotes,
      bookingMode,
      friendRollNumbers: bookingMode === "group" ? bookingForm.friendRollNumbers.filter(Boolean) : [],
      preferences: rankedPrefs,
      documents: uploadedDocs,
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
    <div className="min-h-screen bg-[#FBF8F3] text-slate-900">
      <nav className="sticky top-0 z-40 bg-[#FFFDF9]/95 backdrop-blur-md border-b border-[#E5DFD3] shadow-[0_1px_6px_rgba(15,23,42,0.05)] px-4 sm:px-6 h-16 py-2.5 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <LpuLogo size={36} showText={true} subtitle="Residential Booking · 2026-27" />
        </Link>
        <div className="flex items-center gap-2">
          <div className="hidden md:flex items-center gap-1.5 px-3 py-1 rounded-full bg-orange-50 border border-orange-200 text-xs text-[var(--primary-dark)] font-bold">
            <span>{studentGender === "Female" ? "Female · GH Wing" : "Male · BH Wing"}</span>
          </div>
          <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-green-50 border border-green-200 text-xs text-green-700 font-semibold">
            <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse inline-block" />
            {bookingForm.studentRollNumber}
          </div>
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowNotifMenu((v) => !v)}
              className="relative inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-lg border border-[#E5DFD3] bg-[#FFFDF9] text-slate-800 hover:border-orange-300 transition-colors"
            >
              <span>🔔</span>
              <span className="hidden sm:inline">Alerts</span>
              {unreadNotifs > 0 && (
                <span className="px-1.5 py-0.5 text-[10px] font-black rounded-full bg-[var(--primary)] text-white">
                  {unreadNotifs}
                </span>
              )}
            </button>
            {showNotifMenu && (
              <div className="absolute right-0 mt-2 w-80 rounded-2xl border border-[#E5DFD3] bg-[#FFFDF9] shadow-xl p-3 z-50">
                <div className="flex items-center justify-between pb-2 mb-2 border-b border-[#E5DFD3]">
                  <span className="text-xs font-extrabold text-slate-900">Notifications</span>
                  <button
                    type="button"
                    onClick={async () => {
                      await fetch(`${STUDENT_API}/notifications/my/read-all`, {
                        method: "PATCH",
                        headers: getStudentHeaders(),
                      }).catch(() => {});
                      setUnreadNotifs(0);
                      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
                    }}
                    className="text-[11px] font-bold text-[var(--primary)] hover:underline"
                  >
                    Mark all read
                  </button>
                </div>
                <div className="max-h-64 overflow-y-auto space-y-2">
                  {notifications.length === 0 ? (
                    <p className="text-xs text-slate-500 py-4 text-center">No notifications yet.</p>
                  ) : (
                    notifications.slice(0, 12).map((n) => (
                      <div
                        key={n._id}
                        className={`rounded-xl p-2.5 border text-xs ${
                          n.isRead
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
          <button
            type="button"
            onClick={() => { setTourStep(0); setShowTour(true); }}
            className="hidden sm:inline-flex text-xs font-semibold px-3 py-1.5 rounded-lg border border-orange-200 bg-orange-50 text-orange-800 hover:bg-orange-100 transition-colors"
          >
            Tour
          </button>
          <button
            type="button"
            onClick={() => setShowFeedback(true)}
            className="hidden sm:inline-flex text-xs font-semibold px-3 py-1.5 rounded-lg border border-[#E5DFD3] bg-[#FBF8F3] text-slate-700 hover:border-orange-300 transition-colors"
          >
            Rate Us
          </button>
          <Link
            href="/"
            className="text-xs font-semibold px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-stone-700 hover:bg-slate-50 transition-colors"
          >
            Home
          </Link>
          <button
            type="button"
            onClick={async () => {
              try {
                await fetch(`${STUDENT_API}/auth/logout`, {
                  method: "POST",
                  headers: getStudentHeaders(),
                  keepalive: true,
                });
              } catch (_) {}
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
                { id: "payments",        label: "Fee & Payments",               count: null,                   icon: "M20 4H4c-1.11 0-1.99.89-1.99 2L2 18c0 1.11.89 2 2 2h16c1.11 0 2-.89 2-2V6c0-1.11-.89-2-2-2zm0 14H4v-6h16v6zm0-10H4V6h16v2z" },
                { id: "mess",            label: "Mess Selection",               count: null,                   icon: "M11 9H9V2H7v7H5V2H3v7c0 2.12 1.66 3.84 3.75 3.97V22h2.5v-9.03C11.34 12.84 13 11.12 13 9V2h-2v7zm5-3v8h2.5v8H21V2c-2.76 0-5 2.24-5 4z" },
                { id: "services",        label: "Hostel Services & Desk",       count: null,                   icon: "M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" },
                { id: "tour",            label: "Hostel Tour",                  count: null,                   icon: "M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z" },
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

        <div className="flex-1 min-w-0">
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
                    {(() => {
                      const hr = new Date().getHours();
                      const greet = hr < 12 ? "Good morning" : hr < 17 ? "Good afternoon" : "Good evening";
                      return `${greet}, ${bookingForm.studentName} · Verified ${studentGender} Student`;
                    })()}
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

              <div className="mt-4 pt-3.5 border-t border-orange-100 flex flex-wrap items-center gap-1.5">
                {(() => {
                  const hasPendingApp = myApplications.some((a) => ["SUBMITTED", "UNDER_REVIEW"].includes(a.status));
                  const hasAllottedApp = myApplications.some((a) => a.status === "ALLOCATED");
                  const hasRoomSelected = !!(selectedHostel && selectedCategory) || myApplications.some((a) => a.status !== "CANCELLED");
                  const statusBadges = [
                    { label: "Verified UMS", earned: true },
                    { label: "Room Selected", earned: hasRoomSelected },
                    { label: "Application Pending", earned: hasPendingApp },
                  ];
                  if (hasAllottedApp) {
                    statusBadges.push({ label: "Room Allotted", earned: true });
                  }
                  return statusBadges.map((b) => (
                    <span
                      key={b.label}
                      className={`text-[10px] font-bold px-2.5 py-1 rounded-full border ${
                        b.earned
                          ? "bg-emerald-50 border-emerald-200 text-emerald-700"
                          : "bg-stone-100 border-stone-200 text-stone-400"
                      }`}
                    >
                      {b.earned ? "✓ " : "○ "}
                      {b.label}
                    </span>
                  ));
                })()}
              </div>
            </div>
          </div>
        </div>

        <div className="flex lg:hidden border-b border-orange-200/80 mb-6 bg-orange-50/70 rounded-xl overflow-x-auto p-1 gap-1">
          {[
            { id: "book", label: "Individual Booking" },
            { id: "group", label: "Group Booking (With Friends)" },
            { id: "matchmaker", label: "Matchmaker" },
            { id: "room-swap", label: "Room Swap" },
            { id: "waitlist", label: "Wait List" },
            { id: "my-applications", label: `My Applications (${myApplications.length})` },
            { id: "payments", label: "Fee & Payments" },
            { id: "mess", label: "Mess Selection" },
            { id: "services", label: "Hostel Services" },
            { id: "tour", label: "Hostel Tour" },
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

        {(activeTab === "book" || activeTab === "group") && !confirmation && (() => {
          const isGroup = activeTab === "group";
          const validFriendsCount = bookingForm.friendRollNumbers.filter((rn) => /^\d{8}$/.test(rn.trim())).length;
          return (
          <div className={isGroup ? "space-y-6" : ""}>
            {isGroup ? (
              <div className="rounded-2xl bg-gradient-to-r from-[#FFF9F0] via-[#FFFDF9] to-[#F8F0E4] text-slate-900 p-6 shadow-sm border border-[#EADBC5]">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-5">
                  <div>
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-orange-500/15 text-[#C2410C] border border-orange-400/35 mb-2">
                      Tier-1 Priority Group Allocation · {studentGender === "Female" ? "Girls Wing (GH-1 to GH-3)" : "Boys Wing (BH-1 to BH-9)"}
                    </span>
                    <h2 className="text-xl sm:text-2xl font-black tracking-tight text-slate-900">
                      Group Hostel Booking (With Friends)
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-700 mt-1 max-w-2xl leading-relaxed">
                      Apply together with up to 3 friends from the same residential wing to be allotted beds inside the same room. Follow the four guided steps below to link your friends&apos; LPU Registration Numbers.
                    </p>
                  </div>
                  <div className="bg-[#FFFDF9] border border-[#D8C3A5] rounded-xl px-4 py-3 text-xs shrink-0 shadow-xs">
                    <div className="text-slate-500 font-semibold uppercase tracking-wider text-[10px]">Group Readiness</div>
                    <div className="text-lg font-black text-slate-900 mt-0.5">{validFriendsCount + 1} Member{validFriendsCount > 0 ? "s" : ""}</div>
                    <div className="text-[11px] font-bold text-emerald-700">You + {validFriendsCount} verified friend{validFriendsCount === 1 ? "" : "s"}</div>
                  </div>
                </div>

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
                          ? "bg-emerald-50/90 border-emerald-400 text-slate-900"
                          : "bg-[#FFFDF9]/85 border-[#DFCBB0] text-slate-800"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-extrabold tracking-widest text-[#EA580C]">STEP {st.num}</span>
                        {st.done && <span className="text-[10px] font-bold text-emerald-700">✓ Ready</span>}
                      </div>
                      <div className="text-xs font-bold text-slate-900 mt-0.5">{st.title}</div>
                      <div className="text-[11px] text-slate-600 truncate">{st.sub}</div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="bg-orange-50 border border-orange-200 rounded-xl px-4 py-3 mb-5 text-xs text-stone-600 leading-relaxed">
                <strong className="text-[var(--primary-dark)]">Terms &amp; Conditions:</strong> The hostel room/facility is allocated based on CGPA merit and gender wing eligibility ({studentGender === "Female" ? "GH blocks for Girls" : "BH blocks for Boys"}).
              </div>
            )}

            <div className={isGroup ? "bg-white border border-slate-200 rounded-2xl p-6 shadow-xs" : "mb-6"}>
              {isGroup ? (
                <div className="flex items-start gap-3 mb-4 pb-3 border-b border-slate-100">
                  <span className="w-8 h-8 rounded-lg bg-[var(--primary)] text-white font-black text-xs flex items-center justify-center shrink-0">01</span>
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
                    className={`text-left rounded-xl border-2 transition-all overflow-hidden bg-[#FFFDF9] ${
                      selectedCategory?.id === cat.id
                        ? "border-emerald-600 ring-4 ring-emerald-200/80 bg-emerald-50/40 shadow-lg scale-[1.01]"
                        : "border-[#E5DFD3] hover:border-orange-300 hover:shadow-md"
                    }`}
                  >
                    <div className="relative h-32 w-full overflow-hidden">
                      <img
                        src={cat.image}
                        alt={cat.label}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-transparent" />
                      {selectedCategory?.id === cat.id && (
                        <span className="absolute top-2.5 left-2.5 text-[10px] px-2.5 py-0.5 rounded-md font-extrabold bg-emerald-600 text-white shadow-sm">
                          ✓ SELECTED
                        </span>
                      )}
                      <span
                        className={`absolute top-2.5 right-2.5 text-[10px] px-2.5 py-0.5 rounded-full font-bold shadow-xs ${
                          cat.ac
                            ? "bg-[var(--primary)] text-white"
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
                          <span className="text-xs font-bold text-emerald-700">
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

            <div className={isGroup ? "bg-white border border-slate-200 rounded-2xl p-6 shadow-xs" : "mb-6"}>
              {isGroup ? (
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 mb-4 pb-3 border-b border-slate-100">
                  <div className="flex items-start gap-3">
                    <span className="w-8 h-8 rounded-lg bg-[var(--primary)] text-white font-black text-xs flex items-center justify-center shrink-0">02</span>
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

              <div className={`${isGroup ? "bg-slate-50 border-slate-200" : "bg-white border-stone-200"} border rounded-xl p-4 mb-4 text-xs text-stone-600`}>
                <div className="font-semibold text-slate-800 mb-1">Alternate Hostel Block Allocation Consent</div>
                In case our preferred seater configuration is not available in our preferred hostel, I give my consent to book the same seater configuration together in any other recommended {studentGender === "Female" ? "GH" : "BH"} hostel.
                <div className="flex gap-3 mt-3">
                  <button
                    type="button"
                    onClick={() => setConsentGiven(false)}
                    className={`px-4 py-1.5 rounded-lg border text-xs font-semibold transition-colors ${
                      !consentGiven
                        ? "border-emerald-600 bg-emerald-50 text-emerald-700"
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
                        ? "border-emerald-600 bg-emerald-50 text-emerald-700"
                        : "border-stone-200 text-stone-600 hover:border-stone-300"
                    }`}
                  >
                    Agree
                  </button>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 mb-4">
                <input
                  type="text"
                  placeholder={`Search ${studentGender === "Female" ? "GH" : "BH"} hostel name or code…`}
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="input-light flex-1 max-w-xs"
                />
                <span className="inline-flex items-center px-3 py-1.5 rounded-lg border text-xs font-semibold bg-orange-50 border-orange-200 text-[var(--primary-dark)]">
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
                    <div
                      key={h._id || h.code}
                      onClick={() => setSelectedHostel(h)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setSelectedHostel(h); } }}
                      className={`text-left rounded-2xl border-2 transition-all overflow-hidden cursor-pointer ${
                        isSelected
                          ? "border-emerald-600 ring-4 ring-emerald-200/80 bg-emerald-50/40 shadow-lg scale-[1.01]"
                          : "border-[#E5DFD3] bg-[#FFFDF9] hover:border-orange-400 hover:shadow-md"
                      }`}
                    >
                      <div className="relative h-36 w-full overflow-hidden">
                        <img
                          src={imgs.imageUrl}
                          alt={`${h.code} - ${h.name}`}
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />
                        <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between gap-1">
                          <span
                            className={`text-xs font-extrabold px-2.5 py-0.5 rounded-md shadow-sm ${
                              isSelected
                                ? "bg-emerald-600 text-white"
                                : "bg-white/95 text-[var(--primary-dark)]"
                            }`}
                          >
                            {isSelected ? `✓ ${h.code} SELECTED` : h.code}
                          </span>
                          {isRecommended ? (
                            <span className="text-[10px] font-extrabold px-2.5 py-0.5 rounded-full text-white shadow-xs bg-[var(--primary)]">
                              ★ Recommended
                            </span>
                          ) : (
                            <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-stone-800/80 text-white">
                              {h.genderAllowed === "Female" ? "Girls Wing" : "Boys Wing"}
                            </span>
                          )}
                        </div>
                        <div className="absolute bottom-2 left-2.5 right-2.5 flex items-end justify-between text-white">
                          <div>
                            <div className="font-black text-sm leading-tight">{h.name}</div>
                            <div className="text-[10px] text-white/85">{h.campusLocation}</div>
                          </div>
                          <span className="text-[10px] font-extrabold px-2 py-0.5 rounded bg-black/55 text-amber-200">
                            From ₹1,03,000/yr
                          </span>
                        </div>
                      </div>

                      <div className="p-4 space-y-2.5">
                        <div className="flex flex-wrap gap-1">
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-orange-100/80 text-orange-900">
                            {h.acAvailable !== false ? "AC & Non-AC" : "Non-AC"}
                          </span>
                          {(h.roomTypes || ["Single", "Double", "Triple", "Quad"]).map((rt) => (
                            <span key={rt} className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-stone-100 text-slate-700">
                              {rt}
                            </span>
                          ))}
                        </div>
                        <div className="text-[11px] text-slate-600 truncate">
                          {(h.amenities || ["WiFi", "Mess", "Laundry", "Gym", "24/7 Security"]).slice(0, 4).join(" · ")}
                        </div>
                        <div className="w-full h-1.5 bg-stone-200 rounded-full overflow-hidden">
                          <div
                            className="h-full rounded-full bg-[var(--primary)]"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <div className="flex items-center justify-between text-[11px] text-slate-600">
                          <span className="text-[var(--success)] font-bold">{avail} / {total} beds free</span>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setDetailHostel(h);
                              fetchHostelInventory(h);
                            }}
                            className="text-[11px] font-extrabold text-[var(--primary-dark)] hover:underline"
                          >
                            View Details →
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {selectedHostel && (
                <div className="mt-5 rounded-2xl border border-[#E5DFD3] bg-[#FFFDF9] p-5 shadow-sm">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                    <div>
                      <h4 className="text-sm font-extrabold text-slate-900">
                        Live Room Availability — {selectedHostel.code} ({selectedHostel.name})
                      </h4>
                      <p className="text-[11px] text-slate-500">
                        Auto-refreshes every 30s · {hostelInventory.lastUpdated ? `Updated ${hostelInventory.lastUpdated.toLocaleTimeString()}` : "Syncing live inventory..."}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => fetchHostelInventory(selectedHostel)}
                      className="text-xs font-bold px-3 py-1.5 rounded-xl border border-[#E5DFD3] bg-[#FBF8F3] text-slate-800 hover:bg-orange-50"
                    >
                      {hostelInventory.loading ? "Refreshing..." : "Refresh Availability"}
                    </button>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead>
                        <tr className="border-b border-[#E5DFD3] text-[11px] text-slate-500 uppercase">
                          <th className="py-2 pr-3">Room Category</th>
                          <th className="py-2 px-3">Available Rooms / Beds</th>
                          <th className="py-2 px-3">Annual Total Fee</th>
                          <th className="py-2 pl-3">Live Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {[
                          { label: "Non-AC Double", type: "Double", ac: "Non-AC", fee: 122000 },
                          { label: "AC Double", type: "Double", ac: "AC", fee: 142000 },
                          { label: "Non-AC Triple", type: "Triple", ac: "Non-AC", fee: 111000 },
                          { label: "AC Triple", type: "Triple", ac: "AC", fee: 129000 },
                          { label: "AC Single", type: "Single", ac: "AC", fee: 182000 },
                          { label: "AC Quad", type: "Quad", ac: "AC", fee: 119000 },
                        ].map((row) => {
                          const matchingRooms = hostelInventory.rooms.filter(
                            (r) => r.roomType === row.type && r.acType === row.ac && (r.availableBeds || 0) > 0
                          );
                          const roomsCount = hostelInventory.rooms.length > 0 ? matchingRooms.length : Math.max(2, Math.floor((selectedHostel.availableBeds || 40) / 10));
                          const bedsCount = hostelInventory.rooms.length > 0 ? matchingRooms.reduce((s, r) => s + (r.availableBeds || 0), 0) : roomsCount * 2;
                          const isSoldOut = hostelInventory.rooms.length > 0 && roomsCount === 0;
                          const isLow = !isSoldOut && bedsCount <= 6;
                          return (
                            <tr key={row.label} className="border-b border-stone-100 last:border-0">
                              <td className="py-2.5 pr-3 font-bold text-slate-900">{row.label}</td>
                              <td className="py-2.5 px-3 text-slate-700">{roomsCount} rooms ({bedsCount} beds)</td>
                              <td className="py-2.5 px-3 font-bold text-slate-900">₹{row.fee.toLocaleString("en-IN")}</td>
                              <td className="py-2.5 pl-3">
                                {isSoldOut ? (
                                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-red-100 text-red-700">Sold Out</span>
                                ) : isLow ? (
                                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800">Low Availability</span>
                                ) : (
                                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-700">Available</span>
                                )}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>

            {isGroup && (
              <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 mb-4 pb-3 border-b border-slate-100">
                  <div className="flex items-start gap-3">
                    <span className="w-8 h-8 rounded-lg bg-[var(--primary)] text-white font-black text-xs flex items-center justify-center shrink-0">03</span>
                    <div>
                      <h3 className="text-sm sm:text-base font-extrabold text-slate-900">
                        Step 3 — Enter Friends&apos; Registration Numbers
                      </h3>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Link up to 3 friends using their official 8-digit LPU UMS Registration Numbers so our Tier-1 Group Allocation Engine places you in the same room.
                      </p>
                    </div>
                  </div>
                  <span className="inline-flex items-center px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold shrink-0">
                    {validFriendsCount} / 3 Valid Registration Nos.
                  </span>
                </div>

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
                      Each friend must submit their booking referencing your Registration Number ({bookingForm.studentRollNumber}).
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
                          className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 bg-white focus:outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100 transition-all"
                        />
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            <div className={
              isGroup
                ? "bg-white border border-slate-200/90 rounded-2xl overflow-hidden shadow-sm"
                : "bg-white border border-orange-200/80 rounded-2xl overflow-hidden shadow-sm"
            }>
              <div className="bg-gradient-to-r from-[#FFF7ED] via-[#FFFBF5] to-white px-6 py-4 border-b border-orange-200/70 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#EA580C] to-[#F97316] text-white font-black text-xs flex items-center justify-center shrink-0 shadow-sm shadow-orange-500/20">
                    {isGroup ? "04" : "03"}
                  </span>
                  <div>
                    <h3 className="text-sm sm:text-base font-black text-stone-900">
                      {isGroup
                        ? "Step 4 — Review Group Application & Confirm Submission"
                        : "Step 3 — Confirm Your Details & Submit"}
                    </h3>
                    <p className="text-xs text-stone-500 mt-0.5">
                      Verify your booking summary and UMS details before submitting your application to the Warden approval queue.
                    </p>
                  </div>
                </div>
                <span className="text-[11px] font-bold px-3 py-1 rounded-full bg-orange-100/80 text-orange-900 border border-orange-200">
                  Warden Approval Required
                </span>
              </div>

              <div className="p-6">
              {(selectedCategory || selectedHostel) && (
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
                  <div className="rounded-xl p-3.5 border bg-orange-50/60 border-orange-200/70">
                    <div className="text-[10px] font-extrabold uppercase tracking-wider text-stone-500">Wing &amp; Gender</div>
                    <div className="text-xs font-black mt-1 text-orange-900">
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
                  <div className="rounded-xl p-3.5 border bg-orange-50/60 border-orange-200/70">
                    <div className="text-[10px] font-extrabold uppercase tracking-wider text-stone-500">Booking Type</div>
                    <div className="text-xs font-black mt-1 text-[var(--primary)]">
                      {bookingMode === "group" ? "Group Booking" : "Individual Booking"}
                    </div>
                  </div>
                  {isGroup && validFriendsCount > 0 && (
                    <div className="col-span-2 lg:col-span-4 rounded-xl px-4 py-2.5 border border-emerald-200 bg-emerald-50/60 flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="font-bold text-slate-600">Linked Friends&apos; Registration Numbers:</span>
                      <span className="font-black text-emerald-800">
                        {bookingForm.friendRollNumbers.filter((rn) => /^\d{8}$/.test(rn.trim())).join(" · ")}
                      </span>
                    </div>
                  )}
                </div>
              )}

              <form onSubmit={handleSubmitBooking} className="space-y-5 smooth-fade-in">
                <div className="rounded-2xl border border-[#E5DFD3] bg-[#FFFDF9] p-4 shadow-sm">
                  <div className="grid grid-cols-3 gap-3">
                    {[
                      { step: 1, num: "01", title: "Student Verification", sub: bookingForm.studentRollNumber },
                      { step: 2, num: "02", title: "Hostel & Room Selection", sub: selectedHostel ? `${selectedHostel.code} · ${selectedCategory?.type || ""}` : "Select block & room" },
                      { step: 3, num: "03", title: "Review & Submit", sub: "Verify details & fee" },
                    ].map((st) => {
                      const active = bookingStep === st.step;
                      const done = bookingStep > st.step || (st.step === 1 && !!bookingForm.studentRollNumber) || (st.step === 2 && !!selectedHostel && !!selectedCategory);
                      return (
                        <button
                          key={st.step}
                          type="button"
                          onClick={() => setBookingStep(st.step)}
                          className={`text-left rounded-xl p-3 border-2 transition-all ${
                            active
                              ? "border-[#EA580C] bg-[#FFF5EB]"
                              : done
                              ? "border-emerald-300 bg-emerald-50/60"
                              : "border-[#E5DFD3] bg-[#FBF8F3]"
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span className={`text-[10px] font-black tracking-widest ${active ? "text-[#EA580C]" : done ? "text-emerald-700" : "text-slate-500"}`}>
                              STEP {st.num}
                            </span>
                            {done && <span className="text-[10px] font-bold text-emerald-700">✓</span>}
                          </div>
                          <div className="text-xs font-extrabold text-slate-900 mt-0.5">{st.title}</div>
                          <div className="text-[10px] text-slate-500 truncate">{st.sub}</div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {(() => {
                  const checks = [
                    !!selectedCategory,
                    !!selectedHostel,
                    !!bookingForm.studentName?.trim(),
                    !!bookingForm.studentEmail?.trim(),
                    !!bookingForm.department,
                    Number(bookingForm.cgpa) > 0,
                  ];
                  const pct = Math.round((checks.filter(Boolean).length / checks.length) * 100);
                  const feeMap = {
                    Single: selectedCategory?.ac ? 135000 : 105000,
                    Double: selectedCategory?.ac ? 95000 : 75000,
                    Triple: selectedCategory?.ac ? 82000 : 64000,
                    Quad: selectedCategory?.ac ? 72000 : 56000,
                  };
                  const hostelFee = feeMap[selectedCategory?.type] || 95000;
                  const messFee = 42000;
                  const securityDeposit = 5000;
                  const totalFee = hostelFee + messFee + securityDeposit;
                  const acSuggestions = recommendedHostels.filter((h) =>
                    !hostelQuery.trim() ||
                    h.code.toLowerCase().includes(hostelQuery.toLowerCase()) ||
                    h.name.toLowerCase().includes(hostelQuery.toLowerCase())
                  );
                  return (
                    <div className="grid md:grid-cols-12 gap-4">
                      <div className="md:col-span-7 glass-card rounded-2xl p-4 space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="text-xs font-extrabold text-slate-800">
                            Booking Readiness: <span className="text-[var(--primary)]">{pct}%</span>
                          </div>
                          <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                            Auto-saved locally
                          </span>
                        </div>
                        <div className="w-full h-2 rounded-full bg-stone-200 overflow-hidden">
                          <div className="h-full bg-gradient-to-r from-[#EA580C] to-[#F97316] transition-all duration-300" style={{ width: `${pct}%` }} />
                        </div>
                        <div className="relative">
                          <input
                            type="text"
                            value={hostelQuery}
                            onFocus={() => setShowHostelSuggest(true)}
                            onBlur={() => setTimeout(() => setShowHostelSuggest(false), 180)}
                            onChange={(e) => { setHostelQuery(e.target.value); setShowHostelSuggest(true); }}
                            placeholder="Smart hostel search (e.g. BH-1, GH-2, Boys Hostel 4)..."
                            className="w-full px-3.5 py-2 text-xs rounded-xl border border-[#E5DFD3] bg-[#FFFDF9] focus:outline-none focus:border-orange-500"
                          />
                          {showHostelSuggest && acSuggestions.length > 0 && (
                            <div className="absolute left-0 right-0 mt-1 bg-[#FFFDF9] border border-[#E5DFD3] rounded-xl shadow-lg z-30 max-h-44 overflow-y-auto">
                              {acSuggestions.slice(0, 6).map((h) => (
                                <button
                                  key={h.code}
                                  type="button"
                                  onMouseDown={() => {
                                    setSelectedHostel(h);
                                    setHostelQuery(`${h.code} — ${h.name}`);
                                    setShowHostelSuggest(false);
                                  }}
                                  className="w-full text-left px-3.5 py-2 text-xs hover:bg-orange-50 flex items-center justify-between border-b border-stone-100 last:border-0"
                                >
                                  <span className="font-bold text-slate-800">{h.code} — {h.name}</span>
                                  <span className="text-[11px] text-emerald-600 font-semibold">{h.availableBeds || 80} beds</span>
                                </button>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="md:col-span-5 glass-card rounded-2xl p-4 space-y-1.5 text-xs">
                        <div className="font-extrabold text-slate-900 mb-1">Dynamic Fee Breakdown</div>
                        <div className="flex justify-between text-slate-600">
                          <span>Room Category</span>
                          <span className="font-bold text-slate-900">{selectedCategory?.label || "AC Double"}</span>
                        </div>
                        <div className="flex justify-between text-slate-600">
                          <span>Annual Hostel Fee</span>
                          <span className="font-bold text-slate-900">₹{hostelFee.toLocaleString("en-IN")}</span>
                        </div>
                        <div className="flex justify-between text-slate-600">
                          <span>Mess + Refundable Deposit</span>
                          <span className="font-bold text-slate-900">₹{(messFee + securityDeposit).toLocaleString("en-IN")}</span>
                        </div>
                        <div className="flex justify-between pt-1.5 border-t border-[#E5DFD3] text-sm font-black text-slate-900">
                          <span>Estimated Total</span>
                          <span className="text-[var(--primary-dark)]">₹{totalFee.toLocaleString("en-IN")}</span>
                        </div>
                      </div>
                    </div>
                  );
                })()}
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

                <div className="rounded-xl border border-slate-200/80 bg-slate-50/40 p-4 sm:p-5">
                  <div className="text-[11px] font-black uppercase tracking-wider text-stone-700 mb-3.5">
                    Student Identity &amp; Contact Information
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
                      <label className="block text-xs font-bold text-stone-800 mb-1.5">Email Address *</label>
                      <input
                        type="email"
                        required
                        value={bookingForm.studentEmail}
                        onChange={(e) => setBookingForm({ ...bookingForm, studentEmail: e.target.value })}
                        className="w-full px-3.5 py-2.5 text-sm font-medium text-stone-900 bg-white border border-slate-300 rounded-xl focus:outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 transition-all"
                      />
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
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="block text-xs font-bold text-stone-800">
                          Special Accommodation / Remarks (Optional)
                        </label>
                        <button
                          type="button"
                          onClick={startVoiceRemarks}
                          className={`text-[11px] font-bold px-2.5 py-1 rounded-lg border transition-colors ${
                            listeningRemarks ? "bg-red-600 text-white border-red-600 animate-pulse" : "bg-orange-50 text-orange-800 border-orange-200 hover:bg-orange-100"
                          }`}
                        >
                          {listeningRemarks ? "Listening..." : "Voice Dictate"}
                        </button>
                      </div>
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

                <div className="rounded-xl border border-[#E5DFD3] bg-[#FFFDF9] p-4 sm:p-5">
                  <div className="text-[11px] font-black uppercase tracking-wider text-slate-700 mb-3.5">
                    Room Preferences &amp; Top 3 Ranked Hostel Choices
                  </div>
                  <div className="grid sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-800 mb-1.5">1st Priority Hostel</label>
                      <input
                        type="text"
                        readOnly
                        value={selectedHostel ? `${selectedHostel.code} — ${selectedHostel.name}` : "Select a hostel above"}
                        className="w-full px-3.5 py-2.5 text-xs font-bold text-slate-700 bg-[#F3EFE6] border border-[#E5DFD3] rounded-xl"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-800 mb-1.5">2nd Priority Hostel (Optional)</label>
                      <select
                        value={rankedChoices[0]}
                        onChange={(e) => setRankedChoices([e.target.value, rankedChoices[1]])}
                        className="w-full px-3.5 py-2.5 text-xs font-medium text-slate-900 bg-[#FFFDF9] border border-[#E5DFD3] rounded-xl"
                      >
                        <option value="">None</option>
                        {recommendedHostels.map((h) => (
                          <option key={h.code} value={h.code}>{h.code} — {h.name}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-800 mb-1.5">3rd Priority Hostel (Optional)</label>
                      <select
                        value={rankedChoices[1]}
                        onChange={(e) => setRankedChoices([rankedChoices[0], e.target.value])}
                        className="w-full px-3.5 py-2.5 text-xs font-medium text-slate-900 bg-[#FFFDF9] border border-[#E5DFD3] rounded-xl"
                      >
                        <option value="">None</option>
                        {recommendedHostels.map((h) => (
                          <option key={h.code} value={h.code}>{h.code} — {h.name}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-800 mb-1.5">Preferred Floor</label>
                      <select
                        value={preferredFloor}
                        onChange={(e) => setPreferredFloor(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-xs font-medium text-slate-900 bg-[#FFFDF9] border border-[#E5DFD3] rounded-xl"
                      >
                        {["Any", "Ground / Floor 1", "Floor 2–4 (Mid)", "Floor 5+ (Upper)"].map((f) => (
                          <option key={f} value={f}>{f}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-800 mb-1.5">Preferred Roommate Roll (Optional)</label>
                      <input
                        type="text"
                        value={preferredRoommate}
                        onChange={(e) => setPreferredRoommate(e.target.value)}
                        placeholder="e.g. 12345680"
                        className="w-full px-3.5 py-2.5 text-xs font-medium text-slate-900 bg-[#FFFDF9] border border-[#E5DFD3] rounded-xl"
                      />
                    </div>
                    <div className="flex items-end pb-1">
                      <label className="flex items-center gap-2 cursor-pointer text-xs font-bold text-slate-800">
                        <input
                          type="checkbox"
                          checked={quietStudy}
                          onChange={(e) => setQuietStudy(e.target.checked)}
                          className="w-4 h-4 accent-[#EA580C]"
                        />
                        <span>Quiet Study Environment</span>
                      </label>
                    </div>
                  </div>
                </div>

                <div className="rounded-xl border border-[#E5DFD3] bg-[#FFFDF9] p-4 sm:p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                    <div className="text-[11px] font-black uppercase tracking-wider text-slate-700">
                      Document Upload for Online Verification (ID / Admission Proof)
                    </div>
                    <span className="text-[10px] font-semibold text-slate-500">Avoids physical submission</span>
                  </div>
                  <div className="flex flex-wrap items-center gap-3">
                    <input
                      type="file"
                      accept=".pdf,.jpg,.jpeg,.png"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        setUploadedDocs((prev) => [
                          ...prev,
                          { docType: "University ID / Admission Proof", fileName: file.name, status: "PENDING" },
                        ]);
                      }}
                      className="text-xs text-slate-700"
                    />
                    {uploadedDocs.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {uploadedDocs.map((d, i) => (
                          <span key={i} className="px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] font-bold">
                            ✓ {d.fileName}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                <div className="rounded-xl p-4 border bg-orange-50/60 border-orange-200/70">
                  <label className="flex items-start gap-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      required
                      defaultChecked
                      className="mt-0.5 w-4 h-4 rounded border-stone-300 accent-[#EA580C]"
                    />
                    <span className="text-xs font-medium text-slate-700 leading-relaxed">
                      I understand that: (1) My booking preference will enter the Warden approval queue for Session 2026-27. (2) Once approved by the Hostel Warden, my room allotment details will appear in My Applications and my official QR Allotment Letter.
                    </span>
                  </label>
                </div>

                {draftStatus && (
                  <div className="text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-2.5">
                    {draftStatus}
                  </div>
                )}

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setBookingStep((s) => Math.max(1, s - 1))}
                    className="py-3 rounded-xl text-xs font-bold border border-[#E5DFD3] bg-[#FFFDF9] text-slate-800 hover:bg-stone-100"
                  >
                    ← Previous Step
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      localStorage.setItem(
                        "lpu_booking_draft",
                        JSON.stringify({
                          hostelCode: selectedHostel?.code || "",
                          categoryId: selectedCategory?.id || "",
                          rankedChoices,
                          preferredFloor,
                          preferredRoommate,
                          quietStudy,
                          specialAccommodations: bookingForm.specialAccommodations,
                          savedAt: new Date().toISOString(),
                        })
                      );
                      try {
                        await fetch(`${STUDENT_API}/applications/draft`, {
                          method: "POST",
                          headers: getStudentHeaders(true),
                          body: JSON.stringify({
                            studentName: bookingForm.studentName,
                            studentEmail: bookingForm.studentEmail,
                            department: bookingForm.department,
                            year: Number(bookingForm.year),
                            cgpa: Number(bookingForm.cgpa),
                            specialAccommodations: bookingForm.specialAccommodations,
                            documents: uploadedDocs,
                            preferences: selectedHostel ? [{
                              hostelId: selectedHostel._id,
                              hostelCode: selectedHostel.code,
                              hostelName: selectedHostel.name,
                              roomType: selectedCategory?.roomType || "Double",
                              acPreference: selectedCategory?.acType || "AC",
                              priority: 1,
                            }] : undefined,
                          }),
                        });
                      } catch (_) {}
                      setDraftStatus(`Draft saved to account & browser at ${new Date().toLocaleTimeString()}`);
                      setTimeout(() => setDraftStatus(""), 3000);
                    }}
                    className="py-3 rounded-xl text-xs font-bold border border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100"
                  >
                    Save as Draft
                  </button>
                  <button
                    type="button"
                    onClick={() => { setBookingStep(3); setShowReviewModal(true); }}
                    className="py-3 rounded-xl text-xs font-bold border border-slate-300 bg-slate-800 text-white hover:bg-slate-900"
                  >
                    Review Application
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="py-3 rounded-xl text-xs font-extrabold text-white bg-gradient-to-r from-[#EA580C] to-[#F97316] hover:from-[#C2410C] hover:to-[#EA580C] shadow-md disabled:opacity-60"
                  >
                    {submitting ? "Submitting..." : "Submit Booking →"}
                  </button>
                </div>
              </form>
              </div>
            </div>
          </div>
          );
        })()}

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

        {activeTab === "matchmaker" && (
          <MatchmakerHub
            studentRoll={bookingForm.studentRollNumber}
            studentGender={studentGender}
            onSelectRoommate={(roll) => {
              setPreferredRoommate(roll);
              setActiveTab("book");
            }}
          />
        )}

        {activeTab === "room-swap" && (
          <RoomSwapTab
            studentRoll={bookingForm.studentRollNumber}
            studentName={bookingForm.studentName}
            studentGender={studentGender}
            prefetchedData={prefetchedSwaps}
            onSwapsSynced={setPrefetchedSwaps}
          />
        )}

        {activeTab === "payments" && (
          <PaymentsTab
            studentRoll={bookingForm.studentRollNumber}
            studentName={bookingForm.studentName}
            prefetchedData={prefetchedPayments}
            onPaymentsSynced={setPrefetchedPayments}
          />
        )}

        {activeTab === "mess" && (
          <MessTab
            studentRoll={bookingForm.studentRollNumber}
            studentName={bookingForm.studentName}
            studentGender={studentGender}
            prefetchedData={prefetchedMess}
            onMessSynced={setPrefetchedMess}
          />
        )}

        {activeTab === "services" && (
          <StudentServicesTab
            studentRoll={bookingForm.studentRollNumber}
            studentName={bookingForm.studentName}
            studentGender={studentGender}
            myApplications={myApplications}
            prefetchedData={prefetchedServices}
            onServicesSynced={setPrefetchedServices}
            onRefreshApps={() => {
              fetch(`${STUDENT_API}/applications/my`, { headers: getStudentHeaders() })
                .then((r) => r.json())
                .then((d) => { if (d.success && Array.isArray(d.data)) setMyApplications(d.data); })
                .catch(() => {});
            }}
          />
        )}

        {activeTab === "tour" && <HostelTourTab hostels={allHostels} studentGender={studentGender} onSelectHostel={(h) => { setSelectedHostel(h); setActiveTab("book"); }} />}

        {activeTab === "my-applications" && (
          <div className="space-y-5 smooth-fade-in">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-extrabold text-slate-900">Application Tracker &amp; Allotment Status</h2>
                <p className="text-xs text-slate-500">
                  Track Warden verification, room assignment, and download your official QR Allotment Letter once approved.
                </p>
              </div>
              <button onClick={() => setActiveTab("book")} className="btn-primary text-xs px-4 py-2.5 rounded-xl font-bold">
                + New Booking
              </button>
            </div>

            {myApplications.length === 0 ? (
              <div className="text-center py-20 glass-card rounded-2xl">
                <div className="w-12 h-12 mx-auto mb-3 rounded-2xl bg-orange-50 border border-orange-200 flex items-center justify-center">
                  <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 text-[var(--primary)]" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" /></svg>
                </div>
                <h3 className="font-extrabold text-slate-900">No Applications Yet</h3>
                <p className="text-xs text-slate-500 mt-1 mb-5">
                  Submit an Individual or Group Booking to start tracking your hostel allocation.
                </p>
                <button onClick={() => setActiveTab("book")} className="btn-primary text-xs px-6 py-2.5 rounded-xl font-bold">
                  Start Booking
                </button>
              </div>
            ) : (
              <div className="space-y-5">
                {myApplications.map((app) => {
                  const isAllocated = app.status === "ALLOCATED";
                  const isRejected = app.status === "REJECTED";
                  const isCancelled = app.status === "CANCELLED";
                  const isPending = ["SUBMITTED", "UNDER_REVIEW", "DRAFT"].includes(app.status);
                  const pref = (app.preferences && app.preferences[0]) || {};
                  const feeByType = {
                    Single: pref.acPreference === "AC" ? 135000 : 105000,
                    Double: pref.acPreference === "AC" ? 95000 : 75000,
                    Triple: pref.acPreference === "AC" ? 82000 : 64000,
                    Quad: pref.acPreference === "AC" ? 72000 : 56000,
                  };
                  const hFee = feeByType[pref.roomType] || 95000;
                  const totalAnnualFee = hFee + 42000 + 5000;

                  const stages = [
                    {
                      num: "1",
                      title: "Application Submitted",
                      sub: "Received in UMS",
                      state: "done",
                    },
                    {
                      num: "2",
                      title: "Warden Verification",
                      sub: isAllocated ? "Verified & Approved" : isRejected ? "Not Approved" : isCancelled ? "Cancelled" : "In Progress",
                      state: isAllocated ? "done" : isRejected || isCancelled ? "stopped" : "active",
                    },
                    {
                      num: "3",
                      title: "Room Allocation",
                      sub: isAllocated ? `${app.assignedHostelName || pref.hostelCode} · Rm ${app.assignedRoomNumber}` : isRejected || isCancelled ? "Closed" : "Pending",
                      state: isAllocated ? "done" : isRejected || isCancelled ? "stopped" : "pending",
                    },
                    {
                      num: "4",
                      title: "Allotment Letter",
                      sub: isAllocated ? "QR Pass Ready" : "Unlocks after allotment",
                      state: isAllocated ? "done" : "pending",
                    },
                  ];

                  return (
                    <div
                      key={app._id || app.applicationId}
                      className="glass-card rounded-2xl p-6 space-y-5"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-4">
                        <div>
                          <div className="flex items-center gap-2.5 flex-wrap">
                            <span className="font-mono font-black text-base text-slate-900">
                              #{app.applicationId}
                            </span>
                            {isAllocated ? (
                              <span className="text-[11px] font-extrabold px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300">
                                ✓ Room Allotted (Approved by Warden)
                              </span>
                            ) : isRejected ? (
                              <span className="text-[11px] font-extrabold px-3 py-1 rounded-full bg-red-100 text-red-700 border border-red-300">
                                ✕ Rejected by Warden
                              </span>
                            ) : isCancelled ? (
                              <span className="text-[11px] font-extrabold px-3 py-1 rounded-full bg-stone-200 text-stone-700 border border-stone-300">
                                Cancelled by Student
                              </span>
                            ) : (
                              <span className="text-[11px] font-extrabold px-3 py-1 rounded-full bg-amber-100 text-amber-800 border border-amber-300">
                                ⏳ {app.status === "UNDER_REVIEW" ? "Under Warden Review" : "Pending Warden Approval"}
                              </span>
                            )}
                            {app.bookingMode === "group" && (
                              <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                                Group Booking
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-slate-600 mt-1.5">
                            <strong className="text-slate-900">{app.studentName}</strong> ({app.studentRollNumber}) ·{" "}
                            {app.department} · {app.gender || studentGender} · CGPA{" "}
                            <strong className="text-emerald-700">{app.cgpa}/10</strong>
                          </p>
                          <p className="text-[11px] text-slate-400 mt-0.5">
                            Submitted: {new Date(app.submittedAt || Date.now()).toLocaleString()}
                          </p>
                        </div>

                        <div className="text-right">
                          <div className="text-[10px] uppercase font-bold tracking-wider text-slate-400">Estimated Annual Fee</div>
                          <div className="text-lg font-black text-slate-900">₹{totalAnnualFee.toLocaleString("en-IN")}</div>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
                        {stages.map((st) => (
                          <div
                            key={st.num}
                            className={`rounded-xl p-3 border text-xs ${
                              st.state === "done"
                                ? "bg-emerald-50/70 border-emerald-200 text-emerald-900"
                                : st.state === "active"
                                ? "bg-orange-50/80 border-orange-300 text-orange-950"
                                : st.state === "stopped"
                                ? "bg-red-50/60 border-red-200 text-red-800"
                                : "bg-[#FBF8F3] border-[#E5DFD3] text-slate-500"
                            }`}
                          >
                            <div className="flex items-center justify-between mb-1">
                              <span className="text-[10px] font-black uppercase tracking-wider">Stage {st.num}</span>
                              <span className="text-[10px] font-bold">
                                {st.state === "done" ? "✓ Done" : st.state === "active" ? "● Active" : st.state === "stopped" ? "✕ Closed" : "○ Pending"}
                              </span>
                            </div>
                            <div className="font-bold text-slate-900">{st.title}</div>
                            <div className="text-[11px] opacity-80 truncate">{st.sub}</div>
                          </div>
                        ))}
                      </div>

                      {isAllocated && (
                        <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4 flex flex-wrap items-center justify-between gap-3">
                          <div className="text-xs text-emerald-900 space-y-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-extrabold text-sm text-emerald-800">
                                ✓ Official Room Allotted
                              </span>
                              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white text-emerald-700 border border-emerald-200">
                                {app.allotmentSource || (app.bookingMode === "group" ? "Group Allotment" : "Warden / Smart Allotment")}
                              </span>
                            </div>
                            <div>
                              Wing: <strong>{app.gender === "Female" ? "Girls Hostel (GH)" : "Boys Hostel (BH)"}</strong> ·{" "}
                              Block: <strong>{app.assignedHostelName || pref.hostelName || pref.hostelCode}</strong> ·{" "}
                              Floor: <strong>{app.assignedFloor ?? (String(app.assignedRoomNumber || "1").charAt(0) || "1")}</strong> ·{" "}
                              Room: <strong>{app.assignedRoomNumber || "Assigned"}</strong> ·{" "}
                              Bed: <strong>Bed #{app.assignedBedNumber || "1"}</strong> ·{" "}
                              Category: <strong>{app.assignedAcType || pref.acPreference || "AC"} {app.assignedRoomType || pref.roomType || "Double"} Seater</strong>
                              {app.allocatedAt ? ` · Allotted on ${new Date(app.allocatedAt).toLocaleDateString()}` : ""}
                            </div>
                          </div>
                        </div>
                      )}

                      {isRejected && app.rejectionReason && (
                        <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-xs text-red-800">
                          <strong>Warden Remark:</strong> {app.rejectionReason}
                        </div>
                      )}

                      {app.preferences?.length > 0 && (
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Preferences:</span>
                          {app.preferences.map((p, i) => (
                            <span key={i} className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-[#FBF8F3] border border-[#E5DFD3] text-slate-700">
                              #{i + 1} {p.hostelCode || p.hostelName} · {p.roomType} · {p.acPreference}
                            </span>
                          ))}
                        </div>
                      )}

                      <div className="pt-3 border-t border-[#E5DFD3] flex flex-wrap items-center justify-between gap-3">
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              const w = window.open("", "_blank", "width=760,height=800");
                              if (!w) return;
                              w.document.write(`<!DOCTYPE html><html><head><title>Application Receipt — ${app.applicationId}</title>
                                <style>body{font-family:'Segoe UI',Arial,sans-serif;margin:28px;color:#1e293b;}
                                .box{border:2px solid #f97316;border-radius:12px;padding:24px;max-width:680px;margin:0 auto;}
                                table{width:100%;border-collapse:collapse;margin-top:14px;font-size:13px;}
                                th,td{border:1px solid #cbd5e1;padding:8px 10px;text-align:left;} th{background:#f8fafc;width:36%;}
                                .btn{background:#f97316;color:#fff;border:none;padding:9px 16px;border-radius:8px;font-weight:700;cursor:pointer;margin-top:16px;}
                                @media print{.btn{display:none;}}</style></head><body>
                                <div class="box">
                                  <h2 style="margin:0;color:#ea580c;">LOVELY PROFESSIONAL UNIVERSITY</h2>
                                  <p style="margin:4px 0 12px;font-size:12px;color:#64748b;">Hostel Application Acknowledgement Receipt · Session 2026-27</p>
                                  <table>
                                    <tr><th>Application ID</th><td><strong>${app.applicationId}</strong></td></tr>
                                    <tr><th>Current Status</th><td><strong>${app.status}</strong></td></tr>
                                    <tr><th>Student &amp; UMS ID</th><td>${app.studentName} (${app.studentRollNumber})</td></tr>
                                    <tr><th>Department &amp; CGPA</th><td>${app.department} · CGPA: ${app.cgpa}</td></tr>
                                    <tr><th>Preferred Block &amp; Room</th><td>${pref.hostelCode || "N/A"} · ${pref.acPreference || "AC"} ${pref.roomType || "Double"}</td></tr>
                                    <tr><th>Submitted On</th><td>${new Date(app.submittedAt || Date.now()).toLocaleString()}</td></tr>
                                  </table>
                                  <button class="btn" onclick="window.print()">Print / Save Receipt</button>
                                </div></body></html>`);
                              w.document.close();
                            }}
                            className="text-xs font-bold px-3.5 py-2 rounded-xl border border-[#E5DFD3] bg-[#FBF8F3] text-slate-700 hover:border-slate-400 transition-colors"
                          >
                            Download Application Receipt
                          </button>

                          {isPending && (
                            <button
                              type="button"
                              onClick={async () => {
                                if (!window.confirm(`Cancel application ${app.applicationId}?`)) return;
                                try {
                                  const res = await fetch(`${STUDENT_API}/applications/${app.applicationId || app._id}/cancel`, {
                                    method: "PATCH",
                                    headers: getStudentHeaders(),
                                  });
                                  const d = await res.json().catch(() => ({}));
                                  if (res.ok && d.success) {
                                    setMyApplications((prev) =>
                                      prev.map((item) =>
                                        item.applicationId === app.applicationId ? { ...item, status: "CANCELLED" } : item
                                      )
                                    );
                                  }
                                } catch (_) {}
                              }}
                              className="text-xs font-bold px-3.5 py-2 rounded-xl border border-red-200 bg-red-50 text-red-700 hover:bg-red-100 transition-colors"
                            >
                              Cancel Application
                            </button>
                          )}

                          {!isCancelled && !isRejected && app.status !== "WITHDRAWN" && (
                            <>
                              <button
                                type="button"
                                onClick={async () => {
                                  const note = window.prompt("Describe the edit or correction needed for this application:");
                                  if (!note) return;
                                  const res = await fetch(`${STUDENT_API}/applications/${app.applicationId || app._id}/edit-request`, {
                                    method: "POST",
                                    headers: getStudentHeaders(true),
                                    body: JSON.stringify({ note }),
                                  });
                                  const d = await res.json().catch(() => ({}));
                                  alert(d.message || "Edit request sent.");
                                }}
                                className="text-xs font-bold px-3.5 py-2 rounded-xl border border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100 transition-colors"
                              >
                                Request Edit
                              </button>
                              <button
                                type="button"
                                onClick={async () => {
                                  const reason = window.prompt("Reason for withdrawing application (if allocated, your bed will be released):");
                                  if (reason === null) return;
                                  const res = await fetch(`${STUDENT_API}/applications/${app.applicationId || app._id}/withdraw`, {
                                    method: "POST",
                                    headers: getStudentHeaders(true),
                                    body: JSON.stringify({ reason }),
                                  });
                                  const d = await res.json().catch(() => ({}));
                                  if (res.ok && d.success) {
                                    setMyApplications((prev) =>
                                      prev.map((item) =>
                                        item.applicationId === app.applicationId ? { ...item, status: "WITHDRAWN" } : item
                                      )
                                    );
                                  }
                                }}
                                className="text-xs font-bold px-3.5 py-2 rounded-xl border border-stone-300 bg-stone-100 text-stone-700 hover:bg-stone-200 transition-colors"
                              >
                                Withdraw
                              </button>
                            </>
                          )}

                          {isAllocated && !app.checkedIn && (
                            <button
                              type="button"
                              onClick={async () => {
                                const res = await fetch(`${STUDENT_API}/applications/${app.applicationId || app._id}/check-in`, {
                                  method: "POST",
                                  headers: getStudentHeaders(true),
                                });
                                const d = await res.json().catch(() => ({}));
                                if (res.ok && d.success) {
                                  setMyApplications((prev) =>
                                    prev.map((item) =>
                                      item.applicationId === app.applicationId ? { ...item, checkedIn: true, checkedInAt: new Date().toISOString() } : item
                                    )
                                  );
                                }
                              }}
                              className="text-xs font-bold px-3.5 py-2 rounded-xl bg-emerald-600 text-white hover:bg-emerald-700 transition-colors"
                            >
                              Digital Check-In
                            </button>
                          )}
                        </div>

                        {isAllocated ? (
                          <button
                            type="button"
                            onClick={() => {
                              const hCode = pref.hostelCode || (app.assignedHostelName || "").split(" ")[0] || "Hostel";
                              const hName = app.assignedHostelName || pref.hostelName || "Allotted Hostel";
                              const rNum = app.assignedRoomNumber;
                              const bNum = app.assignedBedNumber;
                              const qrToken = `LPU-QR-2026-${app.applicationId}-${app.studentRollNumber}-RM${rNum}`;
                              const w = window.open("", "_blank", "width=820,height=900");
                              if (!w) return;
                              w.document.write(`<!DOCTYPE html><html><head><title>LPU Official Hostel Allotment Letter — ${app.applicationId}</title>
                                <style>
                                  body { font-family: 'Segoe UI', Arial, sans-serif; margin: 28px; color: #1e293b; }
                                  .card { border: 2px solid #16a34a; border-radius: 14px; padding: 24px; max-width: 720px; margin: 0 auto; }
                                  .hdr { display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #bbf7d0; padding-bottom: 14px; margin-bottom: 16px; }
                                  .badge { background: #16a34a; color: #fff; padding: 5px 14px; border-radius: 999px; font-size: 12px; font-weight: 700; }
                                  table { width: 100%; border-collapse: collapse; margin: 12px 0; font-size: 13px; }
                                  th, td { border: 1px solid #cbd5e1; padding: 9px 12px; text-align: left; }
                                  th { background: #f8fafc; width: 35%; }
                                  .qr { text-align: center; border: 1.5px dashed #16a34a; padding: 14px; border-radius: 10px; margin-top: 16px; background: #f0fdf4; }
                                  .btn { background: #f97316; color: #fff; border: none; padding: 10px 18px; border-radius: 8px; font-weight: 700; cursor: pointer; margin-top: 14px; }
                                  @media print { .btn { display: none; } }
                                </style></head><body>
                                <div class="card">
                                  <div class="hdr">
                                    <div>
                                      <h2 style="margin:0;color:#ea580c;">LOVELY PROFESSIONAL UNIVERSITY</h2>
                                      <p style="margin:2px 0 0;font-size:12px;color:#475569;">Division of Residential Services · Academic Session 2026-27</p>
                                    </div>
                                    <span class="badge">✓ VERIFIED &amp; ALLOTTED</span>
                                  </div>
                                  <h3 style="margin:0 0 10px;">Official Hostel Allotment Letter &amp; Gate Pass</h3>
                                  <table>
                                    <tr><th>Allotment &amp; Application ID</th><td><strong>LPU-PASS-${app.applicationId}</strong> (${app.applicationId})</td></tr>
                                    <tr><th>Student Name &amp; UMS ID</th><td><strong>${app.studentName}</strong> (${app.studentRollNumber})</td></tr>
                                    <tr><th>Department &amp; CGPA</th><td>${app.department} · ${app.gender || studentGender} · CGPA: ${app.cgpa}</td></tr>
                                    <tr><th>Allotted Hostel Block</th><td><strong>${hName}</strong> (${hCode})</td></tr>
                                    <tr><th>Allotted Room &amp; Bed</th><td><strong>Room ${rNum} · Bed #${bNum}</strong> (${pref.acPreference || "AC"} ${pref.roomType || "Double"} Seater)</td></tr>
                                    <tr><th>Allotted Date</th><td>${app.allocatedAt ? new Date(app.allocatedAt).toLocaleString() : new Date().toLocaleDateString()}</td></tr>
                                    <tr><th>Annual Fee Breakdown</th><td>₹${hFee.toLocaleString("en-IN")} (Hostel) + ₹42,000 (Mess) + ₹5,000 (Deposit) = <strong>₹${totalAnnualFee.toLocaleString("en-IN")} / yr</strong></td></tr>
                                  </table>
                                  <div class="qr">
                                    <div style="font-family:monospace;font-weight:800;font-size:13px;color:#166534;">QR PASS TOKEN: ${qrToken}</div>
                                    <p style="margin:4px 0 0;font-size:11px;color:#475569;">Digitally signed by Office of the Chief Warden, LPU Phagwara · Present at Hostel Turnstile Gate</p>
                                  </div>
                                  <button class="btn" onclick="window.print()">Print / Save Allotment Letter (PDF)</button>
                                </div></body></html>`);
                              w.document.close();
                            }}
                            className="text-xs font-extrabold px-4 py-2 rounded-xl bg-emerald-600 text-white hover:bg-emerald-700 shadow-sm transition-colors"
                          >
                            ✓ Download Allotment Letter &amp; QR Pass
                          </button>
                        ) : (
                          <span className="text-[11px] font-semibold text-slate-500 bg-stone-100 border border-stone-200 px-3 py-1.5 rounded-xl">
                            🔒 Allotment Letter unlocks after Warden room assignment
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
          </div>
        </div>
      </div>

      {showTour && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="glass-card bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl smooth-fade-in">
            <div className="flex items-center justify-between mb-3">
              <span className="text-[11px] font-black uppercase tracking-wider text-[var(--primary)]">
                Quick Tour · Step {tourStep + 1} of 3
              </span>
              <button
                type="button"
                onClick={() => { setShowTour(false); localStorage.setItem("lpu_tour_done", "1"); }}
                className="text-stone-400 hover:text-stone-700 text-lg"
              >
                ✕
              </button>
            </div>
            <div>
              <h3 className="text-base font-bold text-stone-900 mb-2">
                {[
                  "1. Live Inventory & 3-Step Booking",
                  "2. Matchmaker & Group Booking",
                  "3. Fee & Payments Portal",
                ][tourStep]}
              </h3>
              <p className="text-xs text-stone-600 leading-relaxed mb-5">
                {[
                  "Browse live hostel availability, compare room categories and dynamic fees, rank your top 3 choices, and track your application.",
                  "Find compatible roommates in Matchmaker or link up to 3 friends in Group Booking using 8-digit Registration Numbers.",
                  "Pay your annual hostel & mess fees online in the Fee & Payments tab and download your official receipt anytime.",
                ][tourStep]}
              </p>
            </div>
            <div className="flex justify-between items-center">
              <button
                type="button"
                onClick={() => { setShowTour(false); localStorage.setItem("lpu_tour_done", "1"); }}
                className="text-xs font-semibold text-stone-500 hover:text-stone-800"
              >
                Skip Tour
              </button>
              <button
                type="button"
                onClick={() => {
                  if (tourStep < 2) setTourStep((s) => s + 1);
                  else { setShowTour(false); localStorage.setItem("lpu_tour_done", "1"); }
                }}
                className="btn-primary text-xs px-4 py-2 rounded-xl"
              >
                {tourStep < 2 ? "Next →" : "Finish Tour"}
              </button>
            </div>
          </div>
        </div>
      )}

      {showFeedback && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="glass-card bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl smooth-fade-in">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-base font-bold text-stone-900">Rate Your Hostel Portal Experience</h3>
              <button type="button" onClick={() => setShowFeedback(false)} className="text-stone-400 hover:text-stone-700 text-lg">✕</button>
            </div>
            <div className="flex gap-2 mb-4">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  className={`text-2xl transition-transform hover:scale-110 ${star <= rating ? "text-amber-500" : "text-stone-300"}`}
                >
                  ★
                </button>
              ))}
            </div>
            <textarea
              rows={3}
              value={feedbackText}
              onChange={(e) => setFeedbackText(e.target.value)}
              placeholder="Share suggestions to improve room allocation or payments..."
              className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-stone-200 mb-4"
            />
            {feedbackSaved && (
              <div className="text-xs font-bold text-emerald-600 mb-3">Thank you! Your {rating}/5 rating was saved.</div>
            )}
            <button
              type="button"
              onClick={() => {
                localStorage.setItem("lpu_student_feedback", JSON.stringify({ rating, feedbackText, at: new Date().toISOString() }));
                setFeedbackSaved(true);
                setTimeout(() => { setFeedbackSaved(false); setShowFeedback(false); }, 1000);
              }}
              className="btn-primary w-full py-2.5 rounded-xl text-xs"
            >
              Submit Feedback
            </button>
          </div>
        </div>
      )}

      <HostelAiBot
        studentName={bookingForm.studentName}
        studentGender={studentGender}
        cgpa={bookingForm.cgpa}
        onNavigateTab={(t) => setActiveTab(t)}
      />
    </div>
  );
}

function MatchmakerHub({ studentRoll, studentGender, onSelectRoommate }) {
  const [profile, setProfile] = useState(null);
  const [matches, setMatches] = useState([]);
  const [sentInvites, setSentInvites] = useState({});
  const [receivedRequests, setReceivedRequests] = useState([]);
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

  useEffect(() => {
    if (!studentRoll) return;
    try {
      const savedInvites = JSON.parse(localStorage.getItem(`lpu_matchmaker_invites_${studentRoll}`) || "{}");
      if (savedInvites && typeof savedInvites === "object") setSentInvites(savedInvites);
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
      fetch(`${STUDENT_API}/friend-requests/received/${studentRoll}`, { headers: getStudentHeaders() })
        .then((r) => r.json())
        .catch(() => null),
    ]).then(([d, m, rec]) => {
      if (rec?.success && Array.isArray(rec.data)) {
        setReceivedRequests(rec.data);
      }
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
      <div className="pb-4 mb-2 border-b border-stone-200">
        <h2 className="text-xl font-bold text-stone-900">Roommate Matching</h2>
        <p className="text-sm text-stone-500 mt-1">
          Fill your lifestyle preferences and find compatible roommates with matching habits
        </p>
      </div>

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

          <button
            type="submit"
            disabled={saving}
            className="btn-primary w-full py-3 rounded-md disabled:opacity-60"
          >
            {saving ? "Saving..." : "Save Profile"}
          </button>
        </form>
      </div>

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

      {(profile || matches.length > 0 || true) && (
        <div id="matchmaker-results-section" className="glass-card rounded-2xl p-6 space-y-5">
          {receivedRequests.length > 0 && (
            <div className="rounded-2xl border border-orange-200 bg-orange-50/70 p-4 space-y-2.5">
              <div className="text-xs font-extrabold uppercase tracking-wider text-[#EA580C]">
                Incoming Roommate Matching Requests ({receivedRequests.length})
              </div>
              {receivedRequests.map((reqItem) => (
                <div key={reqItem._id} className="rounded-xl border border-[#E5DFD3] bg-[#FFFDF9] p-3 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="text-xs font-extrabold text-slate-900">
                      {reqItem.fromName} <span className="font-mono text-slate-500">({reqItem.fromRollNumber})</span>
                    </div>
                    <div className="text-[11px] text-slate-600">{reqItem.message}</div>
                  </div>
                  {reqItem.status === "pending" ? (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={async () => {
                          const r = await fetch(`${STUDENT_API}/friend-requests/${reqItem._id}/accept`, {
                            method: "PATCH",
                            headers: getStudentHeaders(),
                          });
                          const d = await r.json().catch(() => ({}));
                          if (r.ok && d.success) {
                            setReceivedRequests((prev) => prev.map((x) => x._id === reqItem._id ? { ...x, status: "accepted" } : x));
                            setMatchBanner(`Accepted roommate match with ${reqItem.fromName}! Submit your hostel booking to link applications.`);
                          }
                        }}
                        className="text-xs font-bold px-3 py-1.5 rounded-xl bg-emerald-600 text-white hover:bg-emerald-700"
                      >
                        ✓ Accept Match
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          const r = await fetch(`${STUDENT_API}/friend-requests/${reqItem._id}/reject`, {
                            method: "PATCH",
                            headers: getStudentHeaders(),
                          });
                          const d = await r.json().catch(() => ({}));
                          if (r.ok && d.success) {
                            setReceivedRequests((prev) => prev.filter((x) => x._id !== reqItem._id));
                          }
                        }}
                        className="text-xs font-bold px-3 py-1.5 rounded-xl border border-red-200 bg-red-50 text-red-700 hover:bg-red-100"
                      >
                        Decline
                      </button>
                    </div>
                  ) : (
                    <span className="text-[11px] font-extrabold px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800">
                      ✓ {reqItem.status.toUpperCase()}
                    </span>
                  )}
                </div>
              ))}
            </div>
          )}
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div>
              <h3 className="text-lg font-extrabold text-slate-900">Compatible Roommates</h3>
              <p className="text-xs text-slate-500">Ranked by sleep, study, cleanliness, and shared interests ({studentGender} Wing)</p>
            </div>
            <button
              onClick={handleFindMatches}
              disabled={loading}
              className="btn-primary px-5 py-2.5 rounded-xl text-xs font-bold disabled:opacity-60"
            >
              {loading ? "Searching..." : "Refresh Matches"}
            </button>
          </div>

          {matches.length > 0 ? (
            <div className="space-y-4">
              {matches.map((match, idx) => {
                const cleanPeerRoll = String(match.studentRoll || "").match(/\d{8}/)?.[0] || String(match.studentRoll || "");
                const displayName = match.studentName || (String(match.studentRoll || "").includes("·") ? String(match.studentRoll).split("·")[1]?.trim() : `Student ${cleanPeerRoll}`);
                const isInvited = !!sentInvites[cleanPeerRoll];
                const scoreVal = Math.round(match.compatibilityScore || 80);
                return (
                <div key={cleanPeerRoll || idx} className="border border-[#E5DFD3] bg-[#FFFDF9] rounded-2xl p-5 hover:border-emerald-400 transition-colors shadow-xs">
                  <div className="flex flex-wrap items-start justify-between gap-3 mb-3">
                    <div>
                      <div className="flex items-center gap-2.5 mb-1 flex-wrap">
                        <h4 className="font-extrabold text-slate-900 text-sm">{displayName}</h4>
                        <span className="font-mono text-xs text-slate-500 bg-stone-100 px-2 py-0.5 rounded-md">
                          {cleanPeerRoll}
                        </span>
                        <span className={`px-2.5 py-0.5 rounded-full text-xs font-extrabold border ${
                          scoreVal >= 85
                            ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                            : "bg-orange-50 text-orange-700 border-orange-200"
                        }`}>
                          {scoreVal}% Match
                        </span>
                        {match.allottedRoom ? (
                          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                            ✓ Allotted: {match.allottedHostel} · Room {match.allottedRoom} (Bed #{match.allottedBed})
                          </span>
                        ) : (
                          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-orange-50 text-[#EA580C] border border-orange-200">
                            {match.preferredHostel ? `Seeking ${match.preferredHostel} · ${match.preferredCategory}` : `Seeking ${match.preferredCategory || "Room"}`}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-500">
                        {match.gender} Wing{match.department ? ` · ${match.department}` : ""}{match.year ? ` · Year ${match.year}` : ""}{match.cgpa ? ` · CGPA ${match.cgpa}` : ""}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        disabled={isInvited}
                        onClick={async (e) => {
                          const btn = e.currentTarget;
                          btn.disabled = true;
                          btn.textContent = "Sending…";
                          try {
                            const res = await fetch(`${STUDENT_API}/friend-requests/send`, {
                              method: "POST",
                              headers: getStudentHeaders(true),
                              body: JSON.stringify({
                                senderRollNumber: studentRoll,
                                receiverRollNumber: cleanPeerRoll,
                                message: `Matched via Lifestyle Matchmaker (${scoreVal}% compatibility)`,
                              }),
                            });
                            const d = await res.json().catch(() => ({}));
                            if (res.ok && d.success) {
                              const nextInvites = { ...sentInvites, [cleanPeerRoll]: true };
                              setSentInvites(nextInvites);
                              try { localStorage.setItem(`lpu_matchmaker_invites_${studentRoll}`, JSON.stringify(nextInvites)); } catch (_) {}
                              setMatchBanner(`Pairing invite sent to ${displayName} (${cleanPeerRoll})`);
                            } else {
                              btn.disabled = false;
                              btn.textContent = "Send Roommate Invite";
                              setMatchBanner(d.message || "Could not send invite.");
                            }
                          } catch (_) {
                            const nextInvites = { ...sentInvites, [cleanPeerRoll]: true };
                            setSentInvites(nextInvites);
                            try { localStorage.setItem(`lpu_matchmaker_invites_${studentRoll}`, JSON.stringify(nextInvites)); } catch (_) {}
                            setMatchBanner(`Pairing invite saved locally for ${displayName} (${cleanPeerRoll}).`);
                          }
                        }}
                        className={`text-xs font-bold px-3.5 py-1.5 rounded-xl transition-colors ${
                          isInvited
                            ? "bg-emerald-600 text-white cursor-default"
                            : "bg-[var(--primary)] text-white hover:bg-[var(--primary-dark)]"
                        }`}
                      >
                        {isInvited ? "✓ Invite Sent" : "Send Roommate Invite"}
                      </button>
                    </div>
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
                );
              })}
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

function RoomSwapTab({ studentRoll, studentName, studentGender, prefetchedData, onSwapsSynced }) {
  const [mySwaps, setMySwaps] = useState(() => prefetchedData || []);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [showForm, setShowForm] = useState(true);
  const [swapBanner, setSwapBanner] = useState(null);

  const [formData, setFormData] = useState({
    currentHostel: "",
    currentRoom: "",
    currentBedNumber: "",
    targetStudentRoll: "",
    reason: "",
  });

  useEffect(() => {
    loadSwaps(Boolean(prefetchedData));
  }, [studentRoll]);

  const loadSwaps = (silent = false) => {
    if (!silent) setLoading(true);
    fetch(`${STUDENT_API}/room-swaps?roll=${studentRoll}`, { headers: getStudentHeaders() })
      .then(r => r.json())
      .then(d => {
        setLoading(false);
        if (d.success) {
          const next = d.data || [];
          setMySwaps(next);
          if (onSwapsSynced) onSwapsSynced(next);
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

function MessTab({ studentRoll, studentName, studentGender, prefetchedData, onMessSynced }) {
  const [plans, setPlans] = useState(() => prefetchedData?.plans || []);
  const [hostels, setHostels] = useState(() => prefetchedData?.hostels || []);
  const [selectedHostelCode, setSelectedHostelCode] = useState(
    () => prefetchedData?.mySub?.hostelCode || prefetchedData?.hostels?.[0]?.code || ""
  );
  const [selectedMeals, setSelectedMeals] = useState(
    () => (prefetchedData?.mySub?.mealSelection?.length ? prefetchedData.mySub.mealSelection : ["Breakfast", "Lunch", "Evening Tea", "Dinner"])
  );
  const [mySub, setMySub] = useState(() => prefetchedData?.mySub || null);
  const [loading, setLoading] = useState(() => !(prefetchedData?.plans?.length));
  const [savingId, setSavingId] = useState("");
  const [banner, setBanner] = useState("");

  useEffect(() => {
    let active = true;
    Promise.all([
      fetch(`${STUDENT_API}/mess/plans?gender=${encodeURIComponent(studentGender || "")}`).then((r) => r.json()).catch(() => null),
      fetch(`${STUDENT_API}/mess/my`, { headers: getStudentHeaders() }).then((r) => r.json()).catch(() => null),
    ]).then(([p, m]) => {
      if (!active) return;
      const nextPlans = p?.success ? (p.data || []) : plans;
      const nextHostels = p?.success ? (p.hostels || []) : hostels;
      const nextSub = m?.success ? (m.data || null) : mySub;
      if (p?.success) {
        setPlans(nextPlans);
        setHostels(nextHostels);
        setSelectedHostelCode((current) => current || m?.data?.hostelCode || p.hostels?.[0]?.code || "");
      }
      if (m?.success) {
        setMySub(nextSub);
        if (m.data?.mealSelection?.length) setSelectedMeals(m.data.mealSelection);
      }
      if (onMessSynced && (p?.success || m?.success)) {
        onMessSynced({ plans: nextPlans, hostels: nextHostels, mySub: nextSub });
      }
      setLoading(false);
    });
    return () => { active = false; };
  }, [studentRoll, studentGender]);

  useEffect(() => {
    const timer = setInterval(() => {
      fetch(`${STUDENT_API}/mess/my`, { headers: getStudentHeaders() }).then((r) => r.json()).then((d) => {
        if (d?.success) setMySub(d.data || null);
      }).catch(() => {});
    }, 25000);
    return () => clearInterval(timer);
  }, [studentRoll]);

  const selectPlan = async (planId) => {
    setSavingId(planId);
    setBanner("");
    try {
      const res = await fetch(`${STUDENT_API}/mess/subscribe`, {
        method: "POST",
        headers: getStudentHeaders(true),
        body: JSON.stringify({ planId, studentName, hostelCode: selectedHostelCode, mealSelection: selectedMeals }),
      });
      const d = await res.json();
      if (res.ok && d.success) {
        setMySub(d.data);
        setBanner(d.message || "Mess plan saved!");
      } else {
        setBanner(d.message || "Could not select mess plan.");
      }
    } catch (_) {
      setBanner("Network error while saving mess plan.");
    } finally {
      setSavingId("");
    }
  };

  return (
    <div className="space-y-6 smooth-fade-in">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-extrabold text-slate-900">LPU Mess &amp; Dining Plan Selection</h2>
          <p className="text-xs text-slate-500">Choose your annual residential dining plan. Admin verification updates your active status.</p>
        </div>
        {mySub && (
          <span className={`text-xs font-extrabold px-3 py-1.5 rounded-full border ${
            mySub.status === "ACTIVE"
              ? "bg-emerald-50 border-emerald-200 text-emerald-700"
              : "bg-orange-50 border-orange-200 text-[#EA580C]"
          }`}>
            Current: {mySub.planName} · {mySub.hostelCode || mySub.wing || "Hostel"} · {mySub.mealsPerDay || 4} meals/day ({mySub.status})
          </span>
        )}
      </div>

      {banner && (
        <div className="rounded-xl px-4 py-3 text-xs font-bold bg-emerald-50 border border-emerald-200 text-emerald-800">
          {banner}
        </div>
      )}

      {!loading && <div className="rounded-2xl border border-[#E5DFD3] bg-[#FFFDF9] p-4 grid sm:grid-cols-2 gap-4">
        <label className="text-xs font-bold text-slate-700">Your eligible hostel mess
          <select value={selectedHostelCode} onChange={(e) => setSelectedHostelCode(e.target.value)} className="mt-1 block w-full rounded-xl border border-[#E5DFD3] bg-white px-3 py-2">
            <option value="">Select block</option>{hostels.map((h) => <option key={h._id || h.code} value={h.code}>{h.code} · {h.name}</option>)}
          </select>
        </label>
        <fieldset className="text-xs font-bold text-slate-700"><legend>Meals per day</legend>
          <div className="mt-2 flex flex-wrap gap-2">{["Breakfast", "Lunch", "Evening Tea", "Dinner"].map((meal) => <label key={meal} className="rounded-lg border border-[#E5DFD3] bg-white px-2.5 py-1.5 font-medium"><input type="checkbox" className="mr-1.5 accent-orange-600" checked={selectedMeals.includes(meal)} onChange={() => setSelectedMeals((prev) => prev.includes(meal) ? prev.filter((m) => m !== meal) : [...prev, meal])} />{meal}</label>)}</div>
        </fieldset>
        <p className="sm:col-span-2 text-[11px] text-slate-500">The annual estimate adjusts by the number of meals selected. The admin verifies the final plan and amount.</p>
      </div>}

      {loading ? (
        <div className="glass-card p-8 text-center text-xs text-slate-500">Loading mess plans...</div>
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {plans.map((p) => {
            const isSelected = mySub?.planId === p.id;
            return (
              <div
                key={p.id}
                className={`rounded-2xl p-5 border-2 transition-all ${
                  isSelected
                    ? "border-emerald-600 ring-4 ring-emerald-200/70 bg-emerald-50/40 shadow-md"
                    : "border-[#E5DFD3] bg-[#FFFDF9] hover:border-orange-300"
                }`}
              >
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div>
                    <span className="text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-orange-100 text-orange-900">
                      {p.dietType}
                    </span>
                    <h3 className="text-sm font-extrabold text-slate-900 mt-1.5">{p.name}</h3>
                    <div className="text-[11px] text-slate-500">{p.messBlock}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-lg font-black text-[var(--primary)]">{"\u20B9"}{Math.round(Number(p.annualFee) * selectedMeals.length / 4).toLocaleString("en-IN")}</div>
                    <div className="text-[10px] text-slate-400">estimated per year</div>
                  </div>
                </div>
                <p className="text-xs text-slate-600 mb-3">{p.meals}</p>
                <div className="flex flex-wrap gap-1.5 mb-4">
                  {(p.highlights || []).map((h) => (
                    <span key={h} className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#FBF8F3] border border-[#E5DFD3] text-slate-700">
                      ✓ {h}
                    </span>
                  ))}
                </div>
                <button
                  type="button"
                  disabled={savingId === p.id || !selectedHostelCode || selectedMeals.length === 0}
                  onClick={() => selectPlan(p.id)}
                  className={`w-full py-2.5 rounded-xl text-xs font-extrabold transition-colors ${
                    isSelected
                      ? "bg-emerald-600 text-white"
                      : "btn-primary"
                  }`}
                >
                  {savingId === p.id ? "Saving..." : isSelected ? "✓ Selected Plan" : "Select This Mess Plan"}
                </button>
              </div>
            );
          })}
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-[#E5DFD3] bg-[#FFFDF9] p-5 space-y-2.5">
          <h3 className="text-sm font-extrabold text-slate-900">Weekly Mess Menu Highlights</h3>
          <div className="space-y-1.5 text-xs text-slate-700">
            <div className="rounded-lg bg-stone-50 border border-stone-200 px-3 py-2"><strong>Breakfast (7:30–9:30 AM):</strong> Aloo Paratha / Poha, Sprouts, Bread-Butter, Tea &amp; Milk</div>
            <div className="rounded-lg bg-stone-50 border border-stone-200 px-3 py-2"><strong>Lunch (12:30–2:30 PM):</strong> Rajma/Dal Tadka, Seasonal Sabzi, Jeera Rice, Roti, Curd &amp; Salad</div>
            <div className="rounded-lg bg-stone-50 border border-stone-200 px-3 py-2"><strong>Evening Tea (5:00–6:00 PM):</strong> Masala Chai / Coffee &amp; Samosa / Sandwich</div>
            <div className="rounded-lg bg-stone-50 border border-stone-200 px-3 py-2"><strong>Dinner (7:30–9:30 PM):</strong> Paneer / Mix Veg, Dal Fry, Chapati, Pulao &amp; Sweet Dish</div>
          </div>
        </div>
        <div className="rounded-2xl border border-[#E5DFD3] bg-[#FFFDF9] p-5 space-y-2.5">
          <h3 className="text-sm font-extrabold text-slate-900">Submit Mess Food &amp; Hygiene Feedback</h3>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const fd = new FormData(e.currentTarget);
              const note = String(fd.get("messFeedback") || "").trim();
              if (!note) return;
              const r = await fetch(`${STUDENT_API}/complaints`, {
                method: "POST",
                headers: getStudentHeaders(true),
                body: JSON.stringify({
                  hostelCode: selectedHostelCode || mySub?.hostelCode || (studentGender === "Female" ? "GH-1" : "BH-1"),
                  category: "Other",
                  priority: "Low",
                  title: `Mess Feedback (${selectedHostelCode || mySub?.hostelCode || "Block Mess"})`,
                  description: note,
                }),
              });
              const d = await r.json().catch(() => ({}));
              setBanner(d.success ? "Mess feedback submitted to Block Warden & Mess Committee." : d.message || "Could not submit feedback.");
              e.currentTarget.reset();
            }}
            className="space-y-2.5"
          >
            <textarea name="messFeedback" required rows={3} placeholder="Share feedback on food quality, hygiene, or menu suggestions for your hostel mess..." className="w-full rounded-xl border border-[#E5DFD3] bg-white px-3 py-2 text-xs" />
            <button type="submit" className="btn-primary px-4 py-2 rounded-xl text-xs font-bold">Submit Mess Feedback</button>
          </form>
        </div>
      </div>
    </div>
  );
}

function HostelTourTab({ hostels, studentGender, onSelectHostel }) {
  const [filterWing, setFilterWing] = useState(studentGender === "Female" ? "Female" : "Male");
  const visible = (hostels || []).filter((h) => !filterWing || h.genderAllowed === filterWing);

  return (
    <div className="space-y-6 smooth-fade-in">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-extrabold text-slate-900">LPU Hostel Campus Tour</h2>
          <p className="text-xs text-slate-500">Explore verified boys&apos; and girls&apos; residential blocks, room capacities, and campus facilities.</p>
        </div>
        <div className="flex gap-2">
          {["Male", "Female"].map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => setFilterWing(g)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold border transition-colors ${
                filterWing === g
                  ? "bg-[var(--primary)] text-white border-[var(--primary)]"
                  : "bg-[#FFFDF9] text-slate-700 border-[#E5DFD3]"
              }`}
            >
              {g === "Male" ? "Boys Hostels (BH)" : "Girls Hostels (GH)"}
            </button>
          ))}
        </div>
      </div>

      <section className="overflow-hidden rounded-2xl border border-[#EADBC5] bg-[#FFFDF9] shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#F1E7D8] px-4 py-3 sm:px-5">
          <div>
            <h3 className="text-sm font-extrabold text-slate-900">Explore the LPU 360° Virtual Tour</h3>
            <p className="mt-0.5 text-xs text-slate-600">View the campus tour here, or open it in a separate tab.</p>
          </div>
          <a
            href="https://iviewd.com/lpu2/"
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-lg border border-orange-200 bg-orange-50 px-3 py-2 text-xs font-bold text-orange-800 hover:bg-orange-100"
          >
            Open virtual tour
          </a>
        </div>
        <iframe
          src="https://iviewd.com/lpu2/"
          title="LPU 360 degree virtual campus tour"
          loading="lazy"
          allow="fullscreen; gyroscope; accelerometer; xr-spatial-tracking"
          allowFullScreen
          referrerPolicy="strict-origin-https"
          className="h-[55vh] min-h-[420px] w-full bg-[#F8F0E4] sm:h-[68vh]"
        />
      </section>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {visible.map((h) => {
          const img = getFallbackImagesForHostel(h);
          return (
            <div key={h._id || h.code} className="glass-card rounded-2xl overflow-hidden flex flex-col">
              <div className="relative h-40 w-full overflow-hidden">
                <img src={img.imageUrl} alt={h.name} className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
                <span className="absolute top-2.5 left-2.5 text-[11px] font-extrabold px-2.5 py-0.5 rounded-md bg-white/95 text-slate-900">
                  {h.code}
                </span>
                <div className="absolute bottom-2.5 left-3 right-3 text-white">
                  <div className="font-extrabold text-sm">{h.name}</div>
                  <div className="text-[11px] text-white/85">{h.campusLocation || "LPU Campus Zone"}</div>
                </div>
              </div>
              <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                <div className="space-y-2">
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-500">Live Availability</span>
                    <span className="font-bold text-emerald-700">{h.availableBeds || 0} / {h.totalBeds || 360} beds</span>
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {(h.amenities || ["WiFi", "Mess", "Laundry", "Gym", "24/7 Security"]).slice(0, 5).map((a) => (
                      <span key={a} className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#FBF8F3] border border-[#E5DFD3] text-slate-700">
                        {a}
                      </span>
                    ))}
                  </div>
                </div>
                {h.genderAllowed === studentGender && (
                  <button
                    type="button"
                    onClick={() => onSelectHostel(h)}
                    className="btn-primary w-full py-2 rounded-xl text-xs font-bold"
                  >
                    Book in {h.code} →
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function loadRazorpayCheckoutScript() {
  if (typeof window === "undefined") return Promise.resolve(false);
  if (window.Razorpay) return Promise.resolve(true);
  return new Promise((resolve) => {
    const existing = document.querySelector('script[src="https://checkout.razorpay.com/v1/checkout.js"]');
    if (existing) {
      existing.addEventListener("load", () => resolve(true));
      existing.addEventListener("error", () => resolve(false));
      return;
    }
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

function PaymentsTab({ studentRoll, studentName, prefetchedData, onPaymentsSynced }) {
  const [payments, setPayments] = useState(() => prefetchedData?.payments || []);
  const [pendingDues, setPendingDues] = useState(() => prefetchedData?.pendingDues || []);
  const [loading, setLoading] = useState(() => !prefetchedData);
  const [paying, setPaying] = useState(false);
  const [razorpayPaying, setRazorpayPaying] = useState(false);
  const [razorpayReady, setRazorpayReady] = useState(() => (prefetchedData ? prefetchedData.razorpayReady : null));
  const [banner, setBanner] = useState(null);
  const [selectedAppId, setSelectedAppId] = useState(() => prefetchedData?.pendingDues?.[0]?.applicationId || "");
  const [paymentMethod, setPaymentMethod] = useState("UPI");
  const [transactionRef, setTransactionRef] = useState("");
  const [remarks, setRemarks] = useState("");

  const loadPayments = async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const [res, cfgRes] = await Promise.all([
        fetch(`${STUDENT_API}/payments/my`, { headers: getStudentHeaders() }),
        fetch(`${STUDENT_API}/payments/razorpay/config`, { headers: getStudentHeaders() }).catch(() => null),
      ]);
      const data = await res.json();
      let readyFlag = razorpayReady;
      if (cfgRes && cfgRes.ok) {
        const cfg = await cfgRes.json().catch(() => null);
        if (cfg?.success) {
          readyFlag = Boolean(cfg.configured);
          setRazorpayReady(readyFlag);
        }
      }
      if (data.success) {
        const nextPayments = data.data?.payments || [];
        const dues = data.data?.pendingDues || [];
        setPayments(nextPayments);
        setPendingDues(dues);
        if (dues.length > 0 && !selectedAppId) {
          setSelectedAppId(dues[0].applicationId);
        }
        if (onPaymentsSynced) {
          onPaymentsSynced({ payments: nextPayments, pendingDues: dues, razorpayReady: readyFlag });
        }
      }
    } catch (_) {
      if (!silent) setBanner({ type: "error", message: "Could not load payment records." });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPayments(Boolean(prefetchedData));
  }, [studentRoll]);

  const activePayment =
    payments.find((p) => ["PAID", "VERIFIED", "REFUND_REQUESTED"].includes(p.status)) || null;
  const lastRejectedPayment = !activePayment
    ? payments.find((p) => p.status === "FAILED" || p.status === "DISAPPROVED") || null
    : null;
  const canPay = !loading && !activePayment;

  const activeDue = pendingDues.find((d) => d.applicationId === selectedAppId) || pendingDues[0] || {
    applicationId: "",
    hostelName: "Annual Hostel + Mess Fee",
    hostelFee: 95000,
    messFee: 42000,
    securityDeposit: 5000,
    totalAmount: 142000,
  };

  const handlePay = async (e) => {
    e.preventDefault();
    if (!canPay) {
      setBanner({
        type: "error",
        message: `Payment ${activePayment?.paymentId || ""} is already recorded. You can only pay again if a transaction fails or is disapproved by the admin.`,
      });
      return;
    }
    if (paymentMethod === "Razorpay") {
      await handleRazorpayCheckout();
      return;
    }
    setBanner(null);
    setPaying(true);
    try {
      const res = await fetch(`${STUDENT_API}/payments/pay`, {
        method: "POST",
        headers: { ...getStudentHeaders(), "Content-Type": "application/json" },
        body: JSON.stringify({
          applicationId: activeDue.applicationId || "",
          paymentMethod,
          transactionRef,
          remarks,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setBanner({ type: "success", message: `Payment ${data.data.paymentId} recorded (₹${Number(data.data.totalAmount).toLocaleString("en-IN")}).` });
        setTransactionRef("");
        setRemarks("");
        setSelectedAppId("");
        await loadPayments();
      } else {
        setBanner({ type: "error", message: data.message || "Payment failed." });
        if (res.status === 409) await loadPayments();
      }
    } catch (_) {
      setBanner({ type: "error", message: "Network error while submitting payment." });
    } finally {
      setPaying(false);
    }
  };

  const handleRazorpayCheckout = async () => {
    if (!canPay) {
      setBanner({
        type: "error",
        message: `Payment ${activePayment?.paymentId || ""} is already recorded. You can only pay again if a transaction fails or is disapproved by the admin.`,
      });
      return;
    }
    setBanner(null);
    setRazorpayPaying(true);
    try {
      const loaded = await loadRazorpayCheckoutScript();
      if (!loaded || typeof window.Razorpay !== "function") {
        setBanner({ type: "error", message: "Could not load Razorpay Checkout SDK. Check internet connection." });
        setRazorpayPaying(false);
        return;
      }

      const orderRes = await fetch(`${STUDENT_API}/payments/razorpay/order`, {
        method: "POST",
        headers: { ...getStudentHeaders(), "Content-Type": "application/json" },
        body: JSON.stringify({ applicationId: activeDue.applicationId || "" }),
      });
      const orderData = await orderRes.json().catch(() => ({}));
      if (!orderRes.ok || !orderData.success || !orderData.data) {
        setBanner({ type: "error", message: orderData.message || "Could not create Razorpay order." });
        if (orderRes.status === 409) await loadPayments();
        setRazorpayPaying(false);
        return;
      }

      const { orderId, amount, currency, keyId, student } = orderData.data;
      const rzp = new window.Razorpay({
        key: keyId,
        amount,
        currency: currency || "INR",
        name: "LPU Hostel Portal",
        description: `${activeDue.hostelName || "Hostel & Mess Fee"} (${activeDue.applicationId || "General"})`,
        order_id: orderId,
        prefill: {
          name: student?.name || studentName || "LPU Student",
          email: student?.email || "",
        },
        notes: {
          rollNumber: student?.rollNumber || studentRoll || "",
          applicationId: activeDue.applicationId || "GENERAL",
        },
        theme: { color: "#F97316" },
        modal: {
          ondismiss: () => {
            setRazorpayPaying(false);
            setBanner({ type: "error", message: "Razorpay checkout cancelled before completion." });
          },
        },
        handler: async (response) => {
          try {
            const verifyRes = await fetch(`${STUDENT_API}/payments/razorpay/verify`, {
              method: "POST",
              headers: { ...getStudentHeaders(), "Content-Type": "application/json" },
              body: JSON.stringify({
                applicationId: activeDue.applicationId || "",
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
                remarks,
              }),
            });
            const verifyData = await verifyRes.json().catch(() => ({}));
            if (verifyRes.ok && verifyData.success) {
              setBanner({
                type: "success",
                message: `Verified via Razorpay! Receipt ${verifyData.data.paymentId} (Ref: ${response.razorpay_payment_id}) — ₹${Number(verifyData.data.totalAmount).toLocaleString("en-IN")}.`,
              });
              setRemarks("");
              setSelectedAppId("");
              await loadPayments();
            } else {
              setBanner({ type: "error", message: verifyData.message || "Razorpay signature verification failed." });
            }
          } catch (_) {
            setBanner({ type: "error", message: "Network error while verifying Razorpay payment." });
          } finally {
            setRazorpayPaying(false);
          }
        },
      });
      rzp.on("payment.failed", async (resp) => {
        setRazorpayPaying(false);
        const failReason = resp?.error?.description || resp?.error?.reason || "Razorpay transaction failed";
        try {
          await fetch(`${STUDENT_API}/payments/razorpay/failed`, {
            method: "POST",
            headers: { ...getStudentHeaders(), "Content-Type": "application/json" },
            body: JSON.stringify({
              applicationId: activeDue.applicationId || "",
              razorpay_order_id: resp?.error?.metadata?.order_id || orderId,
              razorpay_payment_id: resp?.error?.metadata?.payment_id || "",
              reason: failReason,
            }),
          });
          await loadPayments();
        } catch (_) {}
        setBanner({ type: "error", message: `${failReason}. You can retry your payment below.` });
      });
      rzp.open();
    } catch (_) {
      setBanner({ type: "error", message: "Network error while launching Razorpay Checkout." });
      setRazorpayPaying(false);
    }
  };

  const printReceipt = (p) => {
    const w = window.open("", "_blank", "width=760,height=620");
    if (!w) return;
    w.document.write(`<!doctype html><html><head><title>Fee Receipt ${p.paymentId}</title>
      <style>
        body { font-family: 'Segoe UI', Arial, sans-serif; margin: 28px; color: #1c1917; }
        .card { border: 2px solid #f97316; border-radius: 14px; padding: 24px; max-width: 700px; margin: 0 auto; }
        table { width: 100%; border-collapse: collapse; margin: 14px 0; font-size: 13px; }
        th, td { border: 1px solid #d6d3d1; padding: 8px 10px; text-align: left; }
        th { background: #fafaf9; width: 36%; }
        .btn { background: #f97316; color: #fff; border: none; padding: 10px 18px; border-radius: 8px; font-weight: 700; cursor: pointer; }
        @media print { .btn { display: none; } }
      </style></head><body><div class="card">
      <h2 style="margin:0;color:#ea580c;">LPU HOSTEL FEE RECEIPT</h2>
      <p style="margin:4px 0 14px;font-size:12px;color:#57534e;">Academic Session 2026-27 · Status: <strong>${p.status}</strong></p>
      <table>
        <tr><th>Payment ID</th><td><strong>${p.paymentId}</strong></td></tr>
        <tr><th>Transaction Ref</th><td>${p.transactionRef || "—"} (${p.paymentMethod})</td></tr>
        <tr><th>Student</th><td>${p.studentName || studentName} (${p.studentRollNumber})</td></tr>
        <tr><th>Application / Hostel</th><td>${p.applicationId || "General"} · ${p.hostelName || "—"} ${p.roomNumber ? `(Room ${p.roomNumber})` : ""}</td></tr>
        <tr><th>Hostel Fee</th><td>₹${Number(p.hostelFee || 0).toLocaleString("en-IN")}</td></tr>
        <tr><th>Mess Fee</th><td>₹${Number(p.messFee || 0).toLocaleString("en-IN")}</td></tr>
        <tr><th>Security Deposit</th><td>₹${Number(p.securityDeposit || 0).toLocaleString("en-IN")}</td></tr>
        <tr><th>Total Paid</th><td><strong>₹${Number(p.totalAmount || 0).toLocaleString("en-IN")}</strong></td></tr>
      </table>
      <button class="btn" onclick="window.print()">Print / Save PDF</button>
      </div></body></html>`);
    w.document.close();
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-bold text-stone-900">Hostel Fee &amp; Payment Portal</h2>
        <p className="text-xs text-stone-500 mt-0.5">Pay annual hostel, mess, and security deposit fees online and download receipts.</p>
      </div>

      {banner && (
        <div className={`p-4 rounded-xl border text-sm font-semibold ${banner.type === "success" ? "bg-emerald-50 border-emerald-200 text-emerald-800" : "bg-red-50 border-red-200 text-red-700"}`}>
          {banner.message}
        </div>
      )}

      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-white border border-[var(--border)] rounded-2xl p-6 shadow-sm">
          <h3 className="font-bold text-stone-900 mb-4">Fee Breakdown</h3>
          {pendingDues.length > 0 && (
            <div className="mb-4">
              <label className="block text-xs font-bold text-stone-700 mb-1.5">Select Application</label>
              <select
                value={activeDue.applicationId}
                onChange={(e) => setSelectedAppId(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm bg-white"
              >
                {pendingDues.map((d) => (
                  <option key={d.applicationId} value={d.applicationId}>
                    {d.applicationId} — {d.hostelName} ({d.status})
                  </option>
                ))}
              </select>
            </div>
          )}
          <div className="space-y-2.5 text-sm">
            <div className="flex justify-between py-2 border-b border-stone-100">
              <span className="text-stone-600">Annual Hostel Fee</span>
              <span className="font-bold text-stone-900">₹{Number(activeDue.hostelFee).toLocaleString("en-IN")}</span>
            </div>
            <div className="flex justify-between py-2 border-b border-stone-100">
              <span className="text-stone-600">Annual Mess Fee</span>
              <span className="font-bold text-stone-900">₹{Number(activeDue.messFee).toLocaleString("en-IN")}</span>
            </div>
            <div className="flex justify-between py-2 border-b border-stone-100">
              <span className="text-stone-600">Refundable Security Deposit</span>
              <span className="font-bold text-stone-900">₹{Number(activeDue.securityDeposit).toLocaleString("en-IN")}</span>
            </div>
            <div className="flex justify-between pt-2 text-base">
              <span className="font-extrabold text-stone-900">Total Payable</span>
              <span className="font-black text-[var(--primary)]">₹{Number(activeDue.totalAmount).toLocaleString("en-IN")}</span>
            </div>
          </div>
        </div>

        <div className="bg-white border border-[var(--border)] rounded-2xl p-6 shadow-sm space-y-5">
          {loading ? (
            <div className="py-10 text-center text-sm text-stone-500">Checking your payment status...</div>
          ) : activePayment ? (
            <div className="space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="font-bold text-stone-900 text-base">
                    {activePayment.status === "VERIFIED"
                      ? "Fee Payment Verified"
                      : activePayment.status === "REFUND_REQUESTED"
                      ? "Refund Request Under Review"
                      : "Fee Payment Submitted"}
                  </h3>
                  <p className="text-xs text-stone-500 mt-1">
                    Only one fee payment per student is allowed. You can submit a new payment only if this transaction fails or is disapproved by the Admin/Warden.
                  </p>
                </div>
                <span className={`text-xs font-extrabold px-2.5 py-1 rounded-full shrink-0 ${
                  activePayment.status === "VERIFIED"
                    ? "bg-emerald-100 text-emerald-800"
                    : activePayment.status === "REFUND_REQUESTED"
                    ? "bg-amber-100 text-amber-800"
                    : "bg-blue-100 text-blue-800"
                }`}>
                  {activePayment.status}
                </span>
              </div>

              <div className="rounded-xl border border-stone-200 bg-stone-50/70 p-4 space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-stone-500">Payment ID</span>
                  <span className="font-mono font-bold text-stone-900">{activePayment.paymentId}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-stone-500">Amount Paid</span>
                  <span className="font-bold text-stone-900">₹{Number(activePayment.totalAmount || 0).toLocaleString("en-IN")}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-stone-500">Method / Reference</span>
                  <span className="font-semibold text-stone-800">{activePayment.paymentMethod} · {activePayment.transactionRef || "—"}</span>
                </div>
                {activePayment.remarks && (
                  <div className="flex justify-between gap-4">
                    <span className="text-stone-500 shrink-0">Remarks</span>
                    <span className="text-stone-700 text-right">{activePayment.remarks}</span>
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={() => printReceipt(activePayment)}
                className="btn-primary w-full py-3 rounded-xl text-sm font-extrabold"
              >
                View / Print Receipt →
              </button>
            </div>
          ) : (
            <>
              {lastRejectedPayment && (
                <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-800 font-semibold">
                  Previous payment <span className="font-mono font-bold">{lastRejectedPayment.paymentId}</span> was{" "}
                  <strong>{lastRejectedPayment.status}</strong>
                  {lastRejectedPayment.remarks ? ` (${lastRejectedPayment.remarks})` : ""}. Payment is unlocked — please retry below.
                </div>
              )}

              <div className="rounded-xl border border-orange-200 bg-orange-50/60 p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <h3 className="font-extrabold text-sm text-stone-900">Instant Online Payment (Razorpay)</h3>
                    <p className="text-[11px] text-stone-600 mt-0.5">Pay securely via UPI, Cards, or NetBanking with instant verification.</p>
                  </div>
                  <span className={`text-[10px] font-black px-2 py-0.5 rounded-full border shrink-0 ${
                    razorpayReady === true
                      ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                      : razorpayReady === false
                        ? "bg-amber-50 text-amber-800 border-amber-200"
                        : "bg-stone-100 text-stone-600 border-stone-200"
                  }`}>
                    {razorpayReady === true ? "Gateway Ready" : razorpayReady === false ? "Add Test Keys" : "Razorpay"}
                  </span>
                </div>
                <button
                  type="button"
                  disabled={razorpayPaying || paying}
                  onClick={handleRazorpayCheckout}
                  className="btn-primary w-full py-3 rounded-xl text-sm font-extrabold disabled:opacity-60"
                >
                  {razorpayPaying
                    ? "Opening Razorpay Checkout…"
                    : `Pay ₹${Number(activeDue.totalAmount).toLocaleString("en-IN")} Online with Razorpay →`}
                </button>
                {razorpayReady === false && (
                  <p className="text-[11px] text-amber-800 leading-snug">
                    Add <code className="font-mono font-bold">RAZORPAY_KEY_ID</code> &amp; <code className="font-mono font-bold">RAZORPAY_KEY_SECRET</code> to <code className="font-mono">.env</code> / Vercel Environment Variables to launch live Test Mode checkout.
                  </p>
                )}
              </div>

              <form onSubmit={handlePay} className="pt-2 border-t border-stone-100 space-y-3.5">
                <h4 className="font-bold text-xs uppercase tracking-wider text-stone-500">Or Record Manual / Challan Reference</h4>
                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1.5">Payment Method</label>
                  <select
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm bg-white"
                  >
                    <option value="Razorpay">Razorpay Online Gateway (UPI / Card / NetBanking)</option>
                    <option value="UPI">UPI (GPay / PhonePe / Paytm)</option>
                    <option value="Card">Debit / Credit Card</option>
                    <option value="NetBanking">Net Banking</option>
                    <option value="Challan">University Challan</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1.5">Transaction / UPI Reference (optional)</label>
                  <input
                    type="text"
                    value={transactionRef}
                    onChange={(e) => setTransactionRef(e.target.value)}
                    placeholder="Auto-generated if left blank"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1.5">Remarks (optional)</label>
                  <input
                    type="text"
                    value={remarks}
                    onChange={(e) => setRemarks(e.target.value)}
                    placeholder="e.g. Fall 2026 Semester Hostel Fee"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm"
                  />
                </div>
                <button
                  type="submit"
                  disabled={paying || razorpayPaying}
                  className="w-full py-2.5 rounded-xl border border-stone-300 bg-stone-50 hover:bg-stone-100 text-stone-800 text-xs font-bold disabled:opacity-60 transition-colors"
                >
                  {paying ? "Recording Payment..." : `Record Manual Payment (₹${Number(activeDue.totalAmount).toLocaleString("en-IN")})`}
                </button>
              </form>
            </>
          )}
        </div>
      </div>

      <div className="bg-white border border-[var(--border)] rounded-2xl p-6 shadow-sm">
        <h3 className="font-bold text-stone-900 mb-4">Payment History</h3>
        {loading ? (
          <p className="text-sm text-stone-500">Loading payments...</p>
        ) : payments.length === 0 ? (
          <p className="text-sm text-stone-500">No payments recorded yet.</p>
        ) : (
          <div className="space-y-3">
            {payments.map((p) => (
              <div key={p.paymentId} className="p-4 rounded-xl border border-stone-200 bg-stone-50/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-bold text-sm text-stone-900">{p.paymentId}</span>
                    <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                      p.status === "VERIFIED" ? "bg-emerald-100 text-emerald-800" :
                      p.status === "PAID" ? "bg-blue-100 text-blue-800" :
                      p.status === "DISAPPROVED" ? "bg-rose-100 text-rose-700" :
                      p.status === "FAILED" ? "bg-red-100 text-red-700" : "bg-amber-100 text-amber-800"
                    }`}>{p.status}</span>
                    <span className="text-xs text-stone-500">{p.paymentMethod} · {p.transactionRef}</span>
                  </div>
                  <div className="text-xs text-stone-600 mt-1">
                    {p.applicationId || "General"} · {p.hostelName || "LPU Hostel"} · Paid ₹{Number(p.totalAmount).toLocaleString("en-IN")}
                    {p.remarks ? ` · ${p.remarks}` : ""}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {(p.status === "PAID" || p.status === "VERIFIED") && (
                    <button
                      type="button"
                      onClick={async () => {
                        const reason = window.prompt("Reason for refund request:");
                        if (!reason) return;
                        const res = await fetch(`${STUDENT_API}/payments/${p.paymentId}/refund`, {
                          method: "POST",
                          headers: getStudentHeaders(true),
                          body: JSON.stringify({ reason }),
                        });
                        const d = await res.json().catch(() => ({}));
                        if (d.success) {
                          setBanner({ type: "success", message: d.message || "Refund requested." });
                          loadPayments();
                        } else {
                          setBanner({ type: "error", message: d.message || "Could not request refund." });
                        }
                      }}
                      className="text-xs font-bold px-3 py-2 rounded-xl border border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100"
                    >
                      Request Refund
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => printReceipt(p)}
                    className="text-xs font-bold px-3.5 py-2 rounded-xl bg-orange-50 text-[var(--primary)] border border-orange-200 hover:bg-orange-100"
                  >
                    View / Print Receipt
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
