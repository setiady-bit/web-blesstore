(globalThis.TURBOPACK||(globalThis.TURBOPACK=[])).push(["object"==typeof document?document.currentScript:void 0,88143,(e,t,r)=>{"use strict";function a({widthInt:e,heightInt:t,blurWidth:r,blurHeight:a,blurDataURL:i,objectFit:n}){let s=r?40*r:e,o=a?40*a:t,l=s&&o?`viewBox='0 0 ${s} ${o}'`:"";return`%3Csvg xmlns='http://www.w3.org/2000/svg' ${l}%3E%3Cfilter id='b' color-interpolation-filters='sRGB'%3E%3CfeGaussianBlur stdDeviation='20'/%3E%3CfeColorMatrix values='1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0 0 0 100 -1' result='s'/%3E%3CfeFlood x='0' y='0' width='100%25' height='100%25'/%3E%3CfeComposite operator='out' in='s'/%3E%3CfeComposite in2='SourceGraphic'/%3E%3CfeGaussianBlur stdDeviation='20'/%3E%3C/filter%3E%3Cimage width='100%25' height='100%25' x='0' y='0' preserveAspectRatio='${l?"none":"contain"===n?"xMidYMid":"cover"===n?"xMidYMid slice":"none"}' style='filter: url(%23b);' href='${i}'/%3E%3C/svg%3E`}Object.defineProperty(r,"__esModule",{value:!0}),Object.defineProperty(r,"getImageBlurSvg",{enumerable:!0,get:function(){return a}})},87690,(e,t,r)=>{"use strict";Object.defineProperty(r,"__esModule",{value:!0});var a={VALID_LOADERS:function(){return n},imageConfigDefault:function(){return s}};for(var i in a)Object.defineProperty(r,i,{enumerable:!0,get:a[i]});let n=["default","imgix","cloudinary","akamai","custom"],s={deviceSizes:[640,750,828,1080,1200,1920,2048,3840],imageSizes:[32,48,64,96,128,256,384],path:"/_next/image",loader:"default",loaderFile:"",domains:[],disableStaticImages:!1,minimumCacheTTL:14400,formats:["image/webp"],maximumRedirects:3,maximumResponseBody:5e7,dangerouslyAllowLocalIP:!1,dangerouslyAllowSVG:!1,contentSecurityPolicy:"script-src 'none'; frame-src 'none'; sandbox;",contentDispositionType:"attachment",localPatterns:void 0,remotePatterns:[],qualities:[75],unoptimized:!1}},8927,(e,t,r)=>{"use strict";Object.defineProperty(r,"__esModule",{value:!0}),Object.defineProperty(r,"getImgProps",{enumerable:!0,get:function(){return c}}),e.r(33525);let a=e.r(43369),i=e.r(88143),n=e.r(87690),s=["-moz-initial","fill","none","scale-down",void 0];function o(e){return void 0!==e.default}function l(e){return void 0===e?e:"number"==typeof e?Number.isFinite(e)?e:NaN:"string"==typeof e&&/^[0-9]+$/.test(e)?parseInt(e,10):NaN}function c({src:e,sizes:t,unoptimized:r=!1,priority:c=!1,preload:d=!1,loading:p,className:u,quality:f,width:m,height:g,fill:h=!1,style:x,overrideSrc:b,onLoad:v,onLoadingComplete:y,placeholder:j="empty",blurDataURL:w,fetchPriority:k,decoding:N="async",layout:_,objectFit:S,objectPosition:C,lazyBoundary:P,lazyRoot:z,...O},E){var R;let M,I,T,{imgConf:D,showAltText:B,blurComplete:$,defaultLoader:A}=E,L=D||n.imageConfigDefault;if("allSizes"in L)M=L;else{let e=[...L.deviceSizes,...L.imageSizes].sort((e,t)=>e-t),t=L.deviceSizes.sort((e,t)=>e-t),r=L.qualities?.sort((e,t)=>e-t);M={...L,allSizes:e,deviceSizes:t,qualities:r}}if(void 0===A)throw Object.defineProperty(Error("images.loaderFile detected but the file is missing default export.\nRead more: https://nextjs.org/docs/messages/invalid-images-config"),"__NEXT_ERROR_CODE",{value:"E163",enumerable:!1,configurable:!0});let q=O.loader||A;delete O.loader,delete O.srcSet;let F="__next_img_default"in q;if(F){if("custom"===M.loader)throw Object.defineProperty(Error(`Image with src "${e}" is missing "loader" prop.
Read more: https://nextjs.org/docs/messages/next-image-missing-loader`),"__NEXT_ERROR_CODE",{value:"E252",enumerable:!1,configurable:!0})}else{let e=q;q=t=>{let{config:r,...a}=t;return e(a)}}if(_){"fill"===_&&(h=!0);let e={intrinsic:{maxWidth:"100%",height:"auto"},responsive:{width:"100%",height:"auto"}}[_];e&&(x={...x,...e});let r={responsive:"100vw",fill:"100vw"}[_];r&&!t&&(t=r)}let U="",W=l(m),G=l(g);if((R=e)&&"object"==typeof R&&(o(R)||void 0!==R.src)){let t=o(e)?e.default:e;if(!t.src)throw Object.defineProperty(Error(`An object should only be passed to the image component src parameter if it comes from a static image import. It must include src. Received ${JSON.stringify(t)}`),"__NEXT_ERROR_CODE",{value:"E460",enumerable:!1,configurable:!0});if(!t.height||!t.width)throw Object.defineProperty(Error(`An object should only be passed to the image component src parameter if it comes from a static image import. It must include height and width. Received ${JSON.stringify(t)}`),"__NEXT_ERROR_CODE",{value:"E48",enumerable:!1,configurable:!0});if(I=t.blurWidth,T=t.blurHeight,w=w||t.blurDataURL,U=t.src,!h)if(W||G){if(W&&!G){let e=W/t.width;G=Math.round(t.height*e)}else if(!W&&G){let e=G/t.height;W=Math.round(t.width*e)}}else W=t.width,G=t.height}let K=!c&&!d&&("lazy"===p||void 0===p);(!(e="string"==typeof e?e:U)||e.startsWith("data:")||e.startsWith("blob:"))&&(r=!0,K=!1),M.unoptimized&&(r=!0),F&&!M.dangerouslyAllowSVG&&e.split("?",1)[0].endsWith(".svg")&&(r=!0);let X=l(f),H=Object.assign(h?{position:"absolute",height:"100%",width:"100%",left:0,top:0,right:0,bottom:0,objectFit:S,objectPosition:C}:{},B?{}:{color:"transparent"},x),Y=$||"empty"===j?null:"blur"===j?`url("data:image/svg+xml;charset=utf-8,${(0,i.getImageBlurSvg)({widthInt:W,heightInt:G,blurWidth:I,blurHeight:T,blurDataURL:w||"",objectFit:H.objectFit})}")`:`url("${j}")`,J=s.includes(H.objectFit)?"fill"===H.objectFit?"100% 100%":"cover":H.objectFit,V=Y?{backgroundSize:J,backgroundPosition:H.objectPosition||"50% 50%",backgroundRepeat:"no-repeat",backgroundImage:Y}:{},Q=function({config:e,src:t,unoptimized:r,width:i,quality:n,sizes:s,loader:o}){if(r){let e=(0,a.getDeploymentId)();if(t.startsWith("/")&&!t.startsWith("//")&&e){let r=t.includes("?")?"&":"?";t=`${t}${r}dpl=${e}`}return{src:t,srcSet:void 0,sizes:void 0}}let{widths:l,kind:c}=function({deviceSizes:e,allSizes:t},r,a){if(a){let r=/(^|\s)(1?\d?\d)vw/g,i=[];for(let e;e=r.exec(a);)i.push(parseInt(e[2]));if(i.length){let r=.01*Math.min(...i);return{widths:t.filter(t=>t>=e[0]*r),kind:"w"}}return{widths:t,kind:"w"}}return"number"!=typeof r?{widths:e,kind:"w"}:{widths:[...new Set([r,2*r].map(e=>t.find(t=>t>=e)||t[t.length-1]))],kind:"x"}}(e,i,s),d=l.length-1;return{sizes:s||"w"!==c?s:"100vw",srcSet:l.map((r,a)=>`${o({config:e,src:t,quality:n,width:r})} ${"w"===c?r:a+1}${c}`).join(", "),src:o({config:e,src:t,quality:n,width:l[d]})}}({config:M,src:e,unoptimized:r,width:W,quality:X,sizes:t,loader:q}),Z=K?"lazy":p;return{props:{...O,loading:Z,fetchPriority:k,width:W,height:G,decoding:N,className:u,style:{...H,...V},sizes:Q.sizes,srcSet:Q.srcSet,src:b||Q.src},meta:{unoptimized:r,preload:d||c,placeholder:j,fill:h}}}},98879,(e,t,r)=>{"use strict";Object.defineProperty(r,"__esModule",{value:!0}),Object.defineProperty(r,"default",{enumerable:!0,get:function(){return o}});let a=e.r(71645),i="u"<typeof window,n=i?()=>{}:a.useLayoutEffect,s=i?()=>{}:a.useEffect;function o(e){let{headManager:t,reduceComponentsToState:r}=e;function o(){if(t&&t.mountedInstances){let e=a.Children.toArray(Array.from(t.mountedInstances).filter(Boolean));t.updateHead(r(e))}}return i&&(t?.mountedInstances?.add(e.children),o()),n(()=>(t?.mountedInstances?.add(e.children),()=>{t?.mountedInstances?.delete(e.children)})),n(()=>(t&&(t._pendingUpdate=o),()=>{t&&(t._pendingUpdate=o)})),s(()=>(t&&t._pendingUpdate&&(t._pendingUpdate(),t._pendingUpdate=null),()=>{t&&t._pendingUpdate&&(t._pendingUpdate(),t._pendingUpdate=null)})),null}},25633,(e,t,r)=>{"use strict";Object.defineProperty(r,"__esModule",{value:!0});var a={default:function(){return g},defaultHead:function(){return p}};for(var i in a)Object.defineProperty(r,i,{enumerable:!0,get:a[i]});let n=e.r(55682),s=e.r(90809),o=e.r(43476),l=s._(e.r(71645)),c=n._(e.r(98879)),d=e.r(42732);function p(){return[(0,o.jsx)("meta",{charSet:"utf-8"},"charset"),(0,o.jsx)("meta",{name:"viewport",content:"width=device-width"},"viewport")]}function u(e,t){return"string"==typeof t||"number"==typeof t?e:t.type===l.default.Fragment?e.concat(l.default.Children.toArray(t.props.children).reduce((e,t)=>"string"==typeof t||"number"==typeof t?e:e.concat(t),[])):e.concat(t)}e.r(33525);let f=["name","httpEquiv","charSet","itemProp"];function m(e){let t,r,a,i;return e.reduce(u,[]).reverse().concat(p().reverse()).filter((t=new Set,r=new Set,a=new Set,i={},e=>{let n=!0,s=!1;if(e.key&&"number"!=typeof e.key&&e.key.indexOf("$")>0){s=!0;let r=e.key.slice(e.key.indexOf("$")+1);t.has(r)?n=!1:t.add(r)}switch(e.type){case"title":case"base":r.has(e.type)?n=!1:r.add(e.type);break;case"meta":for(let t=0,r=f.length;t<r;t++){let r=f[t];if(e.props.hasOwnProperty(r))if("charSet"===r)a.has(r)?n=!1:a.add(r);else{let t=e.props[r],a=i[r]||new Set;("name"!==r||!s)&&a.has(t)?n=!1:(a.add(t),i[r]=a)}}}return n})).reverse().map((e,t)=>{let r=e.key||t;return l.default.cloneElement(e,{key:r})})}let g=function({children:e}){let t=(0,l.useContext)(d.HeadManagerContext);return(0,o.jsx)(c.default,{reduceComponentsToState:m,headManager:t,children:e})};("function"==typeof r.default||"object"==typeof r.default&&null!==r.default)&&void 0===r.default.__esModule&&(Object.defineProperty(r.default,"__esModule",{value:!0}),Object.assign(r.default,r),t.exports=r.default)},18556,(e,t,r)=>{"use strict";Object.defineProperty(r,"__esModule",{value:!0}),Object.defineProperty(r,"ImageConfigContext",{enumerable:!0,get:function(){return n}});let a=e.r(55682)._(e.r(71645)),i=e.r(87690),n=a.default.createContext(i.imageConfigDefault)},65856,(e,t,r)=>{"use strict";Object.defineProperty(r,"__esModule",{value:!0}),Object.defineProperty(r,"RouterContext",{enumerable:!0,get:function(){return a}});let a=e.r(55682)._(e.r(71645)).default.createContext(null)},70965,(e,t,r)=>{"use strict";function a(e,t){let r=e||75;return t?.qualities?.length?t.qualities.reduce((e,t)=>Math.abs(t-r)<Math.abs(e-r)?t:e,0):r}Object.defineProperty(r,"__esModule",{value:!0}),Object.defineProperty(r,"findClosestQuality",{enumerable:!0,get:function(){return a}})},1948,(e,t,r)=>{"use strict";Object.defineProperty(r,"__esModule",{value:!0}),Object.defineProperty(r,"default",{enumerable:!0,get:function(){return s}});let a=e.r(70965),i=e.r(43369);function n({config:e,src:t,width:r,quality:n}){if(t.startsWith("/")&&t.includes("?")&&e.localPatterns?.length===1&&"**"===e.localPatterns[0].pathname&&""===e.localPatterns[0].search)throw Object.defineProperty(Error(`Image with src "${t}" is using a query string which is not configured in images.localPatterns.
Read more: https://nextjs.org/docs/messages/next-image-unconfigured-localpatterns`),"__NEXT_ERROR_CODE",{value:"E871",enumerable:!1,configurable:!0});let s=(0,a.findClosestQuality)(n,e),o=(0,i.getDeploymentId)();return`${e.path}?url=${encodeURIComponent(t)}&w=${r}&q=${s}${t.startsWith("/")&&o?`&dpl=${o}`:""}`}n.__next_img_default=!0;let s=n},5500,(e,t,r)=>{"use strict";Object.defineProperty(r,"__esModule",{value:!0}),Object.defineProperty(r,"Image",{enumerable:!0,get:function(){return y}});let a=e.r(55682),i=e.r(90809),n=e.r(43476),s=i._(e.r(71645)),o=a._(e.r(74080)),l=a._(e.r(25633)),c=e.r(8927),d=e.r(87690),p=e.r(18556);e.r(33525);let u=e.r(65856),f=a._(e.r(1948)),m=e.r(18581),g={deviceSizes:[640,750,828,1080,1200,1920,2048,3840],imageSizes:[32,48,64,96,128,256,384],qualities:[75],path:"/_next/image",loader:"default",dangerouslyAllowSVG:!1,unoptimized:!1};function h(e,t,r,a,i,n,s){let o=e?.src;e&&e["data-loaded-src"]!==o&&(e["data-loaded-src"]=o,("decode"in e?e.decode():Promise.resolve()).catch(()=>{}).then(()=>{if(e.parentElement&&e.isConnected){if("empty"!==t&&i(!0),r?.current){let t=new Event("load");Object.defineProperty(t,"target",{writable:!1,value:e});let a=!1,i=!1;r.current({...t,nativeEvent:t,currentTarget:e,target:e,isDefaultPrevented:()=>a,isPropagationStopped:()=>i,persist:()=>{},preventDefault:()=>{a=!0,t.preventDefault()},stopPropagation:()=>{i=!0,t.stopPropagation()}})}a?.current&&a.current(e)}}))}function x(e){return s.use?{fetchPriority:e}:{fetchpriority:e}}"u"<typeof window&&(globalThis.__NEXT_IMAGE_IMPORTED=!0);let b=(0,s.forwardRef)(({src:e,srcSet:t,sizes:r,height:a,width:i,decoding:o,className:l,style:c,fetchPriority:d,placeholder:p,loading:u,unoptimized:f,fill:g,onLoadRef:b,onLoadingCompleteRef:v,setBlurComplete:y,setShowAltText:j,sizesInput:w,onLoad:k,onError:N,..._},S)=>{let C=(0,s.useCallback)(e=>{e&&(N&&(e.src=e.src),e.complete&&h(e,p,b,v,y,f,w))},[e,p,b,v,y,N,f,w]),P=(0,m.useMergedRef)(S,C);return(0,n.jsx)("img",{..._,...x(d),loading:u,width:i,height:a,decoding:o,"data-nimg":g?"fill":"1",className:l,style:c,sizes:r,srcSet:t,src:e,ref:P,onLoad:e=>{h(e.currentTarget,p,b,v,y,f,w)},onError:e=>{j(!0),"empty"!==p&&y(!0),N&&N(e)}})});function v({isAppRouter:e,imgAttributes:t}){let r={as:"image",imageSrcSet:t.srcSet,imageSizes:t.sizes,crossOrigin:t.crossOrigin,referrerPolicy:t.referrerPolicy,...x(t.fetchPriority)};return e&&o.default.preload?(o.default.preload(t.src,r),null):(0,n.jsx)(l.default,{children:(0,n.jsx)("link",{rel:"preload",href:t.srcSet?void 0:t.src,...r},"__nimg-"+t.src+t.srcSet+t.sizes)})}let y=(0,s.forwardRef)((e,t)=>{let r=(0,s.useContext)(u.RouterContext),a=(0,s.useContext)(p.ImageConfigContext),i=(0,s.useMemo)(()=>{let e=g||a||d.imageConfigDefault,t=[...e.deviceSizes,...e.imageSizes].sort((e,t)=>e-t),r=e.deviceSizes.sort((e,t)=>e-t),i=e.qualities?.sort((e,t)=>e-t);return{...e,allSizes:t,deviceSizes:r,qualities:i,localPatterns:"u"<typeof window?a?.localPatterns:e.localPatterns}},[a]),{onLoad:o,onLoadingComplete:l}=e,m=(0,s.useRef)(o);(0,s.useEffect)(()=>{m.current=o},[o]);let h=(0,s.useRef)(l);(0,s.useEffect)(()=>{h.current=l},[l]);let[x,y]=(0,s.useState)(!1),[j,w]=(0,s.useState)(!1),{props:k,meta:N}=(0,c.getImgProps)(e,{defaultLoader:f.default,imgConf:i,blurComplete:x,showAltText:j});return(0,n.jsxs)(n.Fragment,{children:[(0,n.jsx)(b,{...k,unoptimized:N.unoptimized,placeholder:N.placeholder,fill:N.fill,onLoadRef:m,onLoadingCompleteRef:h,setBlurComplete:y,setShowAltText:w,sizesInput:e.sizes,ref:t}),N.preload?(0,n.jsx)(v,{isAppRouter:!r,imgAttributes:k}):null]})});("function"==typeof r.default||"object"==typeof r.default&&null!==r.default)&&void 0===r.default.__esModule&&(Object.defineProperty(r.default,"__esModule",{value:!0}),Object.assign(r.default,r),t.exports=r.default)},94909,(e,t,r)=>{"use strict";Object.defineProperty(r,"__esModule",{value:!0});var a={default:function(){return d},getImageProps:function(){return c}};for(var i in a)Object.defineProperty(r,i,{enumerable:!0,get:a[i]});let n=e.r(55682),s=e.r(8927),o=e.r(5500),l=n._(e.r(1948));function c(e){let{props:t}=(0,s.getImgProps)(e,{defaultLoader:l.default,imgConf:{deviceSizes:[640,750,828,1080,1200,1920,2048,3840],imageSizes:[32,48,64,96,128,256,384],qualities:[75],path:"/_next/image",loader:"default",dangerouslyAllowSVG:!1,unoptimized:!1}});for(let[e,r]of Object.entries(t))void 0===r&&delete t[e];return{props:t}}let d=o.Image},57688,(e,t,r)=>{t.exports=e.r(94909)},31713,e=>{"use strict";var t=e.i(43476),r=e.i(71645),a=e.i(22016),i=e.i(57688),n=e.i(62409);let s=[{id:1,name:"Menswear",count:124,color:"#2a2a2a"},{id:2,name:"Womenswear",count:98,color:"#1e1e1e"},{id:3,name:"Accessories",count:76,color:"#252525"},{id:4,name:"Footwear",count:45,color:"#1a1a1a"}],o=[{id:1,name:"Classic Oversized Hoodie",price:389e3,tag:"Bestseller",badge:"#c9a96e"},{id:2,name:"Slim Fit Chinos",price:549e3,tag:"New",badge:"#fff"},{id:3,name:"Leather Jacket",price:129e4,tag:"Limited",badge:"#c9a96e"},{id:4,name:"Minimal White Tee",price:189e3,tag:null,badge:null},{id:5,name:"jogger Pants",price:429e3,tag:"New",badge:"#fff"},{id:6,name:"Wool Blend Coat",price:189e4,tag:"Premium",badge:"#c9a96e"},{id:7,name:"Canvas Sneakers",price:699e3,tag:null,badge:null},{id:8,name:"Denim Jacket",price:875e3,tag:"Sale",badge:"#e74c3c"}],l=({number:e,suffix:a,label:i})=>{let{val:n,ref:s}=function(e,t=1200){let[a,i]=(0,r.useState)(0),n=(0,r.useRef)(null);return(0,r.useEffect)(()=>{let r=new IntersectionObserver(([a])=>{if(!a.isIntersecting)return;r.disconnect();let n=null,s=r=>{null===n&&(n=r);let a=Math.min((r-n)/t,1);i(Math.round(a*e)),a<1&&requestAnimationFrame(s)};requestAnimationFrame(s)},{threshold:.3});return n.current&&r.observe(n.current),()=>r.disconnect()},[e,t]),{val:a,ref:n}}(e);return(0,t.jsxs)("div",{className:"stat-item",ref:s,children:[(0,t.jsxs)("span",{className:"stat-number",children:[n,a]}),(0,t.jsx)("span",{className:"stat-label",children:i})]})},c=({product:e,onAddCart:n})=>{let[s,o]=(0,r.useState)(!1),l=e.badge??void 0,c="#e74c3c"===e.badge;return(0,t.jsxs)("div",{className:`product-card ${s?"hovered":""}`,onMouseEnter:()=>o(!0),onMouseLeave:()=>o(!1),children:[(0,t.jsxs)("div",{className:"product-img-wrap",children:[e.image?(0,t.jsx)(i.default,{src:e.image,alt:e.name,width:800,height:1e3,className:"product-img-placeholder",unoptimized:!0}):(0,t.jsx)("div",{className:"product-img-placeholder"}),e.tag&&(0,t.jsx)("span",{className:"product-tag",style:{background:c?"#e74c3c":"rgba(10,10,10,0.85)",color:c?"#fff":l},children:e.tag}),(0,t.jsxs)("div",{className:`product-quick-actions ${s?"visible":""}`,children:[(0,t.jsx)("button",{className:"quick-btn",type:"button",onClick:()=>n(e),children:(0,t.jsxs)("svg",{width:"18",height:"18",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.5",children:[(0,t.jsx)("circle",{cx:"9",cy:"21",r:"1"}),(0,t.jsx)("circle",{cx:"20",cy:"21",r:"1"}),(0,t.jsx)("path",{d:"M1 1h4l2.68 13.39a2 2 0 002 1.61h9.72a2 2 0 002-1.61L23 6H6"})]})}),(0,t.jsx)("button",{className:"quick-btn heart-btn",children:(0,t.jsx)("svg",{width:"18",height:"18",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.5",children:(0,t.jsx)("path",{d:"M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z"})})})]})]}),(0,t.jsxs)("div",{className:"product-info",children:[(0,t.jsx)("h4",{className:"product-name",children:e.name}),(0,t.jsx)("p",{className:"product-price",children:"Rp "+e.price.toLocaleString("id-ID")}),(0,t.jsx)(a.default,{href:`/products/${e.id}`,className:"detail-inline-link",children:"Lihat Detail"})]})]})};function d(){let[e,i]=(0,r.useState)(0),[d,p]=(0,r.useState)(null),[u,f]=(0,r.useState)("");(0,r.useEffect)(()=>{let e=setInterval(()=>i(e=>(e+1)%3),5e3);return()=>clearInterval(e)},[]),(0,r.useEffect)(()=>{(async()=>{try{let e=await fetch("/api/products",{cache:"no-store"}),t=await e.json();if(t.ok){let e=t.data.filter(e=>"active"===e.status).map(e=>({id:e.id,name:e.name,price:e.price,discount:e.discount||0,tag:e.discount>0?"Promo":"New",badge:e.discount>0?"#e74c3c":"#fff",image:e.image||void 0}));p(e)}}catch{p(null)}})()},[]);let m=d&&d.length>0?d:o,g=m.filter(e=>e.name.toLowerCase().includes(u.trim().toLowerCase())),h=m.slice(0,4),x=m.filter(e=>(e.discount||0)>0).slice(0,4),b=[{sub:"Koleksi Terbaru 2026",title:"Tampil Beda,",title2:"Tampil Percaya Diri",cta:"Jelajahi Koleksi"},{sub:"Edisi Terbatas",title:"Gaya Yang",title2:"Tak Lekang Waktu",cta:"Lihat Koleksi"},{sub:"Premium Selection",title:"Kualitas Terbaik",title2:"Untuk Anda",cta:"Belanja Sekarang"}],v=e=>{let t=e.discount?Math.max(0,e.price-Math.floor(e.price*e.discount/100)):e.price;(0,n.addToCart)({productId:e.id,name:e.name,price:t,qty:1,image:e.image}).catch(()=>{alert("Silakan login dulu untuk menambah keranjang")})};return(0,t.jsxs)(t.Fragment,{children:[(0,t.jsx)("style",{children:`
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
      `}),(0,t.jsxs)("div",{className:"page",children:[(0,t.jsxs)("section",{className:"hero",children:[(0,t.jsx)("div",{className:"hero-bg"}),(0,t.jsx)("div",{className:"hero-shape hero-shape-1"}),(0,t.jsx)("div",{className:"hero-shape hero-shape-2"}),(0,t.jsx)("div",{className:"hero-shape hero-shape-3"}),(0,t.jsx)("div",{className:"hero-grain"}),(0,t.jsxs)("div",{className:"hero-content",children:[(0,t.jsx)("p",{className:"hero-sub",children:b[e].sub},`sub-${e}`),(0,t.jsxs)("h1",{className:"hero-title",children:[(0,t.jsx)("span",{className:"line",children:b[e].title}),(0,t.jsx)("span",{className:"line",children:b[e].title2})]},`title-${e}`),(0,t.jsx)("div",{className:"hero-cta",children:(0,t.jsxs)("a",{href:"#",children:[b[e].cta,(0,t.jsxs)("svg",{width:"16",height:"16",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"2",children:[(0,t.jsx)("line",{x1:"5",y1:"12",x2:"19",y2:"12"}),(0,t.jsx)("polyline",{points:"12 5 19 12 12 19"})]})]})})]}),(0,t.jsx)("div",{className:"hero-dots",children:b.map((r,a)=>(0,t.jsx)("button",{className:`hero-dot ${e===a?"active":""}`,onClick:()=>i(a)},a))})]}),(0,t.jsxs)("div",{className:"stats-strip",children:[(0,t.jsx)(l,{number:5e3,suffix:"+",label:"Happy Customers"}),(0,t.jsx)(l,{number:200,suffix:"+",label:"Produk Tersedia"}),(0,t.jsx)(l,{number:50,suffix:"+",label:"Brand Ternama"}),(0,t.jsx)(l,{number:100,suffix:"%",label:"Kualitas Terjamin"})]}),(0,t.jsxs)("div",{className:"section",children:[(0,t.jsxs)("div",{className:"section-header",children:[(0,t.jsxs)("h2",{children:["Jelajahi ",(0,t.jsx)("span",{children:"Kategori"})]}),(0,t.jsx)("a",{href:"#",children:"Lihat Semua →"})]}),(0,t.jsx)("div",{className:"cat-grid",children:s.map(e=>(0,t.jsxs)("div",{className:"cat-card",children:[(0,t.jsx)("div",{className:"cat-bg",style:{background:e.color}}),(0,t.jsx)("div",{className:"cat-overlay"}),(0,t.jsx)("div",{className:"cat-arrow",children:(0,t.jsxs)("svg",{viewBox:"0 0 24 24",children:[(0,t.jsx)("line",{x1:"7",y1:"17",x2:"17",y2:"7"}),(0,t.jsx)("polyline",{points:"7 7 17 7 17 17"})]})}),(0,t.jsxs)("div",{className:"cat-content",children:[(0,t.jsx)("h3",{children:e.name}),(0,t.jsxs)("p",{children:[e.count," Items"]})]})]},e.id))})]}),(0,t.jsxs)("div",{className:"section",style:{paddingTop:0},children:[(0,t.jsxs)("div",{className:"section-header",children:[(0,t.jsxs)("h2",{children:["Produk ",(0,t.jsx)("span",{children:"Promo"})]}),(0,t.jsx)("a",{href:"#",children:"Lihat Semua â†’"})]}),(0,t.jsx)("div",{className:"product-grid",children:(x.length>0?x:m.slice(0,4)).map(e=>(0,t.jsx)(c,{product:e,onAddCart:v},e.id))})]}),(0,t.jsxs)("div",{className:"section",style:{paddingTop:0},children:[(0,t.jsxs)("div",{className:"section-header",children:[(0,t.jsxs)("h2",{children:["Produk ",(0,t.jsx)("span",{children:"Terbaru"})]}),(0,t.jsx)("a",{href:"#",children:"Lihat Semua â†’"})]}),(0,t.jsx)("div",{className:"product-grid",children:h.map(e=>(0,t.jsx)(c,{product:e,onAddCart:v},e.id))})]}),(0,t.jsxs)("div",{className:"info-banner",children:[(0,t.jsx)("strong",{children:"INFO TOKO"}),(0,t.jsx)("p",{children:"Gratis ongkir Jabodetabek • CS WhatsApp 09.00 - 21.00 • Garansi tukar size 7 hari"})]}),(0,t.jsxs)("div",{className:"section",style:{paddingTop:0},children:[(0,t.jsxs)("div",{className:"section-header",children:[(0,t.jsxs)("h2",{children:["Koleksi ",(0,t.jsx)("span",{children:"Terpilih"})]}),(0,t.jsx)("a",{href:"#",children:"Lihat Semua →"})]}),(0,t.jsxs)("div",{className:"home-search",children:[(0,t.jsx)("input",{type:"search",placeholder:"Cari produk terbaru...",value:u,onChange:e=>f(e.target.value)}),(0,t.jsx)("button",{children:"Search"})]}),(0,t.jsx)("div",{className:"product-grid",children:g.map(e=>(0,t.jsx)(c,{product:e,onAddCart:v},e.id))})]}),(0,t.jsxs)("div",{className:"promo-banner",children:[(0,t.jsx)("div",{className:"promo-bg"}),(0,t.jsx)("div",{className:"promo-accent promo-accent-1"}),(0,t.jsx)("div",{className:"promo-accent promo-accent-2"}),(0,t.jsxs)("div",{className:"promo-content",children:[(0,t.jsx)("p",{className:"promo-label",children:"Penawaran Spesial"}),(0,t.jsx)("h2",{children:"DISKON HINGGA 70%"}),(0,t.jsx)("p",{children:"Jangan lewatkan kesempatan emas ini untuk mendapatkan koleksi pilihan dengan harga terbaik"}),(0,t.jsx)("a",{href:"#",className:"promo-btn",children:"Belanja Sekarang"})]})]}),(0,t.jsx)("section",{className:"detail-section",children:(0,t.jsxs)("div",{className:"section-header",style:{marginBottom:0},children:[(0,t.jsxs)("h2",{children:["Detail ",(0,t.jsx)("span",{children:"Produk"})]}),(0,t.jsx)(a.default,{href:"/detail-produk",children:"Buka Form Detail"})]})})]})]})}e.s(["default",()=>d])}]);