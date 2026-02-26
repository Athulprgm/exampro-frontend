import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faCalendarAlt,
  faChair,
  faRoute,
  faClock,
  faBook,
  faIdCard,
  faUserGraduate,
  faArrowRight,
  faCheckCircle,
  faMapMarkerAlt,
  faBuilding,
} from "@fortawesome/free-solid-svg-icons";
import api from "../../config/axios";
import { useAuth } from "../../context/AuthContext";

import AdminLayout from "../../components/AdminLayout";

const StatCard = ({ title, value, icon, color, label, isActive }) => (
  <div className="glass-panel p-6 group transition-all duration-500 hover:scale-[1.02] relative overflow-hidden animate-scale-in border border-[var(--border)] hover:border-[var(--primary)]/30">
    <div
      className={`absolute -right-4 -top-4 w-32 h-32 blur-[60px] opacity-10 transition-opacity group-hover:opacity-20 ${color}`}
    />

    <div className="flex justify-between items-start mb-4 relative z-10">
      <div
        className={`w-12 h-12 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-black/20 ${color} ring-1 ring-white/20`}
      >
        <FontAwesomeIcon icon={icon} className="text-lg" />
      </div>
      {isActive && (
        <div className="flex items-center gap-1.5 px-2 py-1 rounded-lg bg-emerald-500/10 border border-emerald-500/20 shadow-[0_0_10px_rgba(16,185,129,0.2)]">
          <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
          <span className="text-[9px] font-black text-emerald-500 uppercase tracking-widest">
            Active
          </span>
        </div>
      )}
    </div>
    <div className="space-y-1 relative z-10">
      <p className="text-[var(--text-secondary)] text-[10px] font-black uppercase tracking-[0.2em]">
        {title}
      </p>
      <div className="flex items-baseline gap-2">
        <h3 className="text-3xl font-black text-[var(--text-primary)] tracking-tight truncate max-w-full group-hover:text-[var(--primary)] transition-colors drop-shadow-sm">
          {value}
        </h3>
        <span className="text-[9px] font-bold text-[var(--muted)] uppercase tracking-widest opacity-80">
          {label}
        </span>
      </div>
    </div>
  </div>
);

