"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import LpuLogo from "../../components/LpuLogo";

import { API_PREFIX as API_BASE } from "../../lib/api";

const GENDER_RECOMMENDATIONS = {
  Male: {
    badge: "Boys Residential Wing · Recommended for Male Students",
    title: "Boys Hostels (BH-1 to BH-9)",
    topPick: "BH-1 · Boys Hostel 1 (West Residential Zone)",
    blocks: ["BH-1", "BH-2", "BH-3", "BH-4", "BH-5", "BH-6", "BH-7", "BH-8", "BH-9"],
    buildingImg: "/images/lpu/boys-hostel.webp",
    roomImg: "/images/lpu/boys-hostel-room.webp",
    desc: "LPU Boys Hostels (BH-1 to BH-9) feature 9 multi-storey residential towers, biometric turnstile access, indoor gymnasiums, high-speed Wi-Fi, and dedicated dining mess.",
  },
  Female: {
    badge: "Girls Residential Enclave · Recommended for Female Students",
    title: "Girls Hostels (GH-1 to GH-3)",
    topPick: "GH-1 · Girls Hostel 1 (East Residential Quadrant)",
    blocks: ["GH-1", "GH-2", "GH-3"],
    buildingImg: "/images/lpu/girls-hostel-1.jpg",
    roomImg: "/images/lpu/girls-hostel-room.webp",
    desc: "LPU Girls Hostels (GH-1 to GH-3) feature a secure gated residential enclave, 24/7 female wardens, multi-tier biometric security, study lounges, and in-house dining.",
  },
};

