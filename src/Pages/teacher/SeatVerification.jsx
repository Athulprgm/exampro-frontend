import { useState, useEffect } from "react";
import AdminLayout from "../../components/AdminLayout";
import api from "../../config/axios";
import { toast } from "react-toastify";
import TheaterSeatMap from "../../components/SeatMap/TheaterSeatMap";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faChair,
  faSearch,
  faUser,
  faIdCard,
  faDoorOpen,
  faTimes,
  faCheckCircle,
  faTimesCircle,
  faUserCheck,
  faPrint,
} from "@fortawesome/free-solid-svg-icons";

/* ─────────────────────────────────────────────
   Helper: build a display-safe profile image URL
───────────────────────────────────────────── */
const getProfileImage = (student) => {
  if (!student) return null;
  const raw =
    student.photo ||
    student.profileImage ||
    student.profile_image ||
    student.avatar ||
    null;
  if (!raw) return null;
  if (raw.startsWith("http")) return raw;
  if (raw.startsWith("/uploads/")) return raw;
  return `/uploads/${raw}`;
};

/* ─────────────────────────────────────────────
   StudentCard component
───────────────────────────────────────────── */
const StudentCard = ({ seat, hallName, onClick }) => {
  const student = seat.student;
  const imgSrc = getProfileImage(student);
  const initials = student
    ? (student.username || student.name || "?")
        .split(" ")
        .slice(0, 2)
        .map((w) => w[0])
        .join("")
        .toUpperCase()
    : "—";

  return (
    <div
      onClick={() => student && onClick({ seat, hallName })}
      className={`relative rounded-2xl border transition-all duration-300 overflow-hidden group ${
        student
          ? "bg-gradient-to-br from-white/[0.06] to-white/[0.02] border-[var(--primary)]/20 hover:border-[var(--primary)]/60 hover:shadow-lg hover:shadow-[var(--primary)]/10 cursor-pointer"
          : "bg-white/[0.015] border-white/[0.04] opacity-40 cursor-default"
      }`}
      style={{ padding: "1rem" }}
    >
      {/* Seat Tag */}
      <div
        className="absolute top-2 right-2 px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-widest"
        style={{
          background: student
            ? "rgba(var(--primary-rgb, 99,102,241), 0.15)"
            : "rgba(255,255,255,0.04)",
          color: student ? "var(--primary)" : "var(--text-muted)",
          border: student
            ? "1px solid rgba(var(--primary-rgb, 99,102,241), 0.25)"
            : "1px solid rgba(255,255,255,0.08)",
        }}
      >
        {seat.seatId}
      </div>

      {/* Avatar / Photo */}
      <div className="flex flex-col items-center gap-2 pt-1">
        <div
          className="relative"
          style={{ width: 56, height: 56, flexShrink: 0 }}
        >
          {imgSrc ? (
            <img
              src={imgSrc}
              alt={student?.username || "Student"}
              onError={(e) => {
                e.target.style.display = "none";
                e.target.nextSibling.style.display = "flex";
              }}
              style={{
                width: 56,
                height: 56,
                borderRadius: "14px",
                objectFit: "cover",
                border: "2px solid rgba(var(--primary-rgb, 99,102,241), 0.3)",
              }}
            />
          ) : null}
          <div
            style={{
              width: 56,
              height: 56,
              borderRadius: "14px",
              background:
                "linear-gradient(135deg, var(--primary) 0%, var(--accent, #818cf8) 100%)",
              display: imgSrc ? "none" : "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "1.1rem",
              fontWeight: 900,
              color: "white",
              letterSpacing: "0.05em",
            }}
          >
            {student ? initials : <FontAwesomeIcon icon={faChair} />}
          </div>
          {student && (
            <div
              className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-emerald-500 border-2 border-[var(--background)] flex items-center justify-center"
              title="Allocated"
            />
          )}
        </div>

        {/* Student Info */}
        <div className="text-center w-full min-w-0">
          <p
            className="font-black text-[var(--text-main)] text-xs truncate w-full"
            title={student?.username || student?.name}
          >
            {student ? student.username || student.name : "Empty"}
          </p>
          <p
            className="text-[10px] font-semibold mt-0.5 truncate w-full"
            style={{ color: "var(--primary)", opacity: student ? 1 : 0.4 }}
          >
            {student?.registerNumber || student?.regNo || "—"}
          </p>
          <p
            className="text-[9px] uppercase tracking-widest mt-1 truncate"
            style={{ color: "var(--text-muted)" }}
          >
            {hallName}
          </p>
        </div>
      </div>

      {/* Hover shimmer */}
      {student && (
        <div className="absolute inset-0 bg-gradient-to-br from-[var(--primary)]/0 to-[var(--primary)]/5 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none rounded-2xl" />
      )}
    </div>
  );
};

