// src/pages/EmailTemplate/EmailTemplateList.tsx
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { getAllTemplates, deleteTemplate } from "../../api/emailTemplateApi";
import type { EmailTemplateDto } from "../../types/emailTemplate";

export default function EmailTemplateList() {
  const [templates, setTemplates] = useState<EmailTemplateDto[]>([]);
  const [loading, setLoading]     = useState(true);
  const navigate = useNavigate();

  const fetchTemplates = async () => {
    try {
      const res = await getAllTemplates();
      setTemplates(res.data);
    } catch {
      toast.error("Failed to load templates.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchTemplates(); }, []);

  const handleDelete = async (id: number) => {
    if (!window.confirm("Are you sure you want to delete this template?")) return;
    try {
      await deleteTemplate(id);
      toast.success("Template deleted!");
      fetchTemplates();
    } catch {
      toast.error("Failed to delete template.");
    }
  };

  if (loading) return <p>Loading...</p>;

  return (
    <div>
      <div style={styles.header}>
        <h2 style={styles.title}>Email Templates</h2>
      </div>

      {templates.length === 0 ? (
        <p>No templates found. Create one!</p>
      ) : (
        <table style={styles.table}>
          <thead>
            <tr>
              <th style={styles.th}>Name</th>
              <th style={styles.th}>Type</th>
              <th style={styles.th}>Subject</th>
              <th style={styles.th}>Status</th>
              <th style={styles.th}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {templates.map((t) => (
              <tr key={t.id} style={styles.tr}>
                <td style={styles.td}>{t.name}</td>
                <td style={styles.td}>
                  <span style={{
                    ...styles.badge,
                    backgroundColor:
                      t.templateType === "RewardSelection" ? "#EEF2FF" :
                      t.templateType === "Greeting"        ? "#F0FDF4" : "#FFF7ED",
                    color:
                      t.templateType === "RewardSelection" ? "#4F46E5" :
                      t.templateType === "Greeting"        ? "#16A34A" : "#EA580C",
                  }}>
                    {t.templateType}
                  </span>
                </td>
                <td style={styles.td}>{t.subject}</td>
                <td style={styles.td}>
                  <span style={{
                    ...styles.badge,
                    backgroundColor: t.isActive ? "#F0FDF4" : "#FEF2F2",
                    color: t.isActive ? "#16A34A" : "#DC2626",
                  }}>
                    {t.isActive ? "Active" : "Inactive"}
                  </span>
                </td>
                <td style={styles.td}>
                  <button
                    style={styles.editBtn}
                    onClick={() => navigate(`/edit/${t.id}`)}
                  >
                    Edit
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "24px",
  },
  title: { fontSize: "24px", fontWeight: "bold", color: "#1E1B4B" },
  table: { width: "100%", borderCollapse: "collapse" },
  th: {
    textAlign: "left",
    padding: "12px 16px",
    backgroundColor: "#F5F3FF",
    color: "#4F46E5",
    fontWeight: "600",
    borderBottom: "2px solid #E0E7FF",
  },
  tr: { borderBottom: "1px solid #F3F4F6" },
  td: { padding: "12px 16px", color: "#374151", verticalAlign: "middle" },
  badge: {
    padding: "4px 10px",
    borderRadius: "999px",
    fontSize: "12px",
    fontWeight: "600",
  },
  editBtn: {
    marginRight: "8px",
    padding: "6px 14px",
    backgroundColor: "#4F46E5",
    color: "#fff",
    border: "none",
    borderRadius: "6px",
    cursor: "pointer",
  },
  deleteBtn: {
    padding: "6px 14px",
    backgroundColor: "#DC2626",
    color: "#fff",
    border: "none",
    borderRadius: "6px",
    cursor: "pointer",
  },
};