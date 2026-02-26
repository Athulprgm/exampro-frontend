import { useState, useEffect } from "react";
import AdminLayout from "../../components/AdminLayout";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faChair,
  faCogs,
  faCheckCircle,
  faExclamationTriangle,
  faUsers,
  faDownload,
  faTrash,
  faNetworkWired,
  faBolt,
  faSync,
  faMicrochip,
  faServer,
  faShieldAlt,
  faTerminal,
  faPrint,
} from "@fortawesome/free-solid-svg-icons";
import api from "../../config/axios";
import { toast } from "react-toastify";
import TheaterSeatMap from "../../components/SeatMap/TheaterSeatMap";
import { useConfirm } from "../../context/ConfirmContext";

const SeatArrangement = () => {
  const confirm = useConfirm();
  const [exams, setExams] = useState([]);
  const [selectedSlot, setSelectedSlot] = useState(""); // Format: "YYYY-MM-DD|HH:mm"
  const [arrangement, setArrangement] = useState(null);
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState({ students: 0, rooms: 0, capacity: 0 });

  useEffect(() => {
    fetchInitialData();
  }, []);

  useEffect(() => {
    if (selectedSlot) {
      const representativeExam = exams.find((e) => {
        const d = new Date(e.date).toLocaleDateString("en-CA");
        return `${d}|${e.time}` === selectedSlot;
      });
      if (representativeExam) {
        fetchArrangement(representativeExam._id);
      }
    } else {
      setArrangement(null);
    }
  }, [selectedSlot, exams]);

  const fetchInitialData = async () => {
    try {
      const [examsData, studentsData, roomsData] = await Promise.all([
        api.get("/exams"),
        api.get("/students"),
        api.get("/rooms"),
      ]);

      setExams(Array.isArray(examsData) ? examsData : examsData.data || []);

      const roomList = Array.isArray(roomsData)
        ? roomsData
        : roomsData.data || [];

      setStats((prev) => ({
        ...prev,
        rooms: roomList.length,
        capacity: roomList.reduce((acc, r) => acc + (r.capacity || 0), 0),
      }));
    } catch (error) {
      console.error("Initialization Error:", error);
    }
  };

  const fetchArrangement = async (examId) => {
    setLoading(true);
    try {
      const data = await api.get(`/seats/exam/${examId}`);
      setArrangement(data);

      if (data && data.halls) {
        const totalAllocated = data.halls.reduce(
          (sum, hall) => sum + (hall.seats?.length || 0),
          0,
        );
        setStats((prev) => ({
          ...prev,
          students: totalAllocated,
        }));
      }
    } catch (error) {
      setArrangement(null);
    } finally {
      setLoading(false);
    }
  };

  const generateArrangement = async () => {
    if (!selectedSlot) {
      toast.warning("Please select a time slot first.");
      return;
    }

    const representativeExam = exams.find((e) => {
      const d = new Date(e.date).toLocaleDateString("en-CA");
      return `${d}|${e.time}` === selectedSlot;
    });

    if (!representativeExam) return;

    setLoading(true);
    try {
      await toast.promise(
        api.post("/seats", { examId: representativeExam._id }),
        {
          pending: "Generating slot arrangement...",
          success: "Slot allocated successfully.",
          error: {
            render({ data }) {
              return (
                data?.message ||
                "Allocation failed: Not enough seats or other error."
              );
            },
          },
        },
      );
      fetchArrangement(representativeExam._id);
    } catch (error) {
      console.error("Allocation Error:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadHall = (hall) => {
    if (!hall || !hall.seats) {
      toast.error("No seat data available to download.");
      return;
    }

    const headers = [
      "Register Number",
      "Student Name",
      "Department",
      "Seat ID",
      "Row",
      "Column",
    ];
    const rows = hall.seats.map((s) => [
      s.student?.registerNumber || "N/A",
      s.student?.username || "N/A",
      s.student?.department || "N/A",
      s.seatId,
      s.row + 1,
      s.col + 1,
    ]);

    const content = [headers, ...rows]
      .map((row) => row.map((cell) => `"${cell}"`).join(","))
      .join("\n");

    const blob = new Blob([content], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute(
      "download",
      `Seating_${hall.name}_${selectedSlot.replace("|", "_")}.csv`,
    );
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success(`${hall.name} seating list downloaded.`);
  };

  const handleDownloadFullReport = () => {
    if (!arrangement || !arrangement.halls) {
      toast.error("No arrangement data to download.");
      return;
    }

    const headers = [
      "Hall Name",
      "Register Number",
      "Student Name",
      "Department",
      "Subject",
      "Seat ID",
    ];
    const allRows = [];

    arrangement.halls.forEach((hall) => {
      hall.seats.forEach((s) => {
        allRows.push([
          hall.name,
          s.student?.registerNumber || "N/A",
          s.student?.username || "N/A",
          s.student?.department || "N/A",
          s.student?.subject || "N/A",
          s.seatId,
        ]);
      });
    });

    const content = [headers, ...allRows]
      .map((row) => row.map((cell) => `"${cell}"`).join(","))
      .join("\n");

    const blob = new Blob([content], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute(
      "download",
      `Full_Arrangement_${selectedSlot.replace("|", "_")}.csv`,
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success("Full arrangement report downloaded.");
  };

  const handlePrint = () => {
    window.print();
  };

  const handleDelete = async () => {
    if (!arrangement?._id) return;
    const isConfirmed = await confirm({
      title: "Are you sure?",
      message:
        "Do you really want to delete this slot arrangement? This process cannot be undone.",
      confirmText: "Delete",
      cancelText: "Cancel",
      variant: "danger",
    });
    if (!isConfirmed) return;

    try {
      await api.delete(`/seats/${arrangement._id}`);
      toast.success("Slot arrangement deleted successfully.");
      setArrangement(null);
    } catch (error) {
      toast.error("Failed to delete arrangement.");
    }
  };

  const slotExams = exams.filter((e) => {
    const d = new Date(e.date).toLocaleDateString("en-CA");
    return `${d}|${e.time}` === selectedSlot;
  });

  return (
    <AdminLayout>
      <div className="space-y-12 animate-fade-in max-w-7xl mx-auto pb-20 text-[var(--text-main)]">
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-8 print:hidden">
          <div className="space-y-2">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-[var(--primary)]/10 flex items-center justify-center text-[var(--primary)] shadow-inner border border-[var(--primary)]/20">
                <FontAwesomeIcon icon={faChair} className="text-xl" />
              </div>
              <h1 className="text-4xl font-black text-[var(--text-primary)] tracking-tighter">
                Seat <span className="text-[var(--primary)]">Arrangement</span>
              </h1>
            </div>
            <p className="text-[var(--muted)] text-sm font-medium ml-1 flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-[var(--primary)]/50" />
              Manage seat allocations for exams.
            </p>
          </div>
          <div className="flex gap-6">
            <div className="bg-[#0f172a]/40 px-6 py-2 border border-white/5 rounded-2xl flex flex-col items-center min-w-[140px] shadow-lg">
              <p className="text-[10px] font-black uppercase tracking-widest text-[var(--text-secondary)] mb-1">
                Total Capacity
              </p>
              <p className="text-2xl font-black text-[var(--primary)] tracking-tight">
                {stats.capacity}
              </p>
            </div>
            <div className="bg-[#0f172a]/40 px-6 py-2 border border-white/5 rounded-2xl flex flex-col items-center min-w-[140px] shadow-lg">
              <p className="text-[10px] font-black uppercase tracking-widest text-[var(--text-secondary)] mb-1">
                System Status
              </p>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_10px_#10b981]" />
                <p className="text-lg font-black text-[var(--text-primary)] tracking-tight">
                  ONLINE
                </p>
              </div>
            </div>
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          <div className="lg:col-span-1 space-y-8">
            <div
              className={`glass-panel p-8 space-y-8 border-[var(--primary)]/10 relative overflow-hidden group hover:border-[var(--primary)]/30 transition-all ${
                arrangement ? "bg-white/[0.02]" : "bg-transparent"
              }`}
            >
              <div className="absolute top-0 right-0 w-32 h-32 bg-[var(--primary)]/5 blur-[50px] -mr-16 -mt-16 pointer-events-none" />

              <div className="space-y-6">
                <h2 className="text-[10px] font-black uppercase tracking-[0.2em] text-[var(--primary)] flex items-center gap-2">
                  <FontAwesomeIcon icon={faCogs} /> Options
                </h2>
                <div className="space-y-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-[var(--muted)] uppercase tracking-widest ml-1">
                      Select Time Slot
                    </label>
                    <select
                      value={selectedSlot}
                      onChange={(e) => setSelectedSlot(e.target.value)}
                      className="w-full px-4 py-3.5 bg-white/[0.03] border border-white/10 rounded-xl focus:ring-2 focus:ring-[var(--primary)]/50 focus:border-[var(--primary)] outline-none transition-all text-white appearance-none cursor-pointer font-bold tracking-tight"
                    >
                      <option value="" className="bg-[#0f172a]">
                        -- Select Slot --
                      </option>
                      {Object.entries(
                        exams
                          .filter((exam) => {
                            if (!exam.date) return false;
                            const examDate = new Date(
                              exam.date,
                            ).toLocaleDateString("en-CA");
                            const today = new Date().toLocaleDateString(
                              "en-CA",
                            );
                            return examDate >= today;
                          })
                          .reduce((acc, exam) => {
                            const dateStr = new Date(
                              exam.date,
                            ).toLocaleDateString("en-CA");
                            const displayDate = new Date(
                              exam.date,
                            ).toLocaleDateString("en-GB", {
                              day: "2-digit",
                              month: "short",
                              year: "numeric",
                            });
                            const key = `${dateStr}|${exam.time}`;
                            if (!acc[key])
                              acc[key] = {
                                display: `${displayDate} @ ${exam.time}`,
                                count: 0,
                              };
                            acc[key].count++;
                            return acc;
                          }, {}),
                      ).map(([key, data]) => (
                        <option key={key} value={key} className="bg-[#0f172a]">
                          {data.display} ({data.count} Exams)
                        </option>
                      ))}
                    </select>
                  </div>

                  {selectedSlot && (
                    <div className="space-y-4">
                      <div className="p-6 rounded-[1.5rem] bg-black/20 border border-white/5 space-y-4 animate-in slide-in-from-top-4 duration-500 shadow-inner">
                        <div className="flex justify-between items-center text-[10px] uppercase font-black tracking-widest text-white/30">
                          <span>Slot Date</span>
                          <span className="text-white opacity-100 font-bold">
                            {new Date(
                              selectedSlot.split("|")[0],
                            ).toLocaleDateString()}
                          </span>
                        </div>
                        <div className="flex justify-between items-center text-[10px] uppercase font-black tracking-widest text-white/30">
                          <span>Start Time</span>
                          <span className="text-white opacity-100 font-bold">
                            {selectedSlot.split("|")[1]}
                          </span>
                        </div>
                        <div className="pt-4 border-t border-white/5 flex justify-between items-center">
                          <span className="text-[10px] font-black text-white/30 uppercase tracking-widest">
                            Allocation
                          </span>
                          <span
                            className={`px-3 py-1 rounded-lg uppercase font-black text-[9px] tracking-[0.2em] ${arrangement ? "bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 shadow-[0_0_15px_rgba(16,185,129,0.1)]" : "bg-amber-500/10 text-amber-500 border border-amber-500/20"}`}
                          >
                            {arrangement ? "Ready" : "Not Set"}
                          </span>
                        </div>
                      </div>

                      {/* participating Departments */}
                      <div className="p-5 rounded-2xl bg-[var(--primary)]/5 border border-[var(--primary)]/10 space-y-3">
                        <h4 className="text-[9px] font-black uppercase tracking-[0.2em] text-[var(--primary)] text-center pb-2 border-b border-[var(--primary)]/10">
                          Participating Exams
                        </h4>
                        <div className="space-y-2">
                          {slotExams.map((e) => (
                            <div
                              key={e._id}
                              className="flex items-center gap-3"
                            >
                              <div className="w-1.5 h-1.5 rounded-full bg-[var(--primary)]/50" />
                              <span className="text-[10px] font-bold text-white">
                                {e.paperName
                                  ? `${e.paperName} `
                                  : `${e.subject} `}
                                {e.paperCode && (
                                  <span className="text-[var(--primary)] font-mono">
                                    [{e.paperCode}]{" "}
                                  </span>
                                )}
                                <span className="opacity-50 font-medium">
                                  ({e.department})
                                </span>
                              </span>
                            </div>
                          ))}
                        </div>
                        <p className="text-[8px] font-medium text-[var(--muted)] italic text-center pt-2 border-t border-white/5">
                          Unified seating plan for all departments in this slot.
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {arrangement && (
                <div className="pt-8 border-t border-white/5 space-y-4 animate-in slide-in-from-bottom-4 duration-500 print:hidden">
                  <label className="text-[10px] font-black text-white/20 uppercase tracking-[0.3em] ml-1">
                    Reports
                  </label>
                  <button
                    onClick={handlePrint}
                    className="w-full h-14 bg-[var(--primary)] text-white font-black uppercase tracking-widest text-[10px] rounded-xl hover:brightness-110 shadow-lg shadow-[var(--primary)]/20 transition-all flex items-center justify-center gap-3"
                    title="Export Seating Arrangement as PDF"
                  >
                    <FontAwesomeIcon icon={faPrint} className="text-sm" />
                    Export as PDF
                  </button>
                </div>
              )}

              <div className="pt-8 space-y-4">
                {!arrangement ? (
                  <button
                    onClick={generateArrangement}
                    disabled={loading || !selectedSlot}
                    className="btn btn-primary w-full h-12 relative group overflow-hidden disabled:opacity-20 flex items-center justify-center gap-3 font-black uppercase tracking-widest text-[11px] shadow-lg shadow-[var(--primary)]/20"
                  >
                    <FontAwesomeIcon
                      icon={faBolt}
                      className={loading ? "animate-spin" : ""}
                    />
                    {loading ? "Processing..." : "Run Allocation"}
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:animate-[shimmer_1.5s_infinite]"></div>
                  </button>
                ) : (
                  <button
                    onClick={handleDelete}
                    className="w-full h-12 border border-[var(--error)]/20 text-[var(--error)] hover:bg-[var(--error)]/10 rounded-xl transition-all font-black uppercase tracking-widest text-[11px] flex items-center justify-center gap-3 shadow-lg shadow-[var(--error)]/10"
                  >
                    <FontAwesomeIcon icon={faTrash} />
                    Delete Allocation
                  </button>
                )}
              </div>
            </div>

            <div className="glass-panel p-8 border-white/5 space-y-6 bg-transparent print:hidden">
              <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-white/30">
                Data Summary
              </h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="p-5 rounded-[1.5rem] bg-black/20 border border-white/5 animate-scale-in">
                  <p className="text-[9px] font-black text-white/20 uppercase tracking-[0.2em] mb-2">
                    Students
                  </p>
                  <p className="text-2xl font-black text-white tracking-tighter shadow-black drop-shadow-lg scale-y-110 origin-bottom">
                    {stats.students}
                  </p>
                </div>
                <div
                  className="p-5 rounded-[1.5rem] bg-black/20 border border-white/5 animate-scale-in"
                  style={{ animationDelay: "100ms" }}
                >
                  <p className="text-[9px] font-black text-white/20 uppercase tracking-[0.2em] mb-2">
                    Rooms
                  </p>
                  <p className="text-2xl font-black text-white tracking-tighter scale-y-110 origin-bottom">
                    {stats.rooms}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-3 space-y-8 min-h-[600px]">
            {!selectedSlot ? (
              <div className="glass-panel h-full min-h-[500px] flex flex-col items-center justify-center opacity-60 border-dashed border-2 border-white/5 relative overflow-hidden group bg-transparent">
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(var(--primary-rgb),0.05)_0%,transparent_70%)] animate-pulse" />
                <div className="w-32 h-32 rounded-[3rem] bg-[var(--card)] border border-white/5 flex items-center justify-center mb-10 group-hover:scale-110 transition-transform duration-500 shadow-2xl">
                  <FontAwesomeIcon
                    icon={faChair}
                    className="text-5xl text-white/10"
                  />
                </div>
                <h3 className="text-3xl font-black text-white tracking-tighter mb-4">
                  Select a Slot
                </h3>
                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-white/30 max-w-xs text-center leading-relaxed">
                  Choose a time slot from the list to manage seats.
                </p>
              </div>
            ) : loading ? (
              <div className="glass-panel h-full min-h-[500px] flex flex-col items-center justify-center border-[var(--primary)]/10 bg-transparent">
                <div className="relative mb-12">
                  <div className="w-20 h-20 border-4 border-[var(--primary)]/10 border-t-[var(--primary)] rounded-full animate-spin shadow-[0_0_30px_rgba(99,102,241,0.2)]"></div>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <FontAwesomeIcon
                      icon={faCogs}
                      className="text-xl text-[var(--primary)] animate-pulse"
                    />
                  </div>
                </div>
                <p className="text-[10px] font-black uppercase tracking-[0.3em] text-[var(--primary)] animate-pulse">
                  Allocation in progress...
                </p>
              </div>
            ) : arrangement ? (
              <div className="space-y-12 animate-in fade-in duration-700">
                {(arrangement.halls || []).map((hall, hIdx) => (
                  <div
                    key={hIdx}
                    className="glass-panel p-12 relative overflow-hidden border-white/5 group hover:border-[var(--primary)]/20 transition-all duration-500 bg-transparent"
                  >
                    <div className="absolute bottom-0 right-0 w-[500px] h-[500px] bg-[var(--primary)]/5 blur-[150px] translate-x-1/3 translate-y-1/3 -z-10 pointer-events-none" />

                    <header className="flex flex-col md:flex-row justify-between items-end md:items-center gap-8 mb-12 pb-8 border-b border-white/5">
                      <div className="flex items-center gap-8">
                        <div className="w-20 h-20 rounded-[1.5rem] bg-black/40 text-[var(--primary)] flex items-center justify-center text-3xl font-black border border-[var(--primary)]/20 shadow-2xl group-hover:scale-105 transition-transform shadow-[var(--primary)]/10">
                          {hIdx + 1}
                        </div>
                        <div className="space-y-2">
                          <h4 className="text-3xl font-black text-white tracking-tighter group-hover:text-[var(--primary)] transition-colors">
                            Room: {hall.name}
                          </h4>
                          <div className="flex items-center gap-6">
                            <p className="text-[10px] font-black text-[var(--text-muted)] uppercase tracking-[0.2em] flex items-center gap-2">
                              <span className="w-1 h-1 rounded-full bg-white/20" />
                              ID:{" "}
                              {hall.room?._id?.substring(0, 8).toUpperCase() ||
                                "N/A"}
                            </p>
                            <p className="text-[10px] font-black text-[var(--text-muted)] uppercase tracking-[0.2em] flex items-center gap-2">
                              <span className="w-1 h-1 rounded-full bg-white/20" />
                              <span className="text-white opacity-80">
                                {hall.room?.capacity || 0}
                              </span>{" "}
                              Seats
                            </p>
                          </div>
                        </div>
                      </div>
                    </header>

                    <div className="relative group/map">
                      <div className="absolute inset-0 bg-black/20 rounded-[3rem] blur-xl -z-10 group-hover/map:bg-black/10 transition-all duration-500" />

                      <div className="flex justify-center bg-black/20 p-12 rounded-[2.5rem] border border-white/5 backdrop-blur-md shadow-2xl relative overflow-hidden">
                        <div className="absolute top-0 left-1/2 -translate-x-1/2 px-8 py-3 bg-[var(--background)] border-x border-b border-white/5 rounded-b-2xl text-[9px] font-black uppercase tracking-[0.3em] text-white/30 shadow-lg">
                          Seat Map
                        </div>
                        <TheaterSeatMap
                          allocations={hall.seats || []}
                          rows={Math.max(
                            6,
                            Math.ceil((hall.seats?.length || 0) / 4),
                          )}
                        />
                      </div>
                    </div>

                    {/* Verification List (PDF Only) - Added for verification requirement */}
                    <div className="hidden print:block mt-12 border-t-2 border-black pt-8">
                      <h5 className="text-xl font-bold mb-4 uppercase tracking-wider text-black">
                        Student Verification List - {hall.name}
                      </h5>
                      <table className="w-full border-collapse border border-black text-[10px]">
                        <thead>
                          <tr className="bg-gray-100">
                            <th className="border border-black p-2 text-left">
                              Seat ID
                            </th>
                            <th className="border border-black p-2 text-left">
                              Reg Number
                            </th>
                            <th className="border border-black p-2 text-left">
                              Student Name
                            </th>
                            <th className="border border-black p-2 text-left">
                              Department
                            </th>
                            <th className="border border-black p-2 text-left w-32">
                              Verification Signature
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          {(hall.seats || [])
                            .sort((a, b) =>
                              a.seatId.localeCompare(b.seatId, undefined, {
                                numeric: true,
                              }),
                            )
                            .map((s, sIdx) => (
                              <tr key={sIdx}>
                                <td className="border border-black p-2 font-black">
                                  {s.seatId}
                                </td>
                                <td className="border border-black p-2">
                                  {s.student?.registerNumber || "N/A"}
                                </td>
                                <td className="border border-black p-2 uppercase font-medium">
                                  {s.student?.username || s.student?.name}
                                </td>
                                <td className="border border-black p-2">
                                  {s.student?.department}
                                </td>
                                <td className="border border-black p-2"></td>
                              </tr>
                            ))}
                        </tbody>
                      </table>
                    </div>

                    <footer className="mt-8 flex justify-end gap-6 text-[9px] font-black uppercase tracking-[0.2em] text-[var(--text-muted)] print:hidden">
                      <div className="flex items-center gap-3">
                        <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 shadow-[0_0_10px_#10b981]" />{" "}
                        Allocated
                      </div>
                    </footer>
                  </div>
                ))}
              </div>
            ) : (
              <div className="glass-panel h-full min-h-[500px] flex flex-col items-center justify-center border-amber-500/10 bg-amber-500/[0.02]">
                <div className="w-24 h-24 rounded-[3rem] bg-amber-500/5 flex items-center justify-center text-amber-500 mb-8 border border-amber-500/10 shadow-2xl shadow-amber-500/5 transition-all duration-1000">
                  <FontAwesomeIcon
                    icon={faExclamationTriangle}
                    className="text-4xl opacity-80"
                  />
                </div>
                <h3 className="text-2xl font-black text-white tracking-tight mb-4">
                  No Arrangement
                </h3>
                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-white/30 max-w-sm text-center leading-relaxed mb-10">
                  Seat arrangement has not been generated for this exam yet.
                </p>
                <button
                  onClick={generateArrangement}
                  className="px-12 py-5 bg-amber-500/10 border border-amber-500/20 text-amber-500 font-black uppercase tracking-widest text-[11px] rounded-2xl hover:bg-amber-500/20 hover:border-amber-500/30 hover:scale-105 transition-all shadow-xl shadow-amber-500/5"
                >
                  Generate Now
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="fixed top-0 left-0 w-full h-full pointer-events-none -z-10 overflow-hidden opacity-10">
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-[var(--primary)] blur-[250px] rounded-full animate-pulse" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[45%] h-[45%] bg-[var(--accent)] blur-[200px] rounded-full animate-pulse delay-1000" />
      </div>

      <style
        dangerouslySetInnerHTML={{
          __html: `
        @media print {
          @page {
            size: A4 portrait;
            margin: 15mm;
          }
          body {
            background: white !important;
            color: black !important;
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
          }
          #sidebar, .sidebar, .topbar, footer, .print\\:hidden, header, [role="navigation"] {
            display: none !important;
          }
          .animate-fade-in {
            animation: none !important;
            opacity: 1 !important;
            transform: none !important;
          }
          .lg\\:col-span-1 {
            display: none !important;
          }
          .lg\\:col-span-3 {
            width: 100% !important;
            grid-column: span 4 !important;
            padding: 0 !important;
            margin: 0 !important;
          }
          .glass-panel {
            background: white !important;
            border: 2px solid #000 !important;
            color: black !important;
            box-shadow: none !important;
            margin-bottom: 40px !important;
            padding: 30px !important;
            page-break-inside: avoid !important;
            border-radius: 0 !important;
          }
          .flex.justify-center.bg-black\\/20 {
            background: white !important;
            border: 1px solid #eee !important;
            padding: 20px !important;
          }
          .text-white, .text-\\[var\\(--text-primary\\)\\] { 
            color: black !important; 
          }
          .bg-black\\/40 { 
            background: #f0f0f0 !important; 
            border: 2px solid #000 !important;
            -webkit-print-color-adjust: exact;
          }
          .seat-map-container, .theater-seat-map {
            color: black !important;
          }
          h4 { 
            font-size: 24pt !important;
            margin-bottom: 15px !important;
          }
          .text-primary, b, strong { color: black !important; }
          
          table { width: 100% !important; border-collapse: collapse !important; }
          th, td { border: 1px solid black !important; padding: 6px !important; color: black !important; }
          th { background: #f0f0f0 !important; -webkit-print-color-adjust: exact; }
          
          .print-break-page {
            page-break-after: always !important;
          }
        }
      `,
        }}
      />
    </AdminLayout>
  );
};

export default SeatArrangement;
