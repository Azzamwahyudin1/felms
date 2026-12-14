import React, { useEffect, useState } from "react";
import {
  authApi,
  clearSession,
  dashboardApi,
  getStoredUser,
  getToken,
  kelasApi,
  materiApi,
  pendaftaranApi,
  setSession,
  tugasApi,
} from "./service/index.js";
import {
  formatDateTime,
  fromDateTimeLocal,
  mergeMembersWithSubmissions,
  toDateTimeLocal,
  toKelas,
  toLanjutMateri,
  toMateri,
  toMember,
  toNilaiTerbaru,
  toPendaftaran,
  toPengumpulan,
  toTenggat,
  toTugas,
  toUser,
} from "./service/adapters.js";

/* Ikon SVG lokal (tanpa pustaka ikon, agar tidak ada risiko dua salinan React) */
const Ico = ({ size = 18, children }) => (
  <svg className="ic" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{children}</svg>
);
const Home = (p) => <Ico {...p}><path d="M3 11l9-8 9 8v9a1 1 0 01-1 1h-5v-6H9v6H4a1 1 0 01-1-1z" /></Ico>;
const BookOpen = (p) => <Ico {...p}><path d="M4 4h6a3 3 0 013 3v13a2 2 0 00-2-2H4zM20 4h-6a3 3 0 00-3 3v13a2 2 0 012-2h7z" /></Ico>;
const Search = (p) => <Ico {...p}><circle cx="11" cy="11" r="7" /><path d="M21 21l-4.3-4.3" /></Ico>;
const User = (p) => <Ico {...p}><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0116 0" /></Ico>;
const LogOut = (p) => <Ico {...p}><path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9" /></Ico>;
const Menu = (p) => <Ico {...p}><path d="M4 6h16M4 12h16M4 18h16" /></Ico>;

