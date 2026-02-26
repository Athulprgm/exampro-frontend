import { useState, useEffect, useCallback } from "react";
import api from "../../config/axios";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faChair,
  faCalendarAlt,
  faClock,
  faHourglassHalf,
  faMapMarkerAlt,
  faSearch,
  faSync,
  faExclamationTriangle,
  faArrowRight,
} from "@fortawesome/free-solid-svg-icons";
import { Link } from "react-router-dom";
import TheaterSeatMap from "../../components/SeatMap/TheaterSeatMap";
import AdminLayout from "../../components/AdminLayout";
import { useAuth } from "../../context/AuthContext";

const SeatView = () => {
  const { user } = useAuth();
  const [exams, setExams] = useState([]);
  const [selectedExamId, setSelectedExamId] = useState("");
  const [seatInfo, setSeatInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [initialLoading, setInitialLoading] = useState(true);

  const fetchSeatData = useCallback(async (examId) => {
    setLoading(true);
    try {
      const seat = await api.get(`/seats/student/${examId}`);
      setSeatInfo(seat);
    } catch {
      setSeatInfo(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const fetchExams = async () => {
      try {
        const data = await api.get("/exams");
        setExams(Array.isArray(data) ? data : data.data || []);
        if (data && data.length > 0) {
          const firstExamId = data[0]._id;
          setSelectedExamId(firstExamId);
          await fetchSeatData(firstExamId);
        }
      } catch (err) {
        console.error("Initialization failure:", err);
      } finally {
        setInitialLoading(false);
      }
    };
    fetchExams();
  }, [fetchSeatData]);

  const handleExamChange = (e) => {
    const id = e.target.value;
    setSelectedExamId(id);
    if (id) fetchSeatData(id);
  };

  if (initialLoading) {
    return (
      <div className="p-32 text-center animate-fade-in">
        <div className="w-16 h-16 border-4 border-[var(--primary)] border-t-transparent rounded-full animate-spin mx-auto mb-8 shadow-[0_0_20px_rgba(99,102,241,0.2)]"></div>
        <p className="text-[10px] uppercase font-black tracking-[0.4em] text-[var(--primary)] animate-pulse">
          Synchronizing Neural Matrix...
        </p>
      </div>
    );
  }

  return (
    <AdminLayout>
      <div className="space-y-8 animate-fade-in">
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div className="space-y-1">
            <h1 className="text-3xl font-bold text-[var(--text-main)]">
              My Exam <span className="text-[var(--primary)]">Seat</span>
            </h1>
            <p className="text-[var(--text-muted)] text-xs font-bold uppercase tracking-widest">
              Check your room and seat number here.
            </p>
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-[calc(100vh-140px)] overflow-hidden">
          {/* Sidebar - Exam List */}
          <div className="hidden lg:block lg:col-span-3 h-full overflow-hidden flex flex-col glass-panel border-[var(--primary)]/10">
            <div className="p-4 border-b border-white/5 bg-white/[0.02]">
              <h3 className="text-[10px] font-black text-[var(--primary)] uppercase tracking-widest">
                Select Examination
              </h3>
            </div>
            <div className="flex-1 overflow-y-auto custom-scrollbar p-3 space-y-2">
              {exams.length === 0 ? (
                <div className="p-8 text-center text-[var(--text-muted)] text-[10px] uppercase font-bold opacity-50 border border-dashed border-white/10 rounded-lg">
                  No Active Exams
                </div>
              ) : (
                exams.map((exam) => (
                  <button
                    key={exam._id}
                    onClick={() => {
                      setSelectedExamId(exam._id);
                      fetchSeatData(exam._id);
                    }}
                    className={`w-full p-4 rounded-xl text-left border transition-all group relative overflow-hidden ${
                      selectedExamId === exam._id
                        ? "bg-[var(--primary)] border-[var(--primary)] text-white shadow-lg shadow-[var(--primary)]/20"
                        : "bg-white/[0.02] border-white/5 hover:bg-white/[0.05] hover:border-white/10"
                    }`}
                  >
                    <div className="relative z-10">
                      <div className="flex justify-between items-start mb-2">
                        <span
                          className={`text-[9px] font-black uppercase tracking-widest ${selectedExamId === exam._id ? "text-white/80" : "text-[var(--text-muted)]"}`}
                        >
                          {new Date(exam.date).toLocaleDateString(undefined, {
                            month: "short",
                            day: "numeric",
                          })}
                        </span>
                        {selectedExamId === exam._id && (
                          <div className="w-1.5 h-1.5 rounded-full bg-white animate-pulse shadow-[0_0_10px_white]"></div>
                        )}
                      </div>
                      <h4
                        className={`text-sm font-bold truncate ${selectedExamId === exam._id ? "text-white" : "text-[var(--text-main)]"}`}
                      >
                        {exam.name}
                      </h4>
                      <p
                        className={`text-[10px] mt-1 font-mono truncate ${selectedExamId === exam._id ? "text-white/60" : "text-[var(--primary)]"}`}
                      >
                        {exam.subject?.name || exam.subject || "GEN_COURSE"}
                      </p>
                    </div>
                  </button>
                ))
              )}
            </div>
          </div>

          {/* Main Content Stage */}
          <div className="lg:col-span-9 h-full flex flex-col gap-4 overflow-hidden">
            {loading ? (
              <div className="flex-1 glass-panel flex flex-col items-center justify-center">
                <div className="w-12 h-12 border-4 border-[var(--primary)]/10 border-t-[var(--primary)] rounded-full animate-spin mb-6"></div>
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[var(--primary)] animate-pulse">
                  Initializing Layout...
                </p>
              </div>
            ) : seatInfo ? (
              <>
                {/* Hero Ticket Header */}
                <div className="glass-panel p-6 shrink-0 flex flex-col md:flex-row items-center justify-between gap-6 border-[var(--primary)]/20 bg-gradient-to-r from-[var(--primary)]/5 to-transparent relative overflow-hidden">
                  <div className="absolute left-0 top-0 bottom-0 w-1 bg-[var(--primary)]"></div>

                  <div className="flex items-center gap-6 z-10">
                    <div className="w-16 h-16 rounded-2xl bg-[var(--primary)]/10 flex items-center justify-center text-[var(--primary)] border border-[var(--primary)]/20">
                      <FontAwesomeIcon icon={faChair} size="2x" />
                    </div>
                    <div>
                      <p className="text-[10px] font-black uppercase tracking-widest text-[var(--text-muted)] mb-1">
                        Assigned Seat Node
                      </p>
                      <h2
                        className="text-5xl font-black text-white tracking-tighter"
                        style={{ textShadow: "0 0 30px rgba(99,102,241,0.3)" }}
                      >
                        {seatInfo.seatId}
                      </h2>
                    </div>
                  </div>

                  <div className="h-12 w-px bg-white/10 hidden md:block"></div>

                  <div className="flex gap-8 text-right z-10">
                    <div>
                      <p className="text-[10px] font-black uppercase tracking-widest text-[var(--text-muted)] mb-1">
                        Subject
                      </p>
                      <p className="text-lg font-bold text-[var(--text-main)]">
                        {seatInfo.exam?.paperName ||
                          seatInfo.exam?.subject ||
                          "General"}
                      </p>
                      {seatInfo.exam?.paperName && (
                        <p className="text-[10px] text-[var(--primary)] font-bold uppercase tracking-widest mt-0.5">
                          {seatInfo.exam?.subject}
                        </p>
                      )}
                    </div>
                    <div>
                      <p className="text-[10px] font-black uppercase tracking-widest text-[var(--text-muted)] mb-1">
                        Date
                      </p>
                      <p className="text-lg font-bold text-[var(--text-main)]">
                        {seatInfo.exam?.date
                          ? new Date(seatInfo.exam.date).toLocaleDateString()
                          : "---"}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Split View: Map & Details */}
                <div className="flex-1 min-h-0 grid grid-cols-1 md:grid-cols-12 gap-4">
                  {/* Map Area */}
                  <div className="md:col-span-8 glass-panel relative flex flex-col overflow-hidden bg-black/20 border-white/5">
                    <div className="absolute top-4 left-4 z-20 flex items-center gap-2 bg-black/40 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/10">
                      <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></div>
                      <span className="text-[9px] font-black text-white/90 uppercase tracking-widest">
                        Live Map
                      </span>
                    </div>
                    <div className="flex-1 w-full h-full flex items-center justify-center p-4">
                      <TheaterSeatMap seatInfo={seatInfo} rows={8} />
                    </div>
                  </div>

                  {/* Vertical Stats */}
                  <div className="md:col-span-4 flex flex-col gap-3 h-full overflow-y-auto custom-scrollbar">
                    {/* Hall Card */}
                    <div className="glass-panel p-5 flex-1 flex flex-col justify-center relative overflow-hidden group">
                      <div className="absolute top-0 right-0 p-4 text-white/5 group-hover:text-[var(--primary)]/10 transition-colors transform group-hover:scale-110 duration-500">
                        <FontAwesomeIcon icon={faMapMarkerAlt} size="4x" />
                      </div>
                      <p className="text-[10px] font-black uppercase tracking-widest text-[var(--text-muted)] mb-1">
                        Examination Hall
                      </p>
                      <p className="text-2xl font-black text-white/90 truncate">
                        {seatInfo.hallName}
                      </p>
                      <p className="text-[10px] text-[var(--primary)] font-mono mt-1">
                        Floor {seatInfo.room?.floor || "G"}
                      </p>
                    </div>

                    {/* Time Card */}
                    <div className="glass-panel p-5 flex-1 flex flex-col justify-center relative overflow-hidden group">
                      <div className="absolute top-0 right-0 p-4 text-white/5 group-hover:text-amber-500/10 transition-colors transform group-hover:scale-110 duration-500">
                        <FontAwesomeIcon icon={faClock} size="4x" />
                      </div>
                      <p className="text-[10px] font-black uppercase tracking-widest text-[var(--text-muted)] mb-1">
                        Duration & Time
                      </p>
                      <p className="text-2xl font-black text-white/90">
                        {seatInfo.exam?.time || "10:00 AM"}
                      </p>
                      <p className="text-[10px] text-amber-500 font-mono mt-1">
                        {seatInfo.exam?.duration || 180} Minutes Allowed
                      </p>
                    </div>

                    {/* Navigation Action */}
                    <Link
                      to={`/student/navigation?examId=${selectedExamId}&rollNumber=${user?.registerNumber}`}
                      className="btn btn-primary h-14 flex items-center justify-between px-6 shadow-lg shadow-[var(--primary)]/20 group"
                    >
                      <span className="text-xs font-black uppercase tracking-widest">
                        Start Navigation
                      </span>
                      <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center group-hover:bg-white text-[var(--primary)] transition-all">
                        <FontAwesomeIcon icon={faArrowRight} />
                      </div>
                    </Link>
                  </div>
                </div>
              </>
            ) : (
              <div className="h-full glass-panel flex flex-col items-center justify-center border-dashed border-2 border-amber-500/20 bg-amber-500/[0.02] m-1">
                <div className="w-24 h-24 rounded-full bg-amber-500/10 flex items-center justify-center text-amber-500 mb-6 animate-pulse">
                  <FontAwesomeIcon icon={faExclamationTriangle} size="3x" />
                </div>
                <h3 className="text-xl font-bold text-white mb-2">
                  No Allocation Found
                </h3>
                <p className="text-[var(--text-muted)] text-xs max-w-xs text-center leading-relaxed">
                  Your seat allocation is pending. Please check back closer to
                  the examination date.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </AdminLayout>
  );
};

export default SeatView;