const StudentDashboard = () => {
  const { user } = useAuth();
  const [exams, setExams] = useState([]);
  const [seatInfo, setSeatInfo] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    try {
      const examsData = await api.get("/exams");
      const examsList = Array.isArray(examsData)
        ? examsData
        : examsData.data || [];
      const sortedExams = [...examsList].sort(
        (a, b) => new Date(a.date) - new Date(b.date),
      );
      setExams(sortedExams);

      if (sortedExams.length > 0) {
        const nextExam =
          sortedExams.find(
            (e) => new Date(e.date) >= new Date().setHours(0, 0, 0, 0),
          ) || sortedExams[sortedExams.length - 1];

        if (nextExam) {
          try {
            const seatRes = await api.get(`/seats/student/${nextExam._id}`);
            setSeatInfo(seatRes);
          } catch (err) {
            console.log("No seat assigned yet for next exam");
            setSeatInfo(null);
          }
        }
      }
    } catch (err) {
      console.error("Dashboard error:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  if (loading) {
    return (
      <AdminLayout>
        <div className="py-20 text-center">
          <div className="inline-block w-16 h-16 border-4 border-[var(--primary)]/10 border-t-[var(--primary)] rounded-[2rem] animate-spin mb-6"></div>
          <p className="text-[10px] font-black uppercase tracking-[0.3em] text-[var(--text-secondary)]">
            Synchronizing Profile Data...
          </p>
        </div>
      </AdminLayout>
    );
  }

  const nextActiveExam =
    exams.find((e) => new Date(e.date) >= new Date().setHours(0, 0, 0, 0)) ||
    exams[exams.length - 1];

  return (
    <AdminLayout>
      <div className="space-y-10 animate-fade-in max-w-7xl mx-auto pb-20">
        <header className="flex flex-col md:flex-row justify-between items-end md:items-center gap-6">
          <div className="space-y-1">
            <h1 className="text-4xl font-black text-[var(--text-primary)] tracking-tight">
              Student <span className="text-[var(--primary)]">Terminal</span>
            </h1>
            <p className="text-[var(--text-secondary)] text-sm font-medium">
              Welcome, {user?.username}. Your academic credentials and exam
              status are verified.
            </p>
          </div>
          <div className="flex gap-3">
            <div className="glass-panel px-6 py-3 border-[var(--primary)]/20 bg-[var(--primary)]/5 flex items-center gap-3">
              <FontAwesomeIcon
                icon={faIdCard}
                className="text-[var(--primary)]"
              />
              <span className="text-[10px] font-black uppercase tracking-[0.2em]">
                {user?.registerNumber || "ID-VERIFIED"}
              </span>
            </div>
          </div>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <StatCard
            title="My Hall Ticket"
            value={seatInfo?.seatId || "Unassigned"}
            label={seatInfo?.room?.name || "Seat No"}
            icon={faChair}
            color="bg-indigo-500"
            isActive={!!seatInfo}
          />
          <StatCard
            title="Immediate Session"
            value={nextActiveExam?.name || "No Session"}
            label={
              nextActiveExam?.date
                ? new Date(nextActiveExam.date).toLocaleDateString(undefined, {
                    month: "short",
                    day: "numeric",
                  })
                : "Scheduled"
            }
            icon={faCalendarAlt}
            color="bg-cyan-500"
          />
          <StatCard
            title="Assigned Location"
            value={seatInfo?.room?.building || "TBA"}
            label="Block / Wing"
            icon={faMapMarkerAlt}
            color="bg-violet-500"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-8 space-y-8">
            <h2 className="text-xl font-bold text-[var(--text-primary)] flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-[var(--primary)]/10 flex items-center justify-center text-[var(--primary)] text-sm">
                <FontAwesomeIcon icon={faBook} />
              </div>
              Examination Timeline
            </h2>

            <div className="space-y-4">
              {exams.length === 0 ? (
                <div className="glass-panel p-16 text-center border-dashed border-2 opacity-60 flex flex-col items-center border-[var(--border)]">
                  <FontAwesomeIcon
                    icon={faCalendarAlt}
                    className="text-4xl mb-4 text-[var(--muted)]"
                  />
                  <p className="text-[10px] font-black text-[var(--text-secondary)] uppercase tracking-[0.2em]">
                    No examination schedules linked to your profile.
                  </p>
                </div>
              ) : (
                exams.map((exam) => (
                  <div
                    key={exam._id}
                    className="glass-panel p-6 flex flex-col md:flex-row justify-between items-center group hover:bg-[var(--background-hover)] transition-all border-l-4 border-l-transparent hover:border-l-[var(--primary)]"
                  >
                    <div className="flex items-center gap-6">
                      <div className="w-12 h-12 rounded-xl bg-[var(--background-secondary)] border border-[var(--border)] flex items-center justify-center text-[var(--muted)] group-hover:text-[var(--primary)] transition-colors shadow-sm">
                        <FontAwesomeIcon icon={faClock} size="lg" />
                      </div>
                      <div>
                        <h4 className="text-lg font-bold text-[var(--text-primary)] tracking-tight group-hover:text-[var(--primary)] transition-colors">
                          {exam.name}
                        </h4>
                        <div className="flex items-center gap-3 mt-1">
                          <span className="text-[10px] text-[var(--primary)] font-black uppercase tracking-widest">
                            {new Date(exam.date).toLocaleDateString(undefined, {
                              dateStyle: "medium",
                            })}
                          </span>
                          <span className="w-1 h-1 rounded-full bg-[var(--border)]"></span>
                          <span className="text-[10px] text-[var(--text-secondary)] font-bold uppercase tracking-widest">
                            {exam.time}
                          </span>
                          {exam.paperName && (
                            <>
                              <span className="w-1 h-1 rounded-full bg-[var(--border)]"></span>
                              <span className="text-[10px] text-[var(--primary)] font-black uppercase tracking-widest italic">
                                {exam.paperName}
                              </span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                    <Link
                      to="/student/seat"
                      className="mt-4 md:mt-0 px-6 py-2.5 rounded-xl bg-[var(--background-secondary)] border border-[var(--border)] text-[9px] font-black uppercase tracking-[0.2em] text-[var(--text-secondary)] hover:text-[var(--primary)] hover:border-[var(--primary)]/30 hover:bg-[var(--primary)]/5 transition-all flex items-center gap-2"
                    >
                      Authorize Access{" "}
                      <FontAwesomeIcon
                        icon={faArrowRight}
                        className="text-[8px]"
                      />
                    </Link>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="lg:col-span-4 space-y-8">
            <h2 className="text-xl font-bold text-[var(--text-primary)]">
              Quick Deployment
            </h2>
            <div className="grid grid-cols-1 gap-4">
              {[
                {
                  label: "Hall Ticket & Seat",
                  path: "/student/seat",
                  icon: faChair,
                  desc: "Visualize Allocation",
                },
                {
                  label: "Calendar Access",
                  path: "/student/exams",
                  icon: faCalendarAlt,
                  desc: "Complete Schedule",
                },
                {
                  label: "Guidance & Map",
                  path: "/student/navigation",
                  icon: faRoute,
                  desc: "Navigate to Venue",
                },
              ].map((action, i) => (
                <Link
                  key={i}
                  to={action.path}
                  className="glass-panel p-5 block group hover:border-[var(--primary)]/50 transition-all relative overflow-hidden"
                >
                  <div className="flex items-center gap-5 relative z-10">
                    <div className="w-12 h-12 rounded-xl bg-[var(--primary)]/10 text-[var(--primary)] flex items-center justify-center group-hover:bg-[var(--primary)] group-hover:text-white transition-all transform group-hover:-rotate-3 shadow-inner">
                      <FontAwesomeIcon icon={action.icon} />
                    </div>
                    <div>
                      <h4 className="font-black text-[var(--text-primary)] text-sm uppercase tracking-tight">
                        {action.label}
                      </h4>
                      <p className="text-[10px] font-bold text-[var(--text-secondary)] uppercase tracking-widest mt-0.5">
                        {action.desc}
                      </p>
                    </div>
                    <FontAwesomeIcon
                      icon={faArrowRight}
                      className="ml-auto text-[var(--text-secondary)] group-hover:text-[var(--primary)]/40 transition-colors"
                    />
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Fancy Backdrop Glow */}
      <div className="fixed top-0 left-0 w-full h-full pointer-events-none -z-10 overflow-hidden opacity-20">
        <div className="absolute top-[10%] right-[-10%] w-[40%] h-[40%] bg-[var(--primary)] blur-[150px] rounded-full animate-pulse" />
        <div className="absolute bottom-[-10%] left-[-10%] w-[40%] h-[40%] bg-indigo-500 blur-[150px] rounded-full animate-pulse delay-700" />
      </div>
    </AdminLayout>
  );
};

export default StudentDashboard;
