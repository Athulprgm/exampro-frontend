import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { toast } from "react-toastify";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faLock,
  faUser,
  faChevronRight,
  faShieldAlt,
  faBolt,
  faFingerprint,
  faEye,
  faEyeSlash,
} from "@fortawesome/free-solid-svg-icons";

const LoginPage = () => {
  const [formData, setFormData] = useState({ username: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const result = await login(formData);
      if (result.success) {
        toast.success("Login successful");
        if (result.user.role === "superadmin")
          navigate("/super-admin/dashboard");
        else if (result.user.role === "admin") navigate("/admin/dashboard");
        else if (result.user.role === "teacher") navigate("/teacher/dashboard");
        else navigate("/student/dashboard");
      } else {
        toast.error(result.message || "Invalid credentials provided.");
      }
    } catch (err) {
      toast.error(
        err.response?.data?.message ||
          err.message ||
          "Connection error occurred",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center relative overflow-hidden bg-[var(--background)]">
      {/* Background Image with Overlay */}
      <div
        className="absolute inset-0 z-0 bg-cover bg-center bg-no-repeat transition-transform duration-1000 scale-105"
        style={{
          backgroundImage: "url('/image.png')",
        }}
      >
        <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/70 to-black/50 backdrop-blur-[2px]"></div>
      </div>

      {/* Ambient Lighting */}
      <div className="absolute top-[-20%] left-[-10%] w-[60%] h-[60%] bg-[var(--primary)]/20 blur-[150px] rounded-full mix-blend-screen pointer-events-none" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[60%] h-[60%] bg-[var(--accent)]/20 blur-[150px] rounded-full mix-blend-screen pointer-events-none" />

      <div
        className={`relative z-10 w-full max-w-6xl mx-auto p-6 md:p-8 flex flex-col lg:flex-row items-center justify-between gap-12 transition-all duration-1000 transform ${mounted ? "translate-y-0 opacity-100" : "translate-y-12 opacity-0"}`}
      >
        {/* Left Side: Branding & Info */}
        <div className="w-full lg:w-1/2 flex flex-col justify-center text-left space-y-8">
          <div className="inline-block">
            <div className="flex items-center gap-3 px-4 py-2 rounded-full bg-white/5 border border-white/10 backdrop-blur-md w-max shadow-lg shadow-[var(--primary)]/10 animate-fade-in">
              <FontAwesomeIcon
                icon={faShieldAlt}
                className="text-[var(--primary)]"
              />
              <span className="text-xs font-bold tracking-widest text-[var(--text-secondary)] uppercase">
                Secure Exam Environment
              </span>
            </div>
          </div>

          <h1 className="text-5xl lg:text-7xl font-black text-white leading-tight drop-shadow-2xl">
            Exam
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[var(--primary)] to-[var(--secondary)]">
              Seat
            </span>
            Pro
          </h1>

          <p className="text-lg text-gray-300 font-medium max-w-lg leading-relaxed shadow-sm">
            Next-generation examination management system. Orchestrate seating,
            monitor progress, and secure results with unparalleled precision.
          </p>

          <div className="flex items-center gap-6 pt-4 text-sm text-gray-400 font-medium">
            <div className="flex items-center gap-2">
              <FontAwesomeIcon
                icon={faBolt}
                className="text-[var(--warning)]"
              />
              Lightning Fast
            </div>
            <div className="flex items-center gap-2">
              <FontAwesomeIcon
                icon={faFingerprint}
                className="text-[var(--success)]"
              />
              Biometric Grade Auth
            </div>
          </div>
        </div>

        {/* Right Side: Login Form */}
        <div className="w-full lg:w-[450px]">
          <div className="glass-panel relative overflow-hidden p-8 md:p-10 border border-white/10 shadow-2xl rounded-3xl bg-[#12121a]/80 backdrop-blur-2xl">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-[var(--primary)] to-[var(--accent)]"></div>

            <div className="mb-10">
              <h2 className="text-2xl font-bold text-white mb-2">
                Welcome Back
              </h2>
              <p className="text-sm text-gray-400">
                Enter your credentials to access the portal
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Username Input */}
              <div className="space-y-2">
                <label className="text-[11px] font-bold text-gray-400 uppercase tracking-widest ml-1">
                  Email or ID
                </label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-500 group-focus-within:text-[var(--primary)] transition-colors duration-300">
                    <FontAwesomeIcon icon={faUser} />
                  </div>
                  <input
                    type="text"
                    name="username"
                    value={formData.username}
                    onChange={(e) =>
                      setFormData({ ...formData, username: e.target.value })
                    }
                    required
                    placeholder="Enter your Email or ID"
                    className="w-full h-14 bg-black/40 text-white border border-white/10 rounded-xl pl-12 pr-4 text-sm focus:border-[var(--primary)] focus:ring-1 focus:ring-[var(--primary)] focus:bg-black/60 transition-all duration-300 placeholder-gray-500 outline-none"
                  />
                </div>
              </div>

              {/* Password Input */}
              <div className="space-y-2">
                <div className="flex justify-between items-center ml-1">
                  <label className="text-[11px] font-bold text-gray-400 uppercase tracking-widest">
                    Password
                  </label>
                  <Link
                    to="/forgot-password"
                    className="text-[11px] font-bold text-[var(--primary)] hover:text-white transition-colors"
                  >
                    FORGOT?
                  </Link>
                </div>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-500 group-focus-within:text-[var(--primary)] transition-colors duration-300">
                    <FontAwesomeIcon icon={faLock} />
                  </div>
                  <input
                    type={showPassword ? "text" : "password"}
                    name="password"
                    value={formData.password}
                    onChange={(e) =>
                      setFormData({ ...formData, password: e.target.value })
                    }
                    required
                    placeholder="••••••••"
                    className="w-full h-14 bg-black/40 text-white border border-white/10 rounded-xl pl-12 pr-12 text-sm focus:border-[var(--primary)] focus:ring-1 focus:ring-[var(--primary)] focus:bg-black/60 transition-all duration-300 placeholder-gray-500 outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-4 flex items-center text-gray-500 hover:text-white focus:outline-none transition-colors duration-300"
                  >
                    <FontAwesomeIcon icon={showPassword ? faEyeSlash : faEye} />
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full h-14 mt-6 bg-[var(--primary)] hover:bg-[var(--primary-light)] text-white font-bold text-sm tracking-wider uppercase rounded-xl transition-all duration-300 flex items-center justify-center gap-3 disabled:opacity-50 hover:shadow-[0_0_20px_rgba(124,58,237,0.4)] transform hover:-translate-y-1"
              >
                {loading ? (
                  <>
                    <FontAwesomeIcon icon={faLock} className="animate-pulse" />
                    Logging in...
                  </>
                ) : (
                  <>
                    Login
                    <FontAwesomeIcon
                      icon={faChevronRight}
                      className="text-[10px]"
                    />
                  </>
                )}
              </button>
            </form>

            <div className="mt-8 pt-6 border-t border-white/10 text-center">
              <p className="text-sm text-gray-400">
                New Institution?{" "}
                <Link
                  to="/register"
                  className="text-white hover:text-[var(--primary)] font-semibold transition-colors ml-1 border-b border-transparent hover:border-[var(--primary)] pb-0.5"
                >
                  Register Here
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
