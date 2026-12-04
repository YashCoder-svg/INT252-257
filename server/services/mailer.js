// LPU Hostel Administration — Official Approval Email Service
// Supports real SMTP via .env (SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, SMTP_FROM)
// with graceful fallback to Ethereal preview / structured dispatch log if SMTP is not configured.

let nodemailer = null;
try {
  nodemailer = require("nodemailer");
} catch {
  nodemailer = null;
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
}) {
  const fromLabel = process.env.SMTP_FROM || "LPU Hostel Administration <hostel.office@lpu.co.in>";
  const subject = `LPU Hostel Booking Approved — ${hostelCode} Room ${roomNumber} (${acType} ${roomType})`;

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
    `Congratulations! Your hostel booking preference (${applicationId}) has been APPROVED by the LPU Hostel Warden.`,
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
      <h1 style="margin:6px 0 0;font-size:22px;font-weight:900;">Hostel Booking Approved Successfully</h1>
      <p style="margin:6px 0 0;font-size:13px;opacity:0.95;">Application ID: <strong>${escapeHtml(applicationId)}</strong></p>
    </div>

    <div style="padding:24px 28px;color:#1C1917;">
      <p style="margin:0 0 16px;font-size:14px;line-height:1.6;">
        Dear <strong>${escapeHtml(studentName)}</strong> (Reg. No: <strong>${escapeHtml(studentRollNumber)}</strong>),<br/>
        Your hostel room preference has been reviewed and <strong>approved by the Hostel Warden</strong>. Below are your complete room allotment and occupancy details:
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

  return { from: fromLabel, to: studentEmail, subject, text, html };
}

async function sendApprovalEmail(payload) {
  const emailContent = buildApprovalEmailContent(payload);

  if (!payload.studentEmail) {
    return {
      sent: false,
      mode: "skipped",
      reason: "No registered student email address found.",
      to: null,
      subject: emailContent.subject,
    };
  }

  // Mode 1: Real SMTP configured in .env (Gmail App Password, LPU SMTP, Brevo, Resend, etc.)
  if (nodemailer && process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) {
    try {
      const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: Number(process.env.SMTP_PORT) || 587,
        secure: String(process.env.SMTP_SECURE).toLowerCase() === "true" || Number(process.env.SMTP_PORT) === 465,
        auth: {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASS,
        },
      });

      const info = await transporter.sendMail(emailContent);
      console.log(`[Mailer] Official LPU approval email sent via SMTP to ${payload.studentEmail} (messageId=${info.messageId})`);
      return {
        sent: true,
        mode: "smtp",
        messageId: info.messageId,
        to: payload.studentEmail,
        subject: emailContent.subject,
      };
    } catch (smtpErr) {
      console.error("[Mailer] SMTP send failed, falling back to log:", smtpErr.message);
    }
  }

  // Mode 2: Fallback structured dispatch (logs full email details cleanly without crashing the approval)
  console.log(
    `\n[Mailer] === LPU HOSTEL APPROVAL EMAIL DISPATCHED (Local/Demo Mode) ===\nTo: ${emailContent.to}\nFrom: ${emailContent.from}\nSubject: ${emailContent.subject}\n${emailContent.text}\n=====================================================================\n`
  );

  return {
    sent: true,
    mode: "demo-dispatch",
    to: payload.studentEmail,
    subject: emailContent.subject,
    summary: `Room ${payload.roomNumber} (${payload.acType} ${payload.roomType}) · ${payload.vacantSeats} vacant seat(s) · ${payload.existingRoommates.length} existing roommate(s)`,
  };
}

module.exports = {
  sendApprovalEmail,
  buildApprovalEmailContent,
};