const CSS = `@import url('https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@600;700;800&family=Plus+Jakarta+Sans:wght@400;500;600;700&family=Caveat:wght@600;700&display=swap');
:root{color-scheme:light;--bg:#FFFFFF;--bg2:#F8FAFC;--card:#FFFFFF;--ink:#0F172A;--mut:#475569;--line:#E2E8F0;--pri:#2563EB;--priS:#EFF6FF;--ok:#15803D;--okS:#F0FDF4;--warn:#B45309;--warnS:#FFFBEB;--err:#B91C1C;--errS:#FEF2F2;box-sizing:border-box;padding-top:env(safe-area-inset-top,0px)}
*,*:before,*:after{box-sizing:inherit}html{scroll-padding-top:env(safe-area-inset-top,0px);height:100%}
body{margin:0;height:100%;background:var(--bg);color:var(--ink);font:15px/1.55 'Plus Jakarta Sans',system-ui,-apple-system,'Segoe UI',sans-serif}
h1,h2,h3,p{margin:0}h1{font-size:22px;font-weight:700;letter-spacing:-.01em}h2{font-size:16px;font-weight:600}h3{font-size:14px;font-weight:600}
.mut{color:var(--mut)}.sm{font-size:13px}button,input,select,textarea{font:inherit;color:inherit}
a{color:var(--pri);text-decoration:none}:focus-visible{outline:2px solid var(--pri);outline-offset:2px}
.btn{display:inline-flex;align-items:center;gap:6px;justify-content:center;border:1px solid var(--line);background:var(--card);padding:8px 14px;border-radius:8px;font-weight:600;font-size:14px;cursor:pointer;min-height:38px}
.btn.p{background:var(--pri);border-color:var(--pri);color:#fff}[data-theme=dark] .btn.p{color:#0B1220}.btn.g{border-color:transparent;background:none;color:var(--mut)}.btn:hover{filter:brightness(.97)}.btn.sm{padding:5px 10px;min-height:30px;font-size:13px}
.btn.ok{background:#15803D;border-color:#15803D;color:#fff}.btn.dg{background:#DC2626;border-color:#DC2626;color:#fff}.btn.wn{background:#FACC15;border-color:#FACC15;color:#0F172A}
.btn.ok-s{background:var(--okS);border-color:#BBF7D0;color:var(--ok)}.btn.dg-s{background:var(--errS);border-color:#FECACA;color:var(--err)}.btn.wn-s{background:var(--warnS);border-color:#FDE68A;color:var(--warn)}
.nav.out{color:var(--err)}.card.k-i{border-left:4px solid var(--pri)}.card.k-s{border-left:4px solid #16A34A}.card.k-w{border-left:4px solid #FACC15}.card.k-e{border-left:4px solid #DC2626}
.in{width:100%;border:1px solid var(--line);background:var(--card);border-radius:8px;padding:9px 12px;min-height:40px}.in:focus{border-color:var(--pri)}
label{display:block;font-size:13px;font-weight:600;margin:14px 0 5px}.err{color:var(--err);font-size:13px;margin-top:4px}
.badge{display:inline-block;font-size:12px;font-weight:600;padding:2px 9px;border-radius:99px;background:var(--bg2);color:var(--mut);white-space:nowrap}.badge.i{background:var(--priS);color:var(--pri)}.badge.s{background:var(--okS);color:var(--ok)}.badge.w{background:var(--warnS);color:var(--warn)}.badge.e{background:var(--errS);color:var(--err)}
.card{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:20px}.card.h{padding:0;overflow:hidden}
.bar{height:6px;background:var(--bg2);border-radius:9px;overflow:hidden}.bar i{display:block;height:100%;background:var(--pri);border-radius:9px}
/* shell */
#app{display:grid;grid-template-columns:240px 1fr;height:100%}.lms{color:var(--ink);text-align:left;font:15px/1.55 'Plus Jakarta Sans',system-ui,-apple-system,'Segoe UI',sans-serif;background:transparent}.lms h1,.lms h2,.lms h3,.lms label{color:inherit}.lms .auth .card{text-align:left}
.side{background:var(--card);border-right:1px solid var(--line);padding:20px 14px;display:flex;flex-direction:column;gap:4px;overflow:auto}
.brand{display:flex;gap:10px;align-items:center;font-weight:700;padding:0 8px 18px}.logo{width:32px;height:32px;border-radius:22%;background:url(data:image/png;base64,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) center/cover no-repeat;color:transparent;font-size:0;flex:none;overflow:hidden}
.nav{display:flex;gap:10px;align-items:center;padding:9px 10px;border-radius:8px;color:var(--mut);font-weight:500;cursor:pointer;border:0;background:none;text-align:left;width:100%}
.nav.on{background:var(--priS);color:var(--pri);font-weight:600}.nav svg,.ic{width:18px;height:18px;stroke:currentColor;fill:none;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round;flex:none}
.main{display:flex;flex-direction:column;min-width:0;height:100%}
.top{display:flex;gap:12px;align-items:center;padding:12px 28px;background:var(--card);border-bottom:1px solid var(--line)}
.top .sr{flex:1;max-width:420px}.av{width:34px;height:34px;border-radius:50%;background:var(--priS);color:var(--pri);display:grid;place-items:center;font-weight:700;font-size:13px;flex:none}
.page{padding:28px;overflow:auto;flex:1}.wrap{max-width:1080px;margin:0 auto}
.hd{display:flex;gap:12px;align-items:flex-start;justify-content:space-between;flex-wrap:wrap;margin-bottom:22px}
.grid{display:grid;gap:16px;grid-template-columns:repeat(auto-fill,minmax(280px,1fr))}.two{display:grid;gap:16px;grid-template-columns:2fr 1fr}
.row{display:flex;align-items:center;gap:12px;padding:14px 18px;border-top:1px solid var(--line)}.row:first-child{border-top:0}.row .g1{flex:1;min-width:0}
.tabs{display:flex;gap:4px;border-bottom:1px solid var(--line);margin:18px 0;overflow-x:auto}.tab{padding:9px 14px;border:0;background:none;color:var(--mut);font-weight:600;border-bottom:2px solid transparent;cursor:pointer;white-space:nowrap}.tab.on{color:var(--pri);border-color:var(--pri)}
.tw{overflow-x:auto}table{width:100%;border-collapse:collapse;font-size:14px}th{text-align:left;font-size:12px;color:var(--mut);font-weight:600;background:var(--bg);padding:10px 16px;white-space:nowrap}td{padding:12px 16px;border-top:1px solid var(--line);white-space:nowrap}
.cl{cursor:pointer}.cl:hover{border-color:var(--pri)}.kode{font-family:ui-monospace,Menlo,monospace;font-size:12px;background:var(--bg2);padding:2px 7px;border-radius:6px}
.stat{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px;margin-bottom:20px}.stat b{font-size:24px;display:block}
.empty{text-align:center;padding:36px 16px;color:var(--mut)}
/* auth */
.auth{min-height:100%;display:grid;place-items:center;padding:24px;background:var(--bg2)}.auth .card{width:100%;max-width:420px;padding:28px}
.seg{display:grid;grid-template-columns:1fr 1fr;background:var(--bg2);padding:3px;border-radius:9px;margin:14px 0 2px}.seg button{border:0;background:none;padding:7px;border-radius:7px;font-weight:600;color:var(--mut);cursor:pointer}.seg .on{background:var(--card);color:var(--ink);box-shadow:0 1px 2px rgba(15,23,42,.1)}
/* reader */
.rd{display:grid;grid-template-columns:300px 1fr;height:100%;transition:grid-template-columns .2s}.rd.c{grid-template-columns:0 1fr}.rd.c .rs{display:none}
.rs{background:var(--card);border-right:1px solid var(--line);overflow:auto;padding:16px}.mi{display:flex;gap:10px;padding:10px;border-radius:8px;cursor:pointer;align-items:flex-start;font-size:14px;border:0;background:none;width:100%;text-align:left}.mi.on{background:var(--priS);color:var(--pri);font-weight:600}.dot{width:18px;height:18px;border-radius:50%;border:2px solid var(--line);flex:none;margin-top:2px;display:grid;place-items:center;font-size:10px}.dot.d{background:var(--ok);border-color:var(--ok);color:#fff}
.rp{overflow:auto;padding:28px}.read{max-width:720px;margin:0 auto}.read h1{font-size:26px;margin:10px 0 16px}.read p{margin:0 0 14px;line-height:1.75}
pre{background:#0F172A;color:#E2E8F0;padding:16px;border-radius:10px;overflow-x:auto;font-size:13px;line-height:1.6;margin:0 0 16px}
.pdf{border:1px solid var(--line);border-radius:10px;overflow:hidden;margin-bottom:16px}.pdf .tb{background:var(--bg2);padding:8px 14px;display:flex;justify-content:space-between;font-size:13px}.pdf .pg{background:#fff;color:#0F172A;height:300px;padding:28px;display:grid;gap:9px;align-content:start}.ln{height:9px;background:#E2E8F0;border-radius:4px}
.rnav{display:flex;justify-content:space-between;gap:10px;margin-top:28px;padding-top:18px;border-top:1px solid var(--line)}
.mb{display:none}.toast{position:fixed;left:50%;bottom:24px;transform:translateX(-50%);background:var(--ink);color:var(--bg);padding:10px 16px;border-radius:9px;font-size:14px;z-index:9;box-shadow:0 4px 14px rgba(0,0,0,.2)}
.ov{position:fixed;inset:0;background:rgba(15,23,42,.45);display:grid;place-items:center;padding:16px;z-index:8}.ov .card{width:100%;max-width:460px;max-height:90%;overflow:auto}
@media(max-width:820px){
#app{grid-template-columns:1fr}.side{display:none}.page{padding:18px 16px 84px}.top{padding:10px 16px}.top .sr{display:none}.top .sp{flex:1}
.mb{display:flex;position:fixed;left:0;right:0;bottom:0;background:var(--card);border-top:1px solid var(--line);padding:6px 4px calc(6px + env(safe-area-inset-bottom,0px));z-index:5}
.mb .nav{flex-direction:column;gap:2px;font-size:11px;align-items:center;justify-content:center;padding:6px 2px}
.two{grid-template-columns:1fr}.rd,.rd.c{grid-template-columns:1fr}.rd:not(.c) .rbd{display:block;position:fixed;inset:0;background:rgba(15,23,42,.4);z-index:6}.rs{position:fixed;inset:0 20% 0 0;z-index:7;box-shadow:4px 0 20px rgba(0,0,0,.2)}.rd.c .rs{display:none}.rd:not(.c) .rs{display:block}.rp{padding:18px 16px 40px}
th,td{padding:10px 12px}.hd .btn{flex:none}}
@media(prefers-reduced-motion:reduce){*{transition:none!important}}
/* tema "Halaman": indigo + emas dari logo, kertas bergaris */
:root{--bg:#FAFBFF;--bg2:#F1F5F9;--card:#fff;--ink:#0F172A;--mut:#475569;--line:#E2E8F0;--indigo:#2B3A9E;--gold:#FBCB55;--arcs:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 200' fill='none' stroke='%23FBCB55' stroke-width='9' stroke-linecap='round'%3E%3Cpath d='M20 70C45 140 110 170 185 185'/%3E%3Cpath d='M95 30C95 100 130 150 185 185'/%3E%3Cpath d='M150 10C140 80 160 140 185 185'/%3E%3C/svg%3E")}
body{background:repeating-linear-gradient(#FAFBFF 0 31px,#EEF2FF 31px 32px)}
h1,.greet,.stat b,.wm,.hero h2{font-family:'Bricolage Grotesque','Plus Jakarta Sans',system-ui,sans-serif}h1{font-weight:700;letter-spacing:-.02em}
.greet{font-size:42px;line-height:1.1;font-weight:800;letter-spacing:-.03em}mark{background:linear-gradient(transparent 58%,#FDE68A 58%);color:inherit;padding:0 4px;margin:0 -4px}
.lb,.lbl{font-size:11px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:var(--mut)}.cd{font-size:13px;font-weight:600;color:var(--pri)}.xs{font-size:12px;color:var(--mut)}
.btn{border-radius:10px}.card,.pdf{border-radius:14px;box-shadow:0 1px 2px rgba(15,23,42,.04)}.in{border-radius:10px}.top{background:transparent;border:0}.top .sr{border-radius:99px}
.tabs{border:0;gap:6px}.tab{border:1px solid var(--line);border-radius:99px;padding:7px 16px;background:#fff}.tab.on{background:var(--indigo);border-color:var(--indigo);color:#fff}
th{font-size:11px;letter-spacing:.08em;text-transform:uppercase;background:#F8FAFC}.bar i{background:linear-gradient(90deg,#2563EB,#6366F1)}
.grid>.card.cl{border-top:4px solid var(--indigo)}.grid>.card.cl:nth-child(3n+2){border-top-color:var(--gold)}.grid>.card.cl:nth-child(3n+3){border-top-color:#2563EB}
.hero{position:relative;overflow:hidden;display:flex;gap:24px;align-items:center;background:linear-gradient(135deg,#2E3192,#2563EB);color:#fff;border-radius:20px;padding:30px;margin-bottom:26px}
.hero:after{content:'';position:absolute;right:-10px;bottom:-10px;width:230px;height:230px;background:var(--arcs) no-repeat center/contain;opacity:.4}.hero>div{position:relative;z-index:1;max-width:520px}
.hero h2{font-size:28px;line-height:1.2;font-weight:700;letter-spacing:-.02em;margin:10px 0 8px;color:#fff}.hero .lbl,.hero .cd{color:var(--gold)}.hero .mut{color:rgba(255,255,255,.85)}.hero .logo{display:none}
.hero .btn.p{background:var(--gold);border-color:var(--gold);color:#1E1B4B;box-shadow:none}.hero .btn:not(.p){background:rgba(255,255,255,.12);color:#fff;border-color:rgba(255,255,255,.35)}
.ck{display:flex;gap:14px;align-items:center;background:#fff;border:1px solid var(--line);border-radius:12px;padding:14px 16px;margin-top:10px}.ck h2{font-size:15px}.ck h2 .badge{margin-left:8px;vertical-align:middle}
.bx{width:34px;height:34px;border-radius:50%;display:grid;place-items:center;background:var(--okS);color:var(--ok);font-weight:700;flex:none}.ck.w .bx{background:#FEF3C7;color:#92400E;font-size:12px}
.auth{background:linear-gradient(150deg,#2E3192,#2563EB);position:relative;overflow:hidden}.auth:after{content:'';position:absolute;right:4%;bottom:4%;width:300px;height:300px;background:var(--arcs) no-repeat center/contain;opacity:.3}.auth .card{border-radius:20px;position:relative;z-index:1;box-shadow:0 20px 50px rgba(15,23,42,.3)}
.wm{font-size:18px;font-weight:700;letter-spacing:-.01em}.me{display:flex;gap:10px;align-items:center}.me b{font-size:14px;display:block;line-height:1.2}
@media(min-width:821px){#app{grid-template-columns:276px 1fr}.side{margin:16px 0 16px 16px;height:calc(100% - 32px);border:0;border-radius:20px;padding:18px 14px;background:linear-gradient(165deg,#2E3192,#2563EB);color:#fff;position:relative;overflow:auto}
.side:after{content:'';position:absolute;right:-30px;bottom:70px;width:200px;height:200px;background:var(--arcs) no-repeat center/contain;opacity:.16;pointer-events:none}.side>*{position:relative;z-index:1}
.side .brand{color:#fff;padding:2px 6px 16px}.side .logo{box-shadow:0 0 0 2px rgba(255,255,255,.35)}.side .nav{color:rgba(255,255,255,.8)}.side .nav:hover{background:rgba(255,255,255,.08)}.side .nav.on{background:rgba(255,255,255,.14);color:#fff}.side .nav.on:before{content:'';position:absolute;left:-14px;top:8px;bottom:8px;width:4px;border-radius:0 4px 4px 0;background:var(--gold)}
.side .lb{color:rgba(255,255,255,.55);padding:0 6px;margin:16px 0 6px}.due{background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.18);border-radius:12px;padding:12px}.due .lb{color:var(--gold);margin:0 0 4px;padding:0}.due b{display:block;font-size:14px;line-height:1.35}.due .gd{color:var(--gold);font-weight:600;font-size:13px;margin-top:4px}
.me{padding:12px 6px 0;border-top:1px solid rgba(255,255,255,.15)}.me .av{background:var(--gold);color:#1E1B4B}.me .xs{color:rgba(255,255,255,.65)}.me a{color:#fff;opacity:.8}}
@media(max-width:820px){.greet{font-size:32px}.hero{flex-direction:column;align-items:flex-start;padding:22px}.hero h2{font-size:22px}}
/* ===== coretan catatan: animasi + doodle latar ===== */
.rbd{display:none}.rp{min-width:0}.lms{position:relative}.lms #app,.lms .rd{position:relative;z-index:1}
.doodles{position:fixed;inset:0;z-index:0;pointer-events:none;overflow:hidden}.auth .doodles{position:absolute}
.doodles svg{position:absolute;fill:none;stroke:#2B3A9E;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;opacity:.17;animation:drift var(--t,9s) ease-in-out infinite;transform:rotate(var(--r))}
.doodles svg.g{stroke:#D69E00;opacity:.34}.doodles path{vector-effect:non-scaling-stroke;stroke-dasharray:1;stroke-dashoffset:1;animation:draw 2.2s ease forwards}
.doodles.light svg{stroke:#fff;opacity:.2}.doodles.light svg.g{stroke:#FBCB55;opacity:.45}
@keyframes drift{0%,100%{transform:translate(0,0) rotate(var(--r))}50%{transform:translate(10px,-16px) rotate(calc(var(--r) + 7deg))}}
@keyframes draw{to{stroke-dashoffset:0}}
@keyframes rise{from{opacity:0;transform:translateY(14px)}}
@keyframes pop{from{opacity:0;transform:scale(.94) rotate(-1.2deg)}}
@keyframes swing{from{opacity:0;transform:rotate(-3deg) translateY(-14px)}}
@keyframes hl{to{background-size:100% 100%}}
@keyframes grow{from{transform:scaleX(0)}}
@keyframes wig{0%,100%{transform:rotate(0)}30%{transform:rotate(-1.6deg)}70%{transform:rotate(1.6deg)}}
@keyframes toast{from{opacity:0;transform:translate(-50%,18px) rotate(-2deg)}}
.wrap>*,.read>*{animation:rise .5s ease both}.wrap>:nth-child(2){animation-delay:.07s}.wrap>:nth-child(3){animation-delay:.14s}.wrap>:nth-child(4){animation-delay:.21s}.wrap>:nth-child(5){animation-delay:.28s}.wrap>:nth-child(n+6){animation-delay:.35s}
.auth .card{animation:swing .6s cubic-bezier(.2,.9,.3,1.2) both}.ov .card{animation:pop .25s ease both}.toast{animation:toast .35s ease both}
mark{background-repeat:no-repeat;background-size:0 100%;animation:hl .8s .5s ease forwards}
.nm{position:relative;display:inline-block}.under{position:absolute;left:0;bottom:-9px;width:100%;height:10px;fill:none;stroke:#2B3A9E;stroke-width:3;stroke-linecap:round;overflow:visible}
.under path,.arcs path{vector-effect:non-scaling-stroke;stroke-dasharray:1;stroke-dashoffset:1;animation:draw .9s 1s ease forwards}
.hero:after{display:none}.arcs{position:absolute;right:-10px;bottom:-10px;width:230px;height:230px;fill:none;stroke:#FBCB55;stroke-width:9;stroke-linecap:round;opacity:.5;pointer-events:none}.arcs path{vector-effect:none;animation-duration:1.3s;animation-delay:.3s}
.note{position:absolute;right:30px;top:16px;font:700 24px/1 Caveat,'Comic Sans MS',cursive;color:var(--gold);transform:rotate(-6deg);animation:rise .6s .9s both;z-index:1}
.card,.pdf{border-radius:14px 17px 15px 18px/17px 14px 18px 15px}.btn{border-radius:10px 12px 10px 13px/12px 10px 13px 10px}
.btn:not(:disabled):hover{animation:wig .4s ease}.card.cl{transition:transform .2s,border-color .2s}.card.cl:hover{transform:rotate(-.7deg) translateY(-3px)}.logo{transition:transform .3s}.brand:hover .logo{transform:rotate(-8deg) scale(1.08)}
.bar i{transform-origin:left;animation:grow 1s .2s ease both}.bx{animation:pop .4s .3s ease both}.dot.d{animation:pop .3s ease both}
.tab{transition:background .2s,color .2s,transform .15s}.tab:hover{transform:rotate(-1deg)}
@media(max-width:820px){.note{display:none}.doodles svg:nth-child(n+8){display:none}}
@media(prefers-reduced-motion:reduce){*,*:before,*:after{animation:none!important;transition:none!important}.doodles path,.under path,.arcs path{stroke-dashoffset:0!important}mark{background-size:100% 100%}}
`;

