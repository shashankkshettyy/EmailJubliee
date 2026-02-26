// src/App.tsx
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import Navbar from "./components/Navbar";
import EmailTemplateList from "./pages/EmailTemplates/EmailTemplateList";
import EmailTemplateCreate from "./pages/EmailTemplates/EmailTemplateCreate";
import EmailTemplateEdit from "./pages/EmailTemplates/EmailTemplateEdit";

export default function App() {
  return (
    <BrowserRouter>
      <Toaster position="top-right" />
      <Navbar />
      <div style={{ padding: "32px", maxWidth: "1100px", margin: "0 auto" }}>
        <Routes>
          <Route path="/"         element={<EmailTemplateList />} />
          <Route path="/create"   element={<EmailTemplateCreate />} />
          <Route path="/edit/:id" element={<EmailTemplateEdit />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}