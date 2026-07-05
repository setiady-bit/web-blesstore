(globalThis.TURBOPACK||(globalThis.TURBOPACK=[])).push(["object"==typeof document?document.currentScript:void 0,33525,(e,t,r)=>{"use strict";Object.defineProperty(r,"__esModule",{value:!0}),Object.defineProperty(r,"warnOnce",{enumerable:!0,get:function(){return n}});let n=e=>{}},18581,(e,t,r)=>{"use strict";Object.defineProperty(r,"__esModule",{value:!0}),Object.defineProperty(r,"useMergedRef",{enumerable:!0,get:function(){return a}});let n=e.r(71645);function a(e,t){let r=(0,n.useRef)(null),a=(0,n.useRef)(null);return(0,n.useCallback)(n=>{if(null===n){let e=r.current;e&&(r.current=null,e());let t=a.current;t&&(a.current=null,t())}else e&&(r.current=o(e,n)),t&&(a.current=o(t,n))},[e,t])}function o(e,t){if("function"!=typeof e)return e.current=t,()=>{e.current=null};{let r=e(t);return"function"==typeof r?r:()=>e(null)}}("function"==typeof r.default||"object"==typeof r.default&&null!==r.default)&&void 0===r.default.__esModule&&(Object.defineProperty(r.default,"__esModule",{value:!0}),Object.assign(r.default,r),t.exports=r.default)},98183,(e,t,r)=>{"use strict";Object.defineProperty(r,"__esModule",{value:!0});var n={assign:function(){return l},searchParamsToUrlQuery:function(){return o},urlQueryToSearchParams:function(){return i}};for(var a in n)Object.defineProperty(r,a,{enumerable:!0,get:n[a]});function o(e){let t={};for(let[r,n]of e.entries()){let e=t[r];void 0===e?t[r]=n:Array.isArray(e)?e.push(n):t[r]=[e,n]}return t}function s(e){return"string"==typeof e?e:("number"!=typeof e||isNaN(e))&&"boolean"!=typeof e?"":String(e)}function i(e){let t=new URLSearchParams;for(let[r,n]of Object.entries(e))if(Array.isArray(n))for(let e of n)t.append(r,s(e));else t.set(r,s(n));return t}function l(e,...t){for(let r of t){for(let t of r.keys())e.delete(t);for(let[t,n]of r.entries())e.append(t,n)}return e}},95057,(e,t,r)=>{"use strict";Object.defineProperty(r,"__esModule",{value:!0});var n={formatUrl:function(){return i},formatWithValidation:function(){return c},urlObjectKeys:function(){return l}};for(var a in n)Object.defineProperty(r,a,{enumerable:!0,get:n[a]});let o=e.r(90809)._(e.r(98183)),s=/https?|ftp|gopher|file/;function i(e){let{auth:t,hostname:r}=e,n=e.protocol||"",a=e.pathname||"",i=e.hash||"",l=e.query||"",c=!1;t=t?encodeURIComponent(t).replace(/%3A/i,":")+"@":"",e.host?c=t+e.host:r&&(c=t+(~r.indexOf(":")?`[${r}]`:r),e.port&&(c+=":"+e.port)),l&&"object"==typeof l&&(l=String(o.urlQueryToSearchParams(l)));let d=e.search||l&&`?${l}`||"";return n&&!n.endsWith(":")&&(n+=":"),e.slashes||(!n||s.test(n))&&!1!==c?(c="//"+(c||""),a&&"/"!==a[0]&&(a="/"+a)):c||(c=""),i&&"#"!==i[0]&&(i="#"+i),d&&"?"!==d[0]&&(d="?"+d),a=a.replace(/[?#]/g,encodeURIComponent),d=d.replace("#","%23"),`${n}${c}${a}${d}${i}`}let l=["auth","hash","host","hostname","href","path","pathname","port","protocol","query","search","slashes"];function c(e){return i(e)}},18967,(e,t,r)=>{"use strict";Object.defineProperty(r,"__esModule",{value:!0});var n={DecodeError:function(){return g},MiddlewareNotFoundError:function(){return j},MissingStaticPage:function(){return y},NormalizeError:function(){return b},PageNotFoundError:function(){return v},SP:function(){return x},ST:function(){return m},WEB_VITALS:function(){return o},execOnce:function(){return s},getDisplayName:function(){return u},getLocationOrigin:function(){return c},getURL:function(){return d},isAbsoluteUrl:function(){return l},isResSent:function(){return p},loadGetInitialProps:function(){return h},normalizeRepeatedSlashes:function(){return f},stringifyError:function(){return w}};for(var a in n)Object.defineProperty(r,a,{enumerable:!0,get:n[a]});let o=["CLS","FCP","FID","INP","LCP","TTFB"];function s(e){let t,r=!1;return(...n)=>(r||(r=!0,t=e(...n)),t)}let i=/^[a-zA-Z][a-zA-Z\d+\-.]*?:/,l=e=>i.test(e);function c(){let{protocol:e,hostname:t,port:r}=window.location;return`${e}//${t}${r?":"+r:""}`}function d(){let{href:e}=window.location,t=c();return e.substring(t.length)}function u(e){return"string"==typeof e?e:e.displayName||e.name||"Unknown"}function p(e){return e.finished||e.headersSent}function f(e){let t=e.split("?");return t[0].replace(/\\/g,"/").replace(/\/\/+/g,"/")+(t[1]?`?${t.slice(1).join("?")}`:"")}async function h(e,t){let r=t.res||t.ctx&&t.ctx.res;if(!e.getInitialProps)return t.ctx&&t.Component?{pageProps:await h(t.Component,t.ctx)}:{};let n=await e.getInitialProps(t);if(r&&p(r))return n;if(!n)throw Object.defineProperty(Error(`"${u(e)}.getInitialProps()" should resolve to an object. But found "${n}" instead.`),"__NEXT_ERROR_CODE",{value:"E394",enumerable:!1,configurable:!0});return n}let x="u">typeof performance,m=x&&["mark","measure","getEntriesByName"].every(e=>"function"==typeof performance[e]);class g extends Error{}class b extends Error{}class v extends Error{constructor(e){super(),this.code="ENOENT",this.name="PageNotFoundError",this.message=`Cannot find module for page: ${e}`}}class y extends Error{constructor(e,t){super(),this.message=`Failed to load static file for page: ${e} ${t}`}}class j extends Error{constructor(){super(),this.code="ENOENT",this.message="Cannot find the middleware module"}}function w(e){return JSON.stringify({message:e.message,stack:e.stack})}},73668,(e,t,r)=>{"use strict";Object.defineProperty(r,"__esModule",{value:!0}),Object.defineProperty(r,"isLocalURL",{enumerable:!0,get:function(){return o}});let n=e.r(18967),a=e.r(52817);function o(e){if(!(0,n.isAbsoluteUrl)(e))return!0;try{let t=(0,n.getLocationOrigin)(),r=new URL(e,t);return r.origin===t&&(0,a.hasBasePath)(r.pathname)}catch(e){return!1}}},84508,(e,t,r)=>{"use strict";Object.defineProperty(r,"__esModule",{value:!0}),Object.defineProperty(r,"errorOnce",{enumerable:!0,get:function(){return n}});let n=e=>{}},22016,(e,t,r)=>{"use strict";Object.defineProperty(r,"__esModule",{value:!0});var n={default:function(){return g},useLinkStatus:function(){return v}};for(var a in n)Object.defineProperty(r,a,{enumerable:!0,get:n[a]});let o=e.r(90809),s=e.r(43476),i=o._(e.r(71645)),l=e.r(95057),c=e.r(8372),d=e.r(18581),u=e.r(18967),p=e.r(5550);e.r(33525);let f=e.r(91949),h=e.r(73668),x=e.r(9396);function m(e){return"string"==typeof e?e:(0,l.formatUrl)(e)}function g(t){var r;let n,a,o,[l,g]=(0,i.useOptimistic)(f.IDLE_LINK_STATUS),v=(0,i.useRef)(null),{href:y,as:j,children:w,prefetch:k=null,passHref:N,replace:S,shallow:E,scroll:C,onClick:P,onMouseEnter:T,onTouchStart:O,legacyBehavior:M=!1,onNavigate:L,ref:_,unstable_dynamicOnHover:R,...A}=t;n=w,M&&("string"==typeof n||"number"==typeof n)&&(n=(0,s.jsx)("a",{children:n}));let z=i.default.useContext(c.AppRouterContext),B=!1!==k,D=!1!==k?null===(r=k)||"auto"===r?x.FetchStrategy.PPR:x.FetchStrategy.Full:x.FetchStrategy.PPR,{href:U,as:$}=i.default.useMemo(()=>{let e=m(y);return{href:e,as:j?m(j):e}},[y,j]);if(M){if(n?.$$typeof===Symbol.for("react.lazy"))throw Object.defineProperty(Error("`<Link legacyBehavior>` received a direct child that is either a Server Component, or JSX that was loaded with React.lazy(). This is not supported. Either remove legacyBehavior, or make the direct child a Client Component that renders the Link's `<a>` tag."),"__NEXT_ERROR_CODE",{value:"E863",enumerable:!1,configurable:!0});a=i.default.Children.only(n)}let I=M?a&&"object"==typeof a&&a.ref:_,F=i.default.useCallback(e=>(null!==z&&(v.current=(0,f.mountLinkInstance)(e,U,z,D,B,g)),()=>{v.current&&((0,f.unmountLinkForCurrentNavigation)(v.current),v.current=null),(0,f.unmountPrefetchableInstance)(e)}),[B,U,z,D,g]),K={ref:(0,d.useMergedRef)(F,I),onClick(t){M||"function"!=typeof P||P(t),M&&a.props&&"function"==typeof a.props.onClick&&a.props.onClick(t),!z||t.defaultPrevented||function(t,r,n,a,o,s,l){if("u">typeof window){let c,{nodeName:d}=t.currentTarget;if("A"===d.toUpperCase()&&((c=t.currentTarget.getAttribute("target"))&&"_self"!==c||t.metaKey||t.ctrlKey||t.shiftKey||t.altKey||t.nativeEvent&&2===t.nativeEvent.which)||t.currentTarget.hasAttribute("download"))return;if(!(0,h.isLocalURL)(r)){o&&(t.preventDefault(),location.replace(r));return}if(t.preventDefault(),l){let e=!1;if(l({preventDefault:()=>{e=!0}}),e)return}let{dispatchNavigateAction:u}=e.r(99781);i.default.startTransition(()=>{u(n||r,o?"replace":"push",s??!0,a.current)})}}(t,U,$,v,S,C,L)},onMouseEnter(e){M||"function"!=typeof T||T(e),M&&a.props&&"function"==typeof a.props.onMouseEnter&&a.props.onMouseEnter(e),z&&B&&(0,f.onNavigationIntent)(e.currentTarget,!0===R)},onTouchStart:function(e){M||"function"!=typeof O||O(e),M&&a.props&&"function"==typeof a.props.onTouchStart&&a.props.onTouchStart(e),z&&B&&(0,f.onNavigationIntent)(e.currentTarget,!0===R)}};return(0,u.isAbsoluteUrl)($)?K.href=$:M&&!N&&("a"!==a.type||"href"in a.props)||(K.href=(0,p.addBasePath)($)),o=M?i.default.cloneElement(a,K):(0,s.jsx)("a",{...A,...K,children:n}),(0,s.jsx)(b.Provider,{value:l,children:o})}e.r(84508);let b=(0,i.createContext)(f.IDLE_LINK_STATUS),v=()=>(0,i.useContext)(b);("function"==typeof r.default||"object"==typeof r.default&&null!==r.default)&&void 0===r.default.__esModule&&(Object.defineProperty(r.default,"__esModule",{value:!0}),Object.assign(r.default,r),t.exports=r.default)},62409,e=>{"use strict";let t=()=>{window.dispatchEvent(new Event("cartchange"))},r=async(e,t)=>{try{let r=await e.json();if(401===e.status)return"Silakan login dulu";return r.message||t}catch{return 401===e.status?"Silakan login dulu":t}},n=async()=>{let e=await fetch("/api/cart",{cache:"no-store"});if(401===e.status)return[];let t=await e.json();return t.ok&&t.data||[]},a=async e=>{let n=await fetch("/api/cart",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({item:e})});if(!n.ok)throw Error(await r(n,"Gagal menambah keranjang"));let a=await n.json();if(!a.ok)throw Error(a.message||"Gagal menambah keranjang");t()},o=async(e,n,a,o)=>{let s=await fetch("/api/cart",{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify({productId:e,qty:n,size:a||"",color:o||""})});if(!s.ok)throw Error(await r(s,"Gagal update keranjang"));let i=await s.json();if(!i.ok)throw Error(i.message||"Gagal update keranjang");t()},s=async(e,n,a)=>{let o=await fetch("/api/cart",{method:"DELETE",headers:{"Content-Type":"application/json"},body:JSON.stringify({productId:e,size:n||"",color:a||""})});if(!o.ok)throw Error(await r(o,"Gagal menghapus item"));let s=await o.json();if(!s.ok)throw Error(s.message||"Gagal menghapus item");t()},i=async()=>(await n()).reduce((e,t)=>e+(t.qty||0),0);e.s(["addToCart",0,a,"cartCount",0,i,"readCart",0,n,"removeCartItem",0,s,"updateCartQty",0,o])},18566,(e,t,r)=>{t.exports=e.r(76562)},40253,e=>{"use strict";var t=e.i(43476),r=e.i(18566),n=e.i(71645),a=e.i(22016),o=e.i(62409);let s=()=>{let[e,s]=(0,n.useState)(!1),[i,l]=(0,n.useState)(!1),[c,d]=(0,n.useState)(0),[u,p]=(0,n.useState)(!1),[f,h]=(0,n.useState)(""),[x,m]=(0,n.useState)("dark"),g=(0,r.useRouter)(),b=(0,r.usePathname)(),v=[{label:"home",href:"/"},{label:"products",href:"/products"},{label:"about",href:"/about"},{label:"contact",href:"/contact"}];(0,n.useEffect)(()=>{let e=()=>s(window.scrollY>30);return window.addEventListener("scroll",e),()=>window.removeEventListener("scroll",e)},[]),(0,n.useEffect)(()=>{let e=async()=>{try{let e=await fetch("/api/auth/me",{cache:"no-store"});if(!e.ok){p(!1),h("");return}let t=await e.json();if(!t.ok||!t.user){p(!1),h("");return}p(!0),h(t.user.name||t.user.email?.split("@")[0]||"User")}catch{p(!1),h("")}},t=async()=>{d(await (0,o.cartCount)())},r=()=>{e(),t()};e(),(()=>{let e=document.documentElement,t=localStorage.getItem("theme");if("light"===t||"dark"===t){e.setAttribute("data-theme",t),m(t);return}let r=window.matchMedia("(prefers-color-scheme: light)").matches?"light":"dark";e.setAttribute("data-theme",r),m(r)})(),t(),window.addEventListener("authchange",r),window.addEventListener("storage",r);let n=()=>{t()};return window.addEventListener("cartchange",n),()=>{window.removeEventListener("authchange",r),window.removeEventListener("storage",r),window.removeEventListener("cartchange",n)}},[]);let y=e=>"/"===e?"/"===b:b===e||b.startsWith(`${e}/`),j=()=>{let e="dark"===x?"light":"dark";document.documentElement.setAttribute("data-theme",e),localStorage.setItem("theme",e),m(e)},w=async()=>{try{await fetch("/api/auth/logout",{method:"POST"})}catch{}p(!1),h(""),l(!1),window.dispatchEvent(new Event("authchange")),g.push("/login")};return(0,t.jsxs)(t.Fragment,{children:[(0,t.jsx)("style",{children:`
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
      `}),(0,t.jsx)("nav",{className:`navbar ${e?"scrolled":""}`,children:(0,t.jsxs)("div",{className:"navbar-inner",children:[(0,t.jsx)(a.default,{href:"/",className:"logo",children:"BLESSTORE"}),(0,t.jsx)("ul",{className:"nav-links",children:v.map(e=>(0,t.jsx)("li",{children:(0,t.jsx)(a.default,{href:e.href,className:`nav-link ${y(e.href)?"active":""}`,children:e.label})},e.label))}),(0,t.jsxs)("div",{className:"nav-actions",children:[(0,t.jsx)("button",{className:"theme-btn",onClick:j,"aria-label":"Toggle theme",children:"dark"===x?"Light":"Dark"}),u?(0,t.jsxs)(t.Fragment,{children:[(0,t.jsx)("span",{className:"user-chip",children:f}),(0,t.jsx)("button",{onClick:w,className:"auth-link logout",children:"Logout"})]}):(0,t.jsxs)(t.Fragment,{children:[(0,t.jsx)(a.default,{href:"/login",className:"auth-link",children:"Login"}),(0,t.jsx)(a.default,{href:"/register",className:"auth-link register",children:"Register"})]}),(0,t.jsxs)(a.default,{href:"/cart",className:"icon-btn","aria-label":"Cart",children:[(0,t.jsxs)("svg",{viewBox:"0 0 24 24",children:[(0,t.jsx)("path",{d:"M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"}),(0,t.jsx)("line",{x1:"3",y1:"6",x2:"21",y2:"6"}),(0,t.jsx)("path",{d:"M16 10a4 4 0 01-8 0"})]}),(0,t.jsx)("span",{className:"cart-badge",children:c})]})]}),(0,t.jsxs)("button",{className:`hamburger ${i?"open":""}`,onClick:()=>l(e=>!e),"aria-label":"Toggle menu",children:[(0,t.jsx)("span",{}),(0,t.jsx)("span",{}),(0,t.jsx)("span",{})]})]})}),(0,t.jsxs)("div",{className:`mobile-menu ${i?"open":""}`,children:[v.map(e=>(0,t.jsx)(a.default,{href:e.href,onClick:()=>l(!1),className:`mobile-link ${y(e.href)?"active":""}`,children:e.label},e.label)),(0,t.jsx)("button",{className:"mobile-link",onClick:j,children:"dark"===x?"Switch to Light":"Switch to Dark"}),(0,t.jsxs)(a.default,{href:"/cart",onClick:()=>l(!1),className:"mobile-link",children:["Cart (",c,")"]}),u?(0,t.jsxs)(t.Fragment,{children:[(0,t.jsxs)("div",{className:"mobile-user",children:["Login as: ",f]}),(0,t.jsx)("button",{onClick:w,className:"mobile-action",children:"Logout"})]}):(0,t.jsxs)(t.Fragment,{children:[(0,t.jsx)(a.default,{href:"/login",onClick:()=>l(!1),className:"mobile-link",children:"Login"}),(0,t.jsx)(a.default,{href:"/register",onClick:()=>l(!1),className:"mobile-link",children:"Register"})]})]})]})},i=()=>{let e=[{name:"Instagram",icon:(0,t.jsxs)("svg",{width:"18",height:"18",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.5",children:[(0,t.jsx)("rect",{x:"2",y:"2",width:"20",height:"20",rx:"5"}),(0,t.jsx)("circle",{cx:"12",cy:"12",r:"5"}),(0,t.jsx)("circle",{cx:"17.5",cy:"6.5",r:"0.8",fill:"currentColor",stroke:"none"})]})},{name:"TikTok",icon:(0,t.jsx)("svg",{width:"18",height:"18",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.5",children:(0,t.jsx)("path",{d:"M9 12a4 4 0 104 4V4a5 5 0 005 5"})})},{name:"Facebook",icon:(0,t.jsx)("svg",{width:"18",height:"18",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.5",children:(0,t.jsx)("path",{d:"M18 2h-3a5 5 0 00-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 011-1h3z"})})},{name:"Pinterest",icon:(0,t.jsxs)("svg",{width:"18",height:"18",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.5",children:[(0,t.jsx)("circle",{cx:"12",cy:"12",r:"10"}),(0,t.jsx)("path",{d:"M8 21c0-2 2-7 4-7s1 3 3 3 3-3 2-6-5-4-6-2"})]})}];return(0,t.jsxs)(t.Fragment,{children:[(0,t.jsx)("style",{children:`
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
      `}),(0,t.jsxs)("footer",{className:"footer",children:[(0,t.jsxs)("div",{className:"newsletter-strip",children:[(0,t.jsxs)("div",{className:"newsletter-text",children:[(0,t.jsx)("h3",{children:"TETAP TERHUBUNG"}),(0,t.jsx)("p",{children:"Dapatkan penawaran eksklusif & koleksi terbaru langsung di inbox Anda."})]}),(0,t.jsxs)("div",{className:"newsletter-form",children:[(0,t.jsx)("input",{type:"email",placeholder:"Masukkan email Anda"}),(0,t.jsx)("button",{children:"Berlangganan"})]})]}),(0,t.jsxs)("div",{className:"footer-grid",children:[(0,t.jsxs)("div",{className:"footer-brand",children:[(0,t.jsxs)("h3",{className:"logo",children:["BLESSTORE ",(0,t.jsx)("span",{})]}),(0,t.jsx)("p",{children:"Menghadirkan koleksi pakaian berkualitas tinggi yang memadukan gaya kontemporer dengan kenyamanan tak tertandingi. Tampil percaya diri setiap hari."}),(0,t.jsx)("div",{className:"social-links",children:e.map(e=>(0,t.jsx)("a",{href:"#","aria-label":e.name,children:e.icon},e.name))})]}),(0,t.jsxs)("div",{className:"footer-col",children:[(0,t.jsx)("h4",{children:"Quick Links"}),(0,t.jsx)("ul",{children:["Home","Collections","New Arrivals","Sale","About Us"].map(e=>(0,t.jsx)("li",{children:(0,t.jsx)("a",{href:"#",children:e})},e))})]}),(0,t.jsxs)("div",{className:"footer-col",children:[(0,t.jsx)("h4",{children:"Support"}),(0,t.jsx)("ul",{children:["Contact Us","Shipping & Returns","FAQ","Privacy Policy","Terms of Service"].map(e=>(0,t.jsx)("li",{children:(0,t.jsx)("a",{href:"#",children:e})},e))})]}),(0,t.jsxs)("div",{className:"footer-col",children:[(0,t.jsx)("h4",{children:"Hubungi Kami"}),(0,t.jsxs)("div",{className:"contact-item",children:[(0,t.jsxs)("svg",{viewBox:"0 0 24 24",children:[(0,t.jsx)("path",{d:"M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"}),(0,t.jsx)("circle",{cx:"12",cy:"10",r:"3"})]}),(0,t.jsxs)("span",{children:["Jalan Sudirman No. 12",(0,t.jsx)("br",{}),"Jakarta Selatan, DKI Jakarta"]})]}),(0,t.jsxs)("div",{className:"contact-item",children:[(0,t.jsx)("svg",{viewBox:"0 0 24 24",children:(0,t.jsx)("path",{d:"M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07 19.5 19.5 0 01-6-6 19.79 19.79 0 01-3.07-8.67A2 2 0 014.11 2h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L8.09 9.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 16.92z"})}),(0,t.jsx)("span",{children:"+62 812 3456 7890"})]}),(0,t.jsxs)("div",{className:"contact-item",children:[(0,t.jsxs)("svg",{viewBox:"0 0 24 24",children:[(0,t.jsx)("path",{d:"M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"}),(0,t.jsx)("polyline",{points:"22,6 12,13 2,6"})]}),(0,t.jsx)("span",{children:"hello@blesstore.com"})]})]})]}),(0,t.jsxs)("div",{className:"footer-bottom",children:[(0,t.jsx)("p",{children:"© 2026 BLESSTORE. All rights reserved."}),(0,t.jsxs)("div",{className:"payment-icons",children:[(0,t.jsx)("span",{className:"payment-icon",children:"VISA"}),(0,t.jsx)("span",{className:"payment-icon",children:"MASTERCARD"}),(0,t.jsx)("span",{className:"payment-icon",children:"GoPay"}),(0,t.jsx)("span",{className:"payment-icon",children:"OVO"}),(0,t.jsx)("span",{className:"payment-icon",children:"Dana"})]})]})]})]})};function l({children:e}){return(0,r.usePathname)().startsWith("/admin")?(0,t.jsx)(t.Fragment,{children:e}):(0,t.jsxs)(t.Fragment,{children:[(0,t.jsx)(s,{}),e,(0,t.jsx)(i,{})]})}e.s(["default",()=>l],40253)}]);