// src/pages/EmailTemplate/EmailTemplateCreate.tsx
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { createTemplate } from "../../api/emailTemplateApi";
import type { CreateEmailTemplateDto } from "../../types/emailTemplate";

const TEMPLATE_TYPES = ["Simple", "RewardSelection", "Greeting"];

export default function EmailTemplateCreate() {
  const navigate = useNavigate();

  const [form, setForm] = useState<CreateEmailTemplateDto>({
    templateType: "Simple",
    name: "",
    subject: "",
    body: "",
    rewardOptions: [],
  });

  const [submitting, setSubmitting] = useState(false);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: value,
      // Clear reward options if switching away from RewardSelection
      rewardOptions: name === "templateType" && value !== "RewardSelection"
        ? []
        : prev.rewardOptions,
    }));
  };

  const addRewardOption = () => {
    setForm((prev) => ({
      ...prev,
      rewardOptions: [
        ...prev.rewardOptions,
        { label: "", displayOrder: prev.rewardOptions.length + 1 },
      ],
    }));
  };

  const removeRewardOption = (index: number) => {
    setForm((prev) => ({
      ...prev,
      rewardOptions: prev.rewardOptions.filter((_, i) => i !== index),
    }));
  };

  const updateRewardOption = (index: number, value: string) => {
    setForm((prev) => {
      const updated = [...prev.rewardOptions];
      updated[index] = { ...updated[index], label: value };
      return { ...prev, rewardOptions: updated };
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await createTemplate(form);
      toast.success("Template created successfully!");
      navigate("/");
    } catch (err: any) {
      toast.error(err.response?.data?.error ?? "Failed to create template.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={styles.container}>
      <h2 style={styles.title}>Create Email Template</h2>

      <form onSubmit={handleSubmit} style={styles.form}>

        {/* Template Type */}
        <div style={styles.field}>
          <label style={styles.label}>Template Type</label>
          <select name="templateType" value={form.templateType} onChange={handleChange} style={styles.input}>
            {TEMPLATE_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
        </div>

        {/* Name */}
        <div style={styles.field}>
          <label style={styles.label}>Name</label>
          <input
            name="name" value={form.name} onChange={handleChange}
            placeholder="e.g. Welcome Email" required style={styles.input}
          />
        </div>

        {/* Subject */}
        <div style={styles.field}>
          <label style={styles.label}>Subject</label>
          <input
            name="subject" value={form.subject} onChange={handleChange}
            placeholder="e.g. Hi {{FirstName}}, Welcome!" required style={styles.input}
          />
          <small style={styles.hint}>Use {"{{FirstName}}"}, {"{{FullName}}"}, {"{{Department}}"}, {"{{YearsOfExp}}"} as placeholders</small>
        </div>

        {/* Body */}
        <div style={styles.field}>
          <label style={styles.label}>Body (HTML)</label>
          <textarea
            name="body" value={form.body} onChange={handleChange}
            placeholder="<h2>Hi {{FirstName}},</h2><p>Welcome to the team!</p>"
            required rows={8} style={{ ...styles.input, resize: "vertical" }}
          />
        </div>

        {/* Reward Options — only for RewardSelection */}
        {form.templateType === "RewardSelection" && (
          <div style={styles.field}>
            <label style={styles.label}>Reward Options</label>
            {form.rewardOptions.map((opt, i) => (
              <div key={i} style={styles.rewardRow}>
                <input
                  value={opt.label}
                  onChange={(e) => updateRewardOption(i, e.target.value)}
                  placeholder={`e.g. Voucher`}
                  style={{ ...styles.input, marginBottom: 0, flex: 1 }}
                />
                <button
                  type="button"
                  onClick={() => removeRewardOption(i)}
                  style={styles.removeBtn}
                >
                  ✕
                </button>
              </div>
            ))}
            <button type="button" onClick={addRewardOption} style={styles.addBtn}>
              + Add Option
            </button>
          </div>
        )}

        {/* Actions */}
        <div style={styles.actions}>
          <button type="button" onClick={() => navigate("/")} style={styles.cancelBtn}>
            Cancel
          </button>
          <button type="submit" disabled={submitting} style={styles.submitBtn}>
            {submitting ? "Creating..." : "Create Template"}
          </button>
        </div>

      </form>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  container: { maxWidth: "720px", margin: "0 auto" },
  title: { fontSize: "24px", fontWeight: "bold", color: "#1E1B4B", marginBottom: "24px" },
  form: { display: "flex", flexDirection: "column", gap: "20px" },
  field: { display: "flex", flexDirection: "column", gap: "6px" },
  label: { fontWeight: "600", color: "#374151", fontSize: "14px" },
  input: {
    padding: "10px 14px", borderRadius: "8px",
    border: "1px solid #D1D5DB", fontSize: "14px",
    outline: "none", width: "100%", boxSizing: "border-box",
  },
  hint: { color: "#6B7280", fontSize: "12px" },
  rewardRow: { display: "flex", gap: "8px", alignItems: "center", marginBottom: "8px" },
  removeBtn: {
    padding: "8px 12px", backgroundColor: "#FEE2E2",
    color: "#DC2626", border: "none", borderRadius: "6px", cursor: "pointer",
  },
  addBtn: {
    padding: "8px 16px", backgroundColor: "#EEF2FF",
    color: "#4F46E5", border: "none", borderRadius: "6px",
    cursor: "pointer", fontWeight: "600", width: "fit-content",
  },
  actions: { display: "flex", gap: "12px", justifyContent: "flex-end" },
  cancelBtn: {
    padding: "10px 24px", backgroundColor: "#F3F4F6",
    color: "#374151", border: "none", borderRadius: "8px", cursor: "pointer",
  },
  submitBtn: {
    padding: "10px 24px", backgroundColor: "#4F46E5",
    color: "#fff", border: "none", borderRadius: "8px", cursor: "pointer",
  },
};