import { useState, useEffect } from "react";
import AdminLayout from "../../components/AdminLayout";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faPlus,
  faTimes,
  faChalkboardTeacher,
  faEdit,
  faTrash,
  faSearch,
  faExclamationCircle,
  faUserShield,
  faLayerGroup,
  faDoorOpen,
  faFingerprint,
} from "@fortawesome/free-solid-svg-icons";
import api from "../../config/axios";
import { toast } from "react-toastify";
import { useConfirm } from "../../context/ConfirmContext";

const TeacherAllocation = () => {
  const confirm = useConfirm();
  const [allocations, setAllocations] = useState([]);
  const [exams, setExams] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  const [formData, setFormData] = useState({
    exam: "", // Storing representative exam ID
    teacher: "",
    room: "",
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [allocRes, examsRes, teachersRes, roomsRes] = await Promise.all([
        api.get("/teacher-allocations").catch(() => ({ data: [] })),
        api.get("/exams").catch(() => ({ data: [] })),
        api.get("/teachers").catch(() => ({ data: [] })),
        api.get("/rooms").catch(() => ({ data: [] })),
      ]);

      setAllocations(Array.isArray(allocRes) ? allocRes : allocRes.data || []);
      setExams(Array.isArray(examsRes) ? examsRes : examsRes.data || []);
      setTeachers(
        Array.isArray(teachersRes) ? teachersRes : teachersRes.data || [],
      );
      setRooms(Array.isArray(roomsRes) ? roomsRes : roomsRes.data || []);
    } catch (error) {
      toast.error("Failed to load allocation data.");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await toast.promise(api.post("/teacher-allocations", formData), {
        pending: "Assigning teacher...",
        success: "Teacher assigned successfully.",
        error: "Failed to assign teacher (possible conflict).",
      });
      setFormData({ exam: "", teacher: "", room: "" });
      setShowForm(false);
      fetchData();
    } catch (error) {}
  };

  const handleDelete = async (id) => {
    const isConfirmed = await confirm({
      title: "Are you sure?",
      message:
        "Do you really want to delete this allocation? This process cannot be undone.",
      confirmText: "Delete",
      cancelText: "Cancel",
      variant: "danger",
    });
    if (!isConfirmed) return;
    try {
      await api.delete(`/teacher-allocations/${id}`);
      toast.success("Allocation deleted successfully.");
      fetchData();
    } catch (error) {
      toast.error("Failed to delete allocation.");
    }
  };

  const uniqueSlots = Object.values(
    exams.reduce((acc, exam) => {
      const dateStr = new Date(exam.date).toLocaleDateString("en-CA");
      const key = `${dateStr}|${exam.time}`;
      if (!acc[key]) {
        acc[key] = {
          key,
          displayDate: new Date(exam.date).toLocaleDateString("en-GB", {
            day: "2-digit",
            month: "short",
          }),
          time: exam.time,
          exams: [],
          repId: exam._id, // Representative ID
        };
      }
      acc[key].exams.push(exam);
      return acc;
    }, {}),
  ).sort((a, b) => a.key.localeCompare(b.key));

  const filteredAllocations = allocations.filter(
    (a) =>
      a.teacher?.username?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      a.room?.name?.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  return (
    <AdminLayout>
      <div className="space-y-10 max-w-7xl mx-auto pb-20 animate-fade-in text-[var(--foreground)]">
        <header className="flex flex-col md:flex-row justify-between items-end md:items-center gap-6">
          <div className="space-y-1">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[var(--primary)]/10 flex items-center justify-center text-[var(--primary)] border border-[var(--primary)]/20 shadow-inner">
                <FontAwesomeIcon icon={faUserShield} />
              </div>
              <h1 className="text-3xl font-black text-white tracking-tight">
                Teacher{" "}
                <span className="text-[var(--primary)]">Allocation</span>
              </h1>
            </div>
            <p className="text-[var(--muted)] text-sm font-medium ml-1">
              Assign invigilators to exam slots and rooms.
            </p>
          </div>
          <div className="flex gap-4 w-full md:w-auto">
            <div className="glass-panel px-6 py-3 border-white/5 flex flex-col items-center min-w-[130px]">
              <p className="text-[10px] font-bold uppercase tracking-wider text-white/40 mb-1">
                Allocations
              </p>
              <p className="text-xl font-black text-[var(--primary)]">
                {allocations.length}
              </p>
            </div>
          </div>
        </header>

        <div className="flex flex-col md:flex-row gap-6">
          <div className="relative flex-1 group">
            <FontAwesomeIcon
              icon={faSearch}
              className="absolute left-6 top-1/2 -translate-y-1/2 text-white/40 group-focus-within:text-[var(--primary)] transition-colors text-lg"
            />
            <input
              type="text"
              placeholder="Search by teacher or room..."
              className="input-glass pl-14 shadow-xl text-lg font-medium"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <button
            className={`px-8 h-14 rounded-2xl font-bold uppercase tracking-wider text-xs transition-all flex items-center justify-center gap-3 shadow-xl
                ${
                  showForm
                    ? "bg-rose-500/10 text-rose-500 border border-rose-500/20 hover:bg-rose-500/20"
                    : "btn-primary shadow-[var(--primary)]/20 shadow-lg"
                }`}
            onClick={() => {
              setShowForm(!showForm);
            }}
          >
            <FontAwesomeIcon icon={showForm ? faTimes : faPlus} />
            {showForm ? "Cancel" : "Assign Teacher"}
          </button>
        </div>

        {showForm && (
          <div className="glass-panel p-8 animate-in slide-in-from-top-4 duration-500 border-[var(--primary)]/20 relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-64 h-64 bg-[var(--primary)]/5 blur-[100px] -mr-32 -mt-32 pointer-events-none" />

            <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--primary)] mb-10 flex items-center gap-2">
              <FontAwesomeIcon icon={faPlus} />
              Assign Teacher
            </h2>

            <form onSubmit={handleSubmit} className="space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-wilder text-white/40 ml-1">
                    Select Time Slot *
                  </label>
                  <div className="relative">
                    <FontAwesomeIcon
                      icon={faLayerGroup}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-white/10"
                    />
                    <select
                      className="input-glass pl-12 appearance-none cursor-pointer"
                      value={formData.exam}
                      onChange={(e) =>
                        setFormData({ ...formData, exam: e.target.value })
                      }
                      required
                    >
                      <option value="">Select Slot</option>
                      {uniqueSlots.length === 0 ? (
                        <option disabled>No Slots Available</option>
                      ) : (
                        uniqueSlots.map((s) => (
                          <option key={s.key} value={s.repId}>
                            {s.displayDate} @ {s.time} ({s.exams.length} Exams)
                          </option>
                        ))
                      )}
                    </select>
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-wilder text-white/40 ml-1">
                    Select Room *
                  </label>
                  <div className="relative">
                    <FontAwesomeIcon
                      icon={faDoorOpen}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-white/10"
                    />
                    <select
                      className="input-glass pl-12 appearance-none cursor-pointer"
                      value={formData.room}
                      onChange={(e) =>
                        setFormData({ ...formData, room: e.target.value })
                      }
                      required
                    >
                      <option value="">Select Room</option>
                      {rooms.length === 0 ? (
                        <option disabled>No Rooms Available</option>
                      ) : (
                        rooms.map((r) => (
                          <option key={r._id} value={r._id}>
                            {r.name}
                          </option>
                        ))
                      )}
                    </select>
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-wilder text-white/40 ml-1">
                    Select Teacher *
                  </label>
                  <div className="relative">
                    <FontAwesomeIcon
                      icon={faChalkboardTeacher}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-white/10"
                    />
                    <select
                      className="input-glass pl-12 appearance-none cursor-pointer"
                      value={formData.teacher}
                      onChange={(e) =>
                        setFormData({ ...formData, teacher: e.target.value })
                      }
                      required
                    >
                      <option value="">Select Teacher</option>
                      {teachers.length === 0 ? (
                        <option disabled>No Teachers Available</option>
                      ) : (
                        teachers.map((t) => (
                          <option key={t._id} value={t._id}>
                            {t.username} ({t.teacherId})
                          </option>
                        ))
                      )}
                    </select>
                  </div>
                </div>
              </div>

              {(exams.length === 0 ||
                rooms.length === 0 ||
                teachers.length === 0) && (
                <div className="p-5 rounded-2xl bg-amber-500/5 border border-amber-500/10 text-amber-500 text-[10px] font-bold uppercase tracking-wider flex items-center gap-3">
                  <FontAwesomeIcon icon={faExclamationCircle} />
                  <span>
                    Warning: Missing required resources.
                    {exams.length === 0 && " [EXAMS]"}
                    {rooms.length === 0 && " [ROOMS]"}
                    {teachers.length === 0 && " [TEACHERS]"}
                  </span>
                </div>
              )}

              <div className="flex justify-end pt-4 border-t border-white/5">
                <button
                  type="submit"
                  className="btn btn-primary px-16 h-14 font-bold uppercase tracking-mid text-xs shadow-2xl shadow-[var(--primary)]/30"
                  disabled={
                    exams.length === 0 ||
                    rooms.length === 0 ||
                    teachers.length === 0
                  }
                >
                  Confirm Allocation
                </button>
              </div>
            </form>
          </div>
        )}

        <div className="glass-panel overflow-hidden border-white/5 shadow-2xl">
          <div className="overflow-x-auto">
            <table className="modern-table">
              <thead>
                <tr>
                  <th>Time Slot</th>
                  <th>Participating Exams</th>
                  <th>Teacher</th>
                  <th>Room</th>
                  <th className="text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {loading ? (
                  <tr>
                    <td
                      colSpan="5"
                      className="py-20 text-center text-[var(--muted)] animate-pulse"
                    >
                      <div className="w-12 h-12 border-4 border-primary/10 border-t-primary rounded-full animate-spin mx-auto mb-4"></div>
                      <p className="text-xs font-medium text-[var(--muted)]">
                        Loading allocations...
                      </p>
                    </td>
                  </tr>
                ) : filteredAllocations.length === 0 ? (
                  <tr>
                    <td
                      colSpan="5"
                      className="py-20 text-center text-[var(--muted)] opacity-50"
                    >
                      <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center mx-auto mb-4 border border-white/5">
                        <FontAwesomeIcon
                          icon={faUserShield}
                          className="text-2xl text-[var(--muted)]"
                        />
                      </div>
                      <h3 className="text-lg font-medium text-white mb-1">
                        No Allocations Found
                      </h3>
                      <p className="text-xs text-[var(--muted)]">
                        Please assign a teacher to an exam room.
                      </p>
                    </td>
                  </tr>
                ) : (
                  filteredAllocations.map((alloc) => {
                    const slotExamsList = exams.filter((e) => {
                      if (!alloc.exam) return false;
                      const d1 = new Date(e.date).toLocaleDateString("en-CA");
                      const d2 = new Date(alloc.exam.date).toLocaleDateString(
                        "en-CA",
                      );
                      return d1 === d2 && e.time === alloc.exam.time;
                    });

                    return (
                      <tr key={alloc._id} className="group">
                        <td>
                          <div className="flex flex-col">
                            <span className="text-base font-medium text-white">
                              {alloc.exam && alloc.exam.date
                                ? new Date(alloc.exam.date).toLocaleDateString(
                                    "en-GB",
                                    {
                                      day: "2-digit",
                                      month: "short",
                                      year: "numeric",
                                    },
                                  )
                                : "Exam Deleted / Missing"}
                            </span>
                            <span className="text-xs text-[var(--primary)] mt-1 font-bold">
                              {alloc.exam?.time}
                            </span>
                          </div>
                        </td>
                        <td>
                          <div className="flex flex-wrap gap-2">
                            {slotExamsList.map((e) => (
                              <span
                                key={e._id}
                                className="px-2 py-0.5 rounded bg-white/5 text-[10px] text-white/60 border border-white/5"
                              >
                                {e.paperName || e.subject}
                                {e.paperCode && (
                                  <span className="text-[var(--primary)] font-mono ml-1">
                                    [{e.paperCode}]
                                  </span>
                                )}
                                <span className="ml-1 opacity-50">
                                  ({e.department})
                                </span>
                              </span>
                            ))}
                          </div>
                        </td>
                        <td>
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center">
                              <FontAwesomeIcon
                                icon={faFingerprint}
                                className="text-xs text-[var(--primary)]"
                              />
                            </div>
                            <div>
                              <p className="font-medium text-white text-sm">
                                {alloc.teacher?.username}
                              </p>
                              <p className="text-xs text-[var(--muted)] font-mono">
                                ID: {alloc.teacher?.teacherId}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td>
                          <span className="px-2 py-1 rounded-md bg-white/40 font-mono text-xs text-black font-bold">
                            {alloc.room?.name || "UNASSIGNED"}
                          </span>
                        </td>
                        <td className="text-center">
                          <button
                            onClick={() => handleDelete(alloc._id)}
                            className="w-8 h-8 flex items-center justify-center rounded-lg bg-white/5 text-[var(--muted)] hover:bg-rose-500 hover:text-white transition-all shadow-sm"
                            title="Delete"
                          >
                            <FontAwesomeIcon icon={faTrash} />
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Dynamic Backdrop Glow */}
      <div className="fixed top-0 left-0 w-full h-full pointer-events-none -z-10 overflow-hidden opacity-10">
        <div className="absolute top-[10%] left-[-10%] w-[50%] h-[50%] bg-[var(--primary)] blur-[230px] rounded-full animate-pulse" />
        <div className="absolute bottom-[10%] right-[-10%] w-[40%] h-[40%] bg-[var(--accent)] blur-[200px] rounded-full animate-pulse delay-700" />
      </div>
    </AdminLayout>
  );
};

export default TeacherAllocation;
