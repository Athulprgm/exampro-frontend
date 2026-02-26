import { useState, useEffect } from "react";
import AdminLayout from "../../components/AdminLayout";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faCalendarAlt,
  faClock,
  faHourglassHalf,
  faBook,
  faChair,
  faFilter,
  faSearch,
} from "@fortawesome/free-solid-svg-icons";
import api from "../../config/axios";
import { Link } from "react-router-dom";

const ExamTimetable = () => {
  const [exams, setExams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("upcoming");
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    fetchExams();
  }, []);

  const fetchExams = async () => {
    try {
      const data = await api.get("/exams");
      const sorted = data.sort((a, b) => new Date(a.date) - new Date(b.date));
      setExams(sorted);
    } catch (error) {
      console.error("Transmission error:", error);
    } finally {
      setLoading(false);
    }
  };

  const filteredExams = exams.filter((exam) => {
    const examDate = new Date(exam.date);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const matchesFilter =
      filter === "upcoming"
        ? examDate >= today
        : filter === "past"
          ? examDate < today
          : true;

    const matchesSearch =
      exam.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (typeof exam.subject === "string" ? exam.subject : exam.subject?.name)
        ?.toLowerCase()
        .includes(searchTerm.toLowerCase());

    return matchesFilter && matchesSearch;
  });

  return (
    <AdminLayout>
      <div className="space-y-8 max-w-7xl mx-auto pb-20 px-4 animate-fade-in">
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div className="space-y-1">
            <h1 className="text-3xl font-bold text-[var(--text-main)]">
              Exam <span className="text-[var(--primary)]">Schedule</span>
            </h1>
            <p className="text-[var(--text-muted)] text-xs font-bold uppercase tracking-widest">
              Check all your upcoming and past exams here.
            </p>
          </div>
          <div className="flex gap-4 w-full md:w-auto">
            <div className="relative flex-1 md:w-64">
              <FontAwesomeIcon
                icon={faSearch}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-white/20"
              />
              <input
                type="text"
                placeholder="Search exams..."
                className="input-glass pl-11 h-12"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <div className="flex glass-panel p-1 bg-white/[0.02]">
              {[
                { id: "upcoming", label: "Upcoming" },
                { id: "past", label: "Past" },
                { id: "all", label: "All" },
              ].map((opt) => (
                <button
                  key={opt.id}
                  onClick={() => setFilter(opt.id)}
                  className={`px-4 py-2 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all ${
                    filter === opt.id
                      ? "bg-[var(--primary)] text-white shadow-lg"
                      : "text-[var(--text-muted)] hover:text-white hover:bg-white/5"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </header>

        {loading ? (
          <div className="py-32 text-center">
            <div className="w-12 h-12 border-4 border-[var(--primary)]/10 border-t-[var(--primary)] rounded-full animate-spin mx-auto mb-6"></div>
            <p className="text-xs font-bold text-[var(--text-muted)] uppercase tracking-widest">
              Loading exam schedule...
            </p>
          </div>
        ) : filteredExams.length === 0 ? (
          <div className="glass-panel p-24 text-center border-dashed border-2 flex flex-col items-center justify-center opacity-40">
            <FontAwesomeIcon
              icon={faCalendarAlt}
              className="text-4xl mb-6 text-[var(--primary)]"
            />
            <h3 className="text-xl font-bold mb-2">No Exams Found</h3>
            <p className="text-xs font-bold uppercase tracking-widest text-[var(--text-muted)]">
              We couldn't find any exams matching your search.
            </p>
          </div>
        ) : (
          <div className="glass-panel overflow-hidden border-white/5 bg-black/20">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="bg-white/[0.02] border-b border-white/5">
                    <th className="py-5 px-8 text-left text-[10px] font-black text-[var(--primary)] uppercase tracking-widest">
                      Date
                    </th>
                    <th className="py-5 px-8 text-left text-[10px] font-black text-white uppercase tracking-widest">
                      Exam & Subject
                    </th>
                    <th className="py-5 px-8 text-center text-[10px] font-black text-white uppercase tracking-widest">
                      Time
                    </th>
                    <th className="py-5 px-8 text-center text-[10px] font-black text-white uppercase tracking-widest">
                      Duration
                    </th>
                    <th className="py-5 px-8 text-right text-[10px] font-black text-white uppercase tracking-widest">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {filteredExams.map((exam) => {
                    const examDate = new Date(exam.date);
                    const today = new Date();
                    today.setHours(0, 0, 0, 0);
                    const isUpcoming = examDate >= today;

                    return (
                      <tr
                        key={exam._id}
                        className={`group transition-colors hover:bg-white/[0.01] ${isUpcoming ? "bg-[var(--primary)]/[0.02]" : ""}`}
                      >
                        <td className="py-6 px-8">
                          <div className="flex flex-col">
                            <span className="text-lg font-black text-[var(--text-main)] leading-none italic">
                              {examDate.getDate()}
                            </span>
                            <span className="text-[10px] font-black text-[var(--primary)] uppercase tracking-[0.2em] mt-1">
                              {examDate.toLocaleString("default", {
                                month: "short",
                              })}
                            </span>
                          </div>
                        </td>
                        <td className="py-6 px-8">
                          <p className="font-bold text-[var(--text-main)] group-hover:text-[var(--primary)] transition-colors">
                            {exam.name}
                          </p>
                          <div className="flex items-center gap-2 mt-1">
                            <p className="text-[10px] text-[var(--text-muted)] uppercase tracking-widest">
                              {typeof exam.subject === "string"
                                ? exam.subject
                                : exam.subject?.name || "GEN_MODULE"}
                            </p>
                            {exam.paperName && (
                              <>
                                <span className="text-white/20 text-[10px]">
                                  •
                                </span>
                                <p className="text-[10px] text-[var(--primary)] font-bold uppercase tracking-widest">
                                  {exam.paperName}
                                </p>
                              </>
                            )}
                          </div>
                        </td>
                        <td className="py-6 px-8 text-center">
                          <div className="inline-flex items-center gap-3 px-3 py-1.5 rounded-full bg-white/5 border border-white/5 text-[var(--text-main)] font-bold text-xs">
                            <FontAwesomeIcon
                              icon={faClock}
                              className="text-[var(--primary)] text-[10px]"
                            />
                            {exam.time}
                          </div>
                        </td>
                        <td className="py-6 px-8 text-center font-bold text-[var(--text-muted)] text-sm">
                          {exam.duration}m
                        </td>
                        <td className="py-6 px-8 text-right">
                          <Link
                            to="/student/seat"
                            className="inline-flex items-center gap-3 px-6 py-2.5 rounded-xl border border-[var(--primary)]/20 text-[var(--primary)] hover:bg-[var(--primary)] hover:text-white transition-all font-black text-[9px] uppercase tracking-widest"
                          >
                            <FontAwesomeIcon icon={faChair} />
                            View Seat
                          </Link>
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
    </AdminLayout>
  );
};

export default ExamTimetable;
