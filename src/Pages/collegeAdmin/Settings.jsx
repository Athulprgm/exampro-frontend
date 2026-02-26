import { useState } from "react";
import AdminLayout from "../../components/AdminLayout";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faUser,
  faEnvelope,
  faPhone,
  faLock,
  faShieldAlt,
  faSync,
  faFingerprint,
  faUserCog,
  faTerminal,
  faKey,
  faSave,
  faCamera,
} from "@fortawesome/free-solid-svg-icons";
import { useAuth } from "../../context/AuthContext";
import api from "../../config/axios";
import { toast } from "react-toastify";

const Settings = () => {
  const { user, updateUser } = useAuth();
  const [profileLoading, setProfileLoading] = useState(false);
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [photoFile, setPhotoFile] = useState(null);

  const [profileData, setProfileData] = useState({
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

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    setProfileLoading(true);
    try {
      const formData = new FormData();
      formData.append("username", profileData.username);
      formData.append("email", profileData.email);
      formData.append("contactNumber", profileData.contactNumber);
      if (photoFile) {
        formData.append("photo", photoFile);
      }

      const response = await api.put("/auth/update-profile", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });
      updateUser(response.user);
      toast.success("Profile updated successfully.");
      setPhotoFile(null);
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to update profile.");
    } finally {
      setProfileLoading(false);
    }
  };

  const handlePhotoChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setPhotoFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhotoPreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handlePasswordUpdate = async (e) => {
    e.preventDefault();
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      return toast.error("New passwords do not match.");
    }
    setPasswordLoading(true);
    try {
      await api.put("/auth/update-password", {
        currentPassword: passwordData.currentPassword,
        newPassword: passwordData.newPassword,
      });
      toast.success("Password updated successfully.");
      setPasswordData({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to update password.",
      );
    } finally {
      setPasswordLoading(false);
    }
  };

  return (
    <AdminLayout>
      <div className="max-w-5xl mx-auto space-y-12 pb-20 animate-fade-in text-[var(--foreground)]">
        <header className="space-y-2">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[var(--primary)]/10 flex items-center justify-center text-[var(--primary)] border border-[var(--primary)]/20 shadow-inner">
              <FontAwesomeIcon icon={faUserCog} />
            </div>
            <h1 className="text-3xl font-black text-white tracking-tight">
              Account <span className="text-[var(--primary)]">Settings</span>
            </h1>
          </div>
          <p className="text-[var(--muted)] text-sm font-medium ml-1">
            Manage your profile and security settings.
          </p>
        </header>

        <div className="grid grid-cols-1 gap-12">
          {/* Profile Section */}
          <div className="glass-panel p-10 border-[var(--primary)]/10 relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-64 h-64 bg-[var(--primary)]/5 blur-[100px] -mr-32 -mt-32 pointer-events-none" />

            <div className="flex flex-col md:flex-row items-center gap-12 mb-12">
              <div className="relative group/avatar">
                <div className="w-32 h-32 rounded-3xl overflow-hidden border-4 border-[var(--primary)]/20 bg-white/5 shadow-2xl relative">
                  {photoPreview || user?.photo ? (
                    <img
                      src={
                        photoPreview ||
                        (user.photo.startsWith("http")
                          ? user.photo
                          : `/uploads/${user.photo}`)
                      }
                      alt="Profile"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-[var(--primary)]/30">
                      <FontAwesomeIcon icon={faUser} size="3x" />
                    </div>
                  )}
                  <label className="absolute inset-0 bg-black/60 opacity-0 group-hover/avatar:opacity-100 transition-all duration-300 flex items-center justify-center cursor-pointer backdrop-blur-[2px]">
                    <FontAwesomeIcon
                      icon={faCamera}
                      className="text-white text-2xl"
                    />
                    <input
                      type="file"
                      className="hidden"
                      accept="image/*"
                      onChange={handlePhotoChange}
                    />
                  </label>
                </div>
                <div className="absolute -bottom-2 -right-2 w-8 h-8 rounded-xl bg-[var(--primary)] text-white flex items-center justify-center shadow-lg border-2 border-[var(--background)]">
                  <FontAwesomeIcon icon={faCamera} className="text-[10px]" />
                </div>
              </div>

              <div>
                <h3 className="text-xl font-black text-white tracking-tight">
                  {user?.username}
                </h3>
                <p className="text-xs font-bold uppercase tracking-widest text-[var(--primary)] mt-1">
                  College Administrator
                </p>
                <button
                  type="button"
                  onClick={() =>
                    document.querySelector('input[type="file"]').click()
                  }
                  className="mt-4 text-[10px] font-black uppercase tracking-widest text-white/40 hover:text-[var(--primary)] transition-colors"
                >
                  Change Photo
                </button>
              </div>
            </div>

            <form onSubmit={handleProfileUpdate} className="space-y-10">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-white/40 ml-1">
                    Username
                  </label>
                  <div className="relative">
                    <FontAwesomeIcon
                      icon={faUser}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-white/10"
                    />
                    <input
                      type="text"
                      className="input-glass pl-12"
                      value={profileData.username}
                      onChange={(e) =>
                        setProfileData({
                          ...profileData,
                          username: e.target.value,
                        })
                      }
                      required
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-white/40 ml-1">
                    Email Address
                  </label>
                  <div className="relative">
                    <FontAwesomeIcon
                      icon={faEnvelope}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-white/10"
                    />
                    <input
                      type="email"
                      className="input-glass pl-12"
                      value={profileData.email}
                      onChange={(e) =>
                        setProfileData({
                          ...profileData,
                          email: e.target.value,
                        })
                      }
                      required
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-white/40 ml-1">
                    Phone Number
                  </label>
                  <div className="relative">
                    <FontAwesomeIcon
                      icon={faPhone}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-white/10"
                    />
                    <input
                      type="text"
                      className="input-glass pl-12"
                      value={profileData.contactNumber}
                      onChange={(e) =>
                        setProfileData({
                          ...profileData,
                          contactNumber: e.target.value,
                        })
                      }
                    />
                  </div>
                </div>
              </div>
              <div className="flex justify-end pt-4 border-t border-white/5">
                <button
                  type="submit"
                  disabled={profileLoading}
                  className="btn btn-primary px-12 h-14 font-bold uppercase tracking-wider text-xs shadow-2xl shadow-[var(--primary)]/30"
                >
                  <FontAwesomeIcon
                    icon={faSave}
                    className={`mr-3 ${profileLoading ? "animate-spin" : ""}`}
                  />
                  {profileLoading ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>

          {/* Password Section */}
          <div className="glass-panel p-10 border-rose-500/10 relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-64 h-64 bg-rose-500/5 blur-[100px] -mr-32 -mt-32 pointer-events-none" />

            <h2 className="text-xs font-bold uppercase tracking-wider text-rose-500 mb-10 flex items-center gap-3">
              <FontAwesomeIcon icon={faLock} />
              Change Password
            </h2>

            <form onSubmit={handlePasswordUpdate} className="space-y-10">
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-white/40 ml-1">
                  Current Password
                </label>
                <div className="relative">
                  <FontAwesomeIcon
                    icon={faKey}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-white/10"
                  />
                  <input
                    type="password"
                    className="input-glass pl-12"
                    placeholder="Enter current password"
                    value={passwordData.currentPassword}
                    onChange={(e) =>
                      setPasswordData({
                        ...passwordData,
                        currentPassword: e.target.value,
                      })
                    }
                    required
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-white/40 ml-1">
                    New Password
                  </label>
                  <div className="relative">
                    <FontAwesomeIcon
                      icon={faLock}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-white/10"
                    />
                    <input
                      type="password"
                      className="input-glass pl-12"
                      placeholder="Min. 8 characters"
                      value={passwordData.newPassword}
                      onChange={(e) =>
                        setPasswordData({
                          ...passwordData,
                          newPassword: e.target.value,
                        })
                      }
                      required
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-white/40 ml-1">
                    Confirm New Password
                  </label>
                  <div className="relative">
                    <FontAwesomeIcon
                      icon={faLock}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-white/10"
                    />
                    <input
                      type="password"
                      className="input-glass pl-12"
                      placeholder="Re-enter new password"
                      value={passwordData.confirmPassword}
                      onChange={(e) =>
                        setPasswordData({
                          ...passwordData,
                          confirmPassword: e.target.value,
                        })
                      }
                      required
                    />
                  </div>
                </div>
              </div>
              <div className="flex justify-end pt-4 border-t border-white/5">
                <button
                  type="submit"
                  disabled={passwordLoading}
                  className="px-12 h-14 rounded-2xl bg-rose-500/10 text-rose-500 border border-rose-500/20 hover:bg-rose-500/20 transition-all font-bold uppercase tracking-wider text-xs flex items-center justify-center gap-3 shadow-2xl shadow-rose-500/20"
                >
                  <FontAwesomeIcon
                    icon={faShieldAlt}
                    className={passwordLoading ? "animate-pulse" : ""}
                  />
                  {passwordLoading ? "Updating..." : "Update Password"}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
};

export default Settings;
