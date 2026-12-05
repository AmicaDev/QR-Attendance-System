import { Link } from "react-router-dom";
import { QrCode } from "lucide-react";

export default function AuthShell({ title, subtitle, children, footer }) {
  return (
    <div className="auth-page">
      <main className="auth-card">
        <div className="brand"><QrCode size={30} aria-hidden="true" /><span>QR Attendance<small className="muted">Kampala University · proposed system</small></span></div>
        <h1>{title}</h1>
        {subtitle && <p className="muted">{subtitle}</p>}
        {children}
        {footer}
        <p className="disclaimer">This is a proposed system, not an officially approved Kampala University system. <Link to="/privacy">Privacy notice</Link></p>
      </main>
    </div>
  );
}
