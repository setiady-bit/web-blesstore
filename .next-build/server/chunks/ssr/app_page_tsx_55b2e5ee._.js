module.exports=[60350,a=>{"use strict";var b=a.i(87924),c=a.i(72131),d=a.i(38246),e=a.i(71987),f=a.i(88196);let g=[{id:1,name:"Menswear",count:124,color:"#2a2a2a"},{id:2,name:"Womenswear",count:98,color:"#1e1e1e"},{id:3,name:"Accessories",count:76,color:"#252525"},{id:4,name:"Footwear",count:45,color:"#1a1a1a"}],h=[{id:1,name:"Classic Oversized Hoodie",price:389e3,tag:"Bestseller",badge:"#c9a96e"},{id:2,name:"Slim Fit Chinos",price:549e3,tag:"New",badge:"#fff"},{id:3,name:"Leather Jacket",price:129e4,tag:"Limited",badge:"#c9a96e"},{id:4,name:"Minimal White Tee",price:189e3,tag:null,badge:null},{id:5,name:"jogger Pants",price:429e3,tag:"New",badge:"#fff"},{id:6,name:"Wool Blend Coat",price:189e4,tag:"Premium",badge:"#c9a96e"},{id:7,name:"Canvas Sneakers",price:699e3,tag:null,badge:null},{id:8,name:"Denim Jacket",price:875e3,tag:"Sale",badge:"#e74c3c"}],i=({number:a,suffix:d,label:e})=>{let{val:f,ref:g}=function(a,b=1200){let[d,e]=(0,c.useState)(0),f=(0,c.useRef)(null);return(0,c.useEffect)(()=>{let c=new IntersectionObserver(([d])=>{if(!d.isIntersecting)return;c.disconnect();let f=null,g=c=>{null===f&&(f=c);let d=Math.min((c-f)/b,1);e(Math.round(d*a)),d<1&&requestAnimationFrame(g)};requestAnimationFrame(g)},{threshold:.3});return f.current&&c.observe(f.current),()=>c.disconnect()},[a,b]),{val:d,ref:f}}(a);return(0,b.jsxs)("div",{className:"stat-item",ref:g,children:[(0,b.jsxs)("span",{className:"stat-number",children:[f,d]}),(0,b.jsx)("span",{className:"stat-label",children:e})]})},j=({product:a,onAddCart:f})=>{let[g,h]=(0,c.useState)(!1),i=a.badge??void 0,j="#e74c3c"===a.badge;return(0,b.jsxs)("div",{className:`product-card ${g?"hovered":""}`,onMouseEnter:()=>h(!0),onMouseLeave:()=>h(!1),children:[(0,b.jsxs)("div",{className:"product-img-wrap",children:[a.image?(0,b.jsx)(e.default,{src:a.image,alt:a.name,width:800,height:1e3,className:"product-img-placeholder",unoptimized:!0}):(0,b.jsx)("div",{className:"product-img-placeholder"}),a.tag&&(0,b.jsx)("span",{className:"product-tag",style:{background:j?"#e74c3c":"rgba(10,10,10,0.85)",color:j?"#fff":i},children:a.tag}),(0,b.jsxs)("div",{className:`product-quick-actions ${g?"visible":""}`,children:[(0,b.jsx)("button",{className:"quick-btn",type:"button",onClick:()=>f(a),children:(0,b.jsxs)("svg",{width:"18",height:"18",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.5",children:[(0,b.jsx)("circle",{cx:"9",cy:"21",r:"1"}),(0,b.jsx)("circle",{cx:"20",cy:"21",r:"1"}),(0,b.jsx)("path",{d:"M1 1h4l2.68 13.39a2 2 0 002 1.61h9.72a2 2 0 002-1.61L23 6H6"})]})}),(0,b.jsx)("button",{className:"quick-btn heart-btn",children:(0,b.jsx)("svg",{width:"18",height:"18",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.5",children:(0,b.jsx)("path",{d:"M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z"})})})]})]}),(0,b.jsxs)("div",{className:"product-info",children:[(0,b.jsx)("h4",{className:"product-name",children:a.name}),(0,b.jsx)("p",{className:"product-price",children:"Rp "+a.price.toLocaleString("id-ID")}),(0,b.jsx)(d.default,{href:`/products/${a.id}`,className:"detail-inline-link",children:"Lihat Detail"})]})]})};function k(){let[a,e]=(0,c.useState)(0),[k,l]=(0,c.useState)(null),[m,n]=(0,c.useState)("");(0,c.useEffect)(()=>{let a=setInterval(()=>e(a=>(a+1)%3),5e3);return()=>clearInterval(a)},[]),(0,c.useEffect)(()=>{(async()=>{try{let a=await fetch("/api/products",{cache:"no-store"}),b=await a.json();if(b.ok){let a=b.data.filter(a=>"active"===a.status).map(a=>({id:a.id,name:a.name,price:a.price,discount:a.discount||0,tag:a.discount>0?"Promo":"New",badge:a.discount>0?"#e74c3c":"#fff",image:a.image||void 0}));l(a)}}catch{l(null)}})()},[]);let o=k&&k.length>0?k:h,p=o.filter(a=>a.name.toLowerCase().includes(m.trim().toLowerCase())),q=o.slice(0,4),r=o.filter(a=>(a.discount||0)>0).slice(0,4),s=[{sub:"Koleksi Terbaru 2026",title:"Tampil Beda,",title2:"Tampil Percaya Diri",cta:"Jelajahi Koleksi"},{sub:"Edisi Terbatas",title:"Gaya Yang",title2:"Tak Lekang Waktu",cta:"Lihat Koleksi"},{sub:"Premium Selection",title:"Kualitas Terbaik",title2:"Untuk Anda",cta:"Belanja Sekarang"}],t=a=>{let b=a.discount?Math.max(0,a.price-Math.floor(a.price*a.discount/100)):a.price;(0,f.addToCart)({productId:a.id,name:a.name,price:b,qty:1,image:a.image}).catch(()=>{alert("Silakan login dulu untuk menambah keranjang")})};return(0,b.jsxs)(b.Fragment,{children:[(0,b.jsx)("style",{children:`
        @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=DM+Sans:ital,wght@0,300;0,400;0,500;1,300&display=swap');

        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

        body, #root, #__next { background: var(--bles-bg); }

        .page { font-family: 'DM Sans', sans-serif; background: var(--bles-bg); color: var(--bles-text); overflow-x: hidden; }

        /* ── HERO ── */
        .hero {
          position: relative;
          height: 100vh;
          min-height: 600px;
          display: flex;
          align-items: center;
          overflow: hidden;
        }
        .hero-bg {
          position: absolute;
          inset: 0;
          background: linear-gradient(135deg, var(--bles-surface-1) 0%, var(--bles-bg) 50%, var(--bles-surface-2) 100%);
        }
        /* Decorative shapes */
        .hero-shape {
          position: absolute;
          border-radius: 50%;
          filter: blur(100px);
          opacity: 0.12;
          animation: floatShape 8s ease-in-out infinite alternate;
        }
        .hero-shape-1 { width: 600px; height: 600px; background: var(--bles-accent); top: -150px; right: -100px; animation-delay: 0s; }
        .hero-shape-2 { width: 400px; height: 400px; background: #8b6914; bottom: -100px; left: -80px; animation-delay: -3s; }
        .hero-shape-3 { width: 200px; height: 200px; background: var(--bles-accent); top: 40%; left: 30%; animation-delay: -1.5s; }

        @keyframes floatShape {
          0% { transform: translate(0, 0) scale(1); }
          100% { transform: translate(30px, -40px) scale(1.1); }
        }

        /* Grain overlay */
        .hero-grain {
          position: absolute;
          inset: 0;
          opacity: 0.035;
          background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
          background-size: 256px 256px;
          pointer-events: none;
        }

        .hero-content {
          position: relative;
          z-index: 2;
          max-width: 1280px;
          margin: 0 auto;
          padding: 0 48px;
          width: 100%;
        }
        .hero-sub {
          font-size: 12px;
          letter-spacing: 4px;
          text-transform: uppercase;
          color: var(--bles-accent);
          margin-bottom: 20px;
          opacity: 0;
          animation: fadeUp 0.8s 0.2s forwards;
        }
        .hero-title {
          font-family: 'Bebas Neue', sans-serif;
          font-size: clamp(62px, 10vw, 120px);
          line-height: 0.95;
          color: var(--bles-text);
          letter-spacing: 2px;
        }
        .hero-title .line {
          display: block;
          opacity: 0;
          animation: fadeUp 0.8s forwards;
        }
        .hero-title .line:nth-child(1) { animation-delay: 0.35s; }
        .hero-title .line:nth-child(2) { animation-delay: 0.55s; color: var(--bles-text-faint); }

        .hero-cta {
          margin-top: 48px;
          display: inline-flex;
          align-items: center;
          gap: 12px;
          opacity: 0;
          animation: fadeUp 0.8s 0.8s forwards;
        }
        .hero-cta a {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          background: var(--bles-accent);
          color: var(--bles-on-accent);
          text-decoration: none;
          padding: 16px 36px;
          font-size: 12px;
          font-weight: 500;
          letter-spacing: 2.5px;
          text-transform: uppercase;
          transition: background 0.35s, transform 0.35s, box-shadow 0.35s;
        }
        .hero-cta a:hover {
          background: var(--bles-accent-strong);
          transform: translateY(-2px);
          box-shadow: 0 8px 30px var(--bles-shadow);
        }
        .hero-cta a svg { transition: transform 0.3s; }
        .hero-cta a:hover svg { transform: translateX(4px); }

        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(24px); }
          to { opacity: 1; transform: translateY(0); }
        }

        /* Hero dots */
        .hero-dots {
          position: absolute;
          bottom: 48px;
          left: 50%;
          transform: translateX(-50%);
          z-index: 2;
          display: flex;
          gap: 10px;
        }
        .hero-dot {
          width: 32px; height: 2px;
          background: var(--bles-border);
          cursor: pointer;
          transition: background 0.4s, width 0.4s;
          border: none;
        }
        .hero-dot.active { background: var(--bles-accent); width: 48px; }

        /* ── STATS ── */
        .stats-strip {
          display: flex;
          justify-content: center;
          gap: 80px;
          padding: 56px 48px;
          border-bottom: 1px solid var(--bles-border);
          background: var(--bles-surface-1);
        }
        .stat-item { text-align: center; }
        .stat-number {
          font-family: 'Bebas Neue', sans-serif;
          font-size: 42px;
          letter-spacing: 2px;
          color: var(--bles-text);
          display: block;
        }
        .stat-label {
          font-size: 11px;
          letter-spacing: 3px;
          text-transform: uppercase;
          color: var(--bles-text-faint);
          margin-top: 4px;
          display: block;
        }

        /* ── CATEGORIES ── */
        .section { padding: 100px 48px; max-width: 1280px; margin: 0 auto; }
        .section-header {
          display: flex;
          align-items: flex-end;
          justify-content: space-between;
          margin-bottom: 56px;
        }
        .section-header h2 {
          font-family: 'Bebas Neue', sans-serif;
          font-size: 44px;
          letter-spacing: 4px;
          color: var(--bles-text);
        }
        .section-header h2 span {
          color: var(--bles-accent);
        }
        .section-header a {
          color: var(--bles-text-muted);
          text-decoration: none;
          font-size: 12px;
          letter-spacing: 2px;
          text-transform: uppercase;
          border-bottom: 1px solid var(--bles-border);
          padding-bottom: 4px;
          transition: color 0.3s, border-color 0.3s;
        }
        .section-header a:hover { color: var(--bles-accent); border-color: var(--bles-accent); }

        .cat-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 18px;
        }
        .cat-card {
          position: relative;
          height: 380px;
          overflow: hidden;
          cursor: pointer;
        }
        .cat-bg {
          position: absolute;
          inset: 0;
          transition: transform 0.6s ease;
        }
        .cat-card:hover .cat-bg { transform: scale(1.05); }
        .cat-overlay {
          position: absolute;
          inset: 0;
          background: linear-gradient(to top, rgba(0,0,0,0.7) 0%, rgba(0,0,0,0.1) 60%, transparent 100%);
        }
        .cat-content {
          position: absolute;
          bottom: 0; left: 0; right: 0;
          padding: 32px 28px;
        }
        .cat-content h3 {
          font-family: 'Bebas Neue', sans-serif;
          font-size: 26px;
          letter-spacing: 3px;
          color: var(--bles-text);
          margin-bottom: 6px;
        }
        .cat-content p {
          color: var(--bles-text-muted);
          font-size: 12px;
          letter-spacing: 1px;
        }
        .cat-arrow {
          position: absolute;
          top: 24px; right: 24px;
          width: 36px; height: 36px;
          border: 1px solid var(--bles-border);
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: background 0.3s, border-color 0.3s, transform 0.3s;
        }
        .cat-card:hover .cat-arrow {
          background: var(--bles-accent);
          border-color: var(--bles-accent);
          transform: rotate(45deg);
        }
        .cat-arrow svg { width: 14px; height: 14px; stroke: var(--bles-text); fill: none; stroke-width: 2; }

        /* ── PRODUCTS ── */
        .product-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 24px;
        }
        .home-search {
          display: flex;
          gap: 14px;
          align-items: center;
          margin-bottom: 24px;
        }
        .home-search input {
          flex: 1;
          background: var(--bles-surface-2);
          border: 1px solid var(--bles-border);
          color: var(--bles-text);
          padding: 12px 16px;
          border-radius: 999px;
          font-size: 12px;
          letter-spacing: 1px;
        }
        .home-search button {
          border: 1px solid var(--bles-border);
          background: var(--bles-accent);
          color: var(--bles-on-accent);
          padding: 12px 18px;
          border-radius: 999px;
          font-size: 11px;
          letter-spacing: 2px;
          text-transform: uppercase;
        }
        .info-banner {
          margin: 0 48px 64px;
          max-width: 1280px;
          margin-left: auto;
          margin-right: auto;
          border: 1px solid var(--bles-border);
          background: var(--bles-surface-1);
          padding: 20px 24px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 20px;
          flex-wrap: wrap;
        }
        .info-banner p { color: var(--bles-text-muted); font-size: 13px; }
        .info-banner strong { color: var(--bles-text); letter-spacing: 2px; font-size: 12px; }
        .product-card {
          position: relative;
          cursor: pointer;
        }
        .product-img-wrap {
          position: relative;
          aspect-ratio: 3/4;
          overflow: hidden;
          background: var(--bles-surface-2);
        }
        .product-img-placeholder {
          width: 100%; height: 100%;
          background: linear-gradient(145deg, var(--bles-surface-3) 0%, var(--bles-surface-1) 100%);
          transition: transform 0.5s;
          display: block;
          object-fit: cover;
        }
        .product-card.hovered .product-img-placeholder { transform: scale(1.04); }

        .product-tag {
          position: absolute;
          top: 16px; left: 16px;
          padding: 5px 14px;
          font-size: 10px;
          font-weight: 500;
          letter-spacing: 1.5px;
          text-transform: uppercase;
          z-index: 1;
        }
        .product-quick-actions {
          position: absolute;
          bottom: 16px; left: 50%;
          transform: translateX(-50%);
          display: flex;
          gap: 8px;
          opacity: 0;
          transition: opacity 0.35s, transform 0.35s;
          transform: translateX(-50%) translateY(8px);
          z-index: 2;
        }
        .product-quick-actions.visible {
          opacity: 1;
          transform: translateX(-50%) translateY(0);
        }
        .quick-btn {
          width: 42px; height: 42px;
          background: rgba(255,255,255,0.92);
          border: none;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: background 0.3s, transform 0.2s;
        }
        .quick-btn svg { stroke: #0a0a0a; }
        .quick-btn:hover { background: #c9a96e; transform: scale(1.08); }
        .quick-btn:hover svg { stroke: #0a0a0a; }

        .product-info { padding: 18px 0 0; }
        .product-name {
          font-size: 14px;
          font-weight: 400;
          color: var(--bles-text);
          margin-bottom: 6px;
          transition: color 0.3s;
        }
        .product-card:hover .product-name { color: var(--bles-accent); }
        .product-price {
          font-size: 14px;
          color: var(--bles-text-faint);
          font-weight: 300;
        }
        .detail-inline-link {
          display: inline-block;
          margin-top: 8px;
          color: var(--bles-accent);
          text-decoration: none;
          font-size: 11px;
          letter-spacing: 1px;
          text-transform: uppercase;
        }

        /* ── PROMO BANNER ── */
        .promo-banner {
          margin: 0 48px 100px;
          max-width: 1280px;
          margin-left: auto;
          margin-right: auto;
          position: relative;
          height: 280px;
          overflow: hidden;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .promo-bg {
          position: absolute;
          inset: 0;
          background: linear-gradient(135deg, var(--bles-surface-3) 0%, var(--bles-bg) 50%, var(--bles-surface-2) 100%);
        }
        .promo-accent {
          position: absolute;
          width: 300px; height: 300px;
          border-radius: 50%;
          background: var(--bles-accent);
          opacity: 0.08;
          filter: blur(60px);
        }
        .promo-accent-1 { top: -80px; right: 10%; }
        .promo-accent-2 { bottom: -100px; left: 5%; width: 200px; height: 200px; }

        .promo-content {
          position: relative;
          z-index: 2;
          text-align: center;
        }
        .promo-content .promo-label {
          font-size: 11px;
          letter-spacing: 4px;
          text-transform: uppercase;
          color: var(--bles-accent);
          margin-bottom: 16px;
        }
        .promo-content h2 {
          font-family: 'Bebas Neue', sans-serif;
          font-size: 52px;
          letter-spacing: 6px;
          color: var(--bles-text);
          margin-bottom: 12px;
        }
        .promo-content p {
          color: var(--bles-text-faint);
          font-size: 14px;
          font-weight: 300;
          margin-bottom: 30px;
        }
        .promo-btn {
          display: inline-block;
          border: 1px solid var(--bles-accent);
          color: var(--bles-accent);
          text-decoration: none;
          padding: 13px 40px;
          font-size: 11px;
          font-weight: 500;
          letter-spacing: 3px;
          text-transform: uppercase;
          transition: background 0.35s, color 0.35s, transform 0.3s;
        }
        .promo-btn:hover {
          background: var(--bles-accent);
          color: var(--bles-on-accent);
          transform: translateY(-2px);
        }

        /* ── RESPONSIVE ── */
        /* Detail Form */
        .detail-section {
          padding: 100px 48px;
          max-width: 1280px;
          margin: 0 auto;
        }
        .detail-card {
          display: grid;
          grid-template-columns: 1.1fr 1fr;
          gap: 40px;
          background: var(--bles-surface-1);
          border: 1px solid var(--bles-border);
          padding: 28px;
        }
        .detail-photo {
          position: relative;
          min-height: 420px;
          background: linear-gradient(145deg, var(--bles-surface-3) 0%, var(--bles-surface-1) 100%);
          overflow: hidden;
        }
        .detail-photo img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
        }
        .detail-info h3 {
          font-family: 'Bebas Neue', sans-serif;
          font-size: 42px;
          letter-spacing: 3px;
        }
        .detail-price {
          margin-top: 10px;
          font-size: 20px;
          color: var(--bles-text);
        }
        .detail-price .cut {
          margin-left: 10px;
          font-size: 12px;
          color: var(--bles-text-faint);
          text-decoration: line-through;
        }
        .detail-price .badge {
          margin-left: 10px;
          font-size: 11px;
          color: #e74c3c;
          letter-spacing: 2px;
          text-transform: uppercase;
        }
        .detail-row { margin-top: 20px; }
        .detail-label {
          font-size: 11px;
          letter-spacing: 2px;
          text-transform: uppercase;
          color: var(--bles-text-muted);
          margin-bottom: 10px;
        }
        .detail-options {
          display: flex;
          flex-wrap: wrap;
          gap: 10px;
        }
        .detail-pill {
          border: 1px solid var(--bles-border);
          background: transparent;
          color: var(--bles-text);
          padding: 8px 14px;
          font-size: 12px;
          letter-spacing: 1px;
          border-radius: 999px;
        }
        .detail-pill.active {
          border-color: var(--bles-accent);
          color: var(--bles-accent);
        }
        .detail-stock {
          margin-top: 6px;
          font-size: 12px;
          color: var(--bles-text-faint);
        }
        .detail-actions {
          margin-top: 26px;
          display: flex;
          gap: 12px;
          flex-wrap: wrap;
        }
        .detail-btn {
          padding: 12px 20px;
          font-size: 11px;
          letter-spacing: 2px;
          text-transform: uppercase;
          border: 1px solid var(--bles-border);
          background: transparent;
          color: var(--bles-text);
        }
        .detail-btn.primary {
          background: var(--bles-accent);
          color: var(--bles-on-accent);
          border-color: var(--bles-accent);
        }

        @media (max-width: 1024px) {
          .product-grid, .cat-grid { grid-template-columns: repeat(3, 1fr); }
        }
        @media (max-width: 768px) {
          .section { padding: 64px 24px; }
          .detail-section { padding: 64px 24px; }
          .detail-card { grid-template-columns: 1fr; }
          .product-grid, .cat-grid { grid-template-columns: repeat(2, 1fr); }
          .stats-strip { gap: 40px; flex-wrap: wrap; padding: 40px 24px; }
          .hero-content { padding: 0 24px; }
          .promo-banner { margin: 0 24px 64px; height: auto; padding: 60px 24px; }
          .info-banner { margin: 0 24px 48px; }
        }
        @media (max-width: 480px) {
          .product-grid { grid-template-columns: repeat(2, 1fr); gap: 14px; }
          .cat-grid { grid-template-columns: repeat(2, 1fr); }
          .cat-card { height: 260px; }
        }
      `}),(0,b.jsxs)("div",{className:"page",children:[(0,b.jsxs)("section",{className:"hero",children:[(0,b.jsx)("div",{className:"hero-bg"}),(0,b.jsx)("div",{className:"hero-shape hero-shape-1"}),(0,b.jsx)("div",{className:"hero-shape hero-shape-2"}),(0,b.jsx)("div",{className:"hero-shape hero-shape-3"}),(0,b.jsx)("div",{className:"hero-grain"}),(0,b.jsxs)("div",{className:"hero-content",children:[(0,b.jsx)("p",{className:"hero-sub",children:s[a].sub},`sub-${a}`),(0,b.jsxs)("h1",{className:"hero-title",children:[(0,b.jsx)("span",{className:"line",children:s[a].title}),(0,b.jsx)("span",{className:"line",children:s[a].title2})]},`title-${a}`),(0,b.jsx)("div",{className:"hero-cta",children:(0,b.jsxs)("a",{href:"#",children:[s[a].cta,(0,b.jsxs)("svg",{width:"16",height:"16",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"2",children:[(0,b.jsx)("line",{x1:"5",y1:"12",x2:"19",y2:"12"}),(0,b.jsx)("polyline",{points:"12 5 19 12 12 19"})]})]})})]}),(0,b.jsx)("div",{className:"hero-dots",children:s.map((c,d)=>(0,b.jsx)("button",{className:`hero-dot ${a===d?"active":""}`,onClick:()=>e(d)},d))})]}),(0,b.jsxs)("div",{className:"stats-strip",children:[(0,b.jsx)(i,{number:5e3,suffix:"+",label:"Happy Customers"}),(0,b.jsx)(i,{number:200,suffix:"+",label:"Produk Tersedia"}),(0,b.jsx)(i,{number:50,suffix:"+",label:"Brand Ternama"}),(0,b.jsx)(i,{number:100,suffix:"%",label:"Kualitas Terjamin"})]}),(0,b.jsxs)("div",{className:"section",children:[(0,b.jsxs)("div",{className:"section-header",children:[(0,b.jsxs)("h2",{children:["Jelajahi ",(0,b.jsx)("span",{children:"Kategori"})]}),(0,b.jsx)("a",{href:"#",children:"Lihat Semua →"})]}),(0,b.jsx)("div",{className:"cat-grid",children:g.map(a=>(0,b.jsxs)("div",{className:"cat-card",children:[(0,b.jsx)("div",{className:"cat-bg",style:{background:a.color}}),(0,b.jsx)("div",{className:"cat-overlay"}),(0,b.jsx)("div",{className:"cat-arrow",children:(0,b.jsxs)("svg",{viewBox:"0 0 24 24",children:[(0,b.jsx)("line",{x1:"7",y1:"17",x2:"17",y2:"7"}),(0,b.jsx)("polyline",{points:"7 7 17 7 17 17"})]})}),(0,b.jsxs)("div",{className:"cat-content",children:[(0,b.jsx)("h3",{children:a.name}),(0,b.jsxs)("p",{children:[a.count," Items"]})]})]},a.id))})]}),(0,b.jsxs)("div",{className:"section",style:{paddingTop:0},children:[(0,b.jsxs)("div",{className:"section-header",children:[(0,b.jsxs)("h2",{children:["Produk ",(0,b.jsx)("span",{children:"Promo"})]}),(0,b.jsx)("a",{href:"#",children:"Lihat Semua â†’"})]}),(0,b.jsx)("div",{className:"product-grid",children:(r.length>0?r:o.slice(0,4)).map(a=>(0,b.jsx)(j,{product:a,onAddCart:t},a.id))})]}),(0,b.jsxs)("div",{className:"section",style:{paddingTop:0},children:[(0,b.jsxs)("div",{className:"section-header",children:[(0,b.jsxs)("h2",{children:["Produk ",(0,b.jsx)("span",{children:"Terbaru"})]}),(0,b.jsx)("a",{href:"#",children:"Lihat Semua â†’"})]}),(0,b.jsx)("div",{className:"product-grid",children:q.map(a=>(0,b.jsx)(j,{product:a,onAddCart:t},a.id))})]}),(0,b.jsxs)("div",{className:"info-banner",children:[(0,b.jsx)("strong",{children:"INFO TOKO"}),(0,b.jsx)("p",{children:"Gratis ongkir Jabodetabek • CS WhatsApp 09.00 - 21.00 • Garansi tukar size 7 hari"})]}),(0,b.jsxs)("div",{className:"section",style:{paddingTop:0},children:[(0,b.jsxs)("div",{className:"section-header",children:[(0,b.jsxs)("h2",{children:["Koleksi ",(0,b.jsx)("span",{children:"Terpilih"})]}),(0,b.jsx)("a",{href:"#",children:"Lihat Semua →"})]}),(0,b.jsxs)("div",{className:"home-search",children:[(0,b.jsx)("input",{type:"search",placeholder:"Cari produk terbaru...",value:m,onChange:a=>n(a.target.value)}),(0,b.jsx)("button",{children:"Search"})]}),(0,b.jsx)("div",{className:"product-grid",children:p.map(a=>(0,b.jsx)(j,{product:a,onAddCart:t},a.id))})]}),(0,b.jsxs)("div",{className:"promo-banner",children:[(0,b.jsx)("div",{className:"promo-bg"}),(0,b.jsx)("div",{className:"promo-accent promo-accent-1"}),(0,b.jsx)("div",{className:"promo-accent promo-accent-2"}),(0,b.jsxs)("div",{className:"promo-content",children:[(0,b.jsx)("p",{className:"promo-label",children:"Penawaran Spesial"}),(0,b.jsx)("h2",{children:"DISKON HINGGA 70%"}),(0,b.jsx)("p",{children:"Jangan lewatkan kesempatan emas ini untuk mendapatkan koleksi pilihan dengan harga terbaik"}),(0,b.jsx)("a",{href:"#",className:"promo-btn",children:"Belanja Sekarang"})]})]}),(0,b.jsx)("section",{className:"detail-section",children:(0,b.jsxs)("div",{className:"section-header",style:{marginBottom:0},children:[(0,b.jsxs)("h2",{children:["Detail ",(0,b.jsx)("span",{children:"Produk"})]}),(0,b.jsx)(d.default,{href:"/detail-produk",children:"Buka Form Detail"})]})})]})]})}a.s(["default",()=>k])}];

//# sourceMappingURL=app_page_tsx_55b2e5ee._.js.map