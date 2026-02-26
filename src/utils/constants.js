export const API_URL = import.meta.env.VITE_API_URL || "/api";

export const ENDPOINTS = {
  AUTH: {
    LOGIN: "/auth/login",
    REGISTER: "/auth/register",
    LOGOUT: "/auth/logout",
    ME: "/auth/me",
  },
  COLLEGES: "/colleges",
  DEPARTMENTS: "/departments",
  SUBJECTS: "/subjects",
  STUDENTS: "/students",
  TEACHERS: "/teachers",
  ROOMS: "/rooms",
  EXAMS: "/exams",
  SEATS: "/seats",
  MALPRACTICE: "/malpractice",
  MAPS: "/maps",
};

export const ROLES = {
  ADMIN: "admin",
  TEACHER: "teacher",
  STUDENT: "student",
};

export const EXAM_STATUS = {
  SCHEDULED: "scheduled",
  ONGOING: "ongoing",
  COMPLETED: "completed",
  CANCELLED: "cancelled",
};

export const TIME_FORMATS = {
  DATE: "YYYY-MM-DD",
  TIME: "HH:mm",
  DATETIME: "YYYY-MM-DD HH:mm:ss",
};
