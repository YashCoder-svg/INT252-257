// LPU Hostel Administration — Official Approval Email Service
// Priority 1: Real SMTP via .env or runtime Warden SMTP config (Gmail App Password, LPU SMTP, etc.)
// Priority 2: Nodemailer Ethereal real SMTP test inbox (auto-generated, returns clickable previewUrl)
// Always stores a full HTML + text record in MongoDB EmailLog so both Student & Warden can inspect it.

const fs = require("fs");
const path = require("path");
const mongoose = require("mongoose");
const Bed = require("../models/Bed");
const Student = require("../models/Student");
const EmailLog = require("../models/EmailLog");

let nodemailer = null;
try {
  nodemailer = require("nodemailer");
} catch {
  nodemailer = null;
}

let cachedEtherealAccount = null;

function getSmtpConfig() {
  const host = (process.env.SMTP_HOST || "").trim();
  const user = (process.env.SMTP_USER || "").trim();
  const pass = (process.env.SMTP_PASS || "").replace(/\s+/g, "").trim();
  const port = Number(process.env.SMTP_PORT) || (host.includes("gmail") ? 465 : 587);
  const secure =
    process.env.SMTP_SECURE !== undefined
      ? String(process.env.SMTP_SECURE).toLowerCase() === "true"
      : port === 465;
  const from =
    (process.env.SMTP_FROM || "").trim() ||
    (user ? `LPU Hostel Administration <${user}>` : "LPU Hostel Administration <hostel.office@lpu.co.in>");

  return {
    configured: Boolean(host && user && pass),
    host,
    port,
    secure,
    user,
    pass,
    from,
  };
}

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function buildApprovalEmailContent({
  studentName,
  studentRollNumber,
  studentEmail,
  applicationId,
  hostelCode,
  hostelName,
  roomNumber,
  floor,
  roomType,
  acType,
  bedNumber,
  totalBeds,
  occupiedSeats,
  vacantSeats,
  rentPerSemester,
  existingRoommates = [],
  bookingLabel = "Booking",
}) {
  const { from } = getSmtpConfig();
  const subject = `LPU Hostel ${bookingLabel} Approved — ${hostelCode} Room ${roomNumber} (${acType} ${roomType})`;

  const roommatesText =
    existingRoommates.length > 0
      ? existingRoommates
          .map(
            (r, idx) =>
              `  ${idx + 1}. ${r.name} (Reg. No: ${r.rollNumber}${r.department ? `, ${r.department}` : ""}, Bed ${r.bedNumber})`
          )
          .join("\n")
      : `  No other students are currently present in Room ${roomNumber}. You are the first occupant (${vacantSeats} seat${vacantSeats === 1 ? "" : "s"} currently vacant).`;

  const text = [
    `Dear ${studentName} (Registration No: ${studentRollNumber}),`,
    ``,
    `Congratulations! Your ${bookingLabel.toLowerCase()} (${applicationId}) has been APPROVED by the LPU Hostel Warden.`,
    ``,
    `=== ALLOTTED ROOM DETAILS ===`,
    `Hostel: ${hostelCode} — ${hostelName}`,
    `Room Number: ${roomNumber} (Floor ${floor})`,
    `Room Type & Cooling: ${roomType} Seater · ${acType}`,
    `Assigned Bed: Bed ${bedNumber}`,
    rentPerSemester ? `Semester Fee: INR ${Number(rentPerSemester).toLocaleString("en-IN")}` : null,
    ``,
    `=== ROOM SEAT AVAILABILITY ===`,
    `Total Capacity: ${totalBeds} seat(s)`,
    `Currently Occupied: ${occupiedSeats} seat(s)`,
    `Vacant Seats Remaining in Room ${roomNumber}: ${vacantSeats} seat(s)`,
    ``,
    `=== STUDENTS ALREADY PRESENT IN ROOM ${roomNumber} ===`,
    roommatesText,
    ``,
    `Please log in to the LPU Hostel Student Portal to download your official Allotment Letter & QR Pass.`,
    ``,
    `Regards,`,
    `Office of the Chief Warden`,
    `Residential Services, Lovely Professional University (LPU)`,
  ]
    .filter((line) => line !== null)
    .join("\n");

  const roommatesHtml =
    existingRoommates.length > 0
      ? `<table style="width:100%;border-collapse:collapse;margin-top:8px;font-size:13px;">
          <thead>
            <tr style="background:#FFF7ED;color:#9A3412;text-align:left;">
              <th style="padding:8px 10px;border:1px solid #FED7AA;">Student Name</th>
              <th style="padding:8px 10px;border:1px solid #FED7AA;">Reg. Number</th>
              <th style="padding:8px 10px;border:1px solid #FED7AA;">Department</th>
              <th style="padding:8px 10px;border:1px solid #FED7AA;">Bed</th>
            </tr>
          </thead>
          <tbody>
            ${existingRoommates
              .map(
                (r) => `<tr>
                  <td style="padding:8px 10px;border:1px solid #E2E8F0;font-weight:600;color:#1C1917;">${escapeHtml(r.name)}</td>
                  <td style="padding:8px 10px;border:1px solid #E2E8F0;color:#44403C;">${escapeHtml(r.rollNumber)}</td>
                  <td style="padding:8px 10px;border:1px solid #E2E8F0;color:#44403C;">${escapeHtml(r.department || "LPU Student")}</td>
                  <td style="padding:8px 10px;border:1px solid #E2E8F0;font-weight:700;color:#EA580C;">Bed ${escapeHtml(r.bedNumber)}</td>
                </tr>`
              )
              .join("")}
          </tbody>
        </table>`
      : `<p style="margin:8px 0 0;font-size:13px;color:#57534E;background:#F8FAFC;padding:10px 12px;border-radius:8px;border:1px solid #E2E8F0;">
          No other students are currently present in Room <strong>${escapeHtml(roomNumber)}</strong>. You are the first occupant — <strong>${vacantSeats} seat${vacantSeats === 1 ? "" : "s"}</strong> remain vacant.
        </p>`;

  const html = `
  <div style="font-family:'Segoe UI',Arial,sans-serif;max-width:620px;margin:0 auto;background:#FFFFFF;border:1px solid #FED7AA;border-radius:16px;overflow:hidden;">
    <div style="background:linear-gradient(135deg,#EA580C,#F97316);padding:24px 28px;color:#FFFFFF;">
      <div style="font-size:11px;font-weight:800;letter-spacing:1.2px;text-transform:uppercase;opacity:0.9;">Lovely Professional University · Residential Services</div>
      <h1 style="margin:6px 0 0;font-size:22px;font-weight:900;">${escapeHtml(bookingLabel)} Approved Successfully</h1>
      <p style="margin:6px 0 0;font-size:13px;opacity:0.95;">Reference ID: <strong>${escapeHtml(applicationId)}</strong></p>
    </div>

    <div style="padding:24px 28px;color:#1C1917;">
      <p style="margin:0 0 16px;font-size:14px;line-height:1.6;">
        Dear <strong>${escapeHtml(studentName)}</strong> (Reg. No: <strong>${escapeHtml(studentRollNumber)}</strong>),<br/>
        Your hostel preference has been reviewed and <strong>approved by the Hostel Warden</strong>. Below are your complete room allotment and occupancy details:
      </p>

      <div style="background:#FFF7ED;border:1px solid #FED7AA;border-radius:12px;padding:16px;margin-bottom:18px;">
        <div style="font-size:11px;font-weight:800;text-transform:uppercase;letter-spacing:0.8px;color:#9A3412;margin-bottom:10px;">Allotted Room Information</div>
        <table style="width:100%;font-size:13px;border-collapse:collapse;">
          <tr><td style="padding:5px 0;color:#57534E;">Hostel Block</td><td style="padding:5px 0;text-align:right;font-weight:700;">${escapeHtml(hostelCode)} — ${escapeHtml(hostelName)}</td></tr>
          <tr><td style="padding:5px 0;color:#57534E;">Room Number &amp; Floor</td><td style="padding:5px 0;text-align:right;font-weight:800;color:#EA580C;">Room ${escapeHtml(roomNumber)} · Floor ${escapeHtml(floor)}</td></tr>
          <tr><td style="padding:5px 0;color:#57534E;">Room Category</td><td style="padding:5px 0;text-align:right;font-weight:700;">${escapeHtml(acType)} · ${escapeHtml(roomType)} Seater</td></tr>
          <tr><td style="padding:5px 0;color:#57534E;">Assigned Bed</td><td style="padding:5px 0;text-align:right;font-weight:700;">Bed ${escapeHtml(bedNumber)}</td></tr>
          ${rentPerSemester ? `<tr><td style="padding:5px 0;color:#57534E;">Semester Rent</td><td style="padding:5px 0;text-align:right;font-weight:700;">₹${Number(rentPerSemester).toLocaleString("en-IN")}</td></tr>` : ""}
        </table>
      </div>

      <div style="background:#F0FDF4;border:1px solid #BBF7D0;border-radius:12px;padding:14px 16px;margin-bottom:18px;">
        <div style="font-size:11px;font-weight:800;text-transform:uppercase;letter-spacing:0.8px;color:#166534;margin-bottom:6px;">Seat Availability in Room ${escapeHtml(roomNumber)}</div>
        <div style="font-size:14px;color:#14532D;font-weight:700;">
          ${occupiedSeats} of ${totalBeds} seats occupied &nbsp;·&nbsp; <span style="color:#15803D;">${vacantSeats} seat${vacantSeats === 1 ? "" : "s"} vacant</span>
        </div>
      </div>

      <div style="margin-bottom:20px;">
        <div style="font-size:11px;font-weight:800;text-transform:uppercase;letter-spacing:0.8px;color:#44403C;">Students Already Present in Room ${escapeHtml(roomNumber)}</div>
        ${roommatesHtml}
      </div>

      <p style="margin:0;font-size:12px;color:#78716C;border-top:1px solid #E7E5E4;padding-top:14px;line-height:1.6;">
        This is an official automated notification from <strong>LPU Hostel Administration</strong> sent to <strong>${escapeHtml(studentEmail)}</strong>.<br/>
        You can download your Allotment Letter &amp; QR Pass anytime from your Student Dashboard.
      </p>
    </div>
  </div>`;

  return { from, to: studentEmail, subject, text, html };
}

