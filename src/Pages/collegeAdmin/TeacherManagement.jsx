import { useState, useEffect } from "react";
import AdminLayout from "../../components/AdminLayout";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faUserTie,
  faPlus,
  faSearch,
  faEdit,
  faTrash,
  faEnvelope,
  faPhone,
  faIdCard,
  faBuilding,
  faCamera,
  faTimes,
  faShieldAlt,
} from "@fortawesome/free-solid-svg-icons";
import api from "../../config/axios";
import { toast } from "react-toastify";
import { useConfirm } from "../../context/ConfirmContext";

const TeacherManagement = () => {
  const confirm = useConfirm();
  const [teachers, setTeachers] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    teacherId: "",
    department: "",
    contactNumber: "",
    photo: "",
  });
  const [photoFile, setPhotoFile] = useState(null);
  const [photoPreview, setPhotoPreview] = useState("");

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [teachersData, deptsData] = await Promise.all([
        api.get("/teachers"),
        api.get("/departments"),
      ]);
      setTeachers(
        Array.isArray(teachersData) ? teachersData : teachersData.data || [],
      );
      setDepartments(
        Array.isArray(deptsData) ? deptsData : deptsData.data || [],
      );
    } catch (error) {
      toast.error("Failed to load data.");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const formDataToSend = new FormData();
    formDataToSend.append("name", formData.name);
    formDataToSend.append("email", formData.email);
    formDataToSend.append("teacherId", formData.teacherId);
    formDataToSend.append("department", formData.department);
    formDataToSend.append("contactNumber", formData.contactNumber);

    if (photoFile) {
      formDataToSend.append("photo", photoFile);
    }

    const apiCall = editingId
      ? api.put(`/teachers/${editingId}`, formDataToSend, {
          headers: { "Content-Type": "multipart/form-data" },
        })
      : api.post("/teachers", formDataToSend, {
          headers: { "Content-Type": "multipart/form-data" },
        });

    try {
      await toast.promise(apiCall, {
        pending: editingId ? "Updating teacher..." : "Adding new teacher...",
        success: editingId
          ? "Teacher updated successfully."
          : "Teacher added successfully.",
        error: "Failed to save teacher.",
      });
      resetForm();
      fetchData();
    } catch (error) {
      console.error(error);
    }
  };

  const resetForm = () => {
    setFormData({
      name: "",
      email: "",
      teacherId: "",
      department: "",
      contactNumber: "",
      photo: "",
    });
    setPhotoFile(null);
    setPhotoPreview("");
    setShowForm(false);
    setEditingId(null);
  };

  const handleEdit = (teacher) => {
    setFormData({
      name: teacher.username,
      email: teacher.email,
      teacherId: teacher.teacherId || "",
      department: teacher.department?._id || teacher.department || "",
      contactNumber: teacher.contactNumber || "",
      photo: teacher.photo || "",
    });

    if (teacher.photo) {
      setPhotoPreview(
        teacher.photo.startsWith("http")
          ? teacher.photo
          : `${teacher.photo.startsWith("/") ? "" : "/"}${teacher.photo}`,
      );
    } else {
      setPhotoPreview("");
    }

    setEditingId(teacher._id);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id) => {
    const isConfirmed = await confirm({
      title: "Are you sure?",
      message:
        "Do you really want to delete this teacher? This process cannot be undone.",
      confirmText: "Delete",
      cancelText: "Cancel",
      variant: "danger",
    });
    if (!isConfirmed) return;
    try {
      await api.delete(`/teachers/${id}`);
      toast.success("Teacher deleted successfully.");
      fetchData();
    } catch (error) {
      toast.error("Failed to delete teacher.");
    }
  };

  const filteredTeachers = teachers.filter(
    (t) =>
      t.username?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.teacherId?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.email?.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  return (
    <AdminLayout>
      <div className="space-y-12 max-w-7xl mx-auto pb-20 animate-fade-in text-[var(--text-main)]">
        <header className="flex flex-col md:flex-row justify-between items-end md:items-center gap-8">
          <div className="space-y-2">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[var(--primary)]/20 to-transparent flex items-center justify-center text-[var(--primary)] shadow-lg border border-[var(--primary)]/20">
                <FontAwesomeIcon icon={faUserTie} className="text-2xl" />
              </div>
              <h1 className="text-4xl font-black text-[var(--text-primary)] tracking-tighter">
                Teacher <span className="text-[var(--primary)]">Directory</span>
              </h1>
            </div>
            <p className="text-[var(--muted)] text-sm font-medium ml-1 flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-[var(--primary)]/50" />
              Manage faculty members and staff.
            </p>
          </div>
          <div className="flex gap-6 w-full md:w-auto">
            <div className="px-6 py-2 flex flex-col items-center">
              <p className="text-[10px] font-black uppercase tracking-widest text-[var(--text-secondary)] mb-1">
                Total Teachers
              </p>
              <p className="text-2xl font-black text-[var(--text-primary)] tracking-tighter">
                {teachers.length}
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
              placeholder="Search teachers..."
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
                resetForm();
              } else {
                setShowForm(true);
              }
            }}
          >
            <FontAwesomeIcon icon={showForm ? faTimes : faPlus} />
            {showForm ? "Cancel" : "Add Teacher"}
          </button>
        </div>

        {showForm && (
          <div className="glass-panel p-10 animate-in fade-in slide-in-from-top-4 duration-500 border-none relative overflow-hidden">
            <div className="absolute top-0 right-0 w-96 h-96 bg-[var(--primary)]/10 blur-[120px] -mr-48 -mt-48 pointer-events-none" />

            <div className="relative z-10 space-y-10">
              <h2 className="text-xs font-black uppercase tracking-[0.4em] text-[var(--primary)] flex items-center gap-3">
                <FontAwesomeIcon icon={editingId ? faEdit : faPlus} />
                {editingId ? "Edit Teacher" : "Add New Teacher"}
              </h2>

              <form onSubmit={handleSubmit} className="space-y-10">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-12">
                  <div className="md:col-span-1 space-y-6">
                    <label className="text-[10px] font-black uppercase tracking-widest text-white/20 ml-1">
                      Photo
                    </label>
                    <div className="relative flex flex-col items-center gap-6">
                      <div className="w-32 h-32 rounded-3xl bg-white/[0.03] border border-white/5 flex items-center justify-center overflow-hidden transition-all group shadow-inner relative hover:border-[var(--primary)]/30">
                        {photoPreview ? (
                          <img
                            src={
                              photoPreview.startsWith("data:") ||
                              photoPreview.startsWith("http")
                                ? photoPreview
                                : photoPreview.startsWith("/uploads/")
                                  ? photoPreview
                                  : `/uploads/${photoPreview}`
                            }
                            alt="Preview"
                            className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-500"
                          />
                        ) : (
                          <FontAwesomeIcon
                            icon={faCamera}
                            className="text-3xl text-white/5"
                          />
                        )}
                        <label
                          htmlFor="photo-upload"
                          className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center cursor-pointer"
                        >
                          <FontAwesomeIcon
                            icon={faCamera}
                            className="text-white text-xl"
                          />
                        </label>
                      </div>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        id="photo-upload"
                        onChange={(e) => {
                          const file = e.target.files[0];
                          if (file) {
                            setPhotoFile(file);
                            const reader = new FileReader();
                            reader.onloadend = () =>
                              setPhotoPreview(reader.result);
                            reader.readAsDataURL(file);
                          }
                        }}
                      />
                      <p className="text-[8px] font-black uppercase text-white/10 tracking-widest text-center leading-relaxed">
                        Max: 2MB
                        <br />
                        JPG, PNG
                      </p>
                    </div>
                  </div>

                  <div className="md:col-span-3 space-y-10">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                      <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase tracking-widest text-white/20 ml-1">
                          Full Name *
                        </label>
                        <div className="relative">
                          <FontAwesomeIcon
                            icon={faIdCard}
                            className="absolute left-4 top-1/2 -translate-y-1/2 text-white/20"
                          />
                          <input
                            type="text"
                            className="input-glass pl-12"
                            placeholder="Full Name"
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
                          Email Address *
                        </label>
                        <div className="relative">
                          <FontAwesomeIcon
                            icon={faEnvelope}
                            className="absolute left-4 top-1/2 -translate-y-1/2 text-white/20"
                          />
                          <input
                            type="email"
                            className="input-glass pl-12"
                            placeholder="Email Address"
                            value={formData.email}
                            onChange={(e) =>
                              setFormData({
                                ...formData,
                                email: e.target.value,
                              })
                            }
                            required
                          />
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                      <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase tracking-widest text-white/20 ml-1">
                          Teacher ID *
                        </label>
                        <div className="relative">
                          <FontAwesomeIcon
                            icon={faIdCard}
                            className="absolute left-4 top-1/2 -translate-y-1/2 text-white/20"
                          />
                          <input
                            type="text"
                            className="input-glass pl-12 font-mono"
                            placeholder="ID Number"
                            value={formData.teacherId}
                            onChange={(e) =>
                              setFormData({
                                ...formData,
                                teacherId: e.target.value,
                              })
                            }
                            required
                          />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase tracking-widest text-white/20 ml-1">
                          Department *
                        </label>
                        <div className="relative">
                          <FontAwesomeIcon
                            icon={faBuilding}
                            className="absolute left-4 top-1/2 -translate-y-1/2 text-white/5"
                          />
                          <select
                            className="input-glass pl-12 appearance-none"
                            value={formData.department}
                            onChange={(e) =>
                              setFormData({
                                ...formData,
                                department: e.target.value,
                              })
                            }
                            required
                          >
                            <option value="">Select Department</option>
                            {departments.map((d) => (
                              <option key={d._id} value={d._id}>
                                {d.name}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase tracking-widest text-white/20 ml-1">
                        Phone Number
                      </label>
                      <div className="relative">
                        <FontAwesomeIcon
                          icon={faPhone}
                          className="absolute left-4 top-1/2 -translate-y-1/2 text-white/5"
                        />
                        <input
                          type="tel"
                          className="input-glass pl-12"
                          placeholder="Phone Number"
                          value={formData.contactNumber}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              contactNumber: e.target.value,
                            })
                          }
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex justify-end gap-3 pt-6 border-t border-white/5">
                  <button
                    type="submit"
                    className="btn btn-primary px-20 h-16 font-black uppercase tracking-widest text-[12px] shadow-2xl shadow-[var(--primary)]/30"
                  >
                    {editingId ? "Update Teacher" : "Save Teacher"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        <div className="glass-panel overflow-hidden border-none shadow-2xl">
          <div className="overflow-x-auto">
            <table className="modern-table">
              <thead>
                <tr>
                  <th>Teacher</th>
                  <th>ID</th>
                  <th>Department</th>
                  <th>Contact</th>
                  <th className="text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {loading ? (
                  <tr>
                    <td colSpan="5" className="py-20 text-center animate-pulse">
                      <div className="w-12 h-12 border-4 border-primary/10 border-t-primary rounded-full animate-spin mx-auto mb-4"></div>
                      <p className="text-xs font-medium text-[var(--muted)]">
                        Loading Teachers...
                      </p>
                    </td>
                  </tr>
                ) : filteredTeachers.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="py-20 text-center opacity-50">
                      <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center mx-auto mb-4 border border-white/5">
                        <FontAwesomeIcon
                          icon={faUserTie}
                          className="text-3xl text-[var(--muted)]/50"
                        />
                      </div>
                      <h3 className="text-lg font-medium text-white mb-1">
                        No Teachers Found
                      </h3>
                      <p className="text-xs text-[var(--muted)]">
                        Add a teacher to get started.
                      </p>
                    </td>
                  </tr>
                ) : (
                  filteredTeachers.map((teacher) => (
                    <tr key={teacher._id} className="group">
                      <td>
                        <div className="flex items-center gap-4">
                          <div className="relative">
                            {teacher.photo ? (
                              <img
                                src={
                                  teacher.photo.startsWith("http")
                                    ? teacher.photo
                                    : teacher.photo.startsWith("/uploads/")
                                      ? teacher.photo
                                      : `/uploads/${teacher.photo}`
                                }
                                onError={(e) => {
                                  e.target.onerror = null;
                                  e.target.src =
                                    "https://ui-avatars.com/api/?name=" +
                                    encodeURIComponent(
                                      teacher.username || "User",
                                    ) +
                                    "&background=random";
                                }}
                                alt=""
                                className="w-10 h-10 rounded-full object-cover border border-white/10"
                              />
                            ) : (
                              <div className="w-10 h-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-[var(--muted)]">
                                <span className="font-bold">
                                  {teacher.username?.charAt(0)}
                                </span>
                              </div>
                            )}
                          </div>
                          <div>
                            <p className="font-medium text-white text-sm">
                              {teacher.username}
                            </p>
                            <p className="text-xs text-[var(--muted)]">
                              {teacher.email}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td>
                        <span className="font-mono text-xs text-[var(--muted)] bg-white/5 px-2 py-1 rounded">
                          {teacher.teacherId}
                        </span>
                      </td>
                      <td>
                        <span className="text-xs text-[var(--muted)]">
                          {teacher.department?.name ||
                            departments.find(
                              (d) => d._id === teacher.department,
                            )?.name ||
                            "N/A"}
                        </span>
                      </td>
                      <td className="text-xs text-[var(--muted)]">
                        {teacher.contactNumber || "N/A"}
                      </td>
                      <td className="text-center">
                        <div className="flex justify-center gap-3">
                          <button
                            onClick={() => handleEdit(teacher)}
                            className="w-8 h-8 flex items-center justify-center rounded-lg bg-white/5 text-[var(--muted)] hover:bg-[var(--primary)] hover:text-white transition-all"
                            title="Edit"
                          >
                            <FontAwesomeIcon icon={faEdit} />
                          </button>
                          <button
                            onClick={() => handleDelete(teacher._id)}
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

      <div className="fixed top-0 left-0 w-full h-full pointer-events-none -z-10 overflow-hidden opacity-10">
        <div className="absolute top-[20%] right-[-10%] w-[50%] h-[50%] bg-[var(--primary)] blur-[250px] rounded-full animate-pulse" />
        <div className="absolute bottom-[-10%] left-[-10%] w-[45%] h-[45%] bg-indigo-600 blur-[200px] rounded-full animate-pulse delay-700" />
      </div>
    </AdminLayout>
  );
};
export default TeacherManagement;
