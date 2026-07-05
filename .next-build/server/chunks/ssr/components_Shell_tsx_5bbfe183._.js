module.exports=[81177,a=>{"use strict";var b=a.i(87924),c=a.i(50944),d=a.i(72131),e=a.i(38246),f=a.i(88196);let g=()=>{let[a,g]=(0,d.useState)(!1),[h,i]=(0,d.useState)(!1),[j,k]=(0,d.useState)(0),[l,m]=(0,d.useState)(!1),[n,o]=(0,d.useState)(""),[p,q]=(0,d.useState)("dark"),r=(0,c.useRouter)(),s=(0,c.usePathname)(),t=[{label:"home",href:"/"},{label:"products",href:"/products"},{label:"about",href:"/about"},{label:"contact",href:"/contact"}];(0,d.useEffect)(()=>{let a=()=>g(window.scrollY>30);return window.addEventListener("scroll",a),()=>window.removeEventListener("scroll",a)},[]),(0,d.useEffect)(()=>{let a=async()=>{try{let a=await fetch("/api/auth/me",{cache:"no-store"});if(!a.ok){m(!1),o("");return}let b=await a.json();if(!b.ok||!b.user){m(!1),o("");return}m(!0),o(b.user.name||b.user.email?.split("@")[0]||"User")}catch{m(!1),o("")}},b=async()=>{k(await (0,f.cartCount)())},c=()=>{a(),b()};a(),(()=>{let a=document.documentElement,b=localStorage.getItem("theme");if("light"===b||"dark"===b){a.setAttribute("data-theme",b),q(b);return}let c=window.matchMedia("(prefers-color-scheme: light)").matches?"light":"dark";a.setAttribute("data-theme",c),q(c)})(),b(),window.addEventListener("authchange",c),window.addEventListener("storage",c);let d=()=>{b()};return window.addEventListener("cartchange",d),()=>{window.removeEventListener("authchange",c),window.removeEventListener("storage",c),window.removeEventListener("cartchange",d)}},[]);let u=a=>"/"===a?"/"===s:s===a||s.startsWith(`${a}/`),v=()=>{let a="dark"===p?"light":"dark";document.documentElement.setAttribute("data-theme",a),localStorage.setItem("theme",a),q(a)},w=async()=>{try{await fetch("/api/auth/logout",{method:"POST"})}catch{}m(!1),o(""),i(!1),window.dispatchEvent(new Event("authchange")),r.push("/login")};return(0,b.jsxs)(b.Fragment,{children:[(0,b.jsx)("style",{children:`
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
        :root[data-theme="light"] .navbar.scrolled {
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
          gap: 8px;
          font-family: 'DM Sans', sans-serif;
          font-size: 11px;
          letter-spacing: 1px;
          text-transform: uppercase;
          padding: 8px 12px;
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
      `}),(0,b.jsx)("nav",{className:`navbar ${a?"scrolled":""}`,children:(0,b.jsxs)("div",{className:"navbar-inner",children:[(0,b.jsx)(e.default,{href:"/",className:"logo",children:"BLESSTORE"}),(0,b.jsx)("ul",{className:"nav-links",children:t.map(a=>(0,b.jsx)("li",{children:(0,b.jsx)(e.default,{href:a.href,className:`nav-link ${u(a.href)?"active":""}`,children:a.label})},a.label))}),(0,b.jsxs)("div",{className:"nav-actions",children:[(0,b.jsx)("button",{className:"theme-btn",onClick:v,"aria-label":"Toggle theme",children:"dark"===p?"Light":"Dark"}),l?(0,b.jsxs)(b.Fragment,{children:[(0,b.jsx)("span",{className:"user-chip",children:n}),(0,b.jsx)("button",{onClick:w,className:"auth-link logout",children:"Logout"})]}):(0,b.jsxs)(b.Fragment,{children:[(0,b.jsx)(e.default,{href:"/login",className:"auth-link",children:"Login"}),(0,b.jsx)(e.default,{href:"/register",className:"auth-link register",children:"Register"})]}),(0,b.jsxs)(e.default,{href:"/cart",className:"icon-btn","aria-label":"Cart",children:[(0,b.jsxs)("svg",{viewBox:"0 0 24 24",children:[(0,b.jsx)("path",{d:"M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"}),(0,b.jsx)("line",{x1:"3",y1:"6",x2:"21",y2:"6"}),(0,b.jsx)("path",{d:"M16 10a4 4 0 01-8 0"})]}),(0,b.jsx)("span",{className:"cart-badge",children:j})]})]}),(0,b.jsxs)("button",{className:`hamburger ${h?"open":""}`,onClick:()=>i(a=>!a),"aria-label":"Toggle menu",children:[(0,b.jsx)("span",{}),(0,b.jsx)("span",{}),(0,b.jsx)("span",{})]})]})}),(0,b.jsxs)("div",{className:`mobile-menu ${h?"open":""}`,children:[t.map(a=>(0,b.jsx)(e.default,{href:a.href,onClick:()=>i(!1),className:`mobile-link ${u(a.href)?"active":""}`,children:a.label},a.label)),(0,b.jsx)("button",{className:"mobile-link",onClick:v,children:"dark"===p?"Switch to Light":"Switch to Dark"}),(0,b.jsxs)(e.default,{href:"/cart",onClick:()=>i(!1),className:"mobile-link",children:["Cart (",j,")"]}),l?(0,b.jsxs)(b.Fragment,{children:[(0,b.jsxs)("div",{className:"mobile-user",children:["Login as: ",n]}),(0,b.jsx)("button",{onClick:w,className:"mobile-action",children:"Logout"})]}):(0,b.jsxs)(b.Fragment,{children:[(0,b.jsx)(e.default,{href:"/login",onClick:()=>i(!1),className:"mobile-link",children:"Login"}),(0,b.jsx)(e.default,{href:"/register",onClick:()=>i(!1),className:"mobile-link",children:"Register"})]})]})]})},h=()=>{let a=[{name:"Instagram",icon:(0,b.jsxs)("svg",{width:"18",height:"18",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.5",children:[(0,b.jsx)("rect",{x:"2",y:"2",width:"20",height:"20",rx:"5"}),(0,b.jsx)("circle",{cx:"12",cy:"12",r:"5"}),(0,b.jsx)("circle",{cx:"17.5",cy:"6.5",r:"0.8",fill:"currentColor",stroke:"none"})]})},{name:"TikTok",icon:(0,b.jsx)("svg",{width:"18",height:"18",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.5",children:(0,b.jsx)("path",{d:"M9 12a4 4 0 104 4V4a5 5 0 005 5"})})},{name:"Facebook",icon:(0,b.jsx)("svg",{width:"18",height:"18",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.5",children:(0,b.jsx)("path",{d:"M18 2h-3a5 5 0 00-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 011-1h3z"})})},{name:"Pinterest",icon:(0,b.jsxs)("svg",{width:"18",height:"18",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.5",children:[(0,b.jsx)("circle",{cx:"12",cy:"12",r:"10"}),(0,b.jsx)("path",{d:"M8 21c0-2 2-7 4-7s1 3 3 3 3-3 2-6-5-4-6-2"})]})}];return(0,b.jsxs)(b.Fragment,{children:[(0,b.jsx)("style",{children:`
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
      `}),(0,b.jsxs)("footer",{className:"footer",children:[(0,b.jsxs)("div",{className:"newsletter-strip",children:[(0,b.jsxs)("div",{className:"newsletter-text",children:[(0,b.jsx)("h3",{children:"TETAP TERHUBUNG"}),(0,b.jsx)("p",{children:"Dapatkan penawaran eksklusif & koleksi terbaru langsung di inbox Anda."})]}),(0,b.jsxs)("div",{className:"newsletter-form",children:[(0,b.jsx)("input",{type:"email",placeholder:"Masukkan email Anda"}),(0,b.jsx)("button",{children:"Berlangganan"})]})]}),(0,b.jsxs)("div",{className:"footer-grid",children:[(0,b.jsxs)("div",{className:"footer-brand",children:[(0,b.jsxs)("h3",{className:"logo",children:["BLESSTORE ",(0,b.jsx)("span",{})]}),(0,b.jsx)("p",{children:"Menghadirkan koleksi pakaian berkualitas tinggi yang memadukan gaya kontemporer dengan kenyamanan tak tertandingi. Tampil percaya diri setiap hari."}),(0,b.jsx)("div",{className:"social-links",children:a.map(a=>(0,b.jsx)("a",{href:"#","aria-label":a.name,children:a.icon},a.name))})]}),(0,b.jsxs)("div",{className:"footer-col",children:[(0,b.jsx)("h4",{children:"Quick Links"}),(0,b.jsx)("ul",{children:["Home","Collections","New Arrivals","Sale","About Us"].map(a=>(0,b.jsx)("li",{children:(0,b.jsx)("a",{href:"#",children:a})},a))})]}),(0,b.jsxs)("div",{className:"footer-col",children:[(0,b.jsx)("h4",{children:"Support"}),(0,b.jsx)("ul",{children:["Contact Us","Shipping & Returns","FAQ","Privacy Policy","Terms of Service"].map(a=>(0,b.jsx)("li",{children:(0,b.jsx)("a",{href:"#",children:a})},a))})]}),(0,b.jsxs)("div",{className:"footer-col",children:[(0,b.jsx)("h4",{children:"Hubungi Kami"}),(0,b.jsxs)("div",{className:"contact-item",children:[(0,b.jsxs)("svg",{viewBox:"0 0 24 24",children:[(0,b.jsx)("path",{d:"M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"}),(0,b.jsx)("circle",{cx:"12",cy:"10",r:"3"})]}),(0,b.jsxs)("span",{children:["Jalan Sudirman No. 12",(0,b.jsx)("br",{}),"Jakarta Selatan, DKI Jakarta"]})]}),(0,b.jsxs)("div",{className:"contact-item",children:[(0,b.jsx)("svg",{viewBox:"0 0 24 24",children:(0,b.jsx)("path",{d:"M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07 19.5 19.5 0 01-6-6 19.79 19.79 0 01-3.07-8.67A2 2 0 014.11 2h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L8.09 9.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 16.92z"})}),(0,b.jsx)("span",{children:"+62 812 3456 7890"})]}),(0,b.jsxs)("div",{className:"contact-item",children:[(0,b.jsxs)("svg",{viewBox:"0 0 24 24",children:[(0,b.jsx)("path",{d:"M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"}),(0,b.jsx)("polyline",{points:"22,6 12,13 2,6"})]}),(0,b.jsx)("span",{children:"hello@blesstore.com"})]})]})]}),(0,b.jsxs)("div",{className:"footer-bottom",children:[(0,b.jsx)("p",{children:"© 2026 BLESSTORE. All rights reserved."}),(0,b.jsxs)("div",{className:"payment-icons",children:[(0,b.jsx)("span",{className:"payment-icon",children:"VISA"}),(0,b.jsx)("span",{className:"payment-icon",children:"MASTERCARD"}),(0,b.jsx)("span",{className:"payment-icon",children:"GoPay"}),(0,b.jsx)("span",{className:"payment-icon",children:"OVO"}),(0,b.jsx)("span",{className:"payment-icon",children:"Dana"})]})]})]})]})};function i({children:a}){return(0,c.usePathname)().startsWith("/admin")?(0,b.jsx)(b.Fragment,{children:a}):(0,b.jsxs)(b.Fragment,{children:[(0,b.jsx)(g,{}),a,(0,b.jsx)(h,{})]})}a.s(["default",()=>i],81177)}];

//# sourceMappingURL=components_Shell_tsx_5bbfe183._.js.map