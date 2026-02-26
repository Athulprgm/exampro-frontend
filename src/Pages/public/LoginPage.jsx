import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { toast } from "react-toastify";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faLock,
  faUser,
  faChevronRight,
} from "@fortawesome/free-solid-svg-icons";

const LoginPage = () => {
  const [formData, setFormData] = useState({ username: "", password: "" });
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const result = await login(formData);
      if (result.success) {
        toast.success("Logged in successfully!");
        if (result.user.role === "superadmin") {
          navigate("/super-admin/dashboard");
        } else if (result.user.role === "admin") {
          navigate("/admin/dashboard");
        } else if (result.user.role === "teacher") {
          navigate("/teacher/dashboard");
        } else {
          navigate("/student/dashboard");
        }
      } else {
        toast.error(
          result.message || "Login failed. Please check your credentials.",
        );
      }
    } catch (err) {
      toast.error(
        err.response?.data?.message ||
          err.message ||
          "An unexpected error occurred",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-[var(--background)] relative overflow-hidden">
      {/* Premium Background Effects */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-[var(--primary)]/5 blur-[120px] rounded-full animate-pulse" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-[var(--accent)]/5 blur-[120px] rounded-full animate-pulse delay-1000" />
      </div>

      <div className="glass-card w-full max-w-md overflow-hidden relative shadow-2xl z-10 animate-scale-in">
        <div className="p-8 md:p-10 relative z-10">
          <div className="text-center mb-10">
            <div className="mx-auto w-16 h-16 bg-[var(--primary)]/10 rounded-2xl flex items-center justify-center text-[var(--primary)] text-3xl mb-4 border border-[var(--primary)]/20 shadow-lg shadow-[var(--primary)]/10">
              <FontAwesomeIcon icon={faLock} />
            </div>
            <h1 className="text-3xl font-black text-[var(--text-primary)] tracking-tight mb-2 drop-shadow-sm">
              Exam<span className="text-[var(--primary)]">Seat</span>Pro
            </h1>
            <p className="text-[var(--text-secondary)] text-[10px] font-bold tracking-[0.2em] uppercase">
              Secure Portal Login
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <label className="text-xs font-bold text-[var(--muted)] uppercase tracking-wider ml-1">
                Identity ID
              </label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-[var(--muted)] group-focus-within:text-[var(--primary)] transition-colors">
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
                  autoComplete="username"
                  placeholder="Email / Reg No / Teacher ID"
                  className="input-glass pl-11"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-[var(--muted)] uppercase tracking-wider ml-1">
                Access Passphrase
              </label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-[var(--muted)] group-focus-within:text-[var(--primary)] transition-colors">
                  <FontAwesomeIcon icon={faLock} />
                </div>
                <input
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={(e) =>
                    setFormData({ ...formData, password: e.target.value })
                  }
                  required
                  autoComplete="current-password"
                  placeholder="••••••••"
                  className="input-glass pl-11"
                />
              </div>
            </div>

            <div className="flex items-center justify-end">
              <Link
                to="/forgot-password"
                title="Forgot Password"
                className="text-xs font-bold text-[var(--primary)] hover:text-[var(--primary-hover)] transition-colors uppercase tracking-wide"
              >
                Recover Access?
              </Link>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full h-12 btn-primary mt-2 flex items-center justify-center gap-2 group text-xs font-black uppercase tracking-widest shadow-lg shadow-[var(--primary)]/20 rounded-xl"
            >
              {loading ? (
                <>
                  <FontAwesomeIcon icon={faLock} className="animate-pulse" />
                  Authenticating...
                </>
              ) : (
                <>
                  Sign In Portal
                  <FontAwesomeIcon
                    icon={faChevronRight}
                    className="text-[10px] group-hover:translate-x-1 transition-transform"
                  />
                </>
              )}
            </button>

            <div className="pt-6 text-center border-t border-[var(--border)]">
              <p className="text-sm text-[var(--text-secondary)]">
                New Institution?{" "}
                <Link
                  to="/register"
                  className="text-[var(--primary)] hover:text-[var(--text-primary)] font-bold transition-colors ml-1"
                >
                  Register College
                </Link>
              </p>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
