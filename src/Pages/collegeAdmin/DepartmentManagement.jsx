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
  faFingerprint,
  faBookOpen,
} from "@fortawesome/free-solid-svg-icons";
import api from "../../config/axios";
import { toast } from "react-toastify";
import { useConfirm } from "../../context/ConfirmContext";

const DepartmentManagement = () => {
  const confirm = useConfirm();
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [formData, setFormData] = useState({
    name: "",
    subjectName: "",
    code: "",
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const data = await api.get("/departments");
      setDepartments(Array.isArray(data) ? data : data.data || []);
    } catch (error) {
      toast.error("Failed to load departments.");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const apiCall = editingId
      ? api.put(`/departments/${editingId}`, formData)
      : api.post("/departments", formData);

    try {
      await toast.promise(apiCall, {
        pending: "Saving department...",
        success: editingId
          ? "Department updated successfully."
          : "Department added successfully.",
        error: "Failed to save department.",
      });
      setFormData({ name: "", subjectName: "", code: "" });
      setShowForm(false);
      setEditingId(null);
      fetchData();
    } catch (error) {}
  };

  const handleEdit = (dept) => {
    setFormData({
      name: dept.name,
      subjectName: dept.subjectName || "",
      code: dept.code,
    });
    setEditingId(dept._id);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id) => {
    const isConfirmed = await confirm({
      title: "Are you sure?",
      message:
        "Do you really want to delete this department? This process cannot be undone.",
      confirmText: "Delete",
      cancelText: "Cancel",
      variant: "danger",
    });
    if (!isConfirmed) return;
    try {
      await api.delete(`/departments/${id}`);
      toast.success("Department deleted successfully.");
      fetchData();
    } catch (error) {
      toast.error("Failed to delete department.");
    }
  };

  const filteredDepartments = departments.filter(
    (d) =>
      d.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      d.subjectName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      d.code.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  return (
    <AdminLayout>
      <div className="space-y-12 max-w-7xl mx-auto pb-20 animate-fade-in text-[var(--foreground)]">
        <header className="flex flex-col md:flex-row justify-between items-end md:items-center gap-8">
          <div className="space-y-2">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-[var(--primary)]/10 flex items-center justify-center text-[var(--primary)] shadow-inner border border-[var(--primary)]/20">
                <FontAwesomeIcon icon={faBuilding} className="text-xl" />
              </div>
              <h1 className="text-4xl font-black text-[var(--text-primary)] tracking-tighter">
                Department{" "}
                <span className="text-[var(--primary)]">Management</span>
              </h1>
            </div>
            <p className="text-[var(--muted)] text-sm font-medium ml-1 flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-[var(--primary)]/50" />
              Manage departments and academic subjects.
            </p>
          </div>
          <div className="flex gap-6 w-full md:w-auto">
            <div className="px-6 py-2 flex flex-col items-center">
              <p className="text-[10px] font-black uppercase tracking-widest text-[var(--text-secondary)] mb-1">
                Total Depts
              </p>
              <p className="text-2xl font-black text-[var(--primary)] tracking-tighter shadow-[var(--primary)]/20 drop-shadow-lg">
                {departments.length}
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
              placeholder="Search departments..."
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
                setFormData({ name: "", subjectName: "", code: "" });
                setShowForm(false);
              } else {
                setShowForm(true);
              }
            }}
          >
            <FontAwesomeIcon icon={showForm ? faTimes : faPlus} />
            {showForm ? "Cancel" : "Add Department"}
          </button>
        </div>

        {showForm && (
          <div className="glass-panel p-10 animate-in fade-in slide-in-from-top-4 duration-700 border-none relative overflow-hidden">
            <div className="absolute top-0 right-0 w-96 h-96 bg-[var(--primary)]/10 blur-[120px] -mr-48 -mt-48 pointer-events-none" />

            <h2 className="text-xs font-black uppercase tracking-[0.4em] text-[var(--primary)] mb-10 flex items-center gap-3">
              <FontAwesomeIcon icon={editingId ? faEdit : faPlus} />
              {editingId ? "Edit Department" : "Add New Department"}
            </h2>

            <form onSubmit={handleSubmit} className="space-y-10">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-white/20 ml-1">
                    Department Name *
                  </label>
                  <div className="relative">
                    <FontAwesomeIcon
                      icon={faBuilding}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-white/5"
                    />
                    <input
                      type="text"
                      className="input-glass pl-12"
                      placeholder="Department Name"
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
                    Subject Name *
                  </label>
                  <div className="relative">
                    <FontAwesomeIcon
                      icon={faBookOpen}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-white/5"
                    />
                    <input
                      type="text"
                      className="input-glass pl-12"
                      placeholder="Subject Name"
                      value={formData.subjectName}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          subjectName: e.target.value,
                        })
                      }
                      required
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-white/20 ml-1">
                    Code *
                  </label>
                  <div className="relative">
                    <FontAwesomeIcon
                      icon={faFingerprint}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-white/5"
                    />
                    <input
                      type="text"
                      className="input-glass pl-12 font-mono uppercase tracking-widest"
                      placeholder="Code (e.g. 001)"
                      value={formData.code}
                      onChange={(e) =>
                        setFormData({ ...formData, code: e.target.value })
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
                  {editingId ? "Update Department" : "Save Department"}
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
                  <th>Code</th>
                  <th>Department</th>
                  <th>Subject</th>
                  <th className="text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {loading ? (
                  <tr>
                    <td
                      colSpan="4"
                      className="py-20 text-center text-[var(--text-muted)] animate-pulse"
                    >
                      <div className="w-12 h-12 border-4 border-primary/10 border-t-primary rounded-full animate-spin mx-auto mb-4"></div>
                      <p className="text-xs font-medium text-[var(--muted)]">
                        Loading...
                      </p>
                    </td>
                  </tr>
                ) : filteredDepartments.length === 0 ? (
                  <tr>
                    <td
                      colSpan="4"
                      className="py-20 text-center text-[var(--text-muted)] opacity-50"
                    >
                      <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center mx-auto mb-4 border border-white/5">
                        <FontAwesomeIcon
                          icon={faBuilding}
                          className="text-2xl text-[var(--muted)]"
                        />
                      </div>
                      <h3 className="text-lg font-medium text-white mb-1">
                        No Departments Found
                      </h3>
                      <p className="text-xs text-[var(--muted)]">
                        Please add a department.
                      </p>
                    </td>
                  </tr>
                ) : (
                  filteredDepartments.map((dept) => (
                    <tr key={dept._id} className="group">
                      <td>
                        <div className="flex items-center gap-6">
                          <span className="font-mono font-medium text-[var(--primary)] text-sm">
                            {dept.code}
                          </span>
                        </div>
                      </td>
                      <td>
                        <p className="text-sm font-medium text-white">
                          {dept.name}
                        </p>
                      </td>
                      <td>
                        <div className="flex items-center gap-4">
                          <p className="text-sm text-[var(--muted)]">
                            {dept.subjectName}
                          </p>
                        </div>
                      </td>
                      <td className="text-center">
                        <div className="flex justify-center gap-3">
                          <button
                            onClick={() => handleEdit(dept)}
                            className="w-8 h-8 flex items-center justify-center rounded-lg bg-white/5 text-[var(--muted)] hover:bg-[var(--primary)] hover:text-white transition-all"
                            title="Edit"
                          >
                            <FontAwesomeIcon icon={faEdit} />
                          </button>
                          <button
                            onClick={() => handleDelete(dept._id)}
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
        <div className="absolute top-[20%] left-[-10%] w-[50%] h-[50%] bg-[var(--primary)] blur-[250px] rounded-full animate-pulse" />
        <div className="absolute top-[-5%] right-[-10%] w-[35%] h-[35%] bg-[var(--accent)] blur-[180px] rounded-full animate-pulse delay-1000" />
      </div>
    </AdminLayout>
  );
};

export default DepartmentManagement;
