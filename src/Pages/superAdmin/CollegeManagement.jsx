import { useState, useEffect } from "react";
import AdminLayout from "../../components/AdminLayout";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faPlus,
  faTimes,
  faBuilding,
  faEdit,
  faTrash,
  faSearch,
  faEnvelope,
  faPhone,
  faUserShield,
  faCheckCircle,
  faTimesCircle,
  faPowerOff,
  faEye,
  faLayerGroup,
  faRoute,
} from "@fortawesome/free-solid-svg-icons";
import { useLocation } from "react-router-dom";
import api from "../../config/axios";
import { toast } from "react-toastify";
import { useAuth } from "../../context/AuthContext";
import { useConfirm } from "../../context/ConfirmContext";

const CollegeManagement = () => {
  const confirm = useConfirm();
  const { user } = useAuth();
  const location = useLocation();
  const isManagePage = location.pathname.includes("/colleges");
  const [colleges, setColleges] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [viewingCollege, setViewingCollege] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [formData, setFormData] = useState({
    collegeName: "",
    type: "college",
    address: "",
    adminName: "",
    adminEmail: "",
    adminContact: "",
    adminPassword: "",
  });

  useEffect(() => {
    fetchColleges();
  }, []);

  const fetchColleges = async () => {
    try {
      setLoading(true);
      const data = await api.get("/colleges");
      setColleges(Array.isArray(data) ? data : data.data || []);
    } catch (error) {
      toast.error("Failed to load college data");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const submitData = { ...formData };
    if (editingId && !submitData.adminPassword) {
      delete submitData.adminPassword;
    }

    const apiCall = editingId
      ? api.put(`/colleges/${editingId}`, submitData)
      : api.post("/colleges/register", submitData);

    try {
      await toast.promise(apiCall, {
        pending: editingId ? "Updating college..." : "Registering college...",
        success: editingId
          ? "College updated"
          : "College registered successfully",
        error: {
          render({ data }) {
            return data?.message || "Operation failed";
          },
        },
      });
      resetForm();
      fetchColleges();
    } catch (error) {
      console.error(error);
    }
  };

  const resetForm = () => {
    setFormData({
      collegeName: "",
      type: "college",
      address: "",
      adminName: "",
      adminEmail: "",
      adminContact: "",
      adminPassword: "",
    });
    setEditingId(null);
    setShowForm(false);
  };

  const handleEdit = (college) => {
    setFormData({
      collegeName: college.collegeName,
      type: college.type || "college",
      address: college.address,
      adminName: college.adminName,
      adminEmail: college.adminEmail,
      adminContact: college.adminContact,
      adminPassword: "", // Don't show password
    });
    setEditingId(college._id);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    const isConfirmed = await confirm({
      title: "Are you sure?",
      message:
        "Do you really want to delete this college and ALL its associated data? This process cannot be undone.",
      confirmText: "Delete",
      cancelText: "Cancel",
      variant: "danger",
    });
    if (!isConfirmed) return;
    try {
      await api.delete(`/colleges/${id}`);
      toast.success("College and all data purged");
      fetchColleges();
    } catch (error) {
      toast.error("Termination failed");
    }
  };

  const toggleStatus = async (id) => {
    try {
      await api.patch(`/colleges/${id}/status`);
      toast.success("Status updated");
      fetchColleges();
    } catch (error) {
      toast.error("Failed to update status");
    }
  };

  const filteredColleges = colleges.filter(
    (c) =>
      c.collegeName !== "System Central" &&
      (c.collegeName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.collegeCode?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.adminEmail.toLowerCase().includes(searchTerm.toLowerCase())),
  );

  const systemNode = colleges.find((c) => c.collegeName === "System Central");

  return (
    <AdminLayout>
      <div className="space-y-6 max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold text-[var(--text-primary)]">
              {isManagePage ? "Manage Colleges" : "Main Admin Dashboard"}
            </h1>
            <p className="text-[var(--text-secondary)] text-sm mt-1">
              {isManagePage
                ? "Add and manage college accounts here."
                : "Quick overview of all colleges in the system."}
            </p>
          </div>
          <div className="flex gap-3 w-full md:w-auto">
            <div className="relative flex-1 md:w-64">
              <FontAwesomeIcon
                icon={faSearch}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--muted)]"
              />
              <input
                type="text"
                placeholder="Search institutions..."
                className="input-glass pl-11 h-11"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            {systemNode && (
              <button
                className="btn h-11 px-6 flex items-center gap-2 border border-[var(--border)] hover:bg-slate-100 text-[var(--text-secondary)]"
                onClick={() => setViewingCollege(systemNode)}
              >
                <FontAwesomeIcon
                  icon={faUserShield}
                  className="text-[var(--primary)]"
                />
                <span className="hidden lg:inline">System Profile</span>
              </button>
            )}
            {isManagePage && (
              <button
                className="btn btn-primary h-11 px-6 flex items-center gap-2"
                onClick={() => {
                  if (showForm) resetForm();
                  else setShowForm(true);
                }}
              >
                <FontAwesomeIcon icon={showForm ? faTimes : faPlus} />
                {showForm ? "Cancel" : "Register College"}
              </button>
            )}
          </div>
        </div>

        {showForm && (
          <div className="glass-panel p-8 animate-fade-in border-[var(--primary)]/20 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-[var(--primary)] opacity-5 blur-[100px] -mr-32 -mt-32"></div>

            <h2 className="text-xl font-bold mb-8 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[var(--primary)]/10 flex items-center justify-center text-[var(--primary)]">
                <FontAwesomeIcon icon={editingId ? faEdit : faBuilding} />
              </div>
              {editingId ? "Update College Details" : "Add New College"}
            </h2>

            <form onSubmit={handleSubmit} className="space-y-8 relative z-10">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-[var(--text-secondary)] uppercase tracking-wider ml-1">
                    College Name *
                  </label>
                  <input
                    type="text"
                    className="input-glass h-12"
                    placeholder="Global University"
                    value={formData.collegeName}
                    onChange={(e) =>
                      setFormData({ ...formData, collegeName: e.target.value })
                    }
                    required
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-[var(--text-secondary)] uppercase tracking-wider ml-1">
                    Institution Type *
                  </label>
                  <select
                    className="input-glass h-12"
                    value={formData.type}
                    onChange={(e) =>
                      setFormData({ ...formData, type: e.target.value })
                    }
                    required
                  >
                    <option value="school">School</option>
                    <option value="college">College</option>
                    <option value="university">University</option>
                    <option value="institute">Technical Institute</option>
                  </select>
                </div>
                <div className="space-y-2 lg:col-span-1">
                  <label className="text-xs font-bold text-[var(--text-secondary)] uppercase tracking-wider ml-1">
                    Location / Address *
                  </label>
                  <input
                    type="text"
                    className="input-glass h-12"
                    placeholder="New York, USA"
                    value={formData.address}
                    onChange={(e) =>
                      setFormData({ ...formData, address: e.target.value })
                    }
                    required
                  />
                </div>
              </div>

              <div className="bg-white/50 rounded-2xl p-6 border border-[var(--border)] space-y-6">
                <h3 className="text-sm font-bold text-[var(--primary)] flex items-center gap-2">
                  <FontAwesomeIcon icon={faUserShield} />
                  Primary Admin Credentials
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-[var(--text-secondary)] uppercase tracking-wider ml-1">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      className="input-glass h-12"
                      placeholder="Principal / Director"
                      value={formData.adminName}
                      onChange={(e) =>
                        setFormData({ ...formData, adminName: e.target.value })
                      }
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-[var(--text-secondary)] uppercase tracking-wider ml-1">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      className="input-glass h-12"
                      placeholder="admin@institution.edu"
                      value={formData.adminEmail}
                      onChange={(e) =>
                        setFormData({ ...formData, adminEmail: e.target.value })
                      }
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-[var(--text-secondary)] uppercase tracking-wider ml-1">
                      Contact Number *
                    </label>
                    <input
                      type="tel"
                      className="input-glass h-12"
                      placeholder="+1 234 567 890"
                      value={formData.adminContact}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          adminContact: e.target.value,
                        })
                      }
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-[var(--text-secondary)] uppercase tracking-wider ml-1">
                      {editingId
                        ? "Reset Password (Optional)"
                        : "System Password *"}
                    </label>
                    <input
                      type="password"
                      className="input-glass h-12"
                      placeholder="••••••••"
                      value={formData.adminPassword}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          adminPassword: e.target.value,
                        })
                      }
                      required={!editingId}
                    />
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-[var(--border)]">
                <button
                  type="button"
                  onClick={resetForm}
                  className="btn px-8 border border-[var(--border)] hover:bg-slate-100 text-[var(--text-secondary)]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-primary px-12 h-12 shadow-lg shadow-[var(--primary)]/20"
                >
                  {editingId ? "Save Changes" : "Save College"}
                </button>
              </div>
            </form>
          </div>
        )}

        <div className="glass-panel overflow-hidden border-white/5">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-[var(--border)]">
                  <th className="py-5 px-6 text-left text-[10px] font-black text-[var(--primary)] uppercase tracking-[0.2em]">
                    College ID
                  </th>
                  <th className="py-5 px-6 text-left text-[10px] font-black text-[var(--text-secondary)] uppercase tracking-[0.2em]">
                    College Name
                  </th>
                  <th className="py-5 px-6 text-left text-[10px] font-black text-[var(--text-secondary)] uppercase tracking-[0.2em]">
                    Primary Admin
                  </th>
                  <th className="py-5 px-6 text-center text-[10px] font-black text-[var(--text-secondary)] uppercase tracking-[0.2em]">
                    Status
                  </th>
                  <th className="py-5 px-6 text-center text-[10px] font-black text-[var(--text-secondary)] uppercase tracking-[0.2em]">
                    Options
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)] text-sm">
                {loading ? (
                  <tr>
                    <td
                      colSpan="5"
                      className="py-32 text-center text-[var(--text-muted)]"
                    >
                      <div className="flex flex-col items-center gap-4">
                        <div className="w-12 h-12 border-4 border-primary/20 border-t-primary rounded-full animate-spin"></div>
                        <p className="font-bold tracking-widest text-xs uppercase animate-pulse">
                          Loading colleges...
                        </p>
                      </div>
                    </td>
                  </tr>
                ) : filteredColleges.length === 0 ? (
                  <tr>
                    <td
                      colSpan="5"
                      className="py-32 text-center text-[var(--text-muted)]"
                    >
                      <FontAwesomeIcon
                        icon={faBuilding}
                        size="3x"
                        className="opacity-10 mb-4"
                      />
                      <p className="font-bold">
                        No active nodes registered in the system.
                      </p>
                    </td>
                  </tr>
                ) : (
                  filteredColleges.map((college) => (
                    <tr
                      key={college._id}
                      className="hover:bg-slate-50 transition-colors group"
                    >
                      <td className="py-6 px-6">
                        <span className="font-mono font-bold text-[var(--primary)] bg-[var(--primary)]/10 px-3 py-1.5 rounded-lg border border-[var(--primary)]/20 shadow-sm shadow-[var(--primary)]/10 text-xs">
                          {college.collegeCode}
                        </span>
                      </td>
                      <td className="py-6 px-6">
                        <div className="flex flex-col">
                          <span className="font-black text-[var(--text-primary)] text-base group-hover:text-[var(--primary)] transition-colors">
                            {college.collegeName}
                          </span>
                          <span className="text-[10px] uppercase font-black text-[var(--text-secondary)] tracking-widest flex items-center gap-2 mt-1">
                            {college.type} • {college.address}
                          </span>
                        </div>
                      </td>
                      <td className="py-6 px-6">
                        <div className="flex flex-col gap-1.5">
                          <div className="flex items-center gap-2 text-[var(--text-primary)] font-bold">
                            <FontAwesomeIcon
                              icon={faUserShield}
                              className="text-[var(--primary)] text-[10px]"
                            />
                            {college.adminName}
                          </div>
                          <div className="flex flex-col text-[11px] text-[var(--text-secondary)] font-medium">
                            <div className="flex items-center gap-2">
                              <FontAwesomeIcon
                                icon={faEnvelope}
                                className="w-3 text-center"
                              />
                              {college.adminEmail}
                            </div>
                            <div className="flex items-center gap-2">
                              <FontAwesomeIcon
                                icon={faPhone}
                                className="w-3 text-center"
                              />
                              {college.adminContact}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="py-6 px-6 text-center">
                        <button
                          onClick={() => toggleStatus(college._id)}
                          className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl font-bold text-[10px] uppercase tracking-widest transition-all
                           ${
                             college.isActive
                               ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 hover:bg-emerald-500/20 shadow-lg shadow-emerald-500/5"
                               : "bg-rose-500/10 text-rose-400 border border-rose-500/20 hover:bg-rose-500/20 shadow-lg shadow-rose-500/5"
                           }`}
                        >
                          <FontAwesomeIcon
                            icon={
                              college.isActive ? faCheckCircle : faTimesCircle
                            }
                          />
                          {college.isActive ? "Active" : "Inactive"}
                        </button>
                      </td>
                      <td className="py-6 px-6 text-center">
                        <div className="flex justify-center gap-3 transition-opacity">
                          <button
                            onClick={() => setViewingCollege(college)}
                            className="w-10 h-10 flex items-center justify-center rounded-xl bg-slate-100 text-[var(--text-secondary)] hover:bg-slate-200 hover:text-[var(--text-primary)] transition-all shadow-sm"
                            title="View Profile"
                          >
                            <FontAwesomeIcon icon={faEye} size="sm" />
                          </button>

                          {isManagePage && (
                            <>
                              <button
                                onClick={() => handleEdit(college)}
                                className="w-10 h-10 flex items-center justify-center rounded-xl bg-[var(--primary)]/10 text-[var(--primary)] hover:bg-[var(--primary)] hover:text-white transition-all shadow-md"
                                title="Edit Node"
                              >
                                <FontAwesomeIcon icon={faEdit} size="sm" />
                              </button>
                              <button
                                onClick={() => toggleStatus(college._id)}
                                className={`w-10 h-10 flex items-center justify-center rounded-xl transition-all shadow-md
                                ${
                                  college.isActive
                                    ? "bg-amber-500/10 text-amber-500 hover:bg-amber-500 hover:text-white shadow-amber-500/10"
                                    : "bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500 hover:text-white shadow-emerald-500/10"
                                }`}
                                title={
                                  college.isActive
                                    ? "Deactivate Node"
                                    : "Activate Node"
                                }
                              >
                                <FontAwesomeIcon icon={faPowerOff} size="sm" />
                              </button>
                              <button
                                onClick={() => handleDelete(college._id)}
                                className="w-10 h-10 flex items-center justify-center rounded-xl bg-rose-500/10 text-rose-500 hover:bg-rose-500 hover:text-white transition-all shadow-md shadow-rose-500/10"
                                title="Terminate Node"
                              >
                                <FontAwesomeIcon icon={faTrash} size="sm" />
                              </button>
                            </>
                          )}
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

      {/* Profile Modal */}
      {viewingCollege && (
        <div className="fixed inset-0 z-[150] flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/80 backdrop-blur-md"
            onClick={() => setViewingCollege(null)}
          ></div>
          <div className="glass-panel w-full max-w-2xl animate-fade-in relative z-10 overflow-hidden border border-white/10">
            {/* Background Glow */}
            <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-[var(--primary)] opacity-10 blur-[120px] -mr-64 -mt-64"></div>

            {/* Modal Header */}
            <div className="flex justify-between items-center p-8 border-b border-white/5 relative bg-white/[0.01]">
              <div className="flex items-center gap-6">
                <div
                  className={`w-16 h-16 rounded-[2rem] flex items-center justify-center shadow-2xl transition-all duration-500 ring-1 ring-white/10
                  ${
                    viewingCollege.collegeName === "System Central"
                      ? "bg-gradient-to-br from-amber-400 to-amber-600 text-black"
                      : "bg-gradient-to-br from-[var(--primary)] to-[var(--accent)] text-white"
                  }`}
                >
                  <FontAwesomeIcon
                    icon={
                      viewingCollege.collegeName === "System Central"
                        ? faUserShield
                        : faBuilding
                    }
                    size="xl"
                  />
                </div>
                <div>
                  <h3 className="text-2xl font-black text-white tracking-tight">
                    {viewingCollege.collegeName === "System Central"
                      ? "Universal System Core"
                      : viewingCollege.collegeName}
                  </h3>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-[10px] font-black uppercase tracking-[0.3em] text-[var(--primary)]">
                      {viewingCollege.collegeCode || "SYS-MASTER"}
                    </span>
                    <span className="w-1 h-1 rounded-full bg-white/20"></span>
                    <span className="text-[10px] font-bold uppercase tracking-widest text-white/40">
                      {isManagePage ? "Node Identity" : "Central Authority"}
                    </span>
                  </div>
                </div>
              </div>
              <button
                onClick={() => setViewingCollege(null)}
                className="w-10 h-10 rounded-2xl bg-white/5 flex items-center justify-center text-white/40 hover:text-white hover:bg-white/10 transition-all border border-white/5"
              >
                <FontAwesomeIcon icon={faTimes} />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-8 space-y-10">
              <div className="grid grid-cols-2 gap-10">
                <div className="space-y-4">
                  <p className="text-sm font-bold text-white capitalize flex items-center gap-2">
                    <FontAwesomeIcon
                      icon={faLayerGroup}
                      className="text-white/20 w-4"
                    />
                    {viewingCollege.type}
                  </p>
                  <p className="text-sm text-white/50 leading-relaxed italic">
                    <FontAwesomeIcon
                      icon={faRoute}
                      className="text-white/20 w-4 mr-2"
                    />
                    {viewingCollege.address}
                  </p>
                </div>
                <div className="space-y-4">
                  <label className="text-[10px] font-black uppercase tracking-[0.2em] text-white/30 flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                    Access Status
                  </label>
                  <div className="pl-4">
                    <span
                      className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] border shadow-sm
                      ${
                        viewingCollege.isActive
                          ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                          : "bg-rose-500/10 text-rose-400 border-rose-500/20"
                      }`}
                    >
                      <span
                        className={`w-2 h-2 rounded-full animate-pulse ${viewingCollege.isActive ? "bg-emerald-500" : "bg-rose-500"}`}
                      ></span>
                      {viewingCollege.isActive
                        ? "Active Node"
                        : "Halted Stream"}
                    </span>
                  </div>
                </div>
              </div>

              {/* Admin Card */}
              <div className="bg-gradient-to-b from-white/[0.03] to-transparent rounded-[2.5rem] p-1 border border-white/10 overflow-hidden shadow-2xl">
                <div className="bg-slate-900/50 backdrop-blur-xl rounded-[2.4rem] p-8 space-y-8">
                  <div className="flex items-center justify-between">
                    <label className="text-[10px] font-black uppercase tracking-[0.2em] text-[var(--primary)] flex items-center gap-2">
                      College Admin
                    </label>
                    <div className="px-3 py-1 rounded-full bg-white/5 border border-white/5 text-[9px] font-bold text-white/40 uppercase tracking-tighter">
                      Authorized Agent
                    </div>
                  </div>

                  <div className="flex items-center gap-8">
                    <div className="w-20 h-20 rounded-[2rem] bg-gradient-to-tr from-white/5 to-white/10 flex items-center justify-center text-white/20 border border-white/10 shadow-inner">
                      <FontAwesomeIcon icon={faUserShield} size="2xl" />
                    </div>
                    <div className="space-y-1">
                      <h4 className="text-2xl font-black text-white tracking-tight">
                        {viewingCollege.adminName}
                      </h4>
                      <p className="text-xs font-bold text-white/40 uppercase tracking-widest">
                        {viewingCollege.collegeName === "System Central"
                          ? "Master Admin"
                          : "College Admin"}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-6 border-t border-white/5">
                    <div className="flex items-center gap-4 px-6 py-4 rounded-2xl bg-white/[0.02] border border-white/5 group hover:bg-white/[0.05] transition-all">
                      <div className="w-8 h-8 rounded-xl bg-[var(--primary)]/10 flex items-center justify-center text-[var(--primary)] group-hover:scale-110 transition-transform">
                        <FontAwesomeIcon icon={faEnvelope} size="sm" />
                      </div>
                      <div>
                        <p className="text-[9px] font-black text-white/20 uppercase tracking-widest">
                          Email Authority
                        </p>
                        <p className="text-xs font-bold text-white/80">
                          {viewingCollege.adminEmail}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4 px-6 py-4 rounded-2xl bg-white/[0.02] border border-white/5 group hover:bg-white/[0.05] transition-all">
                      <div className="w-8 h-8 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-500 group-hover:scale-110 transition-transform">
                        <FontAwesomeIcon icon={faPhone} size="sm" />
                      </div>
                      <div>
                        <p className="text-[9px] font-black text-white/20 uppercase tracking-widest">
                          Direct Link
                        </p>
                        <p className="text-xs font-bold text-white/80">
                          {viewingCollege.adminContact}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="flex justify-end gap-3 p-8 bg-white/[0.02] border-t border-white/5 relative z-10">
              <button
                onClick={() => setViewingCollege(null)}
                className="btn px-8 border border-white/10 hover:bg-white/5 text-white/60 font-bold uppercase tracking-widest text-[10px]"
              >
                Close
              </button>
              <button
                onClick={() => {
                  handleEdit(viewingCollege);
                  setViewingCollege(null);
                }}
                className="btn btn-primary px-10 font-bold uppercase tracking-widest text-[10px] shadow-lg shadow-[var(--primary)]/20"
              >
                Edit College
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
};

export default CollegeManagement;
