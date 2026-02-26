/* eslint-disable react-refresh/only-export-components */
import { lazy } from "react";

const LoginPage = lazy(() => import("./Pages/public/LoginPage"));
const RegisterPage = lazy(() => import("./Pages/public/RegisterPage"));
const ForgotPasswordPage = lazy(
  () => import("./Pages/public/ForgotPasswordPage"),
);

const CollegeAdminDashboard = lazy(
  () => import("./Pages/collegeAdmin/CollegeAdminDashboard"),
);
const DepartmentManagement = lazy(
  () => import("./Pages/collegeAdmin/DepartmentManagement"),
);
const StudentManagement = lazy(
  () => import("./Pages/collegeAdmin/StudentManagement"),
);
const TeacherManagement = lazy(
  () => import("./Pages/collegeAdmin/TeacherManagement"),
);

const RoomManagement = lazy(
  () => import("./Pages/collegeAdmin/RoomManagement"),
);
const ExamManagement = lazy(
  () => import("./Pages/collegeAdmin/ExamManagement"),
);
const SeatArrangement = lazy(
  () => import("./Pages/collegeAdmin/SeatArrangement"),
);
const BuildingMapEditor = lazy(
  () => import("./Pages/collegeAdmin/BuildingMapEditor"),
);
const MalpracticeReview = lazy(
  () => import("./Pages/collegeAdmin/MalpracticeReview"),
);
const Settings = lazy(() => import("./Pages/collegeAdmin/Settings"));
const TeacherAllocation = lazy(
  () => import("./Pages/collegeAdmin/TeacherAllocation"),
);

const CollegeManagement = lazy(
  () => import("./Pages/superAdmin/CollegeManagement"),
);
const SuperAdminProfile = lazy(
  () => import("./Pages/superAdmin/SuperAdminProfile"),
);

const TeacherDashboard = lazy(() => import("./Pages/teacher/TeacherDashboard"));
const TeacherStudentManagement = lazy(
  () => import("./Pages/teacher/StudentList"),
);
const SeatVerification = lazy(() => import("./Pages/teacher/SeatVerification"));
const AddMalpractice = lazy(() => import("./Pages/teacher/AddMalpractice"));
const TeacherProfile = lazy(() => import("./Pages/teacher/TeacherProfile"));

const StudentDashboard = lazy(() => import("./Pages/student/StudentDashboard"));
const SeatView = lazy(() => import("./Pages/student/SeatView"));
const NavigationView = lazy(() => import("./Pages/student/NavigationView"));
const ExamTimetable = lazy(() => import("./Pages/student/ExamTimetable"));
const StudentProfile = lazy(() => import("./Pages/student/StudentProfile"));

export const routes = [
  { path: "/", element: <LoginPage />, public: true },
  { path: "/register", element: <RegisterPage />, public: true },
  { path: "/forgot-password", element: <ForgotPasswordPage />, public: true },

  {
    path: "/admin/dashboard",
    element: <CollegeAdminDashboard />,
    role: "admin",
  },
  {
    path: "/admin/departments",
    element: <DepartmentManagement />,
    role: "admin",
  },
  { path: "/admin/students", element: <StudentManagement />, role: "admin" },
  { path: "/admin/teachers", element: <TeacherManagement />, role: "admin" },

  { path: "/admin/rooms", element: <RoomManagement />, role: "admin" },
  { path: "/admin/exams", element: <ExamManagement />, role: "admin" },
  { path: "/admin/seats/:examId", element: <SeatArrangement />, role: "admin" },
  {
    path: "/admin/seat-arrangement",
    element: <SeatArrangement />,
    role: "admin",
  },
  { path: "/admin/map", element: <BuildingMapEditor />, role: "admin" },
  {
    path: "/admin/allocations",
    element: <TeacherAllocation />,
    role: "admin",
  },
  { path: "/admin/malpractice", element: <MalpracticeReview />, role: "admin" },
  {
    path: "/admin/settings",
    element: <Settings />,
    role: "admin",
  },

  {
    path: "/teacher/dashboard",
    element: <TeacherDashboard />,
    role: "teacher",
  },
  {
    path: "/teacher/students",
    element: <StudentManagement />,
    role: "teacher",
  },
  {
    path: "/teacher/verification",
    element: <SeatVerification />,
    role: "teacher",
  },
  {
    path: "/teacher/malpractice",
    element: <AddMalpractice />,
    role: "teacher",
  },
  {
    path: "/teacher/profile",
    element: <TeacherProfile />,
    role: "teacher",
  },

  {
    path: "/student/dashboard",
    element: <StudentDashboard />,
    role: "student",
  },
  {
    path: "/student/seat",
    element: <SeatView />,
    role: "student",
  },
  {
    path: "/student/navigation",
    element: <NavigationView />,
    role: "student",
  },
  {
    path: "/student/exams",
    element: <ExamTimetable />,
    role: "student",
  },
  {
    path: "/student/profile",
    element: <StudentProfile />,
    role: "student",
  },

  {
    path: "/super-admin/dashboard",
    element: <CollegeManagement />,
    role: "superadmin",
  },
  {
    path: "/super-admin/colleges",
    element: <CollegeManagement />,
    role: "superadmin",
  },
  {
    path: "/super-admin/profile",
    element: <SuperAdminProfile />,
    role: "superadmin",
  },
];
