import React, { useState } from "react";
import Sidebar from "./Sidebar";
import Topbar from "./Topbar";

const AdminLayout = ({ children }) => {
  const [collapsed, setCollapsed] = useState(() => {
    return localStorage.getItem("sidebarCollapsed") === "true";
  });
  const [mobileOpen, setMobileOpen] = useState(false);

  React.useEffect(() => {
    localStorage.setItem("sidebarCollapsed", collapsed);
  }, [collapsed]);

  return (
    <div className="flex min-h-screen bg-[var(--background)] text-[var(--text-primary)] selection:bg-[var(--primary)] selection:text-white overflow-hidden">
      {/* Sidebar Wrapper */}
      <Sidebar
        collapsed={collapsed}
        setCollapsed={setCollapsed}
        mobileOpen={mobileOpen}
        setMobileOpen={setMobileOpen}
      />

      {/* Main Content Wrapper */}
      <div
        className={`flex-1 flex flex-col min-h-screen transition-all duration-500 ease-[cubic-bezier(0.25,0.1,0.25,1)] relative
        ${collapsed ? "md:pl-24" : "md:pl-72"}
        pl-0
        `}
      >
        <Topbar collapsed={collapsed} />

        <main className="flex-1 p-4 md:p-8 overflow-y-auto overflow-x-hidden relative scroll-smooth">
          <div className="animate-fade-in max-w-7xl mx-auto min-h-full pb-20">
            {children}
          </div>

          {/* Decorative Background Glow for Content Area */}
          <div className="fixed top-0 right-0 -z-10 w-[500px] h-[500px] bg-[var(--primary)]/5 rounded-full blur-[120px] pointer-events-none" />
          <div className="fixed bottom-0 left-24 -z-10 w-[400px] h-[400px] bg-[var(--accent)]/5 rounded-full blur-[100px] pointer-events-none" />
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