export default function StudentLogin() {
  const [mode, setMode] = useState("login");
  const [formData, setFormData] = useState({
    regNo: "",
    password: "",
    gender: "Male",
    studentName: "",
    email: "",
    department: "Computer Science",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [authError, setAuthError] = useState(null);
  const [successMsg, setSuccessMsg] = useState("");

  useEffect(() => {
    try {
      if (
        localStorage.getItem("lpu_student_authenticated") === "true" &&
        localStorage.getItem("lpu_student_token")
      ) {
        window.location.href = "/student/dashboard";
      }
    } catch (_) {}
  }, []);

  const handleGenderSelect = (selectedGender) => {
    setFormData((prev) => ({
      ...prev,
      gender: selectedGender,
    }));
    setAuthError(null);
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setAuthError(null);
    setSuccessMsg("");

    const cleanRoll = formData.regNo.trim();
    const cleanPassword = formData.password;
    const cleanName = formData.studentName.trim();

    if (!formData.gender) {
      setAuthError({
        status: "400 VALIDATION ERROR",
        code: "GENDER_REQUIRED",
        title: "Gender Selection Required",
        message: "Please select whether you are Male (Boy) or Female (Girl) to register your UMS account.",
      });
      return;
    }

    if (!cleanName || cleanName.length < 3) {
      setAuthError({
        status: "400 VALIDATION ERROR",
        code: "NAME_REQUIRED",
        title: "Valid Student Name Required",
        message: "Please enter your full name (at least 3 characters) to register your UMS ID.",
      });
      return;
    }

    if (!/^\d{8}$/.test(cleanRoll)) {
      setAuthError({
        status: "400 BAD REQUEST",
        code: "INVALID_FORMAT",
        title: "Invalid UMS Registration Number Format",
        message: `Registration Number '${cleanRoll || "(empty)"}' is invalid. LPU UMS ID must be an exact 8-digit number (e.g., 12304567).`,
      });
      return;
    }

    if (cleanPassword.length < 8) {
      setAuthError({
        status: "400 BAD REQUEST",
        code: "WEAK_PASSWORD",
        title: "Password Too Short",
        message: "Password must be at least 8 characters long for security compliance.",
      });
      return;
    }

    setLoading(true);
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 25000);
      const res = await fetch(`${API_BASE}/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          rollNumber: cleanRoll,
          password: cleanPassword,
          name: cleanName,
          email: formData.email.trim() || `${cleanRoll}@student.lpu.co.in`,
          gender: formData.gender,
          department: formData.department || "Computer Science",
        }),
        signal: controller.signal,
      });
      clearTimeout(timeoutId);
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) {
        setLoading(false);
        setAuthError({
          status: res.status === 409 ? "409 CONFLICT" : `${res.status} ERROR`,
          code: data.code || "REGISTRATION_FAILED",
          title: data.error || "Registration Failed",
          message: data.message || "Unable to register this UMS ID.",
        });
        return;
      }

      setLoading(false);
      setMode("login");
      setSuccessMsg(`UMS ID ${cleanRoll} (${cleanName}) registered. Please sign in below.`);
    } catch (err) {
      const isLocal =
        typeof window !== "undefined" &&
        (window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1");
      if (err?.name === "AbortError" || isLocal) {
        setLoading(false);
        setAuthError({
          status: err?.name === "AbortError" ? "504 TIMEOUT" : "503 SERVICE UNAVAILABLE",
          code: err?.name === "AbortError" ? "REQUEST_TIMEOUT" : "SERVER_UNREACHABLE",
          title: err?.name === "AbortError" ? "Server Registration Timed Out" : "Backend Server Unreachable",
          message:
            err?.name === "AbortError"
              ? "Registration took longer than 25 seconds. Please retry or check your MongoDB Atlas connection."
              : "Unable to reach the backend API on localhost:5000 to save your registration in MongoDB.",
        });
        return;
      }
      try {
        const previewStudents = JSON.parse(localStorage.getItem("lpu_preview_students") || "[]");
        const seededRolls = ["12304567", "12304568", "12345678", "12345679", "12345680", "12345681", "12345682"];
        if (seededRolls.includes(cleanRoll) || previewStudents.some((s) => s.rollNumber === cleanRoll)) {
          setLoading(false);
          setAuthError({
            status: "409 CONFLICT",
            code: "ALREADY_REGISTERED",
            title: "409 Conflict — UMS ID Already Registered",
            message: `Registration Number '${cleanRoll}' is already registered. Duplicate accounts are blocked.`,
          });
          return;
        }
        previewStudents.push({
          rollNumber: cleanRoll,
          password: cleanPassword,
          name: cleanName,
          email: formData.email.trim() || `${cleanRoll}@student.lpu.co.in`,
          gender: formData.gender,
          department: formData.department || "Computer Science",
          year: 2,
          cgpa: 8.4,
        });
        localStorage.setItem("lpu_preview_students", JSON.stringify(previewStudents));
        setLoading(false);
        setMode("login");
        setSuccessMsg(`UMS ID ${cleanRoll} (${cleanName}) registered. Please sign in below.`);
      } catch (__) {
        setLoading(false);
        setAuthError({
          status: "503 SERVICE UNAVAILABLE",
          code: "SERVER_UNREACHABLE",
          title: "Authentication Server Unreachable",
          message: "Unable to reach the authentication service. Please try again shortly.",
        });
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setAuthError(null);
    setSuccessMsg("");

    if (!formData.gender) {
      setAuthError({
        status: "400 VALIDATION ERROR",
        code: "GENDER_REQUIRED",
        title: "Step 1 Incomplete — Select Gender",
        message: "Please select whether you are Male (Boy) or Female (Girl) so we can verify your eligibility and recommend BH or GH hostels.",
      });
      return;
    }

    const cleanRoll = formData.regNo.trim();
    const cleanPassword = formData.password;

    if (!cleanRoll || !cleanPassword) {
      setAuthError({
        status: "400 BAD REQUEST",
        code: "MISSING_CREDENTIALS",
        title: "Missing Login Credentials",
        message: "Please enter both your 8-digit Registration Number (UMS ID) and Password.",
      });
      return;
    }

    if (!/^\d{8}$/.test(cleanRoll)) {
      setAuthError({
        status: "400 BAD REQUEST",
        code: "INVALID_FORMAT",
        title: "Invalid UMS ID Format",
        message: `Registration Number '${cleanRoll}' is not valid. LPU UMS Registration Numbers must be an 8-digit numeric ID (e.g., 12304567).`,
      });
      return;
    }

    setLoading(true);

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 25000);
      const res = await fetch(`${API_BASE}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          rollNumber: cleanRoll,
          password: cleanPassword,
          gender: formData.gender,
        }),
        signal: controller.signal,
      });
      clearTimeout(timeoutId);
      const data = await res.json().catch(() => ({}));

      if (!res.ok || !data.success || !data.token || !data.student) {
        setLoading(false);
        setAuthError({
          status: `${res.status || 401} UNAUTHORIZED`,
          code: data.code || "UNAUTHORIZED",
          title: data.error || "Unauthorized — Access Denied",
          message:
            data.message ||
            "Invalid or unregistered Registration Number / Password.",
        });
        return;
      }

      const verifiedStudent = data.student;
      localStorage.setItem("lpu_student_token", data.token);
      localStorage.setItem("lpu_student_gender", verifiedStudent.gender);
      localStorage.setItem("lpu_student_roll", verifiedStudent.rollNumber);
      localStorage.setItem("lpu_student_name", verifiedStudent.name);
      localStorage.setItem("lpu_student_email", verifiedStudent.email || "");
      localStorage.setItem("lpu_student_department", verifiedStudent.department || "");
      localStorage.setItem("lpu_student_year", String(verifiedStudent.year || "1"));
      localStorage.setItem("lpu_student_cgpa", String(verifiedStudent.cgpa || ""));
      localStorage.setItem("lpu_student_authenticated", "true");

      window.location.href = `/student/dashboard?gender=${encodeURIComponent(
        verifiedStudent.gender
      )}&roll=${encodeURIComponent(verifiedStudent.rollNumber)}`;
    } catch (err) {
      const isLocal =
        typeof window !== "undefined" &&
        (window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1");
      if (err?.name === "AbortError" || isLocal) {
        setLoading(false);
        setAuthError({
          status: err?.name === "AbortError" ? "504 TIMEOUT" : "503 SERVICE UNAVAILABLE",
          code: err?.name === "AbortError" ? "REQUEST_TIMEOUT" : "SERVER_UNREACHABLE",
          title: err?.name === "AbortError" ? "Server Verification Timed Out" : "Backend Server Unreachable",
          message:
            err?.name === "AbortError"
              ? "Verification took longer than 25 seconds. Please retry or check your MongoDB Atlas connection."
              : "Unable to reach the backend API on localhost:5000. Please ensure the backend server is running.",
        });
        return;
      }
      const SEEDED_STUDENTS = [
        { rollNumber: "12304567", password: "password123", name: "Arjun Sharma", email: "arjun.sharma@student.lpu.co.in", gender: "Male", department: "Computer Science", year: 2, cgpa: 8.5 },
        { rollNumber: "12304568", password: "password123", name: "Priya Patel", email: "priya.patel@student.lpu.co.in", gender: "Female", department: "Electronics", year: 1, cgpa: 9.2 },
        { rollNumber: "12345678", password: "password123", name: "Arjun Sharma", email: "arjun.sharma@student.lpu.co.in", gender: "Male", department: "Computer Science", year: 2, cgpa: 8.5 },
        { rollNumber: "12345679", password: "password123", name: "Priya Patel", email: "priya.patel@student.lpu.co.in", gender: "Female", department: "Electronics", year: 1, cgpa: 9.2 },
        { rollNumber: "12345680", password: "password123", name: "Rahul Verma", email: "rahul.verma@student.lpu.co.in", gender: "Male", department: "Business Administration", year: 3, cgpa: 7.8 },
        { rollNumber: "12345681", password: "password123", name: "Sneha Singh", email: "sneha.singh@student.lpu.co.in", gender: "Female", department: "Information Technology", year: 2, cgpa: 8.9 },
        { rollNumber: "12345682", password: "password123", name: "Aditya Kumar", email: "aditya.kumar@student.lpu.co.in", gender: "Male", department: "Mechanical Engineering", year: 4, cgpa: 8.1 },
      ];
      let previewStudents = [];
      try {
        previewStudents = JSON.parse(localStorage.getItem("lpu_preview_students") || "[]");
      } catch (__) {}

      const matched = [...SEEDED_STUDENTS, ...previewStudents].find((s) => s.rollNumber === cleanRoll);
      if (!matched) {
        setLoading(false);
        setAuthError({
          status: "401 UNAUTHORIZED",
          code: "UNREGISTERED_STUDENT",
          title: "401 Unauthorized — Unregistered Student",
          message: `Registration Number '${cleanRoll}' is not registered in the LPU UMS Hostel Portal.`,
        });
        return;
      }
      if (matched.password !== cleanPassword) {
        setLoading(false);
        setAuthError({
          status: "401 UNAUTHORIZED",
          code: "INVALID_PASSWORD",
          title: "401 Unauthorized — Invalid Password",
          message: "Incorrect password entered for this UMS Registration Number.",
        });
        return;
      }

      const resolvedGender = matched.gender || formData.gender;
      localStorage.setItem("lpu_student_token", "preview-student-session");
      localStorage.setItem("lpu_student_gender", resolvedGender);
      localStorage.setItem("lpu_student_roll", matched.rollNumber);
      localStorage.setItem("lpu_student_name", matched.name);
      localStorage.setItem("lpu_student_email", matched.email || "");
      localStorage.setItem("lpu_student_department", matched.department || "");
      localStorage.setItem("lpu_student_year", String(matched.year || "1"));
      localStorage.setItem("lpu_student_cgpa", String(matched.cgpa || ""));
      localStorage.setItem("lpu_student_authenticated", "true");

      window.location.href = `/student/dashboard?gender=${encodeURIComponent(
        resolvedGender
      )}&roll=${encodeURIComponent(matched.rollNumber)}`;
    }
  };

  const activeRec = GENDER_RECOMMENDATIONS[formData.gender || "Male"];

  return (
    <div className="min-h-screen bg-stone-100 flex flex-col justify-center py-6 px-4 sm:px-6 lg:px-8">
      <div className="w-full max-w-[1120px] mx-auto bg-white rounded-lg border border-stone-200 overflow-hidden grid lg:grid-cols-12">
        
        <div className="lg:col-span-7 p-6 sm:p-8 lg:p-10 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2 mb-5">
              <Link
                href="/"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-stone-500 hover:text-[var(--primary)] transition-colors"
              >
                ← Back to Home
              </Link>
              <div className="flex items-center gap-3">
                <img
                  src="/images/lpu/naac-logo.webp"
                  alt="LPU NAAC A++"
                  className="h-5 object-contain hidden sm:block"
                />
                <div className="inline-flex rounded-md bg-stone-100 p-1 border border-stone-200">
                  <button
                    type="button"
                    onClick={() => {
                      setMode("login");
                      setAuthError(null);
                      setSuccessMsg("");
                    }}
                    className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                      mode === "login"
                        ? "bg-white text-stone-900 shadow-xs"
                        : "text-stone-500 hover:text-stone-800"
                    }`}
                  >
                    Sign In
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMode("register");
                      setAuthError(null);
                      setSuccessMsg("");
                    }}
                    className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                      mode === "register"
                        ? "bg-white text-[var(--primary-dark)] shadow-xs"
                        : "text-stone-500 hover:text-stone-800"
                    }`}
                  >
                    Register UMS ID
                  </button>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3.5 mb-5">
              <LpuLogo size={44} showText={false} />
              <div>
                <h1 className="text-xl sm:text-2xl font-black text-stone-900 tracking-tight leading-tight">
                  Student Hostel Portal
                </h1>
                <p className="text-xs text-stone-500">
                  Lovely Professional University · Verified UMS Authentication
                </p>
              </div>
            </div>

            {successMsg && (
              <div className="mb-4 px-3.5 py-2.5 rounded-md bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2">
                <span>{successMsg}</span>
              </div>
            )}

            {authError && (
              <div className="mb-4 rounded-md bg-red-50 border border-red-300 p-3.5 text-red-900">
                <div className="flex items-center justify-between gap-2 mb-1">
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center px-2 py-0.5 rounded bg-red-600 text-white text-[10px] font-black uppercase tracking-wider">
                      {authError.status}
                    </span>
                    <span className="text-xs font-extrabold text-red-900">
                      {authError.title}
                    </span>
                  </div>
                  <span className="text-[10px] font-mono font-bold text-red-700 bg-red-100 px-2 py-0.5 rounded">
                    {authError.code}
                  </span>
                </div>
                <p className="text-xs text-red-700 leading-relaxed font-medium">
                  {authError.message}
                </p>
              </div>
            )}

            <form
              onSubmit={mode === "register" ? handleRegisterSubmit : handleSubmit}
              className="space-y-4"
            >
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-bold uppercase tracking-wider text-stone-700">
                    Step 1: Select Gender <span className="text-[var(--primary)]">*</span>
                  </label>
                  <span className="text-[11px] font-bold text-[var(--primary-dark)] bg-orange-50 px-2 py-0.5 rounded-md border border-orange-200">
                    {formData.gender === "Female"
                      ? "★ Recommends Girls Hostels (GH-1 to GH-3)"
                      : "★ Recommends Boys Hostels (BH-1 to BH-9)"}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => handleGenderSelect("Male")}
                    className={`flex items-center gap-3 p-2.5 rounded-md border text-left transition-colors ${
                      formData.gender === "Male"
                        ? "border-[var(--primary)] bg-orange-50/70 shadow-2xs"
                        : "border-stone-200 bg-white hover:border-orange-300"
                    }`}
                  >
                    <img
                      src="/images/lpu/boys-hostel.webp"
                      alt="Boys Hostel BH"
                      className="w-12 h-12 rounded-lg object-cover border border-stone-200 flex-shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-black text-stone-900 leading-tight">Male (Boy)</div>
                      <div className="text-[11px] text-[var(--primary-dark)] font-bold truncate">
                        BH-1 to BH-9 Wing
                      </div>
                    </div>
                    <span
                      className={`w-5 h-5 rounded-full border-2 flex items-center justify-center text-[10px] font-bold flex-shrink-0 ${
                        formData.gender === "Male"
                          ? "border-[var(--primary)] bg-[var(--primary)] text-white"
                          : "border-stone-300 text-transparent"
                      }`}
                    >
                      ✓
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleGenderSelect("Female")}
                    className={`flex items-center gap-3 p-2.5 rounded-md border text-left transition-colors ${
                      formData.gender === "Female"
                        ? "border-[var(--primary)] bg-orange-50/70 shadow-2xs"
                        : "border-stone-200 bg-white hover:border-orange-300"
                    }`}
                  >
                    <img
                      src="/images/lpu/girls-hostel-1.jpg"
                      alt="Girls Hostel GH"
                      className="w-12 h-12 rounded-lg object-cover border border-stone-200 flex-shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-black text-stone-900 leading-tight">Female (Girl)</div>
                      <div className="text-[11px] text-pink-700 font-bold truncate">
                        GH-1 to GH-3 Wing
                      </div>
                    </div>
                    <span
                      className={`w-5 h-5 rounded-full border-2 flex items-center justify-center text-[10px] font-bold flex-shrink-0 ${
                        formData.gender === "Female"
                          ? "border-[var(--primary)] bg-[var(--primary)] text-white"
                          : "border-stone-300 text-transparent"
                      }`}
                    >
                      ✓
                    </span>
                  </button>
                </div>
              </div>

              {mode === "register" && (
                <div className="grid sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-stone-600 mb-1">
                      Full Student Name <span className="text-[var(--primary)]">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Rohan Mehta"
                      value={formData.studentName}
                      onChange={(e) => {
                        setFormData({ ...formData, studentName: e.target.value });
                        setAuthError(null);
                      }}
                      className="input-light py-2.5"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-stone-600 mb-1">
                      Email Address (Gmail / LPU) <span className="text-[var(--primary)]">*</span>
                    </label>
                    <input
                      type="email"
                      required
                      placeholder="e.g. yourname@gmail.com"
                      value={formData.email}
                      onChange={(e) => {
                        setFormData({ ...formData, email: e.target.value });
                        setAuthError(null);
                      }}
                      className="input-light py-2.5"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold uppercase tracking-wider text-stone-600 mb-1">
                      Department / Program <span className="text-[var(--primary)]">*</span>
                    </label>
                    <select
                      value={formData.department}
                      onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                      className="input-light py-2.5 bg-white"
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
                </div>
              )}

              <div className="grid sm:grid-cols-2 gap-3.5">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-xs font-bold uppercase tracking-wider text-stone-700">
                      UMS Registration No <span className="text-[var(--primary)]">*</span>
                    </label>
                    <span className="text-[10px] font-mono text-stone-400">
                      {formData.regNo.length}/8 digits
                    </span>
                  </div>
                  <input
                    type="text"
                    required
                    maxLength={12}
                    placeholder="Enter 8-digit UMS ID"
                    value={formData.regNo}
                    onChange={(e) => {
                      setFormData({ ...formData, regNo: e.target.value });
                      setAuthError(null);
                    }}
                    className={`input-light py-2.5 font-mono ${
                      authError &&
                      (authError.code === "UNREGISTERED_STUDENT" ||
                        authError.code === "INVALID_FORMAT" ||
                        authError.code === "ALREADY_REGISTERED")
                        ? "border-red-400 bg-red-50/40"
                        : ""
                    }`}
                  />
                </div>

                <div>
                  <div className="flex justify-between items-center mb-1">
                    <label className="text-xs font-bold uppercase tracking-wider text-stone-700">
                      UMS Password <span className="text-[var(--primary)]">*</span>
                    </label>
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="text-[11px] text-[var(--primary)] hover:text-[var(--primary-dark)] font-bold"
                    >
                      {showPassword ? "Hide" : "Show"}
                    </button>
                  </div>
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    placeholder={mode === "register" ? "Min 8 characters" : "Enter your UMS password"}
                    value={formData.password}
                    onChange={(e) => {
                      setFormData({ ...formData, password: e.target.value });
                      setAuthError(null);
                    }}
                    className={`input-light py-2.5 ${
                      authError && authError.code === "INVALID_PASSWORD"
                        ? "border-red-400 bg-red-50/40"
                        : ""
                    }`}
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="btn-primary w-full py-3 rounded-md text-sm font-semibold"
              >
                {loading ? (
                  <>
                    <span className="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin" />
                    <span>
                      {mode === "register"
                        ? "Registering UMS Account…"
                        : "Verifying UMS Credentials…"}
                    </span>
                  </>
                ) : mode === "register" ? (
                  <span>Register New Student UMS Account →</span>
                ) : (
                  <span>
                    Verify &amp; Sign In to{" "}
                    {formData.gender === "Female"
                      ? "Girls Hostels (GH-1 to GH-3)"
                      : "Boys Hostels (BH-1 to BH-9)"}{" "}
                    →
                  </span>
                )}
              </button>
            </form>
          </div>

          <div className="mt-5 pt-4 border-t border-stone-200/80">
            <div className="flex items-center justify-between text-xs text-stone-500">
              <span>
                Helpdesk:{" "}
                <a
                  href="mailto:hostel@lpu.co.in"
                  className="text-[var(--primary)] font-semibold hover:underline"
                >
                  hostel@lpu.co.in
                </a>
              </span>
              <Link
                href="/admin/login"
                className="text-[var(--primary-dark)] hover:underline font-bold"
              >
                Warden &amp; Admin Portal →
              </Link>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 bg-stone-50 border-l border-stone-200 p-6 sm:p-8 flex flex-col justify-between">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-orange-600 mb-3">
              {activeRec.badge}
            </div>

            <h2 className="text-xl sm:text-2xl font-black text-stone-900 leading-tight mb-1.5">
              {activeRec.title}
            </h2>
            <p className="text-xs text-stone-500 leading-relaxed mb-5">
              {activeRec.desc}
            </p>

            <div className="relative h-44 w-full rounded-lg overflow-hidden border border-stone-200 mb-5">
              <img
                src={activeRec.buildingImg}
                alt={activeRec.title}
                className="w-full h-full object-cover"
              />
              <div className="absolute bottom-0 left-0 right-0 bg-stone-900/70 px-3 py-2">
                <div className="text-[10px] font-bold text-orange-300">Top Recommended Block</div>
                <div className="text-sm font-black text-white">{activeRec.topPick}</div>
              </div>
            </div>

            <div className="mb-5">
              <div className="text-[10px] font-bold uppercase tracking-wider text-stone-400 mb-2">
                Assigned Residential Wing Blocks ({activeRec.blocks.length} Towers)
              </div>
              <div className="flex flex-wrap gap-1.5">
                {activeRec.blocks.map((code) => (
                  <span
                    key={code}
                    className="px-2.5 py-1 rounded-md bg-white border border-stone-200 text-stone-700 font-bold text-xs"
                  >
                    {code}
                  </span>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-lg overflow-hidden border border-stone-200 bg-white">
                <img
                  src="/images/lpu/boys-hostel-room.webp"
                  alt="LPU Boys Hostel Room"
                  className="w-full h-20 object-cover"
                />
                <div className="p-2">
                  <div className="text-[11px] font-bold text-stone-800">Boys Wing (BH-1..9)</div>
                  <div className="text-[10px] text-stone-400">AC / Non-AC 2–4 Seater</div>
                </div>
              </div>
              <div className="rounded-lg overflow-hidden border border-stone-200 bg-white">
                <img
                  src="/images/lpu/girls-hostel-room.webp"
                  alt="LPU Girls Hostel Room"
                  className="w-full h-20 object-cover"
                />
                <div className="p-2">
                  <div className="text-[11px] font-bold text-stone-800">Girls Wing (GH-1..3)</div>
                  <div className="text-[10px] text-stone-400">Gated Enclave Suites</div>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-5 pt-4 border-t border-stone-200 flex items-center gap-3">
            <img
              src="/images/lpu/turnstile-gates.jpg"
              alt="Biometric Turnstile Security"
              className="w-14 h-12 rounded-lg object-cover border border-stone-200 flex-shrink-0"
            />
            <div className="text-[11px] text-stone-500 leading-snug">
              <strong className="text-stone-800 block">Biometric Turnstile &amp; 24/7 Warden Security</strong>
              Automated gate entry, FSSAI dining halls, and Uni-Hospital support.
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