const KELAS0 = [
  { id: 1, kode: "DSG-101", nama: "Dasar Desain Antarmuka", peng: "Raka Pratama", desk: "Prinsip tata letak, warna, dan tipografi untuk pemula.", mine: 1, st: "berlangsung" },
  { id: 2, kode: "PYT-201", nama: "Pemrograman Python Dasar", peng: "Raka Pratama", desk: "Variabel, fungsi, dan struktur data dengan contoh praktik.", mine: 1, st: "belum" },
  { id: 3, kode: "STA-110", nama: "Statistika untuk Pemula", peng: "Sinta Wulandari", desk: "Ukuran pemusatan, sebaran, dan visualisasi data.", mine: 0, st: "belum" },
];
const MATERI0 = [
  { id: 1, t: "Pengantar prinsip desain", j: "TEKS", d: 1 },
  { id: 2, t: "Hierarki visual dan tata letak", j: "PDF", d: 1 },
  { id: 3, t: "Sistem warna dan kontras", j: "TEKS", d: 1 },
  { id: 4, t: "Contoh kode: token desain", j: "TEKS", d: 0 },
  { id: 5, t: "Referensi: panduan aksesibilitas", j: "TAUTAN", d: 0 },
];
const TUGAS0 = [
  { id: 1, t: "Analisis tata letak aplikasi favorit", due: "12 Des 2026, 23:59", max: 100, sub: 1, nilai: 88 },
  { id: 2, t: "Palet warna untuk aplikasi belajar", due: "19 Des 2026, 23:59", max: 100, sub: 0, nilai: null },
  { id: 3, t: "Kritik desain halaman login", due: "5 Des 2026, 23:59", max: 50, sub: 0, nilai: null, late: 1 },
];
const MURID0 = [
  { n: "Dina Anggraini", ni: "2201001", tg: "3 Nov 2026", s: "berlangsung", k: "Sudah", w: "11 Des, 20:14", v: null, late: 0 },
  { n: "Bagas Setiawan", ni: "2201014", tg: "3 Nov 2026", s: "selesai", k: "Sudah", w: "12 Des, 23:41", v: 92, late: 0 },
  { n: "Citra Lestari", ni: "2201022", tg: "5 Nov 2026", s: "berlangsung", k: "Sudah", w: "13 Des, 08:05", v: null, late: 1 },
  { n: "Eko Nugroho", ni: "2201031", tg: "9 Nov 2026", s: "belum", k: "Belum", w: "–", v: null, late: 0 },
  { n: "Farah Adelia", ni: "2201040", tg: "12 Nov 2026", s: "berlangsung", k: "Belum", w: "–", v: null, late: 0 },
];

const JL = { TEKS: "Teks", PDF: "PDF", TAUTAN: "Tautan" };
const Badge = ({ t = "", children }) => <span className={`badge ${t}`}>{children}</span>;
const Status = ({ s }) => {
  const [t, l] = { belum: ["", "Belum dimulai"], berlangsung: ["i", "Berlangsung"], selesai: ["s", "Selesai"] }[s];
  return <Badge t={t}>{l}</Badge>;
};
const A = ({ c, to, children, ...p }) => (
  <a href={"#" + to} {...p} onClick={(e) => { e.preventDefault(); c.go(to); }}>{children}</a>
);
const onEnter = (fn) => (e) => e.key === "Enter" && fn();
const pesanError = (e) => {
  if (e?.errors) {
    const first = Object.values(e.errors)[0];
    if (Array.isArray(first) && first.length) return String(first[0]);
    if (first) return String(first);
  }
  return e?.message || "Terjadi kesalahan. Coba lagi.";
};

/* ---------- Doodle & coretan ---------- */
const D = [
  { x: "36%", y: "7%", w: 40, vb: "0 0 24 24", r: 12, t: 8, g: 1, d: "M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.5 6.7 19.4l1.2-6L3.4 9.3l6-.7z" },
  { x: "88%", y: "10%", w: 64, vb: "0 0 64 64", r: -8, t: 10, d: "M32 32c3-4 9-2 9 4s-8 10-15 6-6-15 3-20 22-2 26 10" },
  { x: "56%", y: "3%", w: 90, vb: "0 0 64 64", r: -4, t: 11, d: "M2 32c6-14 10 14 15 0s10 14 15 0 10 14 15 0 10 14 15 0" },
  { x: "91%", y: "40%", w: 72, vb: "0 0 64 64", r: 14, t: 9, g: 1, d: "M8 56l4-14 30-30 10 10-30 30zM38 16l10 10M12 42l10 10" },
  { x: "42%", y: "80%", w: 60, vb: "0 0 64 64", r: -10, t: 12, d: "M24 48h16M26 55h12M32 6a16 16 0 00-8 30c2 2 2 6 2 6h12s0-4 2-6a16 16 0 00-8-30z" },
  { x: "62%", y: "88%", w: 90, vb: "0 0 64 64", r: 6, t: 10, d: "M4 44C20 10 42 8 58 24M58 24l-12-1M58 24l-2 12" },
  { x: "78%", y: "68%", w: 26, vb: "0 0 16 16", r: 20, t: 7, g: 1, d: "M8 2v12M2 8h12" },
  { x: "31%", y: "58%", w: 70, vb: "0 0 64 64", r: 8, t: 13, d: "M32 6c16-2 26 12 24 26S42 60 26 56 4 36 10 20 24 8 44 10" },
  { x: "85%", y: "80%", w: 80, vb: "0 0 56 56", r: -6, t: 9, d: "M4 10c10-4 18-4 24 2 6-6 14-6 24-2v34c-10-4-18-4-24 2-6-6-14-6-24-2zM28 12v34" },
  { x: "94%", y: "62%", w: 36, vb: "0 0 48 48", r: 10, t: 8, g: 1, d: "M6 26l12 12L42 8" },
  { x: "70%", y: "27%", w: 30, vb: "0 0 24 24", r: -14, t: 9, d: "M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.5 6.7 19.4l1.2-6L3.4 9.3l6-.7z" },
  { x: "27%", y: "91%", w: 70, vb: "0 0 64 64", r: -3, t: 11, g: 1, d: "M2 32c6-14 10 14 15 0s10 14 15 0 10 14 15 0 10 14 15 0" },
  { x: "51%", y: "69%", w: 22, vb: "0 0 16 16", r: -12, t: 8, g: 1, d: "M8 2v12M2 8h12" },
];
const Doodles = ({ light }) => (
  <div className={`doodles ${light ? "light" : ""}`} aria-hidden="true">
    {D.map((o, i) => (
      <svg key={i} viewBox={o.vb} className={o.g ? "g" : ""} style={{ left: o.x, top: o.y, width: o.w, "--r": o.r + "deg", "--t": o.t + "s" }}>
        <path pathLength="1" d={o.d} style={{ animationDelay: i * 0.15 + "s" }} />
      </svg>
    ))}
  </div>
);
const Under = () => <svg className="under" viewBox="0 0 120 10" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M2 7c12-6 24 3 38-1s26 3 40-1 28 2 38-2" /></svg>;
const Arcs = ({ note }) => (
  <>
    <svg className="arcs" viewBox="0 0 200 200" aria-hidden="true">
      <path pathLength="1" d="M20 70C45 140 110 170 185 185" /><path pathLength="1" style={{ animationDelay: ".6s" }} d="M95 30C95 100 130 150 185 185" /><path pathLength="1" style={{ animationDelay: ".9s" }} d="M150 10C140 80 160 140 185 185" />
    </svg>
    {note && <span className="note">{note}</span>}
  </>
);

/* ---------- Layout ---------- */
function Shell({ c, active, children }) {
  const m = c.role === "murid";
  const nav = m
    ? [[Home, "Beranda", "/m"], [BookOpen, "Kelas Saya", "/m/kelas"], [Search, "Cari Kelas", "/m/katalog"], [User, "Profil", "/profil"]]
    : [[Home, "Beranda", "/p"], [BookOpen, "Kelas Saya", "/p/kelas"], [User, "Profil", "/profil"]];
  const items = nav.map(([I, l, to]) => (
    <button key={to} className={`nav ${active === to ? "on" : ""}`} onClick={() => c.go(to)}><I size={18} /><span>{l}</span></button>
  ));
  const name = c.user?.nama_lengkap || (m ? "Murid" : "Pengajar");
  const nxt = c.tenggat?.[0] || c.tugas.find((t) => !t.sub && !t.late);
  const nb = c.dashboard?.ringkasan?.perlu_dinilai ?? c.murid.filter((x) => x.k === "Sudah" && x.v == null).length;
  return (
    <div id="app">
      <aside className="side">
        <div className="brand"><span className="logo">K</span><div className="wm">Kelas Online</div></div>
        <div className="due">
          <div className="lb">{m ? "Tenggat terdekat" : "Perlu dinilai"}</div>
          <b>{m ? (nxt ? nxt.t : "Tidak ada tenggat") : "Pengumpulan murid"}</b>
          <div className="gd">{m ? (nxt ? nxt.due : "Semua tugas terkumpul") : nb + " menunggu dinilai"}</div>
        </div>
        <div className="lb">Menu</div>
        {items}
        <div style={{ flex: 1 }} />
        <div className="me">
          <span className="av">{name.slice(0, 2).toUpperCase()}</span>
          <div className="g1"><b>{name}</b><div className="xs">{m ? "Murid" : "Pengajar"}</div></div>
          <a href="#/masuk" title="Keluar" aria-label="Keluar" onClick={(e) => { e.preventDefault(); c.logout(); }}><LogOut size={18} /></a>
        </div>
      </aside>
      <div className="main">
        <header className="top">
          <input className="in sr" aria-label="Cari" placeholder={m ? "Cari kelas atau nama pengajar" : "Cari kelas atau murid"} onKeyDown={onEnter(() => c.go(m ? "/m/katalog" : "/p/kelas"))} />
          <span className="sp" />
          <Badge t="i">{m ? "Murid" : "Pengajar"}</Badge>
          <span className="av">{name.slice(0, 2).toUpperCase()}</span>
        </header>
        <main className="page">{children}</main>
      </div>
      <nav className="mb">{items}</nav>
    </div>
  );
}

function KCard({ k, m, c }) {
  const go = () => c.go(`/${m ? "m" : "p"}/kelas/${k.id}`);
  const p = k.progres ?? 0;
  return (
    <div className="card cl" tabIndex={0} onClick={go} onKeyDown={onEnter(go)}>
      <div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
        <span className="kode">{k.kode}</span>{m ? <Status s={k.status} /> : <Badge>{k.jumlahMurid} murid</Badge>}
      </div>
      <h2 style={{ margin: "12px 0 4px" }}>{k.nama}</h2>
      <p className="mut sm">{m ? "Oleh " + k.peng : k.desk}</p>
      {m ? (<><div className="bar" style={{ marginTop: 14 }}><i style={{ width: p + "%" }} /></div><p className="sm mut" style={{ marginTop: 6 }}>{p}% materi dibuka</p></>)
        : <p className="sm mut" style={{ marginTop: 12 }}>{k.jumlahMateri} materi · {k.jumlahTugas} tugas</p>}
    </div>
  );
}

