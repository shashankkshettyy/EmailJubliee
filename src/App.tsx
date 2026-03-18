// src/App.tsx
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import EmailTemplateBuilder from "./components/EmailBuilder";
import Header from "./components/Header";
import Box from "@mui/material/Box";

export default function App() {
  return (
    <BrowserRouter>
      <Toaster position="top-right" />
      <Header />
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          height: "100vh",
          paddingTop: "64px", // ← add this to push content below the fixed header
        }}
      >
        <Box sx={{ flex: 1, overflow: "hidden", minHeight: 0 }}>
          <Routes>
            <Route path="/" element={<EmailTemplateBuilder />} />
          </Routes>
        </Box>
      </Box>
    </BrowserRouter>
  );
}

