/* eslint-disable react/prop-types */
import { Link, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faThLarge,
  faBuilding,
  faUserGraduate,
  faChalkboardTeacher,
  faDoorOpen,
  faCalendarAlt,
  faChair,
  faMapMarkedAlt,
  faClipboardList,
  faShieldAlt,
  faCog,
  faSignOutAlt,
  faBars,
  faBolt,
  faTimes,
  faUniversity,
  faCheckCircle,
  faUser,
  faMap,
} from "@fortawesome/free-solid-svg-icons";
import { useAuth } from "../context/AuthContext";

const Sidebar = ({ mobileOpen, setMobileOpen, collapsed, setCollapsed }) => {
  const location = useLocation();
  const { user, logout } = useAuth();
  const role = user?.role || "";

  const widthClass = collapsed ? "w-24 md:w-24" : "w-72 md:w-72";

  const adminItems = [
    { path: "/admin/dashboard", label: "Dashboard", icon: faThLarge },
    { path: "/admin/departments", label: "Departments", icon: faBuilding },
    { path: "/admin/students", label: "Students", icon: faUserGraduate },
    { path: "/admin/teachers", label: "Teachers", icon: faChalkboardTeacher },
    { path: "/admin/rooms", label: "Rooms", icon: faDoorOpen },
    { path: "/admin/exams", label: "Exams", icon: faCalendarAlt },
    {
      path: "/admin/seat-arrangement",
      label: "Seat Arrangement",
      icon: faChair,
    },
    { path: "/admin/map", label: "Map Editor", icon: faMapMarkedAlt },
    {
      path: "/admin/allocations",
      label: "Invigilation",
      icon: faClipboardList,
    },
    { path: "/admin/malpractice", label: "Malpractice", icon: faShieldAlt },
    { path: "/admin/settings", label: "Profile", icon: faUser },
  ];

  const superAdminItems = [
    { path: "/super-admin/dashboard", label: "Dashboard", icon: faThLarge },
    { path: "/super-admin/colleges", label: "Colleges", icon: faUniversity },
    { path: "/super-admin/profile", label: "Profile", icon: faUser },
  ];

  const teacherItems = [
    { path: "/teacher/dashboard", label: "Dashboard", icon: faThLarge },
    { path: "/teacher/students", label: "Students", icon: faUserGraduate },
    {
      path: "/teacher/verification",
      label: "Verification",
      icon: faCheckCircle,
    },
    { path: "/teacher/malpractice", label: "Malpractice", icon: faShieldAlt },
    { path: "/teacher/profile", label: "Profile", icon: faUser },
  ];

  const studentItems = [
    { path: "/student/dashboard", label: "Dashboard", icon: faThLarge },
    { path: "/student/exams", label: "My Exams", icon: faCalendarAlt },
    { path: "/student/seat", label: "Seat Info", icon: faChair },
    { path: "/student/navigation", label: "Navigation", icon: faMap },
    { path: "/student/profile", label: "Profile", icon: faUser },
  ];

  let menuItems = [];
  switch (role) {
    case "superadmin":
      menuItems = superAdminItems;
      break;
    case "admin":
      menuItems = adminItems;
      break;
    case "teacher":
      menuItems = teacherItems;
      break;
    case "student":
      menuItems = studentItems;
      break;
    default:
      menuItems = [];
  }

  return (
    <>
      {/* Mobile Toggle */}
      <button
        className={`md:hidden fixed top-4 left-4 z-50 p-3 bg-[var(--surface)] text-[var(--text-primary)] shadow-[var(--shadow-soft)] rounded-lg border border-[var(--border)] ${
          !mobileOpen ? "opacity-100" : "opacity-0 pointer-events-none"
        }`}
        onClick={() => setMobileOpen(true)}
      >
        <FontAwesomeIcon icon={faBars} />
      </button>

      {/* Backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/60 z-40 md:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed left-0 top-0 h-screen glass-sidebar
        transition-all duration-500 z-50 flex flex-col
        ${mobileOpen ? "translate-x-0" : "-translate-x-full"}
        md:translate-x-0
        ${widthClass}`}
      >
        {/* Header */}
        <div className="h-20 flex items-center justify-between px-4 border-b border-[var(--border)]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[var(--primary)]/10 text-[var(--primary)] flex items-center justify-center border border-[var(--primary)]/20 shadow-[0_0_15px_rgba(59,130,246,0.15)]">
              <FontAwesomeIcon icon={faBolt} />
            </div>

            {!collapsed && (
              <div>
                <span className="font-bold text-xl text-[var(--text-primary)]">
                  Exam<span className="text-[var(--primary)]">Pro</span>
                </span>
              </div>
            )}
          </div>

          {/* Desktop Collapse */}
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="hidden md:flex w-8 h-8 items-center justify-center text-[var(--muted)] hover:text-[var(--text-primary)] transition-colors"
          >
            <FontAwesomeIcon icon={faBars} />
          </button>

          {/* Mobile Close */}
          <button
            onClick={() => setMobileOpen(false)}
            className="md:hidden w-8 h-8 flex items-center justify-center text-[var(--muted)] hover:text-[var(--text-primary)] transition-colors"
          >
            <FontAwesomeIcon icon={faTimes} />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-hidden px-3 py-4 space-y-2">
          {menuItems.map((item) => {
            const isActive = location.pathname.startsWith(item.path);

            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-4 px-3 py-3 rounded-lg transition-all
                ${collapsed ? "justify-center" : ""}
                ${
                  isActive
                    ? "bg-[var(--primary)] text-white shadow-[0_4px_12px_rgba(59,130,246,0.3)]"
                    : "text-[var(--text-muted)] hover:bg-[var(--background-hover)] hover:text-[var(--text-primary)]"
                }`}
              >
                <div className="w-6 flex justify-center">
                  <FontAwesomeIcon icon={item.icon} className="text-lg" />
                </div>
                {!collapsed && (
                  <span className="text-sm font-medium">{item.label}</span>
                )}
              </Link>
            );
          })}
        </nav>

        {/* Footer */}
        <div className="p-4 border-t border-[var(--border)]">
          <button
            onClick={logout}
            className={`w-full flex items-center gap-3 px-3 py-3 rounded-lg text-[var(--error)] hover:bg-[var(--error)]/10 transition-colors
            ${collapsed ? "justify-center" : ""}`}
          >
            <FontAwesomeIcon icon={faSignOutAlt} />
            {!collapsed && <span>Logout</span>}
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
