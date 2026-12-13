import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// dedupe: pastikan hanya satu salinan React yang dipakai
export default defineConfig({
  plugins: [react()],
  resolve: { dedupe: ["react", "react-dom"] },
});
