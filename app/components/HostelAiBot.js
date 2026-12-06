"use client";
import { useState, useRef } from "react";

const QUICK_PROMPTS = [
  "Which hostel suits my CGPA?",
  "How much is the annual hostel fee?",
  "How does Smart Allocation work?",
  "How do I pay my hostel fee?",
];

function getBotReply(query, context = {}) {
  const q = query.toLowerCase();
  const gender = context.gender || "Male";
  const wing = gender === "Female" ? "Girls Hostels (GH-1 to GH-3)" : "Boys Hostels (BH-1 to BH-9)";
  const cgpa = Number(context.cgpa || 8.0);

  if (q.includes("fee") || q.includes("pay") || q.includes("cost") || q.includes("price")) {
    return "AC rooms are ₹95,000/yr + ₹42,000 mess + ₹5,000 refundable deposit (₹1,42,000 total). Non-AC rooms are ₹72,000/yr + ₹42,000 mess + ₹5,000 deposit (₹1,19,000 total). Open the Fee & Payments tab to pay via UPI, Card, NetBanking, or Challan.";
  }
  if (q.includes("cgpa") || q.includes("recommend") || q.includes("which hostel") || q.includes("best")) {
    const recBlock = gender === "Female" ? (cgpa >= 8.5 ? "GH-1 (AC Single/Double)" : "GH-2 (AC Double)") : (cgpa >= 8.5 ? "BH-1 (AC Double)" : "BH-3 (AC/Non-AC Double)");
    return `Based on your ${cgpa.toFixed(2)} CGPA and ${wing} eligibility, I recommend ${recBlock}. Higher CGPA gets priority during Smart Allocation!`;
  }
  if (q.includes("smart") || q.includes("allocat")) {
    return "Smart Allocation ranks pending applications by CGPA (highest first), enforces Boys/Girls wing rules, checks AC/room type and PwD accessibility preferences, and atomically locks an available bed.";
  }
  if (q.includes("swap") || q.includes("roommate") || q.includes("match")) {
    return "Use the Matchmaker tab to find compatible roommates by sleep schedule, study habits, and cleanliness, or Room Swap to request a mutual room change.";
  }
  return `I can help with ${wing} selection, fee breakdown, Smart Allocation, payments, and roommate matching. Try asking about fees, recommendations, or say "open payments" with voice!`;
}

export default function HostelAiBot({ studentName = "Student", studentGender = "Male", cgpa = 8.0, onNavigateTab }) {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [listening, setListening] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: "bot",
      text: `Hi ${studentName}! I'm your LPU Hostel AI Assistant. Ask me about hostel recommendations, fees, or smart allocation.`,
    },
  ]);
  const recRef = useRef(null);

  const sendMessage = (text) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    const lower = trimmed.toLowerCase();

    if (onNavigateTab) {
      if (lower.includes("payment") || lower.includes("pay fee")) onNavigateTab("payments");
      else if (lower.includes("matchmaker")) onNavigateTab("matchmaker");
      else if (lower.includes("swap")) onNavigateTab("room-swap");
      else if (lower.includes("application")) onNavigateTab("my-applications");
      else if (lower.includes("booking")) onNavigateTab("book");
    }

    const reply = getBotReply(trimmed, { gender: studentGender, cgpa });
    setMessages((prev) => [...prev, { role: "user", text: trimmed }, { role: "bot", text: reply }]);
    setInput("");
  };

  const toggleVoice = () => {
    if (typeof window === "undefined") return;
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      setMessages((prev) => [...prev, { role: "bot", text: "Voice recognition is not supported in this browser. Please type your question." }]);
      return;
    }
    if (listening && recRef.current) {
      recRef.current.stop();
      setListening(false);
      return;
    }
    const rec = new SR();
    rec.lang = "en-IN";
    rec.interimResults = false;
    rec.onresult = (e) => {
      const transcript = e.results?.[0]?.[0]?.transcript || "";
      if (transcript) sendMessage(transcript);
    };
    rec.onerror = () => setListening(false);
    rec.onend = () => setListening(false);
    recRef.current = rec;
    setListening(true);
    rec.start();
  };

  return (
    <div className="fixed bottom-5 right-5 z-50">
      {open && (
        <div className="glass-card smooth-fade-in w-80 sm:w-96 rounded-2xl overflow-hidden mb-3 border border-orange-200/80 shadow-2xl">
          <div className="px-4 py-3 bg-gradient-to-r from-[#EA580C] to-[#F97316] text-white flex items-center justify-between">
            <div>
              <div className="text-sm font-extrabold">LPU Hostel AI Assistant</div>
              <div className="text-[11px] opacity-90">Smart Help &amp; Voice Navigation</div>
            </div>
            <button type="button" onClick={() => setOpen(false)} className="text-white/90 hover:text-white text-lg leading-none px-1">
              ✕
            </button>
          </div>

          <div className="p-3 h-64 overflow-y-auto space-y-2.5 bg-white/90">
            {messages.map((m, i) => (
              <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                <div
                  className={`max-w-[85%] px-3 py-2 rounded-xl text-xs leading-relaxed ${
                    m.role === "user"
                      ? "bg-[#EA580C] text-white font-medium"
                      : "bg-stone-100 text-stone-800 border border-stone-200"
                  }`}
                >
                  {m.text}
                </div>
              </div>
            ))}
          </div>

          <div className="px-3 py-2 border-t border-stone-200 bg-stone-50/90 flex gap-1.5 overflow-x-auto">
            {QUICK_PROMPTS.map((qp) => (
              <button
                key={qp}
                type="button"
                onClick={() => sendMessage(qp)}
                className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-orange-50 text-orange-800 border border-orange-200 whitespace-nowrap hover:bg-orange-100"
              >
                {qp}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage(input);
            }}
            className="p-2.5 border-t border-stone-200 bg-white flex items-center gap-1.5"
          >
            <button
              type="button"
              onClick={toggleVoice}
              title="Voice command"
              className={`px-2.5 py-2 rounded-xl text-xs font-bold border transition-colors ${
                listening ? "bg-red-600 text-white border-red-600 animate-pulse" : "bg-stone-100 text-stone-700 border-stone-200 hover:bg-stone-200"
              }`}
            >
              {listening ? "Stop" : "Mic"}
            </button>
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask AI or say 'open payments'..."
              className="flex-1 px-3 py-2 text-xs rounded-xl border border-stone-200 focus:outline-none focus:border-orange-500"
            />
            <button type="submit" className="px-3 py-2 rounded-xl text-xs font-bold bg-[#EA580C] text-white hover:bg-[#C2410C]">
              Send
            </button>
          </form>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="px-4 py-3 rounded-full bg-gradient-to-r from-[#EA580C] to-[#F97316] text-white text-xs font-extrabold shadow-lg shadow-orange-500/30 hover:scale-105 transition-transform flex items-center gap-2"
      >
        <span>AI Help</span>
      </button>
    </div>
  );
}
