import { Sun, Moon, Laptop } from "lucide-react";
import { useTheme } from "../context/ThemeContext";

export default function SideNavThemeSwitcher() {
  const { theme, setTheme } = useTheme();

  return (
    <div className="side-theme-container">
      <div className="side-theme-label">Theme Appearance</div>
      <div className="side-theme-control" role="group" aria-label="Theme mode switcher">
        <button
          type="button"
          className={`theme-pill-btn ${theme === "light" ? "active" : ""}`}
          onClick={() => setTheme("light")}
          aria-pressed={theme === "light"}
          title="Light mode (whitesmoke)"
        >
          <Sun size={14} aria-hidden="true" />
          <span>Light</span>
        </button>
        <button
          type="button"
          className={`theme-pill-btn ${theme === "system" ? "active" : ""}`}
          onClick={() => setTheme("system")}
          aria-pressed={theme === "system"}
          title="System default appearance"
        >
          <Laptop size={14} aria-hidden="true" />
          <span>System Default</span>
        </button>
        <button
          type="button"
          className={`theme-pill-btn ${theme === "dark" ? "active" : ""}`}
          onClick={() => setTheme("dark")}
          aria-pressed={theme === "dark"}
          title="Dark mode (pure black #000)"
        >
          <Moon size={14} aria-hidden="true" />
          <span>Dark</span>
        </button>
      </div>
    </div>
  );
}
