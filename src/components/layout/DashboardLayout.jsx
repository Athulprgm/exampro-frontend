import React, { useState } from "react";
import { NavLink, Outlet } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faChartPie,
  faUsers,
  faCog,
  faChevronLeft,
  faChevronRight,
  faSearch,
  faBell,
  faMoon,
  faSun,
} from "@fortawesome/free-solid-svg-icons";
import { useTheme } from "../../context/ThemeContext";

const Sidebar = ({ isOpen, toggleSidebar }) => {
  const menuItems = [
    { name: "Overview", icon: faChartPie, path: "/modern/overview" },
    { name: "Analytics", icon: faUsers, path: "/modern/analytics" },
    { name: "Users", icon: faUsers, path: "/modern/users" },
    { name: "Settings", icon: faCog, path: "/modern/settings" },
  ];

  return (
    <aside
      className={`glass-sidebar ${isOpen ? "w-64" : "w-20"} flex flex-col overflow-hidden`}
    >
      <div className="h-20 flex items-center justify-between px-6 border-b border-[var(--glass-border)]">
        <div
          className={`font-black text-2xl tracking-tighter transition-all duration-300 ${isOpen ? "opacity-100" : "opacity-0 w-0"}`}
        >
          <span className="bg-gradient-to-r from-[var(--primary)] to-[var(--accent)] bg-clip-text text-transparent">
            GLASS
          </span>
          <span className="text-[var(--text-main)]">OS</span>
        </div>
        <button
          onClick={toggleSidebar}
          className="p-2 rounded-xl hover:bg-[var(--primary)]/10 text-[var(--text-muted)] hover:text-[var(--primary)] transition-all"
        >
          <FontAwesomeIcon icon={isOpen ? faChevronLeft : faChevronRight} />
        </button>
      </div>

      <nav className="flex-1 py-8 px-3 space-y-3 overflow-y-auto no-scrollbar">
        {menuItems.map((item) => (
          <NavLink
            key={item.name}
            to={item.path}
            className={({ isActive }) => `
              flex items-center gap-4 px-4 py-3.5 rounded-xl transition-all duration-200 group relative
              ${
                isActive
                  ? "bg-[var(--primary)] text-white shadow-lg shadow-indigo-500/30 font-bold"
                  : "text-[var(--text-muted)] hover:bg-[var(--primary)]/10 hover:text-[var(--text-main)]"
              }
            `}
          >
            <FontAwesomeIcon
              icon={item.icon}
              className={`text-xl ${isOpen ? "" : "mx-auto"}`}
            />
            {isOpen && <span className="tracking-wide">{item.name}</span>}
            {!isOpen && (
              <div className="absolute left-20 ml-2 px-3 py-1.5 bg-[var(--text-main)] text-[var(--background)] text-xs font-bold rounded-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50 shadow-xl">
                {item.name}
              </div>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="p-4">
        <div
          className={`glass-panel p-3 flex items-center gap-3 bg-[var(--primary)]/5 border-[var(--primary)]/20 ${isOpen ? "" : "justify-center"} hover:scale-105`}
        >
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-cyan-400 flex-shrink-0 shadow-lg shadow-indigo-500/20"></div>
          {isOpen && (
            <div className="flex-1 overflow-hidden">
              <p className="text-sm font-black truncate text-[var(--text-main)]">
                Alex Rivera
              </p>
              <p className="text-[10px] uppercase font-bold text-[var(--primary)] tracking-widest truncate">
                Administrator
              </p>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
};

const TopNavbar = () => {
  return (
    <header className="glass-navbar">
      <div className="flex items-center gap-4 flex-1">
        <div className="relative max-w-md w-full group">
          <FontAwesomeIcon
            icon={faSearch}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--text-muted)] group-focus-within:text-[var(--primary)] transition-colors"
          />
          <input
            type="text"
            placeholder="Search resources..."
            className="input-glass pl-12 h-10 w-full"
          />
        </div>
      </div>

      <div className="flex items-center gap-4">
        <button className="w-10 h-10 rounded-xl bg-[var(--glass-surface)] border border-[var(--glass-border)] text-[var(--text-muted)] hover:text-[var(--primary)] hover:border-[var(--primary)] transition-all relative flex items-center justify-center">
          <FontAwesomeIcon icon={faBell} />
          <span className="absolute top-2.5 right-2.5 w-2 h-2 bg-rose-500 rounded-full ring-2 ring-[var(--glass-surface)]"></span>
        </button>

        <div className="h-8 w-px bg-[var(--glass-border)] mx-1"></div>

        <button className="btn-glass-primary h-10 px-6 font-bold tracking-wide uppercase text-xs">
          Pro Account
        </button>
      </div>
    </header>
  );
};

const DashboardLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="flex min-h-screen p-4 gap-4">
      <Sidebar
        isOpen={sidebarOpen}
        toggleSidebar={() => setSidebarOpen(!sidebarOpen)}
      />

      <div
        className={`flex-1 flex flex-col transition-all duration-300 ${sidebarOpen ? "pl-68" : "pl-24"}`}
      >
        <TopNavbar />

        <main className="flex-1 py-8 px-4 overflow-y-auto">
          <div className="max-w-7xl mx-auto animate-fade-in">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
