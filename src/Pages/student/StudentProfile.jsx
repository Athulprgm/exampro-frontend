import { useState } from "react";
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
} from "@fortawesome/free-solid-svg-icons";
import { toast } from "react-toastify";

const StudentProfile = () => {
  const { user, updateUser } = useAuth();
  const [loading, setLoading] = useState(false);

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
      <div className="max-w-4xl mx-auto space-y-8 animate-fade-in">
        <header>
          <h1 className="text-3xl font-bold text-[var(--text-main)]">
            My <span className="text-[var(--primary)]">Profile</span>
          </h1>
          <p className="text-[var(--text-muted)] text-sm font-medium">
            Manage your personal information and security settings.
          </p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Left Column: Profile Card */}
          <div className="md:col-span-1 space-y-6">
            <div className="glass-panel p-6 flex flex-col items-center text-center border-[var(--primary)]/20">
              <div className="relative w-32 h-32 mb-4 group">
                <div className="w-full h-full rounded-full overflow-hidden border-4 border-[var(--primary)]/20 shadow-xl bg-black/20">
                  <img
                    src={
                      formData.photo
                        ? formData.photo.startsWith("http") ||
                          formData.photo.startsWith("data:")
                          ? formData.photo
                          : formData.photo.startsWith("/uploads/")
                            ? formData.photo
                            : `/uploads/${formData.photo}`
                        : `https://ui-avatars.com/api/?name=${user?.username}&background=random`
                    }
                    alt="Profile"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="absolute inset-0 rounded-full bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center cursor-pointer">
                  <FontAwesomeIcon
                    icon={faCamera}
                    className="text-white text-xl"
                  />
                </div>
              </div>
              <h2 className="text-xl font-bold text-[var(--text-main)]">
                {user?.username}
              </h2>
              <p className="text-[var(--primary)] text-xs font-black uppercase tracking-widest mt-1">
                {user?.role}
              </p>

              <div className="w-full mt-6 space-y-3 text-left">
                <div className="p-3 rounded-lg bg-white/5 border border-white/5">
                  <p className="text-[9px] text-[var(--text-muted)] uppercase font-bold mb-1">
                    Register No
                  </p>
                  <p className="text-sm font-mono text-[var(--text-main)]">
                    {user?.registerNumber || "N/A"}
                  </p>
                </div>
                <div className="p-3 rounded-lg bg-white/5 border border-white/5">
                  <p className="text-[9px] text-[var(--text-muted)] uppercase font-bold mb-1">
                    Department
                  </p>
                  <p className="text-sm font-mono text-[var(--text-main)]">
                    {user?.department || "N/A"}
                  </p>
                </div>
                <div className="p-3 rounded-lg bg-white/5 border border-white/5">
                  <p className="text-[9px] text-[var(--text-muted)] uppercase font-bold mb-1">
                    Subject
                  </p>
                  <p className="text-sm font-mono text-[var(--text-main)]">
                    {user?.subject || "N/A"}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Edit Forms */}
          <div className="md:col-span-2 space-y-8">
            {/* General Info Form */}
            {/* General Info Form */}
            <div className="glass-panel overflow-hidden border-[var(--primary)]/10">
              <div className="p-6 border-b border-white/5 bg-[var(--primary)]/5">
                <h3 className="text-lg font-bold text-[var(--text-main)] flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-[var(--primary)]/20 flex items-center justify-center text-[var(--primary)]">
                    <FontAwesomeIcon icon={faUser} />
                  </div>
                  Personal Information
                </h3>
              </div>

              <form onSubmit={handleUpdateProfile} className="p-8 space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-3 group">
                    <label className="text-[10px] font-black text-[var(--text-muted)] uppercase tracking-widest group-focus-within:text-[var(--primary)] transition-colors">
                      Username
                    </label>
                    <input
                      type="text"
                      name="username"
                      value={formData.username}
                      onChange={handleChange}
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm font-bold text-white focus:outline-none focus:border-[var(--primary)] focus:bg-white/10 transition-all placeholder:text-white/20"
                    />
                  </div>
                  <div className="space-y-3 group">
                    <label className="text-[10px] font-black text-[var(--text-muted)] uppercase tracking-widest group-focus-within:text-[var(--primary)] transition-colors">
                      Contact Number
                    </label>
                    <input
                      type="text"
                      name="contactNumber"
                      value={formData.contactNumber}
                      onChange={handleChange}
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm font-bold text-white focus:outline-none focus:border-[var(--primary)] focus:bg-white/10 transition-all placeholder:text-white/20"
                      placeholder="+91..."
                    />
                  </div>
                  <div className="col-span-1 md:col-span-2 space-y-3 group">
                    <label className="text-[10px] font-black text-[var(--text-muted)] uppercase tracking-widest group-focus-within:text-[var(--primary)] transition-colors">
                      Email Address
                    </label>
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm font-bold text-white focus:outline-none focus:border-[var(--primary)] focus:bg-white/10 transition-all placeholder:text-white/20"
                    />
                  </div>
                </div>

                <div className="pt-4 flex justify-end border-t border-white/5">
                  <button
                    type="submit"
                    disabled={loading}
                    className="btn btn-primary px-8 py-3 rounded-xl flex items-center gap-3 text-xs font-black uppercase tracking-widest shadow-lg shadow-[var(--primary)]/20 hover:shadow-[var(--primary)]/40 hover:-translate-y-1 transition-all"
                  >
                    {loading ? (
                      "Saving..."
                    ) : (
                      <>
                        <FontAwesomeIcon icon={faSave} /> Save Changes
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>

            {/* Password Form */}
            <div className="glass-panel overflow-hidden border-rose-500/10">
              <div className="p-6 border-b border-white/5 bg-rose-500/5">
                <h3 className="text-lg font-bold text-[var(--text-main)] flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-rose-500/20 flex items-center justify-center text-rose-500">
                    <FontAwesomeIcon icon={faLock} />
                  </div>
                  Security Settings
                </h3>
              </div>

              <form onSubmit={handleUpdatePassword} className="p-8 space-y-6">
                <div className="space-y-3 group">
                  <label className="text-[10px] font-black text-[var(--text-muted)] uppercase tracking-widest group-focus-within:text-rose-500 transition-colors">
                    Current Password
                  </label>
                  <input
                    type="password"
                    name="currentPassword"
                    value={passwordData.currentPassword}
                    onChange={handlePasswordChange}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm font-bold text-white focus:outline-none focus:border-rose-500 focus:bg-white/10 transition-all placeholder:text-white/20"
                  />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-3 group">
                    <label className="text-[10px] font-black text-[var(--text-muted)] uppercase tracking-widest group-focus-within:text-rose-500 transition-colors">
                      New Password
                    </label>
                    <input
                      type="password"
                      name="newPassword"
                      value={passwordData.newPassword}
                      onChange={handlePasswordChange}
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm font-bold text-white focus:outline-none focus:border-rose-500 focus:bg-white/10 transition-all placeholder:text-white/20"
                    />
                  </div>
                  <div className="space-y-3 group">
                    <label className="text-[10px] font-black text-[var(--text-muted)] uppercase tracking-widest group-focus-within:text-rose-500 transition-colors">
                      Confirm Password
                    </label>
                    <input
                      type="password"
                      name="confirmPassword"
                      value={passwordData.confirmPassword}
                      onChange={handlePasswordChange}
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm font-bold text-white focus:outline-none focus:border-rose-500 focus:bg-white/10 transition-all placeholder:text-white/20"
                    />
                  </div>
                </div>

                <div className="pt-4 flex justify-end border-t border-white/5">
                  <button
                    type="submit"
                    disabled={loading}
                    className="btn px-8 py-3 rounded-xl flex items-center gap-3 text-xs font-black uppercase tracking-widest bg-rose-500/10 text-rose-500 border border-rose-500/20 hover:bg-rose-500 hover:text-white hover:-translate-y-1 transition-all"
                  >
                    {loading ? "Updating..." : "Update Password"}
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

export default StudentProfile;
