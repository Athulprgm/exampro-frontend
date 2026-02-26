import { useState, useEffect } from "react";
import AdminLayout from "../../components/AdminLayout";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faExclamationTriangle,
  faCheck,
  faTimes,
  faSearch,
  faGavel,
  faUserGraduate,
  faShieldAlt,
  faFilter,
  faCalendarAlt,
  faUserShield,
  faFileAlt,
  faImage,
  faCheckCircle,
  faBan,
  faClock,
} from "@fortawesome/free-solid-svg-icons";
import api from "../../config/axios";
import { toast } from "react-toastify";

const MalpracticeReview = () => {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("pending");
  const [selectedReport, setSelectedReport] = useState(null);
  const [actionNote, setActionNote] = useState("");
  const [viewingEvidence, setViewingEvidence] = useState(false);

  useEffect(() => {
    fetchReports();
  }, []);

  const fetchReports = async () => {
    try {
      setLoading(true);
      const data = await api.get("/malpractice");
      setReports(Array.isArray(data) ? data : data.data || []);
    } catch (error) {
      toast.error("Failed to fetch incident reports.");
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (id, status) => {
    if (!actionNote && status === "resolved") {
      toast.warning("Please provide a reason for resolution.");
      return;
    }

    try {
      await toast.promise(
        api.put(`/malpractice/${id}`, {
          status,
          action:
            actionNote || (status === "dismissed" ? "Dismissed" : "Resolved"),
        }),
        {
          pending: "Updating status...",
          success: `Case marked as ${status}.`,
          error: "Failed to update status.",
        },
      );
      setSelectedReport(null);
      setActionNote("");
      fetchReports();
    } catch (error) {}
  };

  const filteredReports = reports.filter((r) =>
    filter === "all" ? true : r.status === filter,
  );

  const getSeverityStyles = (severity) => {
    switch (severity) {
      case "severe":
        return "bg-rose-500/10 text-rose-500 border-rose-500/20";
      case "moderate":
        return "bg-amber-500/10 text-amber-500 border-amber-500/20";
      default:
        return "bg-sky-500/10 text-sky-500 border-sky-500/20";
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case "resolved":
        return faCheckCircle;
      case "dismissed":
        return faBan;
      default:
        return faClock;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "resolved":
        return "text-emerald-500";
      case "dismissed":
        return "text-white/40";
      default:
        return "text-amber-500";
    }
  };

  return (
    <AdminLayout>
      <div className="space-y-8 max-w-7xl mx-auto pb-20">
        <header className="flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="space-y-1">
            <h1 className="text-3xl font-bold text-[var(--foreground)]">
              Malpractice <span className="text-rose-500">Reports</span>
            </h1>
            <p className="text-[var(--muted)] text-sm font-medium">
              View and manage malpractice incidents.
            </p>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex gap-1 glass-panel p-1 bg-white/[0.02] border-white/5 shadow-inner">
              {["pending", "resolved", "dismissed", "all"].map((f) => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={`px-5 py-2.5 rounded-xl text-[9px] font-bold uppercase tracking-[0.15em] transition-all duration-300 ${
                    filter === f
                      ? "bg-gradient-to-br from-[var(--primary)] to-[var(--accent)] text-white shadow-lg shadow-[var(--primary)]/20"
                      : "text-[var(--muted)] hover:text-white hover:bg-white/5"
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>
        </header>

        {loading ? (
          <div className="py-32 text-center animate-pulse">
            <div className="w-16 h-16 border-4 border-[var(--primary)]/10 border-t-[var(--primary)] rounded-[2rem] animate-spin mx-auto mb-6 shadow-lg shadow-[var(--primary)]/10"></div>
            <p className="text-[10px] font-bold text-[var(--muted)] uppercase tracking-[0.3em]">
              Loading reports...
            </p>
          </div>
        ) : filteredReports.length === 0 ? (
          <div className="glass-panel p-32 text-center border-dashed border-2 flex flex-col items-center justify-center opacity-40 group hover:opacity-100 transition-opacity duration-700">
            <div className="w-24 h-24 rounded-[2.5rem] bg-emerald-500/10 flex items-center justify-center mb-8 border border-emerald-500/20 group-hover:scale-110 transition-transform duration-500">
              <FontAwesomeIcon
                icon={faShieldAlt}
                className="text-4xl text-emerald-500"
              />
            </div>
            <h3 className="text-2xl font-black text-white mb-2 tracking-tight">
              No Reports Found
            </h3>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[var(--muted)] mt-2">
              There are no malpractice reports to display.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {filteredReports.map((report) => (
              <div
                key={report._id}
                className={`glass-panel p-8 relative overflow-hidden group border-l-4 transition-all duration-500 hover:scale-[1.01] 
                  ${report.severity === "severe" ? "border-l-rose-500" : report.severity === "moderate" ? "border-l-amber-500" : "border-l-sky-500"}`}
              >
                {/* Background Decor */}
                <div
                  className={`absolute top-0 right-0 w-32 h-32 blur-[60px] -mr-16 -mt-16 opacity-10 transition-opacity group-hover:opacity-20 
                  ${report.severity === "severe" ? "bg-rose-500" : report.severity === "moderate" ? "bg-amber-500" : "bg-sky-500"}`}
                />

                <div className="flex justify-between items-start mb-8">
                  <div className="flex items-center gap-5">
                    <div className="w-14 h-14 rounded-2xl bg-white/[0.03] border border-white/10 flex items-center justify-center shadow-inner group-hover:border-[var(--primary)]/30 transition-colors">
                      <FontAwesomeIcon
                        icon={faUserGraduate}
                        className="text-2xl text-[var(--primary)] opacity-40 group-hover:opacity-100 transition-opacity"
                      />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-white tracking-tight group-hover:text-[var(--primary)] transition-colors">
                        {report.student?.username || "Unknown Student"}
                      </h3>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-[10px] font-mono font-bold text-[var(--primary)] bg-[var(--primary)]/10 px-2 py-0.5 rounded border border-[var(--primary)]/20 uppercase tracking-tighter">
                          {report.student?.registerNumber || "ID-UNKNOWN"}
                        </span>
                        <span className="w-1 h-1 rounded-full bg-white/20"></span>
                        <span className="text-[9px] font-bold text-[var(--muted)] uppercase tracking-widest">
                          {report.student?.department || "Unassigned Dept"}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <span
                      className={`px-3 py-1.5 rounded-lg text-[9px] font-bold uppercase tracking-[0.2em] border shadow-sm ${getSeverityStyles(report.severity)}`}
                    >
                      {report.severity}
                    </span>
                    <p className="text-[9px] font-bold text-white/20 uppercase tracking-tighter">
                      CID:{" "}
                      {report._id
                        .substring(report._id.length - 8)
                        .toUpperCase()}
                    </p>
                  </div>
                </div>

                <div className="space-y-6 mb-8">
                  <div className="relative">
                    <div className="absolute left-0 top-0 w-1 h-full bg-white/5 rounded-full" />
                    <div className="pl-6 py-1">
                      <p className="text-[10px] font-bold text-[var(--muted)] uppercase tracking-[0.2em] mb-2 flex items-center gap-2">
                        <FontAwesomeIcon
                          icon={faFileAlt}
                          className="text-[var(--primary)]/40"
                        />
                        Incident Description
                      </p>
                      <p className="text-sm leading-relaxed text-white/80 font-medium italic">
                        "{report.description}"
                      </p>
                    </div>
                  </div>

                  {report.images && report.images.length > 0 && (
                    <div className="flex gap-3">
                      {report.images.map((img, idx) => (
                        <div
                          key={idx}
                          className="relative w-20 h-20 rounded-xl overflow-hidden border border-white/10 cursor-pointer hover:border-[var(--primary)]/50 transition-all group/thumb"
                        >
                          <img
                            src={img}
                            alt="Evidence"
                            className="w-full h-full object-cover group-hover/thumb:scale-110 transition-transform duration-500"
                          />
                          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover/thumb:opacity-100 flex items-center justify-center transition-opacity text-white">
                            <FontAwesomeIcon icon={faSearch} size="xs" />
                          </div>
                        </div>
                      ))}
                      <div className="flex flex-col justify-center text-[9px] font-bold text-white/40 uppercase tracking-widest">
                        <FontAwesomeIcon
                          icon={faImage}
                          className="mb-1 text-xs"
                        />
                        View Proof
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-6 bg-white/[0.02] p-5 rounded-[1.5rem] border border-white/5">
                    <div className="space-y-1.5">
                      <p className="text-[9px] font-bold text-[var(--muted)] uppercase tracking-widest flex items-center gap-2">
                        <FontAwesomeIcon
                          icon={faUserShield}
                          className="text-[var(--primary)]/30"
                        />
                        Reported By
                      </p>
                      <p className="text-xs font-bold text-white tracking-tight">
                        {report.reportedBy?.username || "Authorized Admin"}
                      </p>
                    </div>
                    <div className="space-y-1.5">
                      <p className="text-[9px] font-bold text-[var(--muted)] uppercase tracking-widest flex items-center gap-2">
                        <FontAwesomeIcon
                          icon={faCalendarAlt}
                          className="text-[var(--primary)]/30"
                        />
                        Timestamp
                      </p>
                      <p className="text-xs font-bold text-white tracking-tight">
                        {new Date(report.createdAt).toLocaleString(undefined, {
                          dateStyle: "medium",
                          timeStyle: "short",
                        })}
                      </p>
                    </div>
                  </div>
                </div>

                {report.status === "pending" ? (
                  <div className="space-y-4 pt-8 border-t border-white/5">
                    <div className="relative">
                      <FontAwesomeIcon
                        icon={faGavel}
                        className="absolute left-4 top-1/2 -translate-y-1/2 text-white/20"
                      />
                      <input
                        type="text"
                        placeholder="Enter justification for decision..."
                        className="input-glass pl-12"
                        value={selectedReport === report._id ? actionNote : ""}
                        onChange={(e) => {
                          setSelectedReport(report._id);
                          setActionNote(e.target.value);
                        }}
                      />
                    </div>
                    <div className="flex gap-3">
                      <button
                        onClick={() =>
                          handleStatusUpdate(report._id, "resolved")
                        }
                        className="flex-1 btn btn-primary h-12 text-[10px] font-bold uppercase tracking-widest shadow-lg shadow-[var(--primary)]/20"
                      >
                        Resolve
                      </button>
                      <button
                        onClick={() =>
                          handleStatusUpdate(report._id, "dismissed")
                        }
                        className="px-6 border border-white/10 hover:bg-rose-500/10 hover:text-rose-500 hover:border-rose-500/20 rounded-xl transition-all text-[10px] font-bold uppercase tracking-widest text-[var(--muted)]"
                      >
                        Dismiss
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="pt-8 border-t border-white/5 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-8 h-8 rounded-full flex items-center justify-center bg-white/5 border border-white/5 ${getStatusColor(report.status)}`}
                      >
                        <FontAwesomeIcon
                          icon={getStatusIcon(report.status)}
                          size="sm"
                        />
                      </div>
                      <div>
                        <p
                          className={`text-[10px] font-bold uppercase tracking-[0.2em] ${getStatusColor(report.status)}`}
                        >
                          Case {report.status}
                        </p>
                        <p className="text-[9px] font-bold text-white/20 uppercase tracking-tighter mt-0.5">
                          Decision Recorded
                        </p>
                      </div>
                    </div>
                    <div className="max-w-[50%] flex flex-col items-end">
                      <p className="text-[8px] font-black text-white/20 uppercase tracking-widest mb-1">
                        Remark
                      </p>
                      <span className="text-[11px] font-bold text-white/60 italic text-right truncate w-full">
                        "{report.action}"
                      </span>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Fancy Backdrop Glow */}
      <div className="fixed top-0 left-0 w-full h-full pointer-events-none -z-10 overflow-hidden opacity-20">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-[var(--primary)] blur-[150px] rounded-full animate-pulse" />
        <div className="absolute bottom-[20%] right-[-5%] w-[30%] h-[30%] bg-rose-500 blur-[120px] rounded-full animate-pulse delay-700" />
      </div>
    </AdminLayout>
  );
};

export default MalpracticeReview;
