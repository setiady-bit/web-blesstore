const Footer = () => {
  const quickLinks = ["Home", "Collections", "New Arrivals", "Sale", "About Us"];
  const support = ["Contact Us", "Shipping & Returns", "FAQ", "Privacy Policy", "Terms of Service"];
  const socials = [
    { name: "Instagram", icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><rect x="2" y="2" width="20" height="20" rx="5"/><circle cx="12" cy="12" r="5"/><circle cx="17.5" cy="6.5" r="0.8" fill="currentColor" stroke="none"/></svg>
    )},
    { name: "TikTok", icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M9 12a4 4 0 104 4V4a5 5 0 005 5"/></svg>
    )},
    { name: "Facebook", icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M18 2h-3a5 5 0 00-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 011-1h3z"/></svg>
    )},
    { name: "Pinterest", icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><circle cx="12" cy="12" r="10"/><path d="M8 21c0-2 2-7 4-7s1 3 3 3 3-3 2-6-5-4-6-2"/></svg>
    )}
  ];

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=DM+Sans:wght@300;400;500&display=swap');

        .footer {
          background: var(--bles-bg);
          border-top: 1px solid var(--bles-border);
          padding: 0 48px;
          font-family: 'DM Sans', sans-serif;
        }

        /* Newsletter strip */
        .newsletter-strip {
          max-width: 1280px;
          margin: 0 auto;
          padding: 64px 0 48px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 40px;
          border-bottom: 1px solid var(--bles-border);
        }
        .newsletter-text h3 {
          font-family: 'Bebas Neue', sans-serif;
          font-size: 30px;
          letter-spacing: 4px;
          color: var(--bles-text);
          margin: 0 0 8px;
        }
        .newsletter-text p {
          color: var(--bles-text-muted);
          font-size: 13px;
          margin: 0;
          font-weight: 300;
        }
        .newsletter-form {
          display: flex;
          gap: 0;
          flex-shrink: 0;
        }
        .newsletter-form input {
          background: var(--bles-surface-2);
          border: 1px solid var(--bles-border);
          border-right: none;
          padding: 14px 22px;
          color: var(--bles-text);
          font-family: 'DM Sans', sans-serif;
          font-size: 13px;
          width: 280px;
          outline: none;
          transition: border-color 0.3s;
        }
        .newsletter-form input::placeholder { color: var(--bles-text-faint); }
        .newsletter-form input:focus { border-color: var(--bles-accent); }
        .newsletter-form button {
          background: var(--bles-accent);
          border: none;
          padding: 14px 28px;
          color: var(--bles-on-accent);
          font-family: 'DM Sans', sans-serif;
          font-size: 12px;
          font-weight: 500;
          letter-spacing: 2px;
          text-transform: uppercase;
          cursor: pointer;
          transition: background 0.3s;
        }
        .newsletter-form button:hover { background: var(--bles-accent-strong); }

        /* Main footer grid */
        .footer-grid {
          max-width: 1280px;
          margin: 0 auto;
          display: grid;
          grid-template-columns: 1.8fr 1fr 1fr 1fr;
          gap: 48px;
          padding: 56px 0 48px;
        }
        .footer-brand .logo {
          font-family: 'Bebas Neue', sans-serif;
          font-size: 26px;
          letter-spacing: 6px;
          color: var(--bles-text);
          margin: 0 0 18px;
        }
        .footer-brand .logo span {
          display: inline-block;
          width: 30px;
          height: 1px;
          background: var(--bles-accent);
          margin-left: 8px;
          vertical-align: middle;
        }
        .footer-brand p {
          color: var(--bles-text-muted);
          font-size: 13px;
          line-height: 1.8;
          font-weight: 300;
          max-width: 280px;
          margin: 0 0 24px;
        }
        .social-links {
          display: flex;
          gap: 14px;
        }
        .social-links a {
          color: var(--bles-text-muted);
          display: flex;
          align-items: center;
          justify-content: center;
          width: 36px; height: 36px;
          border: 1px solid var(--bles-border);
          border-radius: 50%;
          transition: border-color 0.3s, color 0.3s, transform 0.3s;
          text-decoration: none;
        }
        .social-links a:hover {
          border-color: var(--bles-accent);
          color: var(--bles-accent);
          transform: translateY(-2px);
        }

        .footer-col h4 {
          font-family: 'Bebas Neue', sans-serif;
          font-size: 16px;
          letter-spacing: 3px;
          color: var(--bles-text);
          margin: 0 0 24px;
          position: relative;
          padding-bottom: 14px;
        }
        .footer-col h4::after {
          content: '';
          position: absolute;
          bottom: 0; left: 0;
          width: 24px; height: 1px;
          background: var(--bles-accent);
        }
        .footer-col ul {
          list-style: none;
          margin: 0; padding: 0;
        }
        .footer-col ul li {
          margin-bottom: 12px;
        }
        .footer-col ul a {
          color: var(--bles-text-muted);
          text-decoration: none;
          font-size: 13px;
          font-weight: 300;
          transition: color 0.3s, padding-left 0.3s;
          display: inline-block;
        }
        .footer-col ul a:hover {
          color: var(--bles-accent);
          padding-left: 6px;
        }

        /* Contact info */
        .contact-item {
          display: flex;
          align-items: flex-start;
          gap: 12px;
          margin-bottom: 16px;
        }
        .contact-item svg {
          width: 16px; height: 16px;
          stroke: var(--bles-accent);
          fill: none;
          stroke-width: 1.5;
          flex-shrink: 0;
          margin-top: 2px;
        }
        .contact-item span {
          color: var(--bles-text-muted);
          font-size: 13px;
          font-weight: 300;
          line-height: 1.6;
        }

        /* Bottom bar */
        .footer-bottom {
          max-width: 1280px;
          margin: 0 auto;
          border-top: 1px solid var(--bles-border);
          padding: 24px 0;
          display: flex;
          align-items: center;
          justify-content: space-between;
        }
        .footer-bottom p {
          color: var(--bles-text-faint);
          font-size: 12px;
          margin: 0;
          font-weight: 300;
        }
        .payment-icons {
          display: flex;
          gap: 10px;
          align-items: center;
        }
        .payment-icon {
          background: var(--bles-surface-2);
          border: 1px solid var(--bles-border);
          padding: 6px 12px;
          border-radius: 4px;
          color: var(--bles-text-muted);
          font-size: 11px;
          font-weight: 500;
          letter-spacing: 0.5px;
        }

        @media (max-width: 900px) {
          .footer { padding: 0 24px; }
          .newsletter-strip { flex-direction: column; align-items: flex-start; }
          .newsletter-form { width: 100%; }
          .newsletter-form input { width: 100%; flex: 1; }
          .footer-grid { grid-template-columns: 1fr 1fr; }
        }
        @media (max-width: 560px) {
          .footer-grid { grid-template-columns: 1fr; gap: 36px; }
          .footer-bottom { flex-direction: column; gap: 12px; text-align: center; }
        }
      `}</style>

      <footer className="footer">
        {/* Newsletter */}
        <div className="newsletter-strip">
          <div className="newsletter-text">
            <h3>TETAP TERHUBUNG</h3>
            <p>Dapatkan penawaran eksklusif & koleksi terbaru langsung di inbox Anda.</p>
          </div>
          <div className="newsletter-form">
            <input type="email" placeholder="Masukkan email Anda" />
            <button>Berlangganan</button>
          </div>
        </div>

        {/* Grid */}
        <div className="footer-grid">
          <div className="footer-brand">
            <h3 className="logo">BLESSTORE <span/></h3>
            <p>Menghadirkan koleksi pakaian berkualitas tinggi yang memadukan gaya kontemporer dengan kenyamanan tak tertandingi. Tampil percaya diri setiap hari.</p>
            <div className="social-links">
              {socials.map((s) => (
                <a key={s.name} href="#" aria-label={s.name}>{s.icon}</a>
              ))}
            </div>
          </div>

          <div className="footer-col">
            <h4>Quick Links</h4>
            <ul>
              {quickLinks.map((l) => <li key={l}><a href="#">{l}</a></li>)}
            </ul>
          </div>

          <div className="footer-col">
            <h4>Support</h4>
            <ul>
              {support.map((l) => <li key={l}><a href="#">{l}</a></li>)}
            </ul>
          </div>

          <div className="footer-col">
            <h4>Hubungi Kami</h4>
            <div className="contact-item">
              <svg viewBox="0 0 24 24"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/><circle cx="12" cy="10" r="3"/></svg>
              <span>Jalan Istana Raya<br/>Kalimantan Barat, Pontianak</span>
            </div>
            <div className="contact-item">
              <svg viewBox="0 0 24 24"><path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07 19.5 19.5 0 01-6-6 19.79 19.79 0 01-3.07-8.67A2 2 0 014.11 2h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L8.09 9.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 16.92z"/></svg>
              <span>+62 812 3456 7890</span>
            </div>
            <div className="contact-item">
              <svg viewBox="0 0 24 24"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>
              <span>hello@blesstore.com</span>
            </div>
          </div>
        </div>

        {/* Bottom */}
        <div className="footer-bottom">
          <p>© 2026 BLESSTORE. All rights reserved.</p>
          <div className="payment-icons">
            <span className="payment-icon">Transfer Bank</span>
            <span className="payment-icon">Qris</span>
            <span className="payment-icon">GoPay</span>
            <span className="payment-icon">OVO</span>
            <span className="payment-icon">Dana</span>
          </div>
        </div>
      </footer>
    </>
  );
};

export default Footer;
