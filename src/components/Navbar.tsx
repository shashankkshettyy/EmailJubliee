// src/components/Navbar.tsx
import { Link } from "react-router-dom";

export default function Navbar() {
  return (
    <nav style={styles.nav}>
      <span style={styles.brand}>📧 Employee Email</span>
      <div style={styles.links}>
        <Link to="/" style={styles.link}>Email Templates</Link>
        <Link to="/create" style={styles.link}>+ New Template</Link>
      </div>
    </nav>
  );
}

const styles: Record<string, React.CSSProperties> = {
  nav: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "16px 32px",
    backgroundColor: "#4F46E5",
    color: "#fff",
  },
  brand: {
    fontSize: "20px",
    fontWeight: "bold",
    color: "#fff",
  },
  links: {
    display: "flex",
    gap: "24px",
  },
  link: {
    color: "#fff",
    textDecoration: "none",
    fontSize: "15px",
  },
};