/* ---------- Auth ---------- */
function Auth({ c, mode }) {
  const reg = mode === "daftar", rs = mode === "reset";
  const [em, setEm] = useState("");
  const [pw, setPw] = useState("");
  const [pw2, setPw2] = useState("");
  const [nm, setNm] = useState("");
  const [ni, setNi] = useState("");
  const [bid, setBid] = useState("");
  const [rr, setRr] = useState("murid");
  const [er, setEr] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    if (busy) return;
    setEr("");

    if (!/^\S+@\S+\.\S+$/.test(em.trim())) {
      return setEr("Format email belum benar. Contoh: nama@email.com");
    }

    if (rs) {
      setBusy(true);
      try {
        const res = await c.forgotPassword(em.trim());
        c.toast(res || "Jika email terdaftar, tautan reset telah dikirim.");
        c.go("/masuk");
      } catch (e) {
        setEr(pesanError(e));
      } finally {
        setBusy(false);
      }
      return;
    }

    if (!(pw.length >= 8 && /\d/.test(pw) && /[a-z]/i.test(pw))) {
      return setEr("Password minimal 8 karakter dan memuat huruf serta angka.");
    }

    if (reg) {
      if (!nm.trim()) return setEr("Nama lengkap wajib diisi.");
      if (pw !== pw2) return setEr("Konfirmasi password belum sama.");
      if (rr === "murid" && !ni.trim()) return setEr("Nomor induk wajib diisi untuk murid.");
      if (rr === "pengajar" && !bid.trim()) return setEr("Bidang keahlian wajib diisi untuk pengajar.");
    }

    setBusy(true);
    try {
      if (reg) {
        await c.register({
          nama_lengkap: nm.trim(),
          email: em.trim(),
          password: pw,
          password_confirmation: pw2,
          role: rr,
          ...(rr === "murid" ? { nomor_induk: ni.trim() } : {}),
          ...(rr === "pengajar" ? { bidang_keahlian: bid.trim() } : {}),
        });
        c.toast("Akun berhasil dibuat.");
      } else {
        await c.login(em.trim(), pw);
      }
    } catch (e) {
      setEr(pesanError(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="auth">
      <Doodles light />
      <div className="card" onKeyDown={onEnter(submit)}>
        <div className="brand" style={{ padding: "0 0 14px" }}><span className="logo">K</span>Kelas Online</div>
        <h1>{rs ? "Atur ulang password" : reg ? "Buat akun baru" : "Masuk ke akun Anda"}</h1>
        <p className="mut sm" style={{ marginTop: 4 }}>{rs ? "Kami kirim tautan reset ke email terdaftar." : reg ? "Pilih peran Anda. Peran tidak bisa diubah setelah daftar." : "Belajar dan mengajar secara mandiri, kapan saja."}</p>
        {reg && (<>
          <div className="seg">{["murid", "pengajar"].map((r) => <button key={r} className={rr === r ? "on" : ""} onClick={() => setRr(r)}>{r === "murid" ? "Murid" : "Pengajar"}</button>)}</div>
          <label htmlFor="nm">Nama lengkap</label>
          <input id="nm" className="in" autoComplete="name" value={nm} onChange={(e) => setNm(e.target.value)} />
        </>)}
        <label htmlFor="em">Email</label>
        <input id="em" className="in" type="email" placeholder="nama@email.com" value={em} onChange={(e) => setEm(e.target.value)} />
        {!rs && (<><label htmlFor="pw">Password</label>
          <input id="pw" className="in" type="password" placeholder="Minimal 8 karakter, huruf dan angka" value={pw} onChange={(e) => setPw(e.target.value)} /></>)}
        {reg && (<>
          <label htmlFor="pw2">Konfirmasi password</label>
          <input id="pw2" className="in" type="password" placeholder="Ulangi password" value={pw2} onChange={(e) => setPw2(e.target.value)} />
          <label htmlFor="x1">{rr === "murid" ? "Nomor induk" : "Bidang keahlian"}</label>
          <input id="x1" className="in" value={rr === "murid" ? ni : bid} onChange={(e) => (rr === "murid" ? setNi(e.target.value) : setBid(e.target.value))} />
        </>)}
        <div className="err" role="alert">{er}</div>
        <button className="btn p" style={{ width: "100%", marginTop: 16 }} onClick={submit} disabled={busy}>{busy ? "Memproses…" : rs ? "Kirim tautan reset" : reg ? "Daftar" : "Masuk"}</button>
        <p className="sm mut" style={{ marginTop: 16, textAlign: "center" }}>
          {rs ? <A c={c} to="/masuk">Kembali ke halaman masuk</A> : reg ? <>Sudah punya akun? <A c={c} to="/masuk">Masuk</A></> : <><A c={c} to="/reset">Lupa password?</A> · <A c={c} to="/daftar">Daftar akun</A></>}
        </p>
      </div>
    </div>
  );
}

/* ---------- Murid ---------- */
function MuridHome({ c }) {
  const r = c.dashboard?.ringkasan || {};
  const p = c.dashboard?.progres_materi || {};
  const nx = c.tenggat?.[0] || null;
  const lanjut = c.lanjutMateri;
  const namaDepan = (c.user?.nama_lengkap || "Murid").split(" ")[0];
  return (
    <Shell c={c} active="/m"><div className="wrap">
      <h1 className="greet">Halo, <span className="nm"><mark>{namaDepan}</mark><Under /></span>.</h1>
      <p className="mut" style={{ maxWidth: 460, margin: "6px 0 22px" }}>Langkah berikutnya, tenggat, dan progres belajar Anda selalu ada di sini.</p>
      <div className="hero"><Arcs note="Semangat belajar!" /><div>
        <div className="lbl">Langkah berikutnya</div>
        <h2>{lanjut ? `Lanjutkan materi “${lanjut.t}”` : "Semua materi sudah dibuka"}</h2>
        <p className="mut">{nx ? `Selesaikan materi, lalu kumpulkan tugas “${nx.t}” sebelum tenggat.` : "Tidak ada tugas yang menunggu."}</p>
        {nx && <p className="cd" style={{ margin: "14px 0" }}>Sebelum <b>{nx.due}</b></p>}
        <button className="btn p" onClick={() => { if (lanjut) { c.bukaKelas(lanjut.idKelas); c.go("/m/belajar"); } else c.go("/m/kelas"); }}>Lanjutkan belajar →</button>
      </div></div>
      <div style={{ marginBottom: 26 }}>
        <div style={{ display: "flex", gap: 10, alignItems: "center" }}><h3>Status belajar</h3><Badge t="i">{r.tugas_belum_dikumpulkan ? "Berlangsung" : "Selesai"}</Badge></div>
        <p className="mut sm" style={{ margin: "8px 0 4px" }}>Ringkasan progres Anda di semua kelas.</p>
        <div className="ck"><span className="bx">✓</span><div className="g1"><h2>Profil <Badge t="s">Lengkap</Badge></h2><p className="mut sm">{c.user?.nama_lengkap || "–"} · {c.user?.nomor_induk || "–"}</p></div><A c={c} to="/profil">Ubah profil</A></div>
        <div className="ck"><span className="bx">✓</span><div className="g1"><h2>Kelas <Badge t="s">Terdaftar</Badge></h2><p className="mut sm">{r.total_kelas ?? c.myKelas.length} kelas · {p.materi_selesai ?? 0} dari {p.total_materi ?? 0} materi dibuka</p></div><A c={c} to="/m/kelas">Lihat kelas</A></div>
        <div className="ck w"><span className="bx">{String(r.tugas_belum_dikumpulkan ?? 0).padStart(2, "0")}</span><div className="g1"><h2>Tugas <Badge t="w">Menunggu pengumpulan</Badge></h2><p className="mut sm">{r.tugas_belum_dikumpulkan ?? 0} tugas belum dikumpulkan · {nx ? "terdekat " + nx.due : "tidak ada tenggat"}</p></div><A c={c} to={nx ? "/m/tugas/" + nx.id : "/m/kelas"}>Buka tugas →</A></div>
      </div>
      <div className="two">
        <div><h2 style={{ marginBottom: 12 }}>Kelas Saya</h2><div className="grid" style={{ gridTemplateColumns: "repeat(auto-fill,minmax(240px,1fr))" }}>{c.myKelas.map((k) => <KCard key={k.id} k={k} m c={c} />)}</div></div>
        <div style={{ display: "grid", gap: 16, alignContent: "start" }}>
          <div className="card h"><div style={{ padding: "16px 18px 10px" }}><h2>Tenggat terdekat</h2></div>
            {c.tenggat.length ? c.tenggat.map((t) => (
              <div key={t.id} className="row cl" onClick={() => c.go("/m/tugas/" + t.id)}>
                <div className="g1"><h3>{t.t}</h3><p className="sm mut">{t.kelasNama} · {t.due}</p></div>{t.late ? <Badge t="e">Lewat</Badge> : <Badge t="i">Terbuka</Badge>}
              </div>)) : <div className="empty">Tidak ada tugas yang menunggu.</div>}
          </div>
          <div className="card h"><div style={{ padding: "16px 18px 10px" }}><h2>Nilai terbaru</h2></div>
            {c.nilaiTerbaru.length ? c.nilaiTerbaru.map((n) => (
              <div className="row" key={n.id}><div className="g1"><h3>{n.t}</h3><p className="sm mut">{n.kelasNama}</p></div><b>{n.nilai}<span className="mut sm">/{n.max}</span></b></div>
            )) : <div className="empty">Belum ada nilai.</div>}
          </div>
        </div>
      </div>
    </div></Shell>
  );
}

function Katalog({ c }) {
  const [q, setQ] = useState("");
  const l = c.katalog.filter((k) => (k.nama + k.peng).toLowerCase().includes(q.toLowerCase()));
  const join = async (k) => {
    try {
      await c.gabungKelas(k);
    } catch (e) {
      c.toast(pesanError(e));
    }
  };
  return (
    <Shell c={c} active="/m/katalog"><div className="wrap">
      <div className="hd"><div><h1>Cari kelas</h1><p className="mut">Cari berdasarkan nama kelas atau nama pengajar.</p></div></div>
      <div style={{ display: "flex", gap: 10, marginBottom: 18 }}><input className="in" placeholder="Contoh: Python atau Sinta" value={q} onChange={(e) => setQ(e.target.value)} /></div>
      <div className="grid">
        {l.length ? l.map((k) => (
          <div className="card" key={k.id}>
            <div style={{ display: "flex", justifyContent: "space-between" }}><span className="kode">{k.kode}</span>{k.sudahTerdaftar ? <Badge t="s">Terdaftar</Badge> : null}</div>
            <h2 style={{ margin: "12px 0 4px" }}>{k.nama}</h2><p className="mut sm">Oleh {k.peng}</p><p className="sm" style={{ margin: "10px 0 14px" }}>{k.desk}</p>
            <p className="sm mut" style={{ marginBottom: 12 }}>{k.jumlahMurid} murid · {k.jumlahMateri} materi · {k.jumlahTugas} tugas</p>
            {k.sudahTerdaftar ? <button className="btn" onClick={() => c.go("/m/kelas/" + k.id)}>Buka kelas</button>
              : <button className="btn ok" onClick={() => join(k)}>Daftar ke kelas</button>}
          </div>
        )) : <div className="empty" style={{ gridColumn: "1/-1" }}>Tidak ada kelas yang cocok. Coba kata kunci lain.</div>}
      </div>
    </div></Shell>
  );
}

function MuridKelasList({ c }) {
  return (
    <Shell c={c} active="/m/kelas"><div className="wrap">
      <div className="hd"><h1>Kelas Saya</h1><button className="btn" onClick={() => c.go("/m/katalog")}>Cari kelas lain</button></div>
      <div className="grid">{c.myKelas.map((k) => <KCard key={k.id} k={k} m c={c} />)}</div>
    </div></Shell>
  );
}

function Tabs({ list, tab, setTab }) {
  return <div className="tabs" role="tablist">{list.map((x) => <button key={x} className={`tab ${tab === x ? "on" : ""}`} onClick={() => setTab(x)}>{x[0].toUpperCase() + x.slice(1)}</button>)}</div>;
}

function MuridKelas({ c, id }) {
  const k = (c.kelasAktif?.id == id ? c.kelasAktif : c.myKelas.find((x) => x.id == id)) || { kode: "–", nama: "Memuat kelas…", peng: "–", status: "belum" };
  const t = c.tab;
  return (
    <Shell c={c} active="/m/kelas"><div className="wrap">
      <A c={c} to="/m/kelas" className="sm">← Kelas Saya</A>
      <div className="hd" style={{ marginTop: 10 }}>
        <div><span className="kode">{k.kode}</span><h1 style={{ marginTop: 8 }}>{k.nama}</h1><p className="mut sm">Pengajar: {k.peng} · Status belajar: <Status s={k.status} /></p></div>
        <button className="btn p" onClick={() => { c.bukaKelas(k.id); c.go("/m/belajar"); }}>Lanjutkan belajar</button>
      </div>
      <div className="card"><div style={{ display: "flex", justifyContent: "space-between" }} className="sm"><b>Progres materi</b><span>{c.prog}%</span></div><div className="bar" style={{ marginTop: 8 }}><i style={{ width: c.prog + "%" }} /></div></div>
      <Tabs list={["materi", "tugas", "nilai"]} tab={t} setTab={c.setTab} />
      {t === "materi" && <div className="card h">{c.materi.length ? c.materi.map((m, i) => (
        <div key={m.id} className="row cl" onClick={() => { c.setCur(i); c.go("/m/belajar"); }}>
          <span className={`dot ${m.selesai ? "d" : ""}`}>{m.selesai ? "✓" : ""}</span><div className="g1"><h3>{m.t}</h3></div><Badge>{JL[m.j]}</Badge>
        </div>)) : <div className="empty">Belum ada materi di kelas ini.</div>}</div>}
      {t === "tugas" && <div className="card h">{c.tugas.length ? c.tugas.map((x) => (
        <div key={x.id} className="row cl" onClick={() => c.go("/m/tugas/" + x.id)}>
          <div className="g1"><h3>{x.t}</h3><p className="sm mut">Tenggat {x.due}</p></div>
          {x.sub ? <Badge t="s">Terkumpul</Badge> : x.late ? <Badge t="e">Lewat tenggat</Badge> : <Badge>Belum dikumpulkan</Badge>}
        </div>)) : <div className="empty">Belum ada tugas di kelas ini.</div>}</div>}
      {t === "nilai" && <div className="card h tw"><table><thead><tr><th>Tugas</th><th>Dikumpulkan</th><th>Nilai</th></tr></thead><tbody>
        {c.tugas.map((x) => <tr key={x.id}><td>{x.t}</td><td>{x.sub ? formatDateTime(x.waktuKumpul) : "–"}</td><td>{x.nilai != null ? <><b>{x.nilai}</b> / {x.max}</> : x.sub ? <Badge>Belum dinilai</Badge> : "–"}</td></tr>)}
      </tbody></table></div>}
    </div></Shell>
  );
}

function Reader({ c }) {
  const { materi, cur, setCur, col, setCol } = c, [q, setQ] = useState("");
  const m = materi[cur];
  const kelasId = c.kelasAktif?.id;
  if (!m) return <div className="rp"><div className="empty">Belum ada materi di kelas ini. <button className="btn" onClick={() => c.go(kelasId ? "/m/kelas/" + kelasId : "/m/kelas")}>Kembali ke kelas</button></div></div>;
  const done = async () => {
    try {
      if (!m.selesai) await c.tandaiMateri(m.id, true);
      if (cur < materi.length - 1) setCur(cur + 1);
      else c.toast(m.selesai ? "Semua materi sudah dibuka" : "Materi terakhir ditandai selesai");
    } catch (e) {
      c.toast(pesanError(e));
    }
  };
  return (
    <div className={`rd ${col ? "c" : ""}`} style={{ background: "var(--bg)" }}>
      <div className="rbd" onClick={() => setCol(true)} />
      <aside className="rs">
        <button className="btn sm g" onClick={() => c.go(kelasId ? "/m/kelas/" + kelasId : "/m/kelas")}>← Kembali ke kelas</button>
        <h2 style={{ margin: "12px 0 4px" }}>{c.kelasAktif?.nama || "Materi"}</h2>
        <div className="bar"><i style={{ width: c.prog + "%" }} /></div>
        <p className="sm mut" style={{ margin: "6px 0 12px" }}>{c.prog}% selesai</p>
        <input className="in" placeholder="Cari materi" aria-label="Cari materi" style={{ marginBottom: 10 }} value={q} onChange={(e) => setQ(e.target.value)} />
        {materi.map((x, i) => x.t.toLowerCase().includes(q.toLowerCase()) && (
          <button key={x.id} className={`mi ${i === cur ? "on" : ""}`} onClick={() => { setCur(i); if (window.innerWidth < 821) setCol(true); }}>
            <span className={`dot ${x.selesai ? "d" : ""}`}>{x.selesai ? "✓" : ""}</span><span>{x.t}</span>
          </button>))}
      </aside>
      <section className="rp"><div className="read">
        <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 6 }}>
          <button className="btn sm" onClick={() => setCol(!col)}><Menu size={16} /> Daftar materi</button><Badge>{JL[m.j]}</Badge>
          {m.selesai && <Badge t="s">Selesai</Badge>}
        </div>
        <h1>{m.t}</h1>
        {m.j === "PDF" && (<><div className="pdf"><div className="tb"><span>{m.t}.pdf</span><span>Halaman 1 / 12</span></div>
          <div className="pg"><div className="ln" style={{ width: "55%", height: 16, background: "#CBD5E1" }} />{[...Array(6)].map((_, i) => <div key={i} className="ln" />)}<div className="ln" style={{ width: "70%" }} /><div className="ln" style={{ width: "90%" }} /></div></div>
          <button className="btn" onClick={() => c.openUrl(m.fileUrl || m.v)}>Buka PDF di tab baru</button></>)}
        {m.j === "TAUTAN" && (<><div className="card" style={{ marginBottom: 16 }}><p className="mut sm">Tautan eksternal</p><h2 style={{ margin: "4px 0 12px" }}>{m.v || "Tautan materi"}</h2><button className="btn p" onClick={() => c.openUrl(m.fileUrl || m.v)}>Buka tautan</button></div>
          <p>Baca materi pada tautan tersebut, lalu catat hal penting yang Anda temukan.</p></>)}
        {m.j === "TEKS" && m.isiTeks && m.isiTeks.split("\n").filter(Boolean).map((l, i) => <p key={i}>{l}</p>)}
        {m.j === "TEKS" && !m.isiTeks && <p className="mut">Materi ini belum memiliki isi teks.</p>}
        <div className="rnav">
          <button className="btn" disabled={!cur} onClick={() => setCur(cur - 1)}>← Sebelumnya</button>
          <div style={{ display: "flex", gap: 8 }}>
            {m.selesai && <button className="btn" onClick={() => c.tandaiMateri(m.id, false)}>Batalkan selesai</button>}
            <button className="btn ok" onClick={done}>{m.selesai ? (cur < materi.length - 1 ? "Lanjut →" : "Sudah selesai") : cur < materi.length - 1 ? "Tandai selesai & lanjut →" : "Tandai selesai"}</button>
          </div>
        </div>
      </div></section>
    </div>
  );
}

