import { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import api from "../../config/axios";
import AdminLayout from "../../components/AdminLayout";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faUser,
  faEnvelope,
  faPhone,
  faCamera,
  faSave,
  faLock,
  faIdCard,
  faBuilding,
} from "@fortawesome/free-solid-svg-icons";
import { toast } from "react-toastify";

const TeacherProfile = () => {
  const { user, updateUser } = useAuth();
  const [loading, setLoading] = useState(false);
  const [departments, setDepartments] = useState([]);

  const [formData, setFormData] = useState({
    username: user?.username || "",
    email: user?.email || "",
    contactNumber: user?.contactNumber || "",
    photo: user?.photo || "",
  });

  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  useEffect(() => {
    const fetchDepts = async () => {
      try {
        const res = await api.get("/departments");
        setDepartments(Array.isArray(res) ? res : res.data || []);
      } catch (err) {
        console.error("Failed to fetch departments");
      }
    };
    fetchDepts();
  }, []);

  const getDeptName = (dept) => {
    if (!dept) return "N/A";
    const found = departments.find((d) => d._id === dept);
    return found ? found.name : dept;
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handlePasswordChange = (e) => {
    setPasswordData({ ...passwordData, [e.target.name]: e.target.value });
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const data = await api.put("/auth/update-profile", formData);
      if (data.success) {
        toast.success("Profile updated successfully");
        const updatedUser = { ...user, ...data.user };
        localStorage.setItem("user", JSON.stringify(updatedUser));
        updateUser(updatedUser);
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to update profile");
    } finally {
      setLoading(false);
    }
  };

  const handleUpdatePassword = async (e) => {
    e.preventDefault();
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      return toast.error("New passwords do not match");
    }
    setLoading(true);
    try {
      const data = await api.put("/auth/update-password", {
        currentPassword: passwordData.currentPassword,
        newPassword: passwordData.newPassword,
      });
      if (data.success) {
        toast.success("Password updated successfully");
        setPasswordData({
          currentPassword: "",
          newPassword: "",
          confirmPassword: "",
        });
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to update password");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AdminLayout>
      <div className="max-w-4xl mx-auto space-y-8 animate-fade-in pb-20">
        <header className="space-y-1">
          <h1 className="text-3xl font-black text-white tracking-tight">
            My <span className="text-[var(--primary)]">Profile</span>
          </h1>
          <p className="text-[var(--muted)] text-sm font-medium ml-1">
            Manage your personal information and security settings.
          </p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Left Column: Profile Card */}
          <div className="md:col-span-1 space-y-6">
            <div className="glass-panel p-8 flex flex-col items-center text-center border-[var(--primary)]/20 relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-32 h-32 bg-[var(--primary)]/5 blur-[50px] -mr-16 -mt-16 pointer-events-none" />

              <div className="relative w-32 h-32 mb-6 group">
                <div className="w-full h-full rounded-full overflow-hidden border-4 border-[var(--primary)]/20 shadow-2xl bg-black/20 ring-4 ring-white/5">
                  <img
                    src={
                      formData.photo
                        ? formData.photo.startsWith("http") ||
                          formData.photo.startsWith("data:")
                          ? formData.photo
                          : formData.photo.startsWith("/uploads/")
                            ? formData.photo
                            : `/uploads/${formData.photo}`
                        : `https://ui-avatars.com/api/?name=${user?.username}&background=random&color=fff&bold=true`
                    }
                    alt="Profile"
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                </div>
                <div className="absolute inset-0 rounded-full bg-black/60 opacity-0 group-hover:opacity-100 transition-all duration-300 flex items-center justify-center cursor-pointer backdrop-blur-[2px]">
                  <FontAwesomeIcon
                    icon={faCamera}
                    className="text-white text-2xl transform translate-y-2 group-hover:translate-y-0 transition-transform"
                  />
                </div>
              </div>

              <h2 className="text-2xl font-black text-white tracking-tight">
                {user?.username}
              </h2>
              <p className="text-[var(--primary)] text-[10px] font-black uppercase tracking-[0.2em] mt-2 bg-[var(--primary)]/10 px-4 py-1.5 rounded-full border border-[var(--primary)]/20">
                {user?.role}
              </p>

              <div className="w-full mt-10 space-y-4 text-left">
                <div className="p-4 rounded-2xl bg-white/5 border border-white/5 group/info hover:bg-white/10 transition-all">
                  <div className="flex items-center gap-3 mb-1">
                    <FontAwesomeIcon
                      icon={faIdCard}
                      className="text-[var(--primary)] text-xs opacity-50"
                    />
                    <p className="text-[9px] text-[var(--muted)] uppercase font-black tracking-widest">
                      Teacher ID
                    </p>
                  </div>
                  <p className="text-sm font-mono font-bold text-white pl-6">
                    {user?.teacherId || "N/A"}
                  </p>
                </div>
                <div className="p-4 rounded-2xl bg-white/5 border border-white/5 group/info hover:bg-white/10 transition-all">
                  <div className="flex items-center gap-3 mb-1">
                    <FontAwesomeIcon
                      icon={faBuilding}
                      className="text-[var(--primary)] text-xs opacity-50"
                    />
                    <p className="text-[9px] text-[var(--muted)] uppercase font-black tracking-widest">
                      Department
                    </p>
                  </div>
                  <p className="text-sm font-bold text-white pl-6">
                    {getDeptName(user?.department)}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Edit Forms */}
          <div className="md:col-span-2 space-y-8">
            {/* Personal Info Form */}
            <div className="glass-panel border-[var(--primary)]/10 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-64 h-64 bg-[var(--primary)]/5 blur-[100px] -mr-32 -mt-32 pointer-events-none" />

              <div className="p-8 border-b border-white/5 flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-[var(--primary)]/10 flex items-center justify-center text-[var(--primary)] border border-[var(--primary)]/20 shadow-inner">
                  <FontAwesomeIcon icon={faUser} className="text-lg" />
                </div>
                <div>
                  <h3 className="text-lg font-black text-white tracking-tight">
                    Personal Information
                  </h3>
                  <p className="text-[10px] text-[var(--muted)] font-bold uppercase tracking-widest">
                    Update your basic details
                  </p>
                </div>
              </div>

              <form onSubmit={handleUpdateProfile} className="p-8 space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-3 group">
                    <label className="text-[10px] font-black text-white/40 uppercase tracking-widest ml-1 group-focus-within:text-[var(--primary)] transition-colors">
                      Username
                    </label>
                    <div className="relative">
                      <FontAwesomeIcon
                        icon={faUser}
                        className="absolute left-4 top-1/2 -translate-y-1/2 text-white/5 group-focus-within:text-[var(--primary)]/50 transition-colors"
                      />
                      <input
                        type="text"
                        name="username"
                        value={formData.username}
                        onChange={handleChange}
                        className="input-glass pl-12"
                        required
                      />
                    </div>
                  </div>
                  <div className="space-y-3 group">
                    <label className="text-[10px] font-black text-white/40 uppercase tracking-widest ml-1 group-focus-within:text-[var(--primary)] transition-colors">
                      Contact Number
                    </label>
                    <div className="relative">
                      <FontAwesomeIcon
                        icon={faPhone}
                        className="absolute left-4 top-1/2 -translate-y-1/2 text-white/5 group-focus-within:text-[var(--primary)]/50 transition-colors"
                      />
                      <input
                        type="text"
                        name="contactNumber"
                        value={formData.contactNumber}
                        onChange={handleChange}
                        className="input-glass pl-12"
                        placeholder="+91..."
                      />
                    </div>
                  </div>
                  <div className="col-span-1 md:col-span-2 space-y-3 group">
                    <label className="text-[10px] font-black text-white/40 uppercase tracking-widest ml-1 group-focus-within:text-[var(--primary)] transition-colors">
                      Email Address
                    </label>
                    <div className="relative">
                      <FontAwesomeIcon
                        icon={faEnvelope}
                        className="absolute left-4 top-1/2 -translate-y-1/2 text-white/5 group-focus-within:text-[var(--primary)]/50 transition-colors"
                      />
                      <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        className="input-glass pl-12"
                        required
                      />
                    </div>
                  </div>
                </div>

                <div className="pt-8 flex justify-end border-t border-white/5">
                  <button
                    type="submit"
                    disabled={loading}
                    className="btn btn-primary px-12 h-14 font-black uppercase tracking-widest text-[10px] shadow-2xl shadow-[var(--primary)]/30 hover:shadow-[var(--primary)]/50 hover:-translate-y-1 active:translate-y-0 transition-all flex items-center gap-3"
                  >
                    {loading ? (
                      <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                    ) : (
                      <>
                        <FontAwesomeIcon icon={faSave} /> Save Changes
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>

            {/* Security Form */}
            <div className="glass-panel border-rose-500/10 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-64 h-64 bg-rose-500/5 blur-[100px] -mr-32 -mt-32 pointer-events-none" />

              <div className="p-8 border-b border-white/5 flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-rose-500/10 flex items-center justify-center text-rose-500 border border-rose-500/20 shadow-inner">
                  <FontAwesomeIcon icon={faLock} className="text-lg" />
                </div>
                <div>
                  <h3 className="text-lg font-black text-white tracking-tight">
                    Security Settings
                  </h3>
                  <p className="text-[10px] text-[var(--muted)] font-bold uppercase tracking-widest">
                    Update your account password
                  </p>
                </div>
              </div>

              <form onSubmit={handleUpdatePassword} className="p-8 space-y-8">
                <div className="space-y-3 group">
                  <label className="text-[10px] font-black text-white/40 uppercase tracking-widest ml-1 group-focus-within:text-rose-500 transition-colors">
                    Current Password
                  </label>
                  <div className="relative">
                    <FontAwesomeIcon
                      icon={faLock}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-white/5 group-focus-within:text-rose-500/50 transition-colors"
                    />
                    <input
                      type="password"
                      name="currentPassword"
                      value={passwordData.currentPassword}
                      onChange={handlePasswordChange}
                      className="input-glass pl-12"
                      placeholder="••••••••"
                      required
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-3 group">
                    <label className="text-[10px] font-black text-white/40 uppercase tracking-widest ml-1 group-focus-within:text-rose-500 transition-colors">
                      New Password
                    </label>
                    <div className="relative">
                      <FontAwesomeIcon
                        icon={faLock}
                        className="absolute left-4 top-1/2 -translate-y-1/2 text-white/5 group-focus-within:text-rose-500/50 transition-colors"
                      />
                      <input
                        type="password"
                        name="newPassword"
                        value={passwordData.newPassword}
                        onChange={handlePasswordChange}
                        className="input-glass pl-12"
                        placeholder="••••••••"
                        required
                      />
                    </div>
                  </div>
                  <div className="space-y-3 group">
                    <label className="text-[10px] font-black text-white/40 uppercase tracking-widest ml-1 group-focus-within:text-rose-500 transition-colors">
                      Confirm New Password
                    </label>
                    <div className="relative">
                      <FontAwesomeIcon
                        icon={faLock}
                        className="absolute left-4 top-1/2 -translate-y-1/2 text-white/5 group-focus-within:text-rose-500/50 transition-colors"
                      />
                      <input
                        type="password"
                        name="confirmPassword"
                        value={passwordData.confirmPassword}
                        onChange={handlePasswordChange}
                        className="input-glass pl-12"
                        placeholder="••••••••"
                        required
                      />
                    </div>
                  </div>
                </div>

                <div className="pt-8 flex justify-end border-t border-white/5">
                  <button
                    type="submit"
                    disabled={loading}
                    className="btn px-12 h-14 rounded-2xl bg-rose-500/10 text-rose-500 border border-rose-500/20 hover:bg-rose-500 hover:text-white hover:-translate-y-1 active:translate-y-0 transition-all font-black uppercase tracking-widest text-[10px] flex items-center gap-3 shadow-2xl shadow-rose-500/20"
                  >
                    {loading ? (
                      <div className="w-4 h-4 border-2 border-rose-500/20 border-t-rose-500 rounded-full animate-spin" />
                    ) : (
                      <>
                        <FontAwesomeIcon icon={faLock} /> Update Password
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
};

export default TeacherProfile;
