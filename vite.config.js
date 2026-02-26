import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  esbuild: {
    // Remove console.log and debugger in production to optimize and hide code
    drop: ["console", "debugger"],
  },
  build: {
    // Clean out dist dir before building to remove unwanted files
    emptyOutDir: true,
    // Disable sourcemaps so users cannot see the original code in browser dev tools
    sourcemap: false,
    // Split CSS into smaller files
    cssCodeSplit: true,
    // Optimize chunk sizes to prevent large single files
    chunkSizeWarningLimit: 1000,
    rollupOptions: {
      output: {
        // Output JavaScript files to a separate 'js' folder instead of 'assets'
        entryFileNames: "js/[name]-[hash].js",
        chunkFileNames: "js/[name]-[hash].js",
        // Keep CSS and other files in 'assets'
        assetFileNames: "assets/[name]-[hash].[ext]",
        manualChunks: {
          vendor: ["react", "react-dom", "react-router-dom"],
          icons: [
            "@fortawesome/fontawesome-svg-core",
            "@fortawesome/free-solid-svg-icons",
            "@fortawesome/react-fontawesome",
          ],
          utils: ["axios", "react-toastify"],
        },
      },
    },
  },
  server: {
    proxy: {
      "/api": {
        target: "http://localhost:5000",
        changeOrigin: true,
      },
      "/uploads": {
        target: "http://localhost:5000",
        changeOrigin: true,
      },
    },
  },
});