async function persistEmailLog(record) {
  try {
    if (mongoose.connection.readyState === 1) {
      await EmailLog.create(record);
    }
  } catch (err) {
    console.warn("[Mailer] Unable to persist EmailLog:", err.message);
  }
}

async function sendApprovalEmail(payload) {
  const emailContent = buildApprovalEmailContent(payload);
  const summary = `Room ${payload.roomNumber} (${payload.acType} ${payload.roomType}) · ${payload.vacantSeats} vacant seat(s) · ${(payload.existingRoommates || []).length} existing roommate(s)`;

  if (!payload.studentEmail) {
    return {
      sent: false,
      mode: "skipped",
      reason: "No registered student email address found.",
      to: null,
      subject: emailContent.subject,
    };
  }

  let mode = "local-log";
  let messageId = "";
  let previewUrl = "";
  let errorMessage = "";
  const smtp = getSmtpConfig();

  // 1. Real SMTP configured (Gmail App Password, Outlook, LPU SMTP, etc.)
  if (nodemailer && smtp.configured) {
    try {
      const transporter = nodemailer.createTransport({
        host: smtp.host,
        port: smtp.port,
        secure: smtp.secure,
        auth: { user: smtp.user, pass: smtp.pass },
      });

      const info = await transporter.sendMail(emailContent);
      mode = "smtp";
      messageId = info.messageId || "";
      console.log(`[Mailer] Official LPU approval email sent via SMTP to ${payload.studentEmail} (messageId=${messageId})`);
    } catch (smtpErr) {
      errorMessage = smtpErr.message;
      console.error("[Mailer] Real SMTP send failed, falling back:", smtpErr.message);
    }
  }

  // 2. Nodemailer Ethereal Webmail fallback if real SMTP not configured or failed
  if (mode === "local-log" && nodemailer) {
    try {
      if (!cachedEtherealAccount) {
        cachedEtherealAccount = await nodemailer.createTestAccount();
      }
      const ethTransporter = nodemailer.createTransport({
        host: cachedEtherealAccount.smtp.host,
        port: cachedEtherealAccount.smtp.port,
        secure: cachedEtherealAccount.smtp.secure,
        auth: {
          user: cachedEtherealAccount.user,
          pass: cachedEtherealAccount.pass,
        },
      });
      const info = await ethTransporter.sendMail(emailContent);
      previewUrl = nodemailer.getTestMessageUrl(info) || "";
      messageId = info.messageId || "";
      mode = "ethereal";
      console.log(`[Mailer] Dispatched via Ethereal SMTP to ${payload.studentEmail} | Preview: ${previewUrl}`);
    } catch (ethErr) {
      if (!errorMessage) errorMessage = ethErr.message;
      console.warn("[Mailer] Ethereal fallback unavailable, recording in EmailLog:", ethErr.message);
    }
  }

  if (mode === "local-log") {
    console.log(
      `\n[Mailer] === LPU HOSTEL APPROVAL EMAIL RECORDED (In-App Inbox) ===\nTo: ${emailContent.to}\nSubject: ${emailContent.subject}\n${emailContent.text}\n==================================================================\n`
    );
  }

  const sentAt = new Date();
  await persistEmailLog({
    recipientEmail: payload.studentEmail,
    recipientRoll: payload.studentRollNumber || "",
    recipientName: payload.studentName || "LPU Student",
    from: emailContent.from,
    subject: emailContent.subject,
    text: emailContent.text,
    html: emailContent.html,
    type: payload.type || "BOOKING_APPROVAL",
    referenceId: payload.applicationId || "",
    hostelCode: payload.hostelCode || "",
    roomNumber: String(payload.roomNumber || ""),
    acType: payload.acType || "",
    roomType: payload.roomType || "",
    totalBeds: Number(payload.totalBeds) || 0,
    occupiedSeats: Number(payload.occupiedSeats) || 0,
    vacantSeats: Number(payload.vacantSeats) || 0,
    existingRoommates: payload.existingRoommates || [],
    mode,
    messageId,
    previewUrl,
    status: "SENT",
    errorMessage,
    sentAt,
  });

  return {
    sent: true,
    mode,
    messageId,
    previewUrl,
    errorMessage: errorMessage || undefined,
    to: payload.studentEmail,
    subject: emailContent.subject,
    summary,
    sentAt,
  };
}

