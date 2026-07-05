"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { cartCount as getCartCount } from "../lib/cart";

const Navbar = () => {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [cartCount, setCartCount] = useState(0);
  const [isLogin, setIsLogin] = useState(false);
  const [userName, setUserName] = useState("");
  const [theme, setTheme] = useState<"dark" | "light">("dark");

  const router = useRouter();
  const pathname = usePathname();
  const isAuthPage = pathname === "/login" || pathname === "/register";

  const navLinks = [
    { label: "home", href: "/" },
    { label: "products", href: "/products" },
    { label: "orders", href: "/orders" },
    { label: "about", href: "/about" },
    { label: "contact", href: "/contact" },
  ];

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 30);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const syncAuth = async () => {
      try {
        const res = await fetch("/api/auth/me", { cache: "no-store" });
        if (!res.ok) {
          setIsLogin(false);
          setUserName("");
          return;
        }
        const data = (await res.json()) as { ok: boolean; user?: { name?: string; email?: string } };
        if (!data.ok || !data.user) {
          setIsLogin(false);
          setUserName("");
          return;
        }
        setIsLogin(true);
        setUserName(data.user.name || data.user.email?.split("@")[0] || "User");
      } catch {
        setIsLogin(false);
        setUserName("");
      }
    };

    const syncTheme = () => {
      const root = document.documentElement;
      const savedTheme = localStorage.getItem("theme");

      if (savedTheme === "light" || savedTheme === "dark") {
        root.setAttribute("data-theme", savedTheme);
        setTheme(savedTheme);
        return;
      }

      const prefersLight = window.matchMedia("(prefers-color-scheme: light)").matches;
      const nextTheme = prefersLight ? "light" : "dark";
      root.setAttribute("data-theme", nextTheme);
      setTheme(nextTheme);
    };

    const syncCart = async () => {
      const count = await getCartCount();
      setCartCount(count);
    };

    const syncFromStorage = () => {
      void syncAuth();
      void syncCart();
    };

    void syncAuth();
    syncTheme();
    void syncCart();

    window.addEventListener("authchange", syncFromStorage);
    window.addEventListener("storage", syncFromStorage);
    const onCartChange = () => {
      void syncCart();
    };
    window.addEventListener("cartchange", onCartChange);

    return () => {
      window.removeEventListener("authchange", syncFromStorage);
      window.removeEventListener("storage", syncFromStorage);
      window.removeEventListener("cartchange", onCartChange);
    };
  }, []);

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const toggleTheme = () => {
    const nextTheme = theme === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", nextTheme);
    localStorage.setItem("theme", nextTheme);
    setTheme(nextTheme);
  };

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } catch {}
    setIsLogin(false);
    setUserName("");
    setMenuOpen(false);
    window.dispatchEvent(new Event("authchange"));
    router.push("/login");
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=DM+Sans:wght@300;400;500;700&display=swap');

        .navbar {
          position: fixed;
          top: 0;
          left: 0;
          width: 100%;
          z-index: 1000;
          transition: background 0.35s ease, box-shadow 0.35s ease, padding 0.35s ease;
          padding: 22px 48px;
        }
        .navbar.scrolled {
          background: rgba(12, 12, 12, 0.86);
          backdrop-filter: blur(10px);
          box-shadow: 0 8px 22px rgba(0, 0, 0, 0.18);
          border-bottom: 1px solid var(--bles-border);
          padding: 14px 48px;
        }
        .navbar.auth-page {
          background: rgba(12, 12, 12, 0.9);
          backdrop-filter: blur(10px);
          border-bottom: 1px solid var(--bles-border);
        }
        :root[data-theme="light"] .navbar.scrolled {
          background: rgba(255, 255, 255, 0.92);
          box-shadow: 0 8px 24px rgba(0, 0, 0, 0.08);
        }
        :root[data-theme="light"] .navbar.auth-page {
          background: rgba(255, 255, 255, 0.92);
          box-shadow: 0 8px 24px rgba(0, 0, 0, 0.08);
        }
        .navbar-inner {
          max-width: 1280px;
          margin: 0 auto;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 28px;
        }
        .logo {
          font-family: 'Bebas Neue', sans-serif;
          font-size: 30px;
          letter-spacing: 6px;
          color: var(--bles-text);
          text-decoration: none;
          position: relative;
          white-space: nowrap;
        }
        .logo::after {
          content: '';
          position: absolute;
          bottom: -4px;
          left: 0;
          width: 100%;
          height: 1px;
          background: linear-gradient(90deg, var(--bles-accent), transparent);
        }
        .nav-links {
          display: flex;
          gap: 32px;
          list-style: none;
          margin: 0;
          padding: 0;
          align-items: center;
          flex: 1;
          justify-content: center;
        }
        .nav-link {
          color: var(--bles-text-muted);
          text-decoration: none;
          font-family: 'DM Sans', sans-serif;
          font-size: 12px;
          font-weight: 500;
          letter-spacing: 2px;
          text-transform: uppercase;
          position: relative;
          padding-bottom: 6px;
          transition: color 0.25s ease;
        }
        .nav-link::after {
          content: '';
          position: absolute;
          bottom: 0;
          left: 50%;
          transform: translateX(-50%);
          width: 0;
          height: 1px;
          background: var(--bles-accent);
          transition: width 0.3s ease;
        }
        .nav-link:hover { color: var(--bles-text); }
        .nav-link:hover::after { width: 100%; }
        .nav-link.active {
          color: var(--bles-text);
        }
        .nav-link.active::after {
          width: 100%;
        }

        .nav-actions {
          display: flex;
          align-items: center;
          gap: 12px;
        }
        .theme-btn,
        .icon-btn {
          border: 1px solid var(--bles-border);
          background: var(--bles-surface-1);
          color: var(--bles-text);
          border-radius: 999px;
          cursor: pointer;
          transition: border-color 0.25s ease, transform 0.2s ease, color 0.25s ease;
        }
        .theme-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          font-family: 'DM Sans', sans-serif;
          font-size: 11px;
          letter-spacing: 1px;
          text-transform: uppercase;
          padding: 8px;
          width: 38px;
          height: 38px;
        }
        .theme-icon {
          width: 18px;
          height: 18px;
          stroke: currentColor;
          fill: none;
          stroke-width: 1.8;
          stroke-linecap: round;
          stroke-linejoin: round;
        }
        .theme-btn:hover,
        .icon-btn:hover {
          border-color: var(--bles-accent);
          color: var(--bles-accent);
          transform: translateY(-1px);
        }
        .icon-btn {
          position: relative;
          padding: 8px;
        }
        .icon-btn svg {
          width: 18px;
          height: 18px;
          stroke: currentColor;
          fill: none;
          stroke-width: 1.5;
        }
        .cart-badge {
          position: absolute;
          top: -5px;
          right: -6px;
          background: var(--bles-accent);
          color: var(--bles-on-accent);
          font-family: 'DM Sans', sans-serif;
          font-size: 10px;
          font-weight: 700;
          width: 17px;
          height: 17px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .user-chip {
          font-family: 'DM Sans', sans-serif;
          font-size: 12px;
          color: var(--bles-text);
          background: var(--bles-surface-2);
          border: 1px solid var(--bles-border);
          border-radius: 999px;
          padding: 8px 12px;
          max-width: 150px;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
        .auth-link {
          font-family: 'DM Sans', sans-serif;
          font-size: 12px;
          letter-spacing: 1px;
          text-transform: uppercase;
          color: var(--bles-text-muted);
          text-decoration: none;
          transition: color 0.25s ease, border-color 0.25s ease, background 0.25s ease;
          border: 1px solid transparent;
          border-radius: 999px;
          padding: 8px 14px;
        }
        .auth-link:hover {
          color: var(--bles-text);
        }
        .auth-link.register {
          border-color: var(--bles-accent);
          color: var(--bles-accent);
        }
        .auth-link.register:hover {
          background: var(--bles-accent);
          color: var(--bles-on-accent);
        }
        .auth-link.logout {
          background: transparent;
          cursor: pointer;
          border-color: rgba(231, 76, 60, 0.35);
          color: var(--bles-danger);
        }
        .auth-link.logout:hover {
          border-color: var(--bles-danger);
        }

        .hamburger {
          display: none;
          border: 1px solid var(--bles-border);
          background: var(--bles-surface-1);
          border-radius: 12px;
          width: 42px;
          height: 42px;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          position: relative;
        }
        .hamburger span {
          position: absolute;
          width: 20px;
          height: 1.5px;
          background: var(--bles-text);
          transition: transform 0.25s ease, opacity 0.25s ease;
        }
        .hamburger span:nth-child(1) { transform: translateY(-6px); }
        .hamburger span:nth-child(2) { transform: translateY(0); }
        .hamburger span:nth-child(3) { transform: translateY(6px); }
        .hamburger.open span:nth-child(1) { transform: translateY(0) rotate(45deg); }
        .hamburger.open span:nth-child(2) { opacity: 0; }
        .hamburger.open span:nth-child(3) { transform: translateY(0) rotate(-45deg); }

        .mobile-menu {
          display: none;
          position: fixed;
          top: 72px;
          left: 16px;
          right: 16px;
          border-radius: 18px;
          background: var(--bles-surface-1);
          border: 1px solid var(--bles-border);
          box-shadow: 0 20px 36px rgba(0, 0, 0, 0.2);
          z-index: 999;
          padding: 18px;
          flex-direction: column;
          gap: 8px;
          opacity: 0;
          transform: translateY(-8px);
          pointer-events: none;
          transition: opacity 0.25s ease, transform 0.25s ease;
        }
        .mobile-menu.open {
          opacity: 1;
          transform: translateY(0);
          pointer-events: all;
        }
        .mobile-link,
        .mobile-action {
          font-family: 'DM Sans', sans-serif;
          font-size: 14px;
          letter-spacing: 1px;
          text-transform: uppercase;
          color: var(--bles-text-muted);
          text-decoration: none;
          border: 1px solid var(--bles-border);
          background: var(--bles-surface-2);
          border-radius: 12px;
          padding: 10px 12px;
          text-align: left;
        }
        .mobile-link.active {
          color: var(--bles-text);
          border-color: var(--bles-accent);
        }
        .mobile-user {
          font-family: 'DM Sans', sans-serif;
          font-size: 13px;
          color: var(--bles-text);
          border: 1px solid var(--bles-border);
          background: var(--bles-surface-2);
          border-radius: 12px;
          padding: 10px 12px;
        }
        .mobile-action {
          cursor: pointer;
          color: var(--bles-danger);
        }

        @media (max-width: 980px) {
          .navbar { padding: 18px 20px; }
          .navbar.scrolled { padding: 12px 20px; }
          .nav-links, .nav-actions { display: none; }
          .hamburger { display: inline-flex; }
          .mobile-menu { display: flex; }
        }
      `}</style>

      <nav className={`navbar ${scrolled ? "scrolled" : ""} ${isAuthPage ? "auth-page" : ""}`}>
        <div className="navbar-inner">
          <Link href="/" className="logo">BLESSTORE</Link>

          <ul className="nav-links">
            {navLinks.map((link) => (
              <li key={link.label}>
                <Link href={link.href} className={`nav-link ${isActive(link.href) ? "active" : ""}`}>
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>

          <div className="nav-actions">
            <button className="theme-btn" onClick={toggleTheme} aria-label={theme === "dark" ? "Aktifkan light mode" : "Aktifkan dark mode"} title={theme === "dark" ? "Light mode" : "Dark mode"}>
              {theme === "dark" ? (
                <svg className="theme-icon" viewBox="0 0 24 24" aria-hidden="true">
                  <circle cx="12" cy="12" r="4" />
                  <path d="M12 2v2.5M12 19.5V22M4.93 4.93l1.77 1.77M17.3 17.3l1.77 1.77M2 12h2.5M19.5 12H22M4.93 19.07l1.77-1.77M17.3 6.7l1.77-1.77" />
                </svg>
              ) : (
                <svg className="theme-icon" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M21 12.8A9 9 0 1 1 11.2 3 7 7 0 0 0 21 12.8z" />
                </svg>
              )}
            </button>

            {!isLogin ? (
              <>
                <Link href="/login" className="auth-link">Login</Link>
                <Link href="/register" className="auth-link register">Register</Link>
              </>
            ) : (
              <>
                <span className="user-chip">{userName}</span>
                <button onClick={handleLogout} className="auth-link logout">Logout</button>
              </>
            )}

            <Link href="/cart" className="icon-btn" aria-label="Cart">
              <svg viewBox="0 0 24 24">
                <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z" />
                <line x1="3" y1="6" x2="21" y2="6" />
                <path d="M16 10a4 4 0 01-8 0" />
              </svg>
              <span className="cart-badge">{cartCount}</span>
            </Link>
          </div>

          <button
            className={`hamburger ${menuOpen ? "open" : ""}`}
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label="Toggle menu"
          >
            <span />
            <span />
            <span />
          </button>
        </div>
      </nav>

      <div className={`mobile-menu ${menuOpen ? "open" : ""}`}>
        {navLinks.map((link) => (
          <Link
            key={link.label}
            href={link.href}
            onClick={() => setMenuOpen(false)}
            className={`mobile-link ${isActive(link.href) ? "active" : ""}`}
          >
            {link.label}
          </Link>
        ))}

        <button className="mobile-link" onClick={toggleTheme}>
          {theme === "dark" ? "Mode Terang" : "Mode Gelap"}
        </button>
        <Link href="/cart" onClick={() => setMenuOpen(false)} className="mobile-link">
          Cart ({cartCount})
        </Link>

        {!isLogin ? (
          <>
            <Link href="/login" onClick={() => setMenuOpen(false)} className="mobile-link">Login</Link>
            <Link href="/register" onClick={() => setMenuOpen(false)} className="mobile-link">Register</Link>
          </>
        ) : (
          <>
            <div className="mobile-user">Login as: {userName}</div>
            <button onClick={handleLogout} className="mobile-action">Logout</button>
          </>
        )}
      </div>
    </>
  );
};

export default Navbar;