/* ─────────────────────────────────────────────
   StudentModal component
───────────────────────────────────────────── */
const StudentModal = ({ data, onClose }) => {
  if (!data) return null;
  const { seat, hallName } = data;
  const student = seat.student;
  const imgSrc = getProfileImage(student);
  const initials = (student?.username || student?.name || "?")
    .split(" ")
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: "rgba(0,0,0,0.75)", backdropFilter: "blur(8px)" }}
      onClick={onClose}
    >
      <div
        className="relative rounded-3xl overflow-hidden max-w-sm w-full animate-fade-in"
        style={{
          background:
            "linear-gradient(135deg, rgba(30,30,60,0.98) 0%, rgba(15,15,35,0.98) 100%)",
          border: "1px solid rgba(var(--primary-rgb, 99,102,241), 0.25)",
          boxShadow:
            "0 40px 80px rgba(0,0,0,0.6), 0 0 0 1px rgba(255,255,255,0.04)",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top gradient bar */}
        <div
          className="h-24 w-full"
          style={{
            background:
              "linear-gradient(135deg, var(--primary) 0%, var(--accent, #818cf8) 100%)",
            opacity: 0.25,
          }}
        />

        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 w-8 h-8 rounded-full flex items-center justify-center transition-all hover:bg-white/10"
          style={{ color: "white" }}
        >
          <FontAwesomeIcon icon={faTimes} />
        </button>

        {/* Avatar overlapping the gradient bar */}
        <div className="flex flex-col items-center -mt-10 px-6 pb-6">
          <div className="relative mb-3">
            {imgSrc ? (
              <img
                src={imgSrc}
                alt={student?.username}
                onError={(e) => {
                  e.target.style.display = "none";
                  e.target.nextSibling.style.display = "flex";
                }}
                style={{
                  width: 88,
                  height: 88,
                  borderRadius: "22px",
                  objectFit: "cover",
                  border: "3px solid rgba(var(--primary-rgb, 99,102,241), 0.5)",
                  boxShadow: "0 16px 40px rgba(0,0,0,0.5)",
                }}
              />
            ) : null}
            <div
              style={{
                width: 88,
                height: 88,
                borderRadius: "22px",
                background:
                  "linear-gradient(135deg, var(--primary) 0%, var(--accent, #818cf8) 100%)",
                display: imgSrc ? "none" : "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "2rem",
                fontWeight: 900,
                color: "white",
                border: "3px solid rgba(255,255,255,0.15)",
                boxShadow: "0 16px 40px rgba(0,0,0,0.5)",
              }}
            >
              {initials}
            </div>
            <div
              className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-emerald-500 border-2 border-[rgba(15,15,35,0.98)] flex items-center justify-center"
              title="Verified Allocation"
            >
              <FontAwesomeIcon
                icon={faCheckCircle}
                style={{ fontSize: "0.55rem", color: "white" }}
              />
            </div>
          </div>

          <h2
            className="text-xl font-black text-center"
            style={{ color: "var(--text-main)" }}
          >
            {student?.username || student?.name || "—"}
          </h2>
          <p
            className="text-xs font-semibold mt-1"
            style={{ color: "var(--primary)" }}
          >
            {student?.department || "No Department"}
          </p>

          {/* Detail Cards */}
          <div className="grid grid-cols-2 gap-3 w-full mt-6">
            {[
              {
                icon: faIdCard,
                label: "Register No.",
                value:
                  student?.registerNumber || student?.regNo || "Not Assigned",
              },
              {
                icon: faChair,
                label: "Seat No.",
                value: seat.seatId || "—",
              },
              {
                icon: faDoorOpen,
                label: "Room / Hall",
                value: hallName || "—",
              },
              {
                icon: faUserCheck,
                label: "Subject",
                value: student?.subject || "—",
              },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-2xl p-3"
                style={{
                  background: "rgba(255,255,255,0.04)",
                  border: "1px solid rgba(255,255,255,0.06)",
                }}
              >
                <div className="flex items-center gap-1.5 mb-1.5">
                  <FontAwesomeIcon
                    icon={item.icon}
                    style={{ fontSize: "0.65rem", color: "var(--primary)" }}
                  />
                  <span
                    className="text-[9px] font-black uppercase tracking-widest"
                    style={{ color: "var(--text-muted)" }}
                  >
                    {item.label}
                  </span>
                </div>
                <p
                  className="text-sm font-black truncate"
                  style={{ color: "var(--text-main)" }}
                >
                  {item.value}
                </p>
              </div>
            ))}
          </div>

          {/* Email if available */}
          {student?.email && (
            <div
              className="w-full rounded-2xl p-3 mt-3 flex items-center gap-3"
              style={{
                background: "rgba(var(--primary-rgb, 99,102,241), 0.08)",
                border: "1px solid rgba(var(--primary-rgb, 99,102,241), 0.15)",
              }}
            >
              <span
                className="text-[10px] font-black uppercase tracking-widest"
                style={{ color: "var(--text-muted)" }}
              >
                Email
              </span>
              <span
                className="text-xs font-semibold truncate ml-auto"
                style={{ color: "var(--primary)" }}
              >
                {student.email}
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

/* ─────────────────────────────────────────────
   Main SeatVerification page
───────────────────────────────────────────── */
const SeatVerification = () => {
  const [sessions, setSessions] = useState([]);
  const [selectedSession, setSelectedSession] = useState(null);
  const [arrangement, setArrangement] = useState(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [activeTab, setActiveTab] = useState("cards"); // "cards" | "seatmap"
  const [modalData, setModalData] = useState(null);

  useEffect(() => {
    fetchExams();
  }, []);

  const fetchExams = async () => {
    try {
      const data = await api.get("/exams");
      const grouped = data.reduce((acc, exam) => {
        const date = new Date(exam.date).toLocaleDateString("en-GB", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        });
        const key = `${date} @ ${exam.time}`;
        if (!acc[key]) {
          acc[key] = { id: exam._id, display: key, subjects: [] };
        }
        if (exam.subject && !acc[key].subjects.includes(exam.subject)) {
          acc[key].subjects.push(exam.subject);
        }
        return acc;
      }, {});
      setSessions(Object.values(grouped));
    } catch (error) {
      console.error("Error fetching exams:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSessionSelect = async (examId) => {
    if (!examId) {
      setArrangement(null);
      setSelectedSession(null);
      return;
    }
    try {
      const data = await api.get(`/seats/exam/${examId}`);
      setArrangement(data);
      setSelectedSession(examId);
      setSearch("");
    } catch {
      toast.error("No seat arrangement found for this session");
      setArrangement(null);
    }
  };

  /* Collect all seats across all halls (with hall name attached) */
  const allSeatsFlat = (arrangement?.halls || []).flatMap((hall) =>
    (hall.seats || []).map((seat) => ({ ...seat, hallName: hall.name })),
  );

  /* Filtered by search string */
  const filteredSeats = allSeatsFlat.filter((seat) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    const s = seat.student;
    if (!s) return false;
    return (
      (s.username || s.name || "").toLowerCase().includes(q) ||
      (s.registerNumber || s.regNo || "").toLowerCase().includes(q) ||
      (seat.seatId || "").toLowerCase().includes(q) ||
      (seat.hallName || "").toLowerCase().includes(q)
    );
  });

  const assignedCount = allSeatsFlat.filter((s) => s.student).length;
  const totalCount = allSeatsFlat.length;

  const handlePrint = (hall) => {
    const printWindow = window.open("", "_blank");
    const allocatedSeats = (hall.seats || []).filter((s) => s.student);
    const origin = window.location.origin;

    const html = `
      <html>
        <head>
          <title>Student Seat Allocation - ${hall.name}</title>
          <style>
            @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;600;800&display=swap');
            body { 
              font-family: 'Inter', sans-serif; 
              padding: 40px; 
              color: #1a1a1a;
              background: #fff;
            }
            .header { 
              text-align: center; 
              margin-bottom: 40px; 
              border-bottom: 2px solid #eee;
              padding-bottom: 20px;
            }
            .header h1 { margin: 0; font-size: 24px; font-weight: 800; text-transform: uppercase; letter-spacing: 1px; }
            .header p { margin: 5px 0 0; color: #666; font-weight: 600; font-size: 14px; }
            .grid { 
              display: grid; 
              grid-template-columns: repeat(2, 1fr); 
              gap: 20px; 
            }
            .student-card {
              border: 1px solid #eee;
              border-radius: 12px;
              padding: 15px;
              display: flex;
              align-items: center;
              gap: 15px;
              page-break-inside: avoid;
            }
            .avatar {
              width: 70px;
              height: 70px;
              border-radius: 10px;
              object-fit: cover;
              background: #f5f5f5;
              border: 1px solid #eee;
            }
            .info { flex: 1; }
            .info h3 { margin: 0; font-size: 14px; font-weight: 700; color: #000; }
            .info p { margin: 2px 0; font-size: 11px; color: #666; font-weight: 500; }
            .seat-tag {
              background: #f0f7ff;
              color: #2563eb;
              padding: 4px 8px;
              border-radius: 6px;
              font-size: 10px;
              font-weight: 800;
              text-transform: uppercase;
              display: inline-block;
              margin-top: 5px;
              border: 1px solid #dbeafe;
            }
            @media print {
              body { padding: 0; }
              .header { margin-bottom: 20px; }
              .grid { gap: 10px; }
              .student-card { border-color: #ddd; -webkit-print-color-adjust: exact; }
            }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>Seat Allocation List</h1>
            <p>Hall / Room: ${hall.name} | Total Students: ${allocatedSeats.length}</p>
          </div>
          <div class="grid">
            ${allocatedSeats
              .map((s) => {
                const student = s.student;
                let photoPath = student.photo;
                let imgSrc = "";

                if (photoPath) {
                  if (photoPath.startsWith("http")) {
                    imgSrc = photoPath;
                  } else {
                    const cleanPath = photoPath.startsWith("/uploads/")
                      ? photoPath.replace("/uploads/", "")
                      : photoPath;
                    imgSrc = `${origin}/uploads/${cleanPath}`;
                  }
                } else {
                  imgSrc =
                    "https://ui-avatars.com/api/?name=" +
                    encodeURIComponent(student.username || "Student") +
                    "&background=random";
                }

                return `
                <div class="student-card">
                  <img src="${imgSrc}" class="avatar" />
                  <div class="info">
                    <h3>${student.username || student.name}</h3>
                    <p>Reg No: <strong>${student.registerNumber || student.regNo || "N/A"}</strong></p>
                    <p>Dept: ${student.department || "N/A"}</p>
                    <div class="seat-tag">Seat: ${s.seatId}</div>
                  </div>
                </div>
              `;
              })
              .join("")}
          </div>
          <script>
            window.onload = () => {
              setTimeout(() => {
                window.print();
              }, 500);
            };
          </script>
        </body>
      </html>
    `;

    printWindow.document.write(html);
    printWindow.document.close();
  };

  return (
    <AdminLayout>
      <div className="space-y-8 animate-fade-in max-w-7xl mx-auto pb-24">
        {/* ── Page Header ── */}
        <header className="flex flex-col gap-2">
          <h1 className="text-4xl font-black tracking-tighter text-[var(--text-main)]">
            Student <span className="text-[var(--primary)]">Verification</span>
          </h1>
          <p className="text-[var(--text-muted)] font-medium">
            Verify student seat allocations — view register number, room, seat
            and profile.
          </p>
        </header>

        {/* ── Session Selector ── */}
        <div className="glass-panel p-8 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-[var(--primary)] opacity-5 blur-[100px] -mr-32 -mt-32" />
          <label className="block text-[10px] font-black uppercase tracking-[0.2em] text-[var(--primary)] mb-4 ml-1">
            Select Examination Session
          </label>
          <select
            value={selectedSession || ""}
            onChange={(e) => handleSessionSelect(e.target.value)}
            className="input-glass w-full h-12 cursor-pointer appearance-none relative z-10"
          >
            <option value="" className="bg-slate-900">
              — Choose Date &amp; Time —
            </option>
            {sessions.map((session) => (
              <option
                key={session.id}
                value={session.id}
                className="bg-slate-900"
              >
                {session.display} • [{session.subjects.join(", ")}]
              </option>
            ))}
          </select>
        </div>

        {/* ── Stats row when session is loaded ── */}
        {arrangement && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              {
                label: "Total Seats",
                value: totalCount,
                color: "var(--text-muted)",
              },
              {
                label: "Allocated",
                value: assignedCount,
                color: "var(--primary)",
              },
              {
                label: "Vacant",
                value: totalCount - assignedCount,
                color: "#f59e0b",
              },
              {
                label: "Halls / Rooms",
                value: arrangement.halls?.length || 0,
                color: "#10b981",
              },
            ].map((stat) => (
              <div
                key={stat.label}
                className="glass-panel p-5 flex flex-col gap-1"
              >
                <span
                  className="text-[9px] font-black uppercase tracking-[0.2em]"
                  style={{ color: "var(--text-muted)" }}
                >
                  {stat.label}
                </span>
                <span
                  className="text-3xl font-black"
                  style={{ color: stat.color }}
                >
                  {stat.value}
                </span>
              </div>
            ))}
          </div>
        )}

        {/* ── Search + Tab controls ── */}
        {arrangement && (
          <div className="flex flex-col sm:flex-row gap-4 items-stretch sm:items-center">
            <div
              className="flex items-center gap-3 flex-1 rounded-2xl px-4 h-11"
              style={{
                background: "rgba(255,255,255,0.04)",
                border: "1px solid rgba(255,255,255,0.08)",
              }}
            >
              <FontAwesomeIcon
                icon={faSearch}
                style={{ color: "var(--text-muted)", fontSize: "0.8rem" }}
              />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by name, register no., seat or room…"
                className="flex-1 bg-transparent outline-none text-sm"
                style={{ color: "var(--text-main)" }}
              />
              {search && (
                <button onClick={() => setSearch("")}>
                  <FontAwesomeIcon
                    icon={faTimes}
                    style={{
                      color: "var(--text-muted)",
                      fontSize: "0.75rem",
                    }}
                  />
                </button>
              )}
            </div>

            {/* Tab Switcher */}
            <div
              className="flex rounded-2xl p-1 gap-1"
              style={{
                background: "rgba(255,255,255,0.04)",
                border: "1px solid rgba(255,255,255,0.06)",
              }}
            >
              {["cards", "seatmap"].map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className="px-4 h-9 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all"
                  style={{
                    background:
                      activeTab === tab ? "var(--primary)" : "transparent",
                    color: activeTab === tab ? "white" : "var(--text-muted)",
                  }}
                >
                  {tab === "cards" ? "Student Cards" : "Seat Map"}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* ── Student Cards view ── */}
        {arrangement && activeTab === "cards" && (
          <div className="space-y-10">
            {search.trim() ? (
              /* Search results across all halls */
              <div>
                <p
                  className="text-[10px] font-black uppercase tracking-[0.25em] mb-4"
                  style={{ color: "var(--text-muted)" }}
                >
                  {filteredSeats.filter((s) => s.student).length} result
                  {filteredSeats.filter((s) => s.student).length !== 1
                    ? "s"
                    : ""}{" "}
                  for "{search}"
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                  {filteredSeats
                    .filter((s) => s.student)
                    .map((seat) => (
                      <StudentCard
                        key={`${seat.hallName}-${seat.seatId}`}
                        seat={seat}
                        hallName={seat.hallName}
                        onClick={setModalData}
                      />
                    ))}
                  {filteredSeats.filter((s) => s.student).length === 0 && (
                    <div
                      className="col-span-full text-center py-16"
                      style={{ color: "var(--text-muted)" }}
                    >
                      <FontAwesomeIcon
                        icon={faUser}
                        style={{ fontSize: "2rem", opacity: 0.2 }}
                      />
                      <p className="mt-3 text-sm font-semibold">
                        No students match your search
                      </p>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              /* Per-hall sections */
              (arrangement.halls || []).map((hall, idx) => (
                <div
                  key={idx}
                  className="glass-panel p-8 relative overflow-hidden"
                >
                  {/* Left accent bar */}
                  <div className="absolute top-0 left-0 w-1.5 h-full bg-gradient-to-b from-[var(--primary)] to-transparent opacity-40" />

                  {/* Hall header */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 pb-5 border-b border-[var(--glass-border)]">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[var(--primary)] to-[var(--accent,#818cf8)] text-white flex items-center justify-center text-lg font-black shadow-lg">
                        {idx + 1}
                      </div>
                      <div>
                        <h2 className="text-xl font-black text-[var(--text-main)]">
                          Room / Hall:{" "}
                          <span className="text-[var(--primary)]">
                            {hall.name}
                          </span>
                        </h2>
                        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-[var(--text-muted)] mt-0.5">
                          {hall.seats?.filter((s) => s.student).length || 0} of{" "}
                          {hall.seats?.length || 0} seats allocated
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={() => handlePrint(hall)}
                      className="px-5 h-10 rounded-2xl border transition-all text-[10px] font-black uppercase tracking-widest flex items-center gap-2 group hover:bg-[var(--primary)] hover:text-white"
                      style={{
                        background: "rgba(255,255,255,0.04)",
                        border: "1px solid rgba(255,255,255,0.06)",
                        color: "var(--text-muted)",
                      }}
                    >
                      <FontAwesomeIcon
                        icon={faPrint}
                        className="group-hover:text-white transition-colors"
                        style={{ color: "var(--primary)" }}
                      />
                      Print List
                    </button>
                  </div>

                  {/* Student Cards Grid */}
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                    {(hall.seats || []).map((seat) => (
                      <StudentCard
                        key={seat.seatId}
                        seat={seat}
                        hallName={hall.name}
                        onClick={setModalData}
                      />
                    ))}
                  </div>

                  {/* Hall-level legend */}
                  <div className="flex items-center gap-6 mt-6 pt-5 border-t border-[var(--glass-border)]">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full bg-[var(--primary)] opacity-70" />
                      <span
                        className="text-[10px] font-semibold"
                        style={{ color: "var(--text-muted)" }}
                      >
                        Allocated
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div
                        className="w-3 h-3 rounded-full"
                        style={{ background: "rgba(255,255,255,0.08)" }}
                      />
                      <span
                        className="text-[10px] font-semibold"
                        style={{ color: "var(--text-muted)" }}
                      >
                        Vacant
                      </span>
                    </div>
                    <span
                      className="ml-auto text-[10px] font-black"
                      style={{ color: "var(--text-muted)" }}
                    >
                      Click a student card for full details
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* ── Seat Map view ── */}
        {arrangement && activeTab === "seatmap" && (
          <div className="space-y-10">
            {(arrangement.halls || []).map((hall, idx) => (
              <div
                key={idx}
                className="glass-panel p-8 relative overflow-hidden"
              >
                <div className="absolute top-0 left-0 w-1.5 h-full bg-gradient-to-b from-[var(--primary)] to-transparent opacity-40" />
                <div className="flex items-center gap-4 mb-8 pb-5 border-b border-[var(--glass-border)]">
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[var(--primary)] to-[var(--accent,#818cf8)] text-white flex items-center justify-center text-lg font-black shadow-lg">
                    {idx + 1}
                  </div>
                  <div>
                    <h2 className="text-xl font-black text-[var(--text-main)]">
                      Hall:{" "}
                      <span className="text-[var(--primary)]">{hall.name}</span>
                    </h2>
                    <p className="text-[10px] font-black uppercase tracking-[0.2em] text-[var(--text-muted)] mt-0.5">
                      Visual Seat Map
                    </p>
                  </div>
                </div>
                <div className="flex justify-center bg-[var(--background)]/40 rounded-3xl p-4 md:p-12 border border-[var(--glass-border)]">
                  <TheaterSeatMap
                    allocations={hall.seats || []}
                    rows={Math.max(8, Math.ceil((hall.seats?.length || 0) / 4))}
                  />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ── Empty / Idle state ── */}
        {!arrangement && !loading && (
          <div className="glass-panel p-20 text-center border-dashed border-2 border-[var(--glass-border)] bg-transparent">
            <div className="w-20 h-20 rounded-full bg-white/5 mx-auto flex items-center justify-center text-[var(--text-muted)] mb-6">
              <FontAwesomeIcon
                icon={faChair}
                size="2x"
                className="opacity-20"
              />
            </div>
            <p className="text-[var(--text-muted)] font-black uppercase tracking-[0.2em] text-[10px]">
              Select an exam session above to view student details
            </p>
          </div>
        )}
      </div>

      {/* ── Student Detail Modal ── */}
      {modalData && (
        <StudentModal data={modalData} onClose={() => setModalData(null)} />
      )}
    </AdminLayout>
  );
};

export default SeatVerification;