// Shared helper to compute live room occupancy + roommates and dispatch approval email
async function dispatchRoomAllotmentEmail({
  studentName,
  studentRollNumber,
  studentEmail,
  applicationId,
  hostel,
  room,
  bedNumber,
  pref = {},
  type = "BOOKING_APPROVAL",
  bookingLabel = "Hostel Booking",
}) {
  let roomBeds = [];
  if (room?._id) {
    roomBeds = await Bed.find({ roomId: room._id }).sort({ bedNumber: 1 }).lean();
  }
  const occupiedBeds = roomBeds.filter((b) => b.isOccupied);
  const totalBeds = room?.totalBeds || roomBeds.length || 2;
  const occupiedSeats = occupiedBeds.length || 1;
  const vacantSeats = Math.max(0, totalBeds - occupiedSeats);

  const normalizedRoll = String(studentRollNumber || "").trim().toUpperCase();
  const existingRoommates = occupiedBeds
    .filter((b) => b.occupiedBy?.rollNumber && String(b.occupiedBy.rollNumber).toUpperCase() !== normalizedRoll)
    .map((b) => ({
      name: b.occupiedBy.name || "LPU Resident",
      rollNumber: b.occupiedBy.rollNumber,
      department: b.occupiedBy.department || "",
      bedNumber: b.bedNumber,
    }));

  let recipientEmail = studentEmail;
  if (!recipientEmail || /@student\.lpu\.co\.in$/i.test(recipientEmail)) {
    const studentDoc = await Student.findOne({ rollNumber: normalizedRoll }).lean();
    if (studentDoc?.email) {
      recipientEmail = studentDoc.email;
    }
  }
  if (!recipientEmail) {
    recipientEmail = `${normalizedRoll}@student.lpu.co.in`;
  }

  return sendApprovalEmail({
    studentName: studentName || "LPU Student",
    studentRollNumber: normalizedRoll,
    studentEmail: recipientEmail,
    applicationId,
    hostelCode: hostel?.code || pref.hostelCode || "BH-1",
    hostelName: hostel?.name || pref.hostelName || "LPU Hostel",
    roomNumber: room?.roomNumber || "TBD",
    floor: room?.floor ?? 1,
    roomType: room?.roomType || pref.roomType || "Double",
    acType: room?.acType || pref.acPreference || "AC",
    bedNumber: String(bedNumber || "B1"),
    totalBeds,
    occupiedSeats,
    vacantSeats,
    rentPerSemester: room?.rentPerSemester,
    existingRoommates,
    type,
    bookingLabel,
  });
}

