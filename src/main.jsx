import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";

// Catatan: jangan impor index.css/App.css bawaan template Vite.
// Gayanya (teks putih, rata tengah, latar gelap) menimpa tampilan aplikasi ini.
createRoot(document.getElementById("root")).render(<App />);
