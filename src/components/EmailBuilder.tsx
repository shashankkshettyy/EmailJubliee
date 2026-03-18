import React, { useEffect, useState, useRef } from "react";
import { useEditor, EditorContent, Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { Box, Button, Chip, Tooltip, Snackbar, Alert } from "@mui/material";
import { getAllTemplates, updateTemplate, uploadBackgroundImage, getBackgroundImageUrl } from "../api/emailTemplateApi";
import { generatePreviewHtml } from "../utils/generateEmailHtml";
import type { EmailTemplateDto } from "../types/emailTemplate";

const sampleEmployee = {
  name: "Shashank Shetty",
  years: 5,
  department: "Engineering",
  companyName: "Nestle",
};

const PLACEHOLDERS = [
  { label: "[name]",        description: "Employee Name",    color: "#4f46e5" },
  { label: "[years]",       description: "Years of Service", color: "#0284c7" },
  { label: "[department]",  description: "Department",       color: "#059669" },
  { label: "[companyName]", description: "Company Name",     color: "#d97706" },
];

const ToolbarBtn: React.FC<{
  onClick: () => void;
  title: string;
  active?: boolean;
  children: React.ReactNode;
}> = ({ onClick, title, active, children }) => (
  <Tooltip title={title} arrow>
    <button
      onMouseDown={(e) => { e.preventDefault(); onClick(); }}
      style={{
        width: 30, height: 30, borderRadius: 6,
        border: `1px solid ${active ? "#4f46e5" : "#e2e8f0"}`,
        background: active ? "#eef2ff" : "#fff",
        color: active ? "#4f46e5" : "#64748b",
        fontSize: 13, cursor: "pointer",
        display: "flex", alignItems: "center", justifyContent: "center",
        fontWeight: 700, transition: "all 0.15s",
        boxShadow: "0 1px 2px rgba(0,0,0,0.05)",
      }}
    >
      {children}
    </button>
  </Tooltip>
);

const EmailTemplateBuilder: React.FC = () => {
  const [subject, setSubject]                   = useState("");
  const [previewHTML, setPreviewHTML]           = useState<string>("");
  const [previewIframeHtml, setPreviewIframeHtml] = useState<string>("");
  const [templates, setTemplates]               = useState<EmailTemplateDto[]>([]);
  const [activeTemplateId, setActiveTemplateId] = useState<number | null>(null);
  const [activeTemplateType, setActiveTemplateType] = useState<string>("");
  const [saving, setSaving]                     = useState(false);
  const [uploadingBg, setUploadingBg]           = useState(false);
  const [bgUrl, setBgUrl]                       = useState<string>("");
  const fileInputRef                            = useRef<HTMLInputElement>(null);
  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: "success" | "error" }>({
    open: false, message: "", severity: "success",
  });

  const editor: Editor | null = useEditor({
    extensions: [StarterKit],
    content: "",
    editorProps: {
      attributes: {
        style: [
          "outline:none", "min-height:240px", "padding:20px 24px",
          "font-family:'Georgia',serif", "font-size:15px",
          "line-height:1.8", "color:#1e293b",
        ].join(";"),
      },
    },
  });

  useEffect(() => {
    getAllTemplates()
      .then((res) => {
        setTemplates(res.data);
        if (res.data.length > 0) loadTemplate(res.data[0]);
      })
      .catch(() => setSnackbar({ open: true, message: "Failed to load templates", severity: "error" }));
  }, []);

  useEffect(() => {
    if (!editor) return;
    const update = () => setPreviewHTML(editor.getHTML());
    update();
    editor.on("update", update);
    return () => { editor.off("update", update); };
  }, [editor]);

  // Refresh preview whenever body, type or bgUrl changes
  useEffect(() => {
    if (!activeTemplateType) return;
    const html = generatePreviewHtml(previewHTML, sampleEmployee, activeTemplateType, bgUrl);
    setPreviewIframeHtml(html);
  }, [previewHTML, activeTemplateType, bgUrl]);

  const loadTemplate = (template: EmailTemplateDto) => {
    setActiveTemplateId(template.id);
    setActiveTemplateType(template.templateType);
    setSubject(template.subject);
    editor?.commands.setContent(template.body);
    setPreviewHTML(template.body);

    // Set bg URL if template has background image
    const url = template.hasBackground
      ? `${getBackgroundImageUrl(template.id)}?t=${Date.now()}` // cache bust
      : "";
    setBgUrl(url);

    const html = generatePreviewHtml(template.body, sampleEmployee, template.templateType, url);
    setPreviewIframeHtml(html);
  };

  const insertPlaceholder = (value: string) => {
    editor?.chain().focus().insertContent(value).run();
  };

  const handleBgUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || activeTemplateId === null) return;
    setUploadingBg(true);
    try {
      await uploadBackgroundImage(activeTemplateId, file);
      const url = `${getBackgroundImageUrl(activeTemplateId)}?t=${Date.now()}`;
      setBgUrl(url);
      setSnackbar({ open: true, message: "Background image uploaded!", severity: "success" });
    } catch {
      setSnackbar({ open: true, message: "Failed to upload background image", severity: "error" });
    } finally {
      setUploadingBg(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const saveTemplate = async () => {
    if (!editor || activeTemplateId === null || saving) return;
    setSaving(true);
    try {
      const activeName = templates.find((t) => t.id === activeTemplateId)?.name ?? "Template";
      await updateTemplate(activeTemplateId, {
        templateType: activeTemplateType,
        name: activeName,
        subject,
        body: editor.getHTML(),
        isActive: true,
        rewardOptions: [],
      });
      setSnackbar({ open: true, message: "Template updated successfully!", severity: "success" });
    } catch {
      setSnackbar({ open: true, message: "Error updating template", severity: "error" });
    } finally {
      setSaving(false);
    }
  };

  if (!editor) return null;

  const isGreeting = activeTemplateType.toLowerCase() === "greeting";

  return (
    <Box sx={{
      height: "calc(100vh - 64px)", overflow: "hidden",
      background: "#f8fafc", fontFamily: "'Inter', 'DM Sans', sans-serif",
      color: "#1e293b", display: "flex", flexDirection: "column",
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=DM+Mono:wght@400;600&family=Playfair+Display:wght@700&display=swap');
        .ProseMirror { outline: none; }
        .ProseMirror p { margin-bottom: 1em; }
        .ProseMirror blockquote { border-left: 3px solid #4f46e5; padding-left: 16px; margin-left: 0; color: #64748b; font-style: italic; }
        ::-webkit-scrollbar { width: 5px; }
        ::-webkit-scrollbar-track { background: #f1f5f9; }
        ::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 3px; }
      `}</style>

      <Box sx={{ display: "flex", flex: 1, overflow: "hidden", minHeight: 0 }}>

        {/* SIDEBAR */}
        <Box sx={{
          width: 220, minWidth: 220, background: "#fff",
          borderRight: "1px solid #e2e8f0", p: 2.5,
          display: "flex", flexDirection: "column", gap: 3, overflowY: "auto",
        }}>
          <Box>
            <Box sx={{ fontSize: 10, fontWeight: 700, color: "#94a3b8", letterSpacing: "0.12em", mb: 1.5, textTransform: "uppercase" }}>
              Templates
            </Box>
            {templates.length === 0 ? (
              <Box sx={{ fontSize: 13, color: "#94a3b8" }}>Loading...</Box>
            ) : (
              templates.map((t) => (
                <Box key={t.id} onClick={() => loadTemplate(t)} sx={{
                  px: 1.5, py: 1.25, borderRadius: "8px", mb: 0.75,
                  border: "1px solid",
                  borderColor: activeTemplateId === t.id ? "#4f46e5" : "#e2e8f0",
                  background: activeTemplateId === t.id ? "#eef2ff" : "#fff",
                  cursor: "pointer", transition: "all 0.15s",
                  "&:hover": { borderColor: "#4f46e5", background: "#f5f3ff" },
                }}>
                  <Box sx={{ fontSize: 13, fontWeight: 600, color: activeTemplateId === t.id ? "#4f46e5" : "#334155" }}>
                    {t.name}
                  </Box>
                  <Box sx={{ fontSize: 11, color: "#94a3b8", mt: 0.25, textTransform: "capitalize" }}>
                    {t.templateType}
                  </Box>
                </Box>
              ))
            )}
          </Box>

          <Box>
            <Box sx={{ fontSize: 10, fontWeight: 700, color: "#94a3b8", letterSpacing: "0.12em", mb: 1.5, textTransform: "uppercase" }}>
              Insert Placeholder
            </Box>
            <Box sx={{ display: "flex", flexDirection: "column", gap: 0.75 }}>
              {PLACEHOLDERS.map((p) => (
                <Tooltip key={p.label} title={p.description} placement="right" arrow>
                  <Chip
                    label={p.label}
                    onClick={() => insertPlaceholder(p.label)}
                    size="small"
                    icon={<span style={{ fontSize: 10, color: p.color, marginLeft: 8 }}>+</span>}
                    sx={{
                      justifyContent: "flex-start",
                      fontFamily: "'DM Mono',monospace",
                      fontSize: 11, fontWeight: 600,
                      color: p.color,
                      background: `${p.color}10`,
                      border: `1px solid ${p.color}30`,
                      borderRadius: "6px", cursor: "pointer",
                      "&:hover": { background: `${p.color}20` },
                      transition: "all 0.15s",
                    }}
                  />
                </Tooltip>
              ))}
            </Box>
            <Box sx={{ fontSize: 11, color: "#94a3b8", mt: 1.5, lineHeight: 1.6 }}>
              Click to insert at cursor
            </Box>
          </Box>
        </Box>

        {/* MAIN PANEL */}
        <Box sx={{ flex: 1, overflow: "hidden", minHeight: 0, display: "flex" }}>

          {/* LEFT — Editor */}
          <Box sx={{
            flex: 1, overflow: "auto", minHeight: 0,
            p: "24px 20px 24px 24px",
            display: "flex", flexDirection: "column", gap: 2,
            borderRight: "1px solid #e2e8f0", background: "#f8fafc",
          }}>
            <Box sx={{ fontSize: 11, fontWeight: 700, color: "#94a3b8", letterSpacing: "0.1em", textTransform: "uppercase" }}>
              ✏️ Editor
            </Box>

            {/* Subject */}
            <Box>
              <Box sx={{ fontSize: 12, fontWeight: 600, color: "#475569", mb: 0.75 }}>Subject Line</Box>
              <input
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Enter email subject..."
                style={{
                  width: "100%", background: "#fff", border: "1px solid #e2e8f0",
                  borderRadius: 8, padding: "10px 14px", fontSize: 14, color: "#1e293b",
                  fontFamily: "'Inter',sans-serif", outline: "none",
                  boxShadow: "0 1px 2px rgba(0,0,0,0.04)",
                }}
                onFocus={(e) => (e.target.style.borderColor = "#4f46e5")}
                onBlur={(e) => (e.target.style.borderColor = "#e2e8f0")}
              />
              <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.5, mt: 0.75 }}>
                {PLACEHOLDERS.filter((p) => subject.includes(p.label)).map((p) => (
                  <Box key={p.label} sx={{
                    fontSize: 10, px: 1, py: "2px", borderRadius: "4px",
                    background: `${p.color}10`, color: p.color,
                    fontFamily: "'DM Mono',monospace", fontWeight: 600,
                  }}>
                    {p.label} ✓
                  </Box>
                ))}
              </Box>
            </Box>

            {/* Background image upload — only for greeting */}
            {isGreeting && (
              <Box>
                <Box sx={{ fontSize: 12, fontWeight: 600, color: "#475569", mb: 0.75 }}>
                  Background Image
                </Box>
                <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    style={{ display: "none" }}
                    onChange={handleBgUpload}
                  />
                  <Button
                    variant="outlined"
                    size="small"
                    disabled={uploadingBg}
                    onClick={() => fileInputRef.current?.click()}
                    sx={{
                      borderColor: "#e2e8f0", color: "#475569", textTransform: "none",
                      fontSize: 12, fontFamily: "'Inter',sans-serif",
                      "&:hover": { borderColor: "#4f46e5", color: "#4f46e5" },
                    }}
                  >
                    {uploadingBg ? "Uploading..." : "📷 Upload Background"}
                  </Button>
                  {bgUrl && (
                    <Box sx={{
                      fontSize: 11, color: "#16a34a", fontWeight: 600,
                      display: "flex", alignItems: "center", gap: 0.5,
                    }}>
                      ✓ Background set
                    </Box>
                  )}
                  {!bgUrl && (
                    <Box sx={{ fontSize: 11, color: "#94a3b8" }}>No background image</Box>
                  )}
                </Box>
              </Box>
            )}

            {/* Toolbar */}
            <Box sx={{
              background: "#fff", border: "1px solid #e2e8f0",
              borderRadius: "8px 8px 0 0", borderBottom: "1px solid #f1f5f9",
              px: 1.5, py: 0.75, display: "flex", gap: 0.5, alignItems: "center",
              boxShadow: "0 1px 2px rgba(0,0,0,0.04)",
            }}>
              <ToolbarBtn onClick={() => editor.chain().focus().toggleBold().run()} title="Bold" active={editor.isActive("bold")}><b>B</b></ToolbarBtn>
              <ToolbarBtn onClick={() => editor.chain().focus().toggleItalic().run()} title="Italic" active={editor.isActive("italic")}><i>I</i></ToolbarBtn>
              <ToolbarBtn onClick={() => editor.chain().focus().toggleStrike().run()} title="Strikethrough" active={editor.isActive("strike")}><s>S</s></ToolbarBtn>
              <Box sx={{ width: "1px", height: 18, background: "#e2e8f0", mx: 0.5 }} />
              {/* <ToolbarBtn onClick={() => editor.chain().focus().toggleBulletList().run()} title="Bullet List" active={editor.isActive("bulletList")}>≡</ToolbarBtn>
              <ToolbarBtn onClick={() => editor.chain().focus().toggleOrderedList().run()} title="Ordered List" active={editor.isActive("orderedList")}>1.</ToolbarBtn>
              <ToolbarBtn onClick={() => editor.chain().focus().toggleBlockquote().run()} title="Blockquote" active={editor.isActive("blockquote")}>❝</ToolbarBtn> */}
              <Box sx={{ width: "1px", height: 18, background: "#e2e8f0", mx: 0.5 }} />
              <ToolbarBtn onClick={() => editor.chain().focus().undo().run()} title="Undo">↩</ToolbarBtn>
              <ToolbarBtn onClick={() => editor.chain().focus().redo().run()} title="Redo">↪</ToolbarBtn>
            </Box>

            {/* Editor */}
            <Box sx={{
              background: "#fff", border: "1px solid #e2e8f0",
              borderTop: "none", borderRadius: "0 0 8px 8px",
              boxShadow: "0 1px 3px rgba(0,0,0,0.05)",
              "& .ProseMirror": {
                minHeight: 240, padding: "20px 24px",
                fontFamily: "Georgia, serif", fontSize: "15px",
                lineHeight: 1.8, color: "#1e293b", outline: "none",
                "& p": { mb: "1em" },
              },
            }}>
              <EditorContent editor={editor} />
            </Box>

            {/* Save */}
            <Box>
              <Button
                onClick={saveTemplate}
                disabled={saving}
                variant="contained" disableElevation
                sx={{
                  px: 3, py: 1.25, background: "#4f46e5", borderRadius: 2,
                  fontWeight: 600, fontSize: 14, fontFamily: "'Inter',sans-serif",
                  textTransform: "none", boxShadow: "0 2px 8px rgba(79,70,229,0.3)",
                  "&:hover": { background: "#4338ca", transform: "translateY(-1px)" },
                  "&:disabled": { background: "#a5b4fc", boxShadow: "none" },
                  transition: "all 0.2s",
                }}
              >
                {saving ? "Saving..." : "Save Template"}
              </Button>
            </Box>
          </Box>

          {/* RIGHT — Preview */}
          <Box sx={{
            flex: 1, display: "flex", flexDirection: "column",
            minHeight: 0, p: "24px 24px 24px 20px", gap: 2,
            background: "#f1f5f9", overflow: "auto",
          }}>
            <Box sx={{ fontSize: 11, fontWeight: 700, color: "#94a3b8", letterSpacing: "0.1em", textTransform: "uppercase" }}>
              👁 Live Preview
            </Box>

            {/* Email card */}
            <Box sx={{
              borderRadius: "12px", overflow: "hidden",
              boxShadow: "0 4px 24px rgba(0,0,0,0.08)",
              width: "100%", display: "flex", flexDirection: "column", flex: 1,
            }}>
              {/* Email meta */}
              <Box sx={{
                px: 3, pt: 2, pb: 1.5, background: "#fff",
                borderBottom: "1px solid #f1f5f9", flexShrink: 0,
              }}>
                <Box sx={{ mb: 0.75, display: "flex", alignItems: "center", gap: 1 }}>
                  <Box sx={{ fontSize: 11, fontWeight: 600, color: "#94a3b8", width: 60 }}>FROM</Box>
                  <Box sx={{ fontSize: 13, color: "#475569" }}>
                    HR Team &lt;hr@{sampleEmployee.companyName.toLowerCase().replace(/\s/g, "")}.com&gt;
                  </Box>
                </Box>
                <Box sx={{ display: "flex", alignItems: "flex-start", gap: 1 }}>
                  <Box sx={{ fontSize: 11, fontWeight: 600, color: "#94a3b8", width: 60, pt: "2px" }}>SUBJECT</Box>
                  <Box sx={{ fontSize: 14, color: "#1e293b", fontWeight: 700, fontFamily: "'Playfair Display',serif", flex: 1 }}>
                    {subject
                      .replace(/\[name\]/g, sampleEmployee.name)
                      .replace(/\[years\]/g, sampleEmployee.years.toString())
                      .replace(/\[department\]/g, sampleEmployee.department)
                      .replace(/\[companyName\]/g, sampleEmployee.companyName)}
                  </Box>
                </Box>
              </Box>

              {/* iframe */}
              <iframe
                srcDoc={previewIframeHtml}
                style={{ width: "100%", flex: 1, minHeight: 0, height: "100%", border: "none", display: "block" }}
                title="Email Preview"
                sandbox="allow-same-origin"
              />
            </Box>
          </Box>
        </Box>
      </Box>

      <Snackbar
        open={snackbar.open} autoHideDuration={3000}
        onClose={() => setSnackbar((s) => ({ ...s, open: false }))}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert severity={snackbar.severity} sx={{ fontFamily: "'Inter',sans-serif" }}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default EmailTemplateBuilder;