function TugasMurid({ c, id }) {
  const t = (c.tugasAktif?.id == id ? c.tugasAktif : c.tugas.find((x) => x.id == id));
  const [lk, setLk] = useState("");
  const [er, setEr] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setLk(t?.tautan || "");
    setEr("");
  }, [t?.id, t?.tautan]);

  if (!t) {
    return (
      <Shell c={c} active="/m/kelas"><div className="wrap" style={{ maxWidth: 720 }}>
        <A c={c} to="/m/kelas" className="sm">← Kelas Saya</A>
        <div className="empty" style={{ marginTop: 24 }}>Memuat tugas…</div>
      </div></Shell>
    );
  }

  const send = async () => {
    if (busy) return;
    if (!/^https?:\/\/\S+\.\S+/.test(lk.trim())) return setEr("Masukkan tautan yang diawali https://");
    setEr("");
    setBusy(true);
    try {
      await c.kumpulkanTugas(t.id, lk.trim());
      c.toast(t.sub ? "Pengumpulan tugas diperbarui" : "Tugas berhasil dikumpulkan");
    } catch (e) {
      setEr(pesanError(e));
    } finally {
      setBusy(false);
    }
  };

  const kelasId = t.kelasId || c.kelasAktif?.id;

  return (
    <Shell c={c} active="/m/kelas"><div className="wrap" style={{ maxWidth: 720 }}>
      <A c={c} to={kelasId ? "/m/kelas/" + kelasId : "/m/kelas"} className="sm">← {t.kelasNama || c.kelasAktif?.nama || "Kelas"}</A>
      <div className="card" style={{ marginTop: 12 }}><h1>{t.t}</h1><p className="mut sm" style={{ margin: "6px 0 14px" }}>Tenggat {t.due} · Nilai maksimal {t.max}</p>
        <p>{t.ins || "Belum ada instruksi untuk tugas ini."}</p></div>
      <div className="card" style={{ marginTop: 16 }}><h2>Pengumpulan Anda</h2>
        {t.nilai != null ? <><p style={{ marginTop: 10 }}>Nilai: <b>{t.nilai}</b> / {t.max}</p>{t.fileUrl && <p className="sm"><a href={t.fileUrl} target="_blank" rel="noopener noreferrer">Buka pekerjaan yang dikumpulkan</a></p>}<p className="sm mut">Sudah dinilai, pengumpulan tidak bisa diubah.</p></> : <>
          {t.late && <p className="badge w" style={{ marginTop: 10 }}>Tenggat sudah lewat. Pengumpulan akan ditandai terlambat.</p>}
          {t.sub && <p className="sm mut" style={{ marginTop: 10 }}>Terkumpul {formatDateTime(t.waktuKumpul)}{t.isTerlambat ? " (terlambat)" : ""}. Anda masih bisa memperbarui sebelum dinilai.</p>}
          <label htmlFor="lk">Tautan pekerjaan (Google Drive, dll.)</label>
          <input id="lk" className="in" placeholder="https://" value={lk} onChange={(e) => setLk(e.target.value)} />
          <div className="err">{er}</div>
          <button className="btn p" style={{ marginTop: 14 }} onClick={send} disabled={busy}>{busy ? "Menyimpan…" : t.sub ? "Perbarui pengumpulan" : "Kumpulkan tugas"}</button>
          <p className="sm mut" style={{ marginTop: 8 }}>Anda bisa memperbarui sebelum tugas dinilai.</p></>}
      </div>
    </div></Shell>
  );
}

/* ---------- Pengajar ---------- */
function PHome({ c }) {
  const r = c.dashboard?.ringkasan || {};
  const bl = c.dashboard?.perluDinilai || [];
  const nama = c.user?.nama_lengkap || "Pengajar";
  const tugasPertama = bl[0]?.tugas?.id_tugas;
  return (
    <Shell c={c} active="/p"><div className="wrap">
      <h1 className="greet">Halo, <span className="nm"><mark>{nama}</mark><Under /></span>.</h1>
      <p className="mut" style={{ maxWidth: 460, margin: "6px 0 22px" }}>Ringkasan kelas, pengumpulan, dan nilai ada di sini.</p>
      <div className="hero"><Arcs note="Nilai dengan teliti ya!" /><div>
        <div className="lbl">Langkah berikutnya</div><h2>Nilai {bl.length} pengumpulan yang menunggu</h2><p className="mut">{bl.length ? `Mulai dari tugas “${bl[0]?.tugas?.judul_tugas || "tugas terbaru"}”.` : "Semua pengumpulan sudah dinilai."}</p>
        <div style={{ display: "flex", gap: 10, marginTop: 16, flexWrap: "wrap" }}><button className="btn p" onClick={() => c.go(tugasPertama ? "/p/tugas/" + tugasPertama : "/p/kelas")}>Mulai menilai →</button><button className="btn" onClick={() => c.open("kelas")}>+ Buat kelas</button></div>
      </div></div>
      <div className="stat">
        {[["k-i", r.total_kelas ?? c.myKelas.length, "Kelas aktif"], ["k-s", r.total_murid ?? 0, "Murid terdaftar"], ["k-w", r.perlu_dinilai ?? 0, "Perlu dinilai"], ["k-e", r.belum_mengumpulkan ?? 0, "Belum mengumpulkan"]].map(([k, n, l]) => <div key={l} className={`card ${k}`}><b>{n}</b><span className="mut sm">{l}</span></div>)}
      </div>
      <div className="two">
        <div><h2 style={{ marginBottom: 12 }}>Kelas Saya</h2><div className="grid" style={{ gridTemplateColumns: "repeat(auto-fill,minmax(240px,1fr))" }}>{c.myKelas.map((k) => <KCard key={k.id} k={k} c={c} />)}</div></div>
        <div className="card h"><div style={{ padding: "16px 18px 10px" }}><h2>Perlu dinilai</h2></div>
          {bl.length ? bl.map((m) => <div key={m.id} className="row cl" onClick={() => c.go("/p/tugas/" + (m.tugas?.id_tugas || ""))}><span className="av">{(m.muridNama || "?")[0]}</span><div className="g1"><h3>{m.muridNama}</h3><p className="sm mut">{formatDateTime(m.waktu)} · {m.tugas?.judul_tugas || ""}</p></div><span className="btn sm ok-s">Nilai</span></div>) : <div className="empty">Tidak ada pengumpulan yang menunggu.</div>}
        </div>
      </div>
    </div></Shell>
  );
}

function PKelasList({ c }) {
  return (
    <Shell c={c} active="/p/kelas"><div className="wrap">
      <div className="hd"><h1>Kelas Saya</h1><button className="btn p" onClick={() => c.open("kelas")}>+ Buat kelas</button></div>
      <div className="grid">{c.myKelas.map((k) => <KCard key={k.id} k={k} c={c} />)}</div>
    </div></Shell>
  );
}

function PKelas({ c, id }) {
  const k = (c.kelasAktif?.id == id ? c.kelasAktif : c.myKelas.find((x) => x.id == id)) || { kode: "–", nama: "Memuat kelas…" };
  const t = c.tab === "nilai" ? "materi" : c.tab, a = c.materi;
  const mv = (i, d) => c.pindahMateri(i, d);
  return (
    <Shell c={c} active="/p/kelas"><div className="wrap">
      <A c={c} to="/p/kelas" className="sm">← Kelas Saya</A>
      <div className="hd" style={{ marginTop: 10 }}>
        <div><span className="kode">{k.kode}</span><h1 style={{ marginTop: 8 }}>{k.nama}</h1><p className="mut sm">{c.murid.length} murid · {a.length} materi · {c.tugas.length} tugas</p></div>
        <button className="btn wn" onClick={() => c.open("kelas", k)}>Ubah kelas</button>
      </div>
      <Tabs list={["materi", "tugas", "murid"]} tab={t} setTab={c.setTab} />
      {t === "materi" && <>
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 12, gap: 8 }}><span className="mut sm">Urutan materi tampil sama seperti yang dilihat murid.</span><button className="btn p sm" onClick={() => c.open("materi")}>+ Tambah materi</button></div>
        <div className="card h">{a.length ? a.map((m, i) => (
          <div className="row" key={m.id}><span className="mut sm" style={{ width: 20 }}>{i + 1}</span><div className="g1"><h3>{m.t}</h3></div><Badge>{JL[m.j]}</Badge>
            <button className="btn sm g" aria-label="Naikkan" disabled={!i} onClick={() => mv(i, -1)}>↑</button>
            <button className="btn sm g" aria-label="Turunkan" disabled={i >= a.length - 1} onClick={() => mv(i, 1)}>↓</button>
            <button className="btn sm wn-s" onClick={() => c.open("materi", m)}>Ubah</button>
            <button className="btn sm dg-s" onClick={() => c.open("hapus", { kind: "materi", item: m })}>Hapus</button></div>)) : <div className="empty">Belum ada materi. Tambahkan materi pertama.</div>}</div></>}
      {t === "tugas" && <>
        <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 12 }}><button className="btn p sm" onClick={() => c.open("tugas")}>+ Buat tugas</button></div>
        <div className="card h">{c.tugas.length ? c.tugas.map((x) => <div key={x.id} className="row cl" onClick={() => c.go("/p/tugas/" + x.id)}><div className="g1"><h3>{x.t}</h3><p className="sm mut">Tenggat {x.due} · Maks {x.max}</p></div><Badge t="i">{x.jumlahPengumpulan} / {c.murid.length} terkumpul</Badge>
          <button className="btn sm wn-s" onClick={(e) => { e.stopPropagation(); c.open("tugas", x); }}>Ubah</button>
          <button className="btn sm dg-s" onClick={(e) => { e.stopPropagation(); c.open("hapus", { kind: "tugas", item: x }); }}>Hapus</button></div>) : <div className="empty">Belum ada tugas. Buat tugas pertama.</div>}</div></>}
      {t === "murid" && <div className="card h tw"><table><thead><tr><th>Nama</th><th>Nomor induk</th><th>Bergabung</th><th>Status belajar</th></tr></thead><tbody>
        {c.murid.length ? c.murid.map((m) => <tr key={m.id}><td><b>{m.n}</b></td><td>{m.ni}</td><td>{m.tg}</td><td><Status s={m.s} /></td></tr>) : <tr><td colSpan={4}><div className="empty">Belum ada murid yang bergabung.</div></td></tr>}</tbody></table></div>}
    </div></Shell>
  );
}

function GradeRow({ m, c, max }) {
  const [v, setV] = useState(m.v ?? ""), [er, setEr] = useState(""), [busy, setBusy] = useState(false);
  const save = async () => {
    if (v === "" || isNaN(v) || +v < 0 || +v > max) return setEr(`Nilai harus antara 0 dan ${max}.`);
    if (!m.submissionId) return setEr("Murid ini belum mengumpulkan tugas.");
    setEr("");
    setBusy(true);
    try {
      await c.simpanNilai(m.submissionId, +v);
      c.toast("Nilai " + m.n + " disimpan");
    } catch (e) {
      setEr(pesanError(e));
    } finally {
      setBusy(false);
    }
  };
  return (
    <tr>
      <td><b>{m.n}</b><div className="sm mut">{m.ni}</div></td>
      <td>{m.k === "Sudah" ? (m.late ? <Badge t="w">Terlambat</Badge> : <Badge t="s">Terkumpul</Badge>) : <Badge>Belum</Badge>}</td>
      <td>{m.w}</td>
      <td>{m.k === "Sudah" && (m.fileUrl || m.tautan) ? <a href={m.fileUrl || m.tautan} target="_blank" rel="noopener noreferrer">Buka tautan</a> : "–"}</td>
      <td>{m.k === "Sudah" ? <><div style={{ display: "flex", gap: 6, alignItems: "center" }}>
        <input className="in" type="number" aria-label={"Nilai " + m.n} style={{ width: 84, minHeight: 34, padding: "5px 8px" }} value={v} onChange={(e) => setV(e.target.value)} />
        <button className="btn sm ok" onClick={save} disabled={busy}>{busy ? "…" : "Simpan"}</button></div><div className="err">{er}</div></> : "–"}</td>
    </tr>
  );
}

function PTugas({ c, id }) {
  const [q, setQ] = useState(""), [f, setF] = useState("");
  const t = (c.tugasAktif?.id == id ? c.tugasAktif : c.tugas.find((x) => x.id == id)) || c.tugas[0];
  const rows = c.murid.filter((m) => (m.n || "").toLowerCase().includes(q.toLowerCase()) && (!f || m.k === f));
  if (!t) {
    return (
      <Shell c={c} active="/p/kelas"><div className="wrap">
        <A c={c} to="/p/kelas" className="sm">← Kelas Saya</A>
        <div className="empty" style={{ marginTop: 24 }}>Memuat tugas…</div>
      </div></Shell>
    );
  }
  return (
    <Shell c={c} active="/p/kelas"><div className="wrap">
      <A c={c} to={"/p/kelas/" + (t.kelasId || "")} className="sm">← {t.kelasNama || "Kelas"}</A>
      <div className="hd" style={{ marginTop: 10 }}><div><h1>{t.t}</h1><p className="mut sm">Tenggat {t.due} · Nilai maksimal {t.max} · {t.jumlahPengumpulan} pengumpulan</p></div></div>
      <div style={{ display: "flex", gap: 10, marginBottom: 14, flexWrap: "wrap" }}>
        <input className="in" style={{ maxWidth: 280 }} placeholder="Cari nama murid" aria-label="Cari murid" value={q} onChange={(e) => setQ(e.target.value)} />
        <select className="in" style={{ maxWidth: 200 }} aria-label="Filter" value={f} onChange={(e) => setF(e.target.value)}><option value="">Semua status</option><option value="Sudah">Sudah mengumpulkan</option><option value="Belum">Belum mengumpulkan</option></select>
      </div>
      <div className="card h tw"><table><thead><tr><th>Murid</th><th>Status</th><th>Waktu kumpul</th><th>Berkas</th><th>Nilai (0–{t.max})</th></tr></thead>
        <tbody>{rows.map((m) => <GradeRow key={m.id} m={m} c={c} max={t.max} />)}</tbody></table>
        {!rows.length && <div className="empty">Tidak ada murid yang cocok.</div>}</div>
    </div></Shell>
  );
}

function Profil({ c }) {
  const m = c.role === "murid";
  const [nama, setNama] = useState(c.user?.nama_lengkap || "");
  const [ni, setNi] = useState(c.user?.nomor_induk || "");
  const [bid, setBid] = useState(c.user?.bidang_keahlian || "");
  const [er, setEr] = useState("");
  const [p1, setP1] = useState(""), [p2, setP2] = useState(""), [p3, setP3] = useState("");
  const [ep, setEp] = useState("");
  const [busy, setBusy] = useState(false), [bp, setBp] = useState(false);

  const simpan = async () => {
    if (!nama.trim()) return setEr("Nama lengkap wajib diisi.");
    setEr("");
    setBusy(true);
    try {
      await c.simpanProfil({ nama_lengkap: nama.trim(), ...(m ? { nomor_induk: ni.trim() } : { bidang_keahlian: bid.trim() }) });
    } catch (e) {
      setEr(pesanError(e));
    } finally {
      setBusy(false);
    }
  };

  const ganti = async () => {
    setEp("");
    if (!p1 || !p2 || !p3) return setEp("Password lama, password baru, dan konfirmasi wajib diisi.");
    if (!(p2.length >= 8 && /\d/.test(p2) && /[a-z]/i.test(p2))) return setEp("Password baru minimal 8 karakter dan memuat huruf serta angka.");
    if (p2 !== p3) return setEp("Konfirmasi password baru belum sama.");
    setBp(true);
    try {
      await c.gantiPassword(p1, p2, p3);
      setP1(""); setP2(""); setP3("");
    } catch (e) {
      setEp(pesanError(e));
    } finally {
      setBp(false);
    }
  };

  return (
    <Shell c={c} active="/profil"><div className="wrap" style={{ maxWidth: 560 }}>
      <div className="hd"><h1>Profil</h1></div>
      <div className="card">
        <label style={{ marginTop: 0 }} htmlFor="pn">Nama lengkap</label><input id="pn" className="in" value={nama} onChange={(e) => setNama(e.target.value)} />
        <label htmlFor="pe">Email</label><input id="pe" className="in" value={c.user?.email || ""} disabled readOnly />
        <label htmlFor="pi">{m ? "Nomor induk" : "Bidang keahlian"}</label><input id="pi" className="in" value={m ? ni : bid} onChange={(e) => (m ? setNi(e.target.value) : setBid(e.target.value))} />
        <div className="err">{er}</div>
        <button className="btn p" style={{ marginTop: 18 }} onClick={simpan} disabled={busy}>{busy ? "Menyimpan…" : "Simpan profil"}</button>
      </div>
      <div className="card" style={{ marginTop: 16 }}><h2>Ubah password</h2>
        <label htmlFor="p1">Password lama</label><input id="p1" type="password" className="in" value={p1} onChange={(e) => setP1(e.target.value)} />
        <label htmlFor="p2">Password baru</label><input id="p2" type="password" className="in" value={p2} onChange={(e) => setP2(e.target.value)} />
        <label htmlFor="p3">Konfirmasi password baru</label><input id="p3" type="password" className="in" value={p3} onChange={(e) => setP3(e.target.value)} />
        <p className="sm mut" style={{ marginTop: 6 }}>Minimal 8 karakter, kombinasi huruf dan angka.</p>
        <div className="err">{ep}</div>
        <button className="btn wn-s" style={{ marginTop: 14 }} onClick={ganti} disabled={bp}>{bp ? "Menyimpan…" : "Perbarui password"}</button>
      </div>
      <button className="btn dg-s" style={{ marginTop: 16 }} onClick={c.logout}>Keluar dari akun</button>
    </div></Shell>
  );
}

/* ---------- Modal ---------- */
const BLN = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
const fmtDue = (dt) => { const [d, t] = dt.split("T"), [y, m, dd] = d.split("-"); return `${+dd} ${BLN[+m - 1]} ${y}, ${t}`; };

