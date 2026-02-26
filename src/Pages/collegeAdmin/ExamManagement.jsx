import { useState, useEffect } from "react";
import AdminLayout from "../../components/AdminLayout";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faPlus,
  faTimes,
  faCalendarAlt,
  faClock,
  faBook,
  faEdit,
  faTrash,
  faSearch,
  faGraduationCap,
  faHourglassHalf,
  faFingerprint,
} from "@fortawesome/free-solid-svg-icons";
import api from "../../config/axios";
import { toast } from "react-toastify";
import { useConfirm } from "../../context/ConfirmContext";

const ExamManagement = () => {
  const confirm = useConfirm();
  const [exams, setExams] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [formData, setFormData] = useState({
    name: "",
    department: "",
    subject: "",
    paperName: "",
    paperCode: "",
    date: "",
    time: "",
    duration: "180",
    semester: "",
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [examsData, deptsData] = await Promise.all([
        api.get("/exams"),
        api.get("/departments"),
      ]);
      setExams(Array.isArray(examsData) ? examsData : examsData.data || []);
      setDepartments(
        Array.isArray(deptsData) ? deptsData : deptsData.data || [],
      );
    } catch (error) {
      toast.error("Failed to load exam data.");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const apiCall = editingId
      ? api.put(`/exams/${editingId}`, formData)
      : api.post("/exams", formData);

    try {
      await toast.promise(apiCall, {
        pending: "Saving exam...",
        success: editingId
          ? "Exam updated successfully."
          : "Exam added successfully.",
        error: "Failed to save exam.",
      });
      setFormData({
        name: "",
        department: "",
        subject: "",
        paperName: "",
        paperCode: "",
        date: "",
        time: "",
        duration: "180",
        semester: "",
      });
      setShowForm(false);
      setEditingId(null);
      fetchData();
    } catch (error) {}
  };

  const handleEdit = (exam) => {
    setFormData({
      name: exam.name,
      department: exam.department,
      subject: exam.subject,
      paperName: exam.paperName || "",
      paperCode: exam.paperCode || "",
      date: exam.date ? new Date(exam.date).toISOString().split("T")[0] : "",
      time: exam.time,
      duration: exam.duration,
      semester: exam.semester || "",
    });
    setEditingId(exam._id);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id) => {
    const isConfirmed = await confirm({
      title: "Are you sure?",
      message:
        "Do you really want to delete this exam? This process cannot be undone.",
      confirmText: "Delete",
      cancelText: "Cancel",
      variant: "danger",
    });
    if (!isConfirmed) return;
    try {
      await api.delete(`/exams/${id}`);
      toast.success("Exam deleted successfully.");
      fetchData();
    } catch (error) {
      toast.error("Failed to delete exam.");
    }
  };

  const filteredExams = exams.filter(
    (e) =>
      e.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      e.subject?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      e.paperName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      e.paperCode?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      e.department?.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  return (
    <AdminLayout>
      <div className="space-y-12 max-w-7xl mx-auto pb-20 animate-fade-in text-[var(--foreground)]">
        <header className="flex flex-col md:flex-row justify-between items-end md:items-center gap-8">
          <div className="space-y-2">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-[var(--primary)]/10 flex items-center justify-center text-[var(--primary)] shadow-inner border border-[var(--primary)]/20">
                <FontAwesomeIcon icon={faCalendarAlt} className="text-xl" />
              </div>
              <h1 className="text-4xl font-black text-[var(--text-primary)] tracking-tighter">
                Exam <span className="text-[var(--primary)]">Management</span>
              </h1>
            </div>
            <p className="text-[var(--muted)] text-sm font-medium ml-1 flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-[var(--primary)]/50" />
              Manage examination schedules and details.
            </p>
          </div>
          <div className="flex gap-6 w-full md:w-auto">
            <div className="px-6 py-2 flex flex-col items-center">
              <p className="text-[10px] font-black uppercase tracking-widest text-[var(--text-secondary)] mb-1">
                Total Exams
              </p>
              <p className="text-2xl font-black text-[var(--primary)] tracking-tighter shadow-[var(--primary)]/20 drop-shadow-lg">
                {exams.length}
              </p>
            </div>
          </div>
        </header>

        <div className="flex flex-col md:flex-row gap-6">
          <div className="relative flex-1 group">
            <FontAwesomeIcon
              icon={faSearch}
              className="absolute left-6 top-1/2 -translate-y-1/2 text-[var(--text-muted)] group-focus-within:text-[var(--primary)] transition-colors text-lg"
            />
            <input
              type="text"
              placeholder="Search exams..."
              className="input-glass pl-14 h-12 text-lg font-medium shadow-xl"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <button
            className={`px-10 h-12 rounded-xl font-bold uppercase tracking-widest text-[11px] transition-all flex items-center justify-center gap-4 shadow-lg
                ${
                  showForm
                    ? "bg-[var(--error)]/10 text-[var(--error)] hover:bg-[var(--error)]/20 border border-[var(--error)]/20"
                    : "bg-[var(--primary)] text-white hover:brightness-110 shadow-[var(--primary)]/20"
                }`}
            onClick={() => {
              if (showForm) {
                setEditingId(null);
                setFormData({
                  name: "",
                  department: "",
                  subject: "",
                  paperName: "",
                  paperCode: "",
                  date: "",
                  time: "",
                  duration: "180",
                  semester: "",
                });
                setShowForm(false);
              } else {
                setShowForm(true);
              }
            }}
          >
            <FontAwesomeIcon icon={showForm ? faTimes : faPlus} />
            {showForm ? "Cancel" : "Add Exam"}
          </button>
        </div>

        {showForm && (
          <div className="glass-panel p-10 animate-in fade-in slide-in-from-top-4 duration-700 border-none relative overflow-hidden">
            <div className="absolute top-0 right-0 w-96 h-96 bg-[var(--primary)]/10 blur-[120px] -mr-48 -mt-48 pointer-events-none" />

            <h2 className="text-xs font-black uppercase tracking-[0.4em] text-[var(--primary)] mb-10 flex items-center gap-3">
              <FontAwesomeIcon icon={editingId ? faEdit : faPlus} />
              {editingId ? "Edit Exam" : "Add New Exam"}
            </h2>

            <form onSubmit={handleSubmit} className="space-y-10">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-white/20 ml-1">
                    Exam Name *
                  </label>
                  <div className="relative">
                    <FontAwesomeIcon
                      icon={faBook}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-white/5"
                    />
                    <input
                      type="text"
                      className="input-glass pl-12"
                      placeholder="e.g. End Semester - Fall 2024"
                      value={formData.name}
                      onChange={(e) =>
                        setFormData({ ...formData, name: e.target.value })
                      }
                      required
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-white/20 ml-1">
                    Department & Subject *
                  </label>
                  <div className="relative">
                    <FontAwesomeIcon
                      icon={faGraduationCap}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-white/5"
                    />
                    <select
                      className="input-glass pl-12 appearance-none cursor-pointer"
                      value={`${formData.department}|${formData.subject}`}
                      onChange={(e) => {
                        const val = e.target.value;
                        if (!val) {
                          setFormData({
                            ...formData,
                            department: "",
                            subject: "",
                          });
                          return;
                        }
                        const [dName, sName] = val.split("|");
                        setFormData({
                          ...formData,
                          department: dName,
                          subject: sName,
                          paperName: formData.paperName || sName,
                        });
                      }}
                      required
                    >
                      <option value="">Select Department</option>
                      {departments.map((d) => (
                        <option
                          key={d._id}
                          value={`${d.name}|${d.subjectName}`}
                        >
                          {d.name} {d.subjectName} ({d.code})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              <div className="space-y-4 pt-6 border-t border-white/5">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-[var(--primary)] ml-1 flex items-center gap-2">
                      <FontAwesomeIcon icon={faBook} className="text-[8px]" />
                      Question Paper Name / Title (Extra Field) *
                    </label>
                    <div className="relative group">
                      <div className="absolute inset-0 bg-[var(--primary)]/5 blur-xl rounded-xl group-focus-within:bg-[var(--primary)]/10 transition-all" />
                      <FontAwesomeIcon
                        icon={faBook}
                        className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--primary)] z-10 opacity-40"
                      />
                      <input
                        type="text"
                        className="input-glass pl-12 relative z-10 border-[var(--primary)]/20 focus:border-[var(--primary)] h-14"
                        placeholder="e.g. Advanced Data Structures and Algorithms"
                        value={formData.paperName}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            paperName: e.target.value,
                          })
                        }
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-white/20 ml-1 flex items-center gap-2">
                      <FontAwesomeIcon
                        icon={faFingerprint}
                        className="text-[8px]"
                      />
                      Question Paper Code (Extra Field)
                    </label>
                    <div className="relative group">
                      <FontAwesomeIcon
                        icon={faFingerprint}
                        className="absolute left-4 top-1/2 -translate-y-1/2 text-white/5 z-10"
                      />
                      <input
                        type="text"
                        className="input-glass pl-12 relative z-10 font-mono"
                        placeholder="e.g. CS204-Q1"
                        value={formData.paperCode || ""}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            paperCode: e.target.value,
                          })
                        }
                      />
                    </div>
                  </div>
                </div>
                <p className="text-[9px] text-[var(--muted)] ml-1 italic opacity-60">
                  These specific details will appear on seating charts, student
                  halls, and session summaries.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-white/20 ml-1">
                    Semester *
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="8"
                    className="input-glass font-mono"
                    value={formData.semester}
                    onChange={(e) =>
                      setFormData({ ...formData, semester: e.target.value })
                    }
                    required
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-white/20 ml-1">
                    Date *
                  </label>
                  <input
                    type="date"
                    className="input-glass uppercase"
                    value={formData.date}
                    min={new Date().toLocaleDateString("en-CA")}
                    onChange={(e) =>
                      setFormData({ ...formData, date: e.target.value })
                    }
                    required
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-white/20 ml-1">
                    Time *
                  </label>
                  <input
                    type="time"
                    className="input-glass cursor-pointer"
                    value={formData.time}
                    min={
                      formData.date === new Date().toLocaleDateString("en-CA")
                        ? new Date().toTimeString().slice(0, 5)
                        : ""
                    }
                    onChange={(e) =>
                      setFormData({ ...formData, time: e.target.value })
                    }
                    required
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-white/20 ml-1">
                    Duration (Minutes) *
                  </label>
                  <div className="relative">
                    <FontAwesomeIcon
                      icon={faHourglassHalf}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-white/5"
                    />
                    <input
                      type="number"
                      className="input-glass pl-12"
                      value={formData.duration}
                      onChange={(e) =>
                        setFormData({ ...formData, duration: e.target.value })
                      }
                      required
                    />
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-6 border-t border-white/5">
                <button
                  type="submit"
                  className="btn btn-primary px-20 h-16 font-black uppercase tracking-widest text-[12px] shadow-2xl shadow-[var(--primary)]/30"
                >
                  {editingId ? "Update Exam" : "Save Exam"}
                </button>
              </div>
            </form>
          </div>
        )}

        <div className="glass-panel overflow-hidden border-none shadow-2xl">
          <div className="overflow-x-auto">
            <table className="modern-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Exam</th>
                  <th>Subject</th>
                  <th>Paper Name</th>
                  <th className="text-center">Timing</th>
                  <th className="text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {loading ? (
                  <tr>
                    <td
                      colSpan="6"
                      className="py-20 text-center text-[var(--text-muted)] animate-pulse"
                    >
                      <div className="w-12 h-12 border-4 border-primary/10 border-t-primary rounded-full animate-spin mx-auto mb-4"></div>
                      <p className="text-xs font-medium text-[var(--muted)]">
                        Loading...
                      </p>
                    </td>
                  </tr>
                ) : filteredExams.length === 0 ? (
                  <tr>
                    <td
                      colSpan="6"
                      className="py-20 text-center text-[var(--text-muted)] opacity-50"
                    >
                      <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center mx-auto mb-4 border border-white/5">
                        <FontAwesomeIcon
                          icon={faCalendarAlt}
                          className="text-2xl text-[var(--muted)]"
                        />
                      </div>
                      <h3 className="text-lg font-medium text-white mb-1">
                        No Exams Found
                      </h3>
                      <p className="text-xs text-[var(--muted)]">
                        Please add an exam.
                      </p>
                    </td>
                  </tr>
                ) : (
                  filteredExams.map((exam) => (
                    <tr key={exam._id} className="group">
                      <td>
                        <div className="flex flex-col items-center w-fit">
                          <span className="text-lg font-bold text-white">
                            {new Date(exam.date).getDate()}
                          </span>
                          <span className="text-xs text-[var(--primary)] uppercase">
                            {new Date(exam.date).toLocaleString("default", {
                              month: "short",
                            })}
                          </span>
                        </div>
                      </td>
                      <td>
                        <div>
                          <p className="font-medium text-white text-sm">
                            {exam.name}
                          </p>
                          <p className="text-xs text-[var(--muted)] font-mono">
                            SEM-{exam.semester || "NA"}
                          </p>
                        </div>
                      </td>
                      <td>
                        <p className="text-sm text-white">{exam.subject}</p>
                        <p className="text-[10px] text-[var(--muted)]">
                          {exam.department}
                        </p>
                      </td>
                      <td>
                        <div className="flex flex-col gap-1">
                          <span className="px-3 py-1 rounded-full bg-[var(--primary)]/10 text-[var(--primary)] text-[11px] font-bold uppercase tracking-wider border border-[var(--primary)]/20 w-fit">
                            {exam.paperName || "N/A"}
                          </span>
                          {exam.paperCode && (
                            <span className="text-[9px] text-[var(--muted)] font-mono ml-1">
                              CODE: {exam.paperCode}
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="text-center">
                        <div className="inline-flex flex-col items-center bg-white/5 px-3 py-2 rounded-lg border border-white/5">
                          <div className="flex items-center gap-2 text-white text-xs font-medium">
                            <FontAwesomeIcon
                              icon={faClock}
                              className="text-[var(--primary)] text-[10px]"
                            />
                            {exam.time}
                          </div>
                          <div className="text-[10px] text-[var(--muted)] mt-1">
                            {exam.duration} Mins
                          </div>
                        </div>
                      </td>
                      <td className="text-center">
                        <div className="flex justify-center gap-3">
                          <button
                            onClick={() => handleEdit(exam)}
                            className="w-8 h-8 flex items-center justify-center rounded-lg bg-white/5 text-[var(--muted)] hover:bg-[var(--primary)] hover:text-white transition-all"
                            title="Edit"
                          >
                            <FontAwesomeIcon icon={faEdit} />
                          </button>
                          <button
                            onClick={() => handleDelete(exam._id)}
                            className="w-8 h-8 flex items-center justify-center rounded-lg bg-white/5 text-[var(--muted)] hover:bg-rose-500 hover:text-white transition-all shadow-sm"
                            title="Delete"
                          >
                            <FontAwesomeIcon icon={faTrash} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Fancy Backdrop Glow */}
      <div className="fixed top-0 left-0 w-full h-full pointer-events-none -z-10 overflow-hidden opacity-10">
        <div className="absolute top-[30%] left-[-15%] w-[60%] h-[60%] bg-[var(--primary)] blur-[200px] rounded-full animate-pulse" />
        <div className="absolute top-[-10%] right-[-10%] w-[40%] h-[40%] bg-[var(--accent)] blur-[150px] rounded-full animate-pulse delay-500" />
      </div>
    </AdminLayout>
  );
};

export default ExamManagement;