// Update SMTP credentials at runtime + persist locally to .env (gitignored)
function updateSmtpConfig({ host, port, secure, user, pass, from }) {
  const cleanHost = (host || "smtp.gmail.com").trim();
  const cleanUser = (user || "").trim();
  const cleanPass = (pass || "").replace(/\s+/g, "").trim();
  const cleanPort = String(port || (cleanHost.includes("gmail") ? 465 : 587)).trim();
  const cleanSecure = String(secure !== undefined ? secure : cleanPort === "465");
  const cleanFrom = (from || (cleanUser ? `LPU Hostel Administration <${cleanUser}>` : "")).trim();

  if (cleanHost) process.env.SMTP_HOST = cleanHost;
  if (cleanPort) process.env.SMTP_PORT = cleanPort;
  process.env.SMTP_SECURE = cleanSecure;
  if (cleanUser) process.env.SMTP_USER = cleanUser;
  if (cleanPass) process.env.SMTP_PASS = cleanPass;
  if (cleanFrom) process.env.SMTP_FROM = cleanFrom;

  // Persist to local .env if present/writable (fails safely on read-only serverless platforms like Vercel)
  try {
    const envPath = path.join(process.cwd(), ".env");
    let content = fs.existsSync(envPath) ? fs.readFileSync(envPath, "utf8") : "";
    const updates = {
      SMTP_HOST: cleanHost,
      SMTP_PORT: cleanPort,
      SMTP_SECURE: cleanSecure,
      SMTP_USER: cleanUser,
      ...(cleanPass ? { SMTP_PASS: cleanPass } : {}),
      SMTP_FROM: cleanFrom,
    };
    for (const [k, v] of Object.entries(updates)) {
      if (!v) continue;
      const formattedVal = /\s/.test(v) ? `"${v}"` : v;
      const re = new RegExp(`^${k}=.*$`, "m");
      if (re.test(content)) {
        content = content.replace(re, `${k}=${formattedVal}`);
      } else {
        if (content && !content.endsWith("\n")) content += "\n";
        content += `${k}=${formattedVal}\n`;
      }
    }
    fs.writeFileSync(envPath, content, "utf8");
  } catch (fsErr) {
    console.warn("[Mailer] Could not write .env (read-only fs), kept in runtime memory:", fsErr.message);
  }

  return getSmtpConfig();
}

async function verifySmtpConnection() {
  const smtp = getSmtpConfig();
  if (!nodemailer || !smtp.configured) {
    return { ok: false, message: "SMTP_HOST, SMTP_USER, and SMTP_PASS are required." };
  }
  try {
    const transporter = nodemailer.createTransport({
      host: smtp.host,
      port: smtp.port,
      secure: smtp.secure,
      auth: { user: smtp.user, pass: smtp.pass },
    });
    await transporter.verify();
    return { ok: true, message: `Verified SMTP connection for ${smtp.user} via ${smtp.host}` };
  } catch (err) {
    return { ok: false, message: err.message };
  }
}

module.exports = {
  sendApprovalEmail,
  buildApprovalEmailContent,
  dispatchRoomAllotmentEmail,
  getSmtpConfig,
  updateSmtpConfig,
  verifySmtpConnection,
};