function Modal({ c }) {
  const { modal, sel } = c, ed = !!sel && modal !== "hapus";
  const [f, setF] = useState(() => ({
    a: (modal === "kelas" ? sel?.nama : sel?.t) || "",
    b: sel?.nama || "",
    d: sel?.desk ?? sel?.ins ?? "",
    j: sel?.j || "TEKS",
    v: modal === "materi" && sel?.j === "TEKS" ? (sel?.isiTeks || sel?.v || "") : modal === "materi" && sel?.j === "TAUTAN" ? (sel?.tautanFile || sel?.v || "") : "",
    dt: toDateTimeLocal(sel?.dueRaw),
    mx: sel?.max ?? 100,
  }));
  const [file, setFile] = useState(null);
  const [er, setEr] = useState("");
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const close = () => c.setModal(null);
  const save = async () => {
    if (busy) return;
    setEr("");
    setBusy(true);
    try {
      if (modal === "kelas") {
        if (!f.b.trim()) throw new Error("Nama kelas wajib diisi.");
        const payload = { nama_kelas: f.b.trim(), deskripsi: f.d.trim() || null };
        const created = ed ? await c.simpanKelas(true, sel.id, payload) : await c.simpanKelas(false, null, payload);
        c.toast(ed ? "Kelas diperbarui" : `Kelas dibuat. Kode kelas: ${created?.kode || "-"}`);
      } else if (modal === "materi") {
        if (!f.a.trim()) throw new Error("Judul materi wajib diisi.");
        const payload = { judul_materi: f.a.trim(), jenis_konten: f.j };
        if (f.j === "PDF") {
          if (file) payload.file = file;
          else if (!ed) throw new Error("File PDF wajib dipilih.");
        } else if (f.j === "TAUTAN") {
          if (!/^https?:\/\/\S+/.test(f.v.trim())) throw new Error("Alamat tautan harus diawali http:// atau https://");
          payload.tautan_file = f.v.trim();
        } else {
          if (!f.v.trim()) throw new Error("Isi materi wajib diisi.");
          payload.isi_teks = f.v.trim();
        }
        if (ed) payload.nomor_urutan = sel.urutan || 1;
        await c.simpanMateri(ed, sel, payload);
      } else {
        const mx = +f.mx;
        if (!f.a.trim()) throw new Error("Judul tugas wajib diisi.");
        const due = fromDateTimeLocal(f.dt) || sel?.dueRaw || null;
        if (!due) throw new Error("Tenggat wajib diisi.");
        if (!(mx > 0)) throw new Error("Nilai maksimal harus lebih dari 0.");
        await c.simpanTugas(ed, sel, { judul_tugas: f.a.trim(), instruksi: f.d.trim() || null, tenggat_waktu: due, nilai_maksimal: mx });
      }
      c.toast(ed ? (modal === "kelas" ? "Kelas diperbarui" : modal === "materi" ? "Materi diperbarui" : "Tugas diperbarui") : (modal === "materi" ? "Materi disimpan" : "Tugas dibuat"));
      close();
    } catch (e) {
      setEr(pesanError(e));
    } finally {
      setBusy(false);
    }
  };
  const del = async () => {
    const { kind, item } = sel;
    try {
      await c.hapus(kind, item);
      c.toast(kind === "materi" ? "Materi dihapus" : kind === "tugas" ? "Tugas dihapus" : "Kelas dihapus");
      close();
    } catch (e) {
      setEr(pesanError(e));
    }
  };
  const esc = (e) => e.key === "Escape" && close();
  if (modal === "hapus") return (
    <div className="ov" onKeyDown={esc}><div className="card" role="alertdialog" aria-modal="true">
      <h2>Hapus {sel.kind}?</h2>
      <p className="mut" style={{ marginTop: 8 }}>“{sel.item.t || sel.item.nama}” akan dihapus dan tidak bisa dikembalikan.</p>
      <div className="err">{er}</div>
      <div style={{ display: "flex", gap: 8, justifyContent: "flex-end", marginTop: 18 }}>
        <button className="btn" autoFocus onClick={close}>Batal</button><button className="btn dg" onClick={del} disabled={busy}>{busy ? "Menghapus…" : "Ya, hapus"}</button>
      </div>
    </div></div>
  );
  const T = { kelas: ["Buat kelas baru", "Ubah kelas", "Simpan kelas"], materi: ["Tambah materi", "Ubah materi", "Simpan materi"], tugas: ["Buat tugas", "Ubah tugas", "Simpan tugas"] }[modal];
  return (
    <div className="ov" onKeyDown={esc}><div className="card" role="dialog" aria-modal="true">
      <h2>{T[ed ? 1 : 0]}</h2>
      {modal === "kelas" && <>
        {ed && sel.kode && <p className="sm mut" style={{ marginTop: 6 }}>Kode kelas: <b>{sel.kode}</b></p>}
        <label htmlFor="kb">Nama kelas</label><input id="kb" autoFocus className="in" value={f.b} onChange={set("b")} />
        <label htmlFor="kd">Deskripsi (opsional)</label><textarea id="kd" className="in" rows={3} value={f.d} onChange={set("d")} />
        {!ed && <p className="sm mut" style={{ marginTop: 6 }}>Kode kelas dibuat otomatis oleh server setelah kelas disimpan.</p>}</>}
      {modal === "materi" && <>
        <label htmlFor="mj">Jenis materi</label><select id="mj" className="in" value={f.j} onChange={set("j")}><option value="TEKS">Teks</option><option value="PDF">PDF</option><option value="TAUTAN">Tautan</option></select>
        <label htmlFor="ma">Judul materi</label><input id="ma" autoFocus className="in" value={f.a} onChange={set("a")} />
        {f.j === "PDF" ? <>
          <label htmlFor="mf">Berkas PDF</label>
          <input id="mf" className="in" type="file" accept="application/pdf" onChange={(e) => setFile(e.target.files?.[0] || null)} />
          {ed && sel.fileUrl && <p className="sm mut" style={{ marginTop: 6 }}>File saat ini: <a href={sel.fileUrl} target="_blank" rel="noopener noreferrer">buka PDF</a></p>}
          <p className="sm mut" style={{ marginTop: 6 }}>Unggah file PDF (maksimal 10 MB).</p>
        </> : <>
          <label htmlFor="mv">{f.j === "TEKS" ? "Isi teks" : "Alamat tautan"}</label>
          {f.j === "TEKS" ? <textarea id="mv" className="in" rows={5} value={f.v} onChange={set("v")} /> : <input id="mv" className="in" placeholder="https://" value={f.v} onChange={set("v")} />}
        </>}</>}
      {modal === "tugas" && <>
        <label htmlFor="ta">Judul tugas</label><input id="ta" autoFocus className="in" value={f.a} onChange={set("a")} />
        <label htmlFor="td">Instruksi</label><textarea id="td" className="in" rows={4} value={f.d} onChange={set("d")} />
        <label htmlFor="tt">Tenggat{ed && sel.due ? ` (saat ini ${sel.due})` : ""}</label><input id="tt" className="in" type="datetime-local" value={f.dt} onChange={set("dt")} />
        <label htmlFor="tm">Nilai maksimal</label><input id="tm" className="in" type="number" min="1" value={f.mx} onChange={set("mx")} /></>}
      <div className="err" role="alert">{er}</div>
      <div style={{ display: "flex", gap: 8, justifyContent: "flex-end", marginTop: 18 }}>
        <button className="btn" onClick={close}>Batal</button><button className="btn p" onClick={save} disabled={busy}>{busy ? "Menyimpan…" : ed ? "Simpan perubahan" : T[2]}</button>
      </div>
    </div></div>
  );
}

/* ---------- App ---------- */
export default function App() {
  const [route, setRoute] = useState(() =>
    typeof window !== "undefined"
      ? window.location.hash.replace(/^#/, "") || "/masuk"
      : "/masuk"
  );
  const [user, setUser] = useState(() => (getToken() ? getStoredUser() : null));
  const [role, setRole] = useState(() =>
    getToken() ? getStoredUser()?.role || null : null
  );
  const [booting, setBooting] = useState(() => Boolean(getToken()));

  const [kelas, setKelas] = useState([]);
  const [katalog, setKatalog] = useState([]);
  const [kelasAktif, setKelasAktif] = useState(null);
  const [materi, setMateri] = useState([]);
  const [tugas, setTugas] = useState([]);
  const [tugasAktif, setTugasAktif] = useState(null);
  const [murid, setMurid] = useState([]);
  const [dashboard, setDashboard] = useState(null);
  const [tenggat, setTenggat] = useState([]);
  const [nilaiTerbaru, setNilaiTerbaru] = useState([]);
  const [lanjutMateri, setLanjutMateri] = useState(null);
  const [prog, setProg] = useState(0);
  const [activeKelasId, setActiveKelasId] = useState(null);

  const [cur, setCur] = useState(0);
  const [tab, setTab] = useState("materi");
  const [modal, setModal] = useState(null);
  const [sel, setSel] = useState(null);
  const [msg, setMsg] = useState("");
  const [col, setCol] = useState(
    () => typeof window !== "undefined" && window.innerWidth < 821
  );

  const toast = (m) => {
    setMsg(m);
    window.setTimeout(() => setMsg(""), 2600);
  };

  const go = (r) => {
    setTab("materi");
    if (typeof window !== "undefined" && window.location.hash !== "#" + r) {
      window.location.hash = r;
    }
    setRoute(r);
  };

  const reportError = (e) => {
    if (e?.status === 401) return;
    toast(pesanError(e));
  };

  /* ---------- Loaders ---------- */

  const loadMyKelas = async () => {
    const { data } = await pendaftaranApi.kelasSaya({ per_page: 100 });
    setKelas((data || []).map(toPendaftaran));
  };

  const loadPengajarKelas = async () => {
    const { data } = await kelasApi.list({ per_page: 100 });
    setKelas((data || []).map(toKelas));
  };

  const loadMuridHome = async () => {
    const [dash, k] = await Promise.all([
      dashboardApi.murid(),
      pendaftaranApi.kelasSaya({ per_page: 100 }),
    ]);
    const d = dash.data || {};
    setDashboard(d);
    setKelas((k.data || []).map(toPendaftaran));
    setTenggat((d.tenggat_terdekat || []).map(toTenggat));
    setNilaiTerbaru((d.nilai_terbaru || []).map(toNilaiTerbaru));
    setLanjutMateri(toLanjutMateri(d.lanjut_materi));
    setProg(d.progres_materi?.persentase ?? 0);
    setTugas((d.tenggat_terdekat || []).map(toTenggat));
  };

  const loadKatalog = async () => {
    const { data } = await kelasApi.katalog({ per_page: 100 });
    setKatalog((data || []).map(toKelas));
  };

  const loadKelasMurid = async (id) => {
    const [d, m, t] = await Promise.all([
      kelasApi.detail(id),
      materiApi.list(id),
      tugasApi.list(id),
    ]);
    setActiveKelasId(Number(id));
    setKelasAktif(toKelas(d.data));
    setMateri((m.data || []).map(toMateri));
    setProg(m.meta?.progres?.persentase ?? 0);
    setTugas((t.data || []).map(toTugas));
    setCur(0);
  };

  const loadTugasMurid = async (id) => {
    const { data } = await tugasApi.detail(id);
    const t = toTugas(data);
    setTugasAktif(t);
    setActiveKelasId(t.kelasId);
    setTugas([t]);
  };

  const loadPengajarHome = async () => {
    const [dash, k] = await Promise.all([
      dashboardApi.pengajar(),
      kelasApi.list({ per_page: 100 }),
    ]);
    const d = dash.data || {};
    setDashboard({
      ringkasan: d.ringkasan || {},
      perluDinilai: (d.perlu_dinilai || []).map(toPengumpulan),
    });
    setKelas((k.data || []).map(toKelas));
    setTenggat([]);
  };

  const loadKelasPengajar = async (id) => {
    const [d, m, t, mb] = await Promise.all([
      kelasApi.detail(id),
      materiApi.list(id),
      tugasApi.list(id),
      kelasApi.members(id, { per_page: 100 }),
    ]);
    setActiveKelasId(Number(id));
    setKelasAktif(toKelas(d.data));
    setMateri((m.data || []).map(toMateri));
    setTugas((t.data || []).map(toTugas));
    setMurid((mb.data || []).map(toMember));
    setCur(0);
  };

  const loadPTugas = async (id) => {
    const { data } = await tugasApi.detail(id);
    const t = toTugas(data);
    setTugasAktif(t);
    setActiveKelasId(t.kelasId);
    setTugas([t]);

    if (t.kelasId) {
      const [subs, members] = await Promise.all([
        tugasApi.pengumpulan(id, { per_page: 100 }),
        kelasApi.members(t.kelasId, { per_page: 100 }),
      ]);
      setMurid(
        mergeMembersWithSubmissions(
          (members.data || []).map(toMember),
          (subs.data || []).map(toPengumpulan)
        )
      );
    }
  };

  const reloadActiveKelas = async () => {
    if (!activeKelasId) return;
    if (role === "murid") await loadKelasMurid(activeKelasId);
    else await loadKelasPengajar(activeKelasId);
  };

  /* ---------- Boot & routing ---------- */

  useEffect(() => {
    const token = getToken();
    if (!token) {
      setBooting(false);
      return;
    }

    let alive = true;
    authApi
      .me()
      .then(({ data }) => {
        if (!alive) return;
        const u = toUser(data);
        setSession(token, u);
        setUser(u);
        setRole(u.role);

        const hash = window.location.hash.replace(/^#/, "");
        if (!hash || ["/masuk", "/daftar", "/reset"].includes(hash)) {
          const target = u.role === "murid" ? "/m" : "/p";
          window.location.hash = target;
          setRoute(target);
        }
      })
      .catch(() => {
        if (!alive) return;
        clearSession();
        setUser(null);
        setRole(null);
      })
      .finally(() => {
        if (alive) setBooting(false);
      });

    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    const onHash = () =>
      setRoute(window.location.hash.replace(/^#/, "") || "/masuk");
    const onUnauthorized = () => {
      setUser(null);
      setRole(null);
      go("/masuk");
    };

    window.addEventListener("hashchange", onHash);
    window.addEventListener("lms:unauthorized", onUnauthorized);

    return () => {
      window.removeEventListener("hashchange", onHash);
      window.removeEventListener("lms:unauthorized", onUnauthorized);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!user) return;

    const p = route.split("/").filter(Boolean);

    (async () => {
      try {
        if (p[0] === "m") {
          if (p[1] === "katalog") await loadKatalog();
          else if (p[1] === "kelas" && p[2]) await loadKelasMurid(p[2]);
          else if (p[1] === "kelas") await loadMyKelas();
          else if (p[1] === "belajar") {
            if (activeKelasId) await loadKelasMurid(activeKelasId);
          } else if (p[1] === "tugas" && p[2]) await loadTugasMurid(p[2]);
          else await loadMuridHome();
        } else if (p[0] === "p") {
          if (p[1] === "kelas" && p[2]) await loadKelasPengajar(p[2]);
          else if (p[1] === "kelas") await loadPengajarKelas();
          else if (p[1] === "tugas" && p[2]) await loadPTugas(p[2]);
          else await loadPengajarHome();
        }
      } catch (e) {
        reportError(e);
        if (e?.status === 403) go(p[0] === "m" ? "/m/kelas" : "/p/kelas");
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [route, user]);

  /* ---------- Auth actions ---------- */

  const masuk = async (email, password) => {
    const { data } = await authApi.login(email, password);
    const u = toUser(data.user);
    setSession(data.access_token, u);
    setUser(u);
    setRole(u.role);
    toast("Selamat datang, " + u.nama_lengkap);
    go(u.role === "murid" ? "/m" : "/p");
  };

  const daftar = async (payload) => {
    const { data } = await authApi.register(payload);
    const u = toUser(data.user);
    setSession(data.access_token, u);
    setUser(u);
    setRole(u.role);
    go(u.role === "murid" ? "/m" : "/p");
  };

  const lupaPassword = async (email) => {
    const res = await authApi.forgotPassword(email);
    return res.message;
  };

  const keluar = async () => {
    try {
      await authApi.logout();
    } catch {
      /* token mungkin sudah tidak valid */
    } finally {
      clearSession();
      setUser(null);
      setRole(null);
      setKelas([]);
      setKatalog([]);
      setMateri([]);
      setTugas([]);
      setMurid([]);
      setDashboard(null);
      setKelasAktif(null);
      setTugasAktif(null);
      setActiveKelasId(null);
      go("/masuk");
    }
  };

  /* ---------- Aksi kelas / materi / tugas ---------- */

  const bukaKelas = (id) => {
    setActiveKelasId(Number(id));
    go((role === "murid" ? "/m/kelas/" : "/p/kelas/") + id);
  };

  const gabungKelas = async (k) => {
    const res = await pendaftaranApi.gabung(k.kode);
    toast(res.message || "Berhasil bergabung ke " + k.nama);
    await loadMyKelas();
    await loadKatalog();
    go("/m/kelas/" + k.id);
  };

  const tandaiMateri = async (id, selesai) => {
    const res = await materiApi.setSelesai(id, selesai);
    const { data, meta } = await materiApi.list(activeKelasId);
    setMateri((data || []).map(toMateri));
    const persen = meta?.progres?.persentase ?? 0;
    setProg(persen);
    setKelas((prev) =>
      prev.map((k) =>
        k.id === Number(activeKelasId)
          ? {
              ...k,
              progres: persen,
              statusBelajar: res.data?.status_belajar || k.statusBelajar,
            }
          : k
      )
    );
  };

  const kumpulkanTugas = async (id, tautan) => {
    await tugasApi.submit(id, { tautan_file: tautan });
    const { data } = await tugasApi.detail(id);
    const t = toTugas(data);
    setTugasAktif(t);
    setTugas((prev) => prev.map((x) => (x.id === t.id ? t : x)));
  };

  const simpanNilai = async (idPengumpulan, nilai) => {
    await tugasApi.nilai(idPengumpulan, nilai);
    if (tugasAktif?.id) await loadPTugas(tugasAktif.id);
  };

  const simpanKelas = async (ed, id, payload) => {
    const { data } = ed
      ? await kelasApi.update(id, payload)
      : await kelasApi.create(payload);
    const k = toKelas(data);
    if (ed && activeKelasId === Number(id)) setKelasAktif(k);
    if (role === "murid") await loadMyKelas();
    else await loadPengajarKelas();
    return k;
  };

  const simpanMateri = async (ed, item, payload) => {
    if (!activeKelasId) throw new Error("Kelas aktif tidak ditemukan.");
    if (ed) await materiApi.update(item.id, payload);
    else await materiApi.create(activeKelasId, payload);
    await reloadActiveKelas();
  };

  const simpanTugas = async (ed, item, payload) => {
    if (!activeKelasId) throw new Error("Kelas aktif tidak ditemukan.");
    if (ed) await tugasApi.update(item.id, payload);
    else await tugasApi.create(activeKelasId, payload);
    await reloadActiveKelas();
  };

  const hapusItem = async (kind, item) => {
    if (kind === "materi") {
      await materiApi.destroy(item.id);
      await reloadActiveKelas();
    } else if (kind === "tugas") {
      await tugasApi.destroy(item.id);
      if (route.startsWith("/p/tugas/")) {
        go(activeKelasId ? "/p/kelas/" + activeKelasId : "/p/kelas");
      } else {
        await reloadActiveKelas();
      }
    } else if (kind === "kelas") {
      await kelasApi.destroy(item.id);
      if (role === "murid") await loadMyKelas();
      else await loadPengajarKelas();
      go(role === "murid" ? "/m/kelas" : "/p/kelas");
    }
  };

  const pindahMateri = async (i, d) => {
    const j = i + d;
    if (j < 0 || j >= materi.length) return;

    const next = [...materi];
    [next[i], next[j]] = [next[j], next[i]];
    setMateri(next);

    try {
      await Promise.all(
        next.map((m, index) =>
          materiApi.update(m.id, { nomor_urutan: index + 1 })
        )
      );
      const { data } = await materiApi.list(activeKelasId);
      setMateri((data || []).map(toMateri));
    } catch (e) {
      reportError(e);
      await reloadActiveKelas();
    }
  };

  const simpanProfil = async (payload) => {
    const { data } = await authApi.updateProfile(payload);
    const u = toUser(data);
    setSession(getToken(), u);
    setUser(u);
    toast("Profil disimpan");
  };

  const gantiPassword = async (lama, baru, konfirmasi) => {
    await authApi.updateProfile({
      current_password: lama,
      password: baru,
      password_confirmation: konfirmasi,
    });
    toast("Password diperbarui");
  };

  /* ---------- Context untuk komponen ---------- */

  const c = {
    route,
    role,
    user,
    kelas,
    katalog,
    kelasAktif,
    materi,
    tugas,
    tugasAktif,
    murid,
    dashboard,
    tenggat,
    nilaiTerbaru,
    lanjutMateri,
    cur,
    tab,
    col,
    modal,
    sel,
    prog,
    myKelas: kelas,
    toast,
    go,
    setCur,
    setTab,
    setCol,
    setModal,
    open: (t, i = null) => {
      setSel(i);
      setModal(t);
    },
    openUrl: (u) =>
      u
        ? window.open(
            u.startsWith("http") ? u : "https://" + u,
            "_blank",
            "noopener"
          )
        : toast("Belum ada tautan untuk dibuka."),
    login: masuk,
    register: daftar,
    forgotPassword: lupaPassword,
    logout: keluar,
    bukaKelas,
    gabungKelas,
    tandaiMateri,
    kumpulkanTugas,
    simpanNilai,
    simpanKelas,
    simpanMateri,
    simpanTugas,
    hapus: hapusItem,
    pindahMateri,
    simpanProfil,
    gantiPassword,
  };

  if (booting) {
    return (
      <div
        className="lms"
        style={{ height: "100vh", display: "grid", placeItems: "center" }}
      >
        <style>{CSS}</style>
        <p className="mut">Memuat sesi…</p>
      </div>
    );
  }

  const p = route.split("/").filter(Boolean);
  let v;

  if (!user || ["masuk", "daftar", "reset"].includes(p[0])) {
    v = (
      <Auth
        key={p[0]}
        c={c}
        mode={["daftar", "reset"].includes(p[0]) ? p[0] : "masuk"}
      />
    );
  } else if (route === "/profil") v = <Profil c={c} />;
  else if (p[0] === "m")
    v = !p[1] ? (
      <MuridHome c={c} />
    ) : p[1] === "katalog" ? (
      <Katalog c={c} />
    ) : p[1] === "belajar" ? (
      <Reader c={c} />
    ) : p[1] === "tugas" ? (
      <TugasMurid key={p[2]} c={c} id={p[2]} />
    ) : p[2] ? (
      <MuridKelas c={c} id={p[2]} />
    ) : (
      <MuridKelasList c={c} />
    );
  else if (p[0] === "p")
    v = !p[1] ? (
      <PHome c={c} />
    ) : p[1] === "tugas" ? (
      <PTugas key={p[2]} c={c} id={p[2]} />
    ) : p[2] ? (
      <PKelas c={c} id={p[2]} />
    ) : (
      <PKelasList c={c} />
    );
  else v = <Auth c={c} mode="masuk" />;

  return (
    <div className="lms" style={{ height: "100vh" }}>
      <style>{CSS}</style>
      {role && <Doodles />}
      {v}
      {modal && (
        <Modal key={modal + (sel?.id || sel?.item?.id || "")} c={c} />
      )}
      {msg && (
        <div className="toast" role="status">
          {msg}
        </div>
      )}
    </div>
  );
}