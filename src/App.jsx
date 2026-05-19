import React, { useState, useEffect, useRef } from 'react';
import { 
  Mic, Radio, Tv, Settings, MonitorPlay, Eye, EyeOff, 
  Send, Clock, Upload, Move, ArrowLeft, Plus, Trash2, User, Rss, Image as ImageIcon,
  Gauge, MapPin, Maximize, Type, Layers, ThermometerSun, Cloud, CloudRain, CloudLightning, Copy, Smartphone
} from 'lucide-react';

import { initializeApp } from 'firebase/app';
import { getAuth, signInAnonymously, signInWithCustomToken, onAuthStateChanged } from 'firebase/auth';
import { getFirestore, doc, setDoc, onSnapshot, collection } from 'firebase/firestore';

// --- INISIALISASI FIREBASE DENGAN SISTEM PENCEGAH ERROR ---
let app, auth, db, initError = null;

try {
  const firebaseConfig = typeof __firebase_config !== 'undefined' 
    ? JSON.parse(__firebase_config) 
    : {
        apiKey: "AIzaSyCY7-rKolzbkV-fCdFvTyDSLbOuhnUvD38",
        authDomain: "overlaysbl.firebaseapp.com",
        projectId: "overlaysbl",
        storageBucket: "overlaysbl.firebasestorage.app",
        messagingSenderId: "319351353032",
        appId: "1:319351353032:web:1fc549da031f369506fffd"
      };

  app = initializeApp(firebaseConfig);
  auth = getAuth(app);
  db = getFirestore(app);
} catch (error) {
  console.error("Gagal Inisialisasi Firebase:", error);
  initError = error.message;
}

const appId = typeof __app_id !== 'undefined' ? __app_id : 'radio-sbl-overlay';

// --- CSS Khusus untuk Font, Animasi Staggered, dan Flat Design Sesuai Referensi ---
const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Montserrat:wght@400;500;600;700;800;900&display=swap');

  .font-montserrat {
    font-family: 'Montserrat', Helvetica, Arial, sans-serif;
  }

  /* Animasi Marquee Diubah Menjadi Universal (Responsif 100% sesuai lebar layar) */
  @keyframes marquee {
    0% { transform: translateX(0%); }
    100% { transform: translateX(-100%); }
  }
  .animate-marquee-dynamic {
    display: inline-block;
    white-space: nowrap;
    padding-left: 100%; /* Memastikan teks selalu mulai dari ujung kanan kontainer */
    animation-name: marquee;
    animation-timing-function: linear;
    animation-iteration-count: infinite;
  }
  
  /* Animasi Teks Bergantian untuk Live Indicator */
  @keyframes cycleText1 {
    0%, 45% { opacity: 1; transform: translateY(0); }
    50%, 100% { opacity: 0; transform: translateY(-15px); }
  }
  @keyframes cycleText2 {
    0%, 45% { opacity: 0; transform: translateY(15px); }
    50%, 100% { opacity: 1; transform: translateY(0); }
  }
  .animate-cycle-1 { animation: cycleText1 8s infinite cubic-bezier(0.4, 0, 0.2, 1); }
  .animate-cycle-2 { animation: cycleText2 8s infinite cubic-bezier(0.4, 0, 0.2, 1); }

  /* Transisi Muncul/Hilang Skala Penuh */
  .fade-up-enter { opacity: 0; transform: translateY(30px) scale(0.95); }
  .fade-up-active { opacity: 1; transform: translateY(0) scale(1); }
  
  .logo-transition-enter { opacity: 0; transform: scale(0.8) rotateY(15deg); }
  .logo-transition-enter-active { opacity: 1; transform: scale(1) rotateY(0); transition: all 1s cubic-bezier(0.23, 1, 0.32, 1); }
  .logo-transition-exit { opacity: 1; transform: scale(1) rotateY(0); }
  .logo-transition-exit-active { opacity: 0; transform: scale(1.1) rotateY(-15deg); transition: all 1s cubic-bezier(0.23, 1, 0.32, 1); }

  /* ==============================================================
     ANIMASI STAGGERED (BERGANTIAN) UNTUK IN & OUT
     ============================================================== */
  .stagger-item {
    transition: all 0.6s cubic-bezier(0.25, 0.8, 0.25, 1);
  }

  /* Animasi Geser Kiri (Untuk Lower Third) */
  .is-visible-left .stagger-1 { opacity: 1; transform: translateX(0); transition-delay: 0.1s; }
  .is-visible-left .stagger-2 { opacity: 1; transform: translateX(0); transition-delay: 0.25s; }
  
  .is-hidden-left .stagger-1 { opacity: 0; transform: translateX(-30px); transition-delay: 0.15s; }
  .is-hidden-left .stagger-2 { opacity: 0; transform: translateX(-30px); transition-delay: 0s; }

  /* Animasi Geser Bawah/Naik */
  .is-visible-up .stagger-up-1 { opacity: 1; transform: translateY(0); transition-delay: 0.1s; } 
  .is-visible-up .stagger-up-2 { opacity: 1; transform: translateY(0); transition-delay: 0.25s; } 
  .is-visible-up .stagger-up-3 { opacity: 1; transform: translateY(0); transition-delay: 0.4s; } 

  .is-hidden-up .stagger-up-1 { opacity: 0; transform: translateY(40px); transition-delay: 0.3s; } 
  .is-hidden-up .stagger-up-2 { opacity: 0; transform: translateY(40px); transition-delay: 0.15s; }
  .is-hidden-up .stagger-up-3 { opacity: 0; transform: translateY(40px); transition-delay: 0s; }

  /* Efek Light Sweep (Shine) */
  .sweep-1::after, .sweep-2::after, .sweep-3::after {
    content: '';
    position: absolute;
    top: 0;
    bottom: 0;
    width: 150px;
    background: linear-gradient(to right, rgba(255,255,255,0) 0%, rgba(255,255,255,0.7) 50%, rgba(255,255,255,0) 100%);
    transform: skewX(-20deg);
    z-index: 50;
    pointer-events: none;
  }
  @keyframes sweep-anim {
    0% { left: -200px; opacity: 0; }
    2% { opacity: 1; }
    35% { left: 120%; opacity: 1; }
    37% { opacity: 0; left: 120%; }
    100% { left: 120%; opacity: 0; }
  }
  .sweep-1::after { animation: sweep-anim 7s infinite ease-in-out; animation-delay: 0s; }
  .sweep-2::after { animation: sweep-anim 7s infinite ease-in-out; animation-delay: 0.4s; }
  .sweep-3::after { animation: sweep-anim 7s infinite ease-in-out; animation-delay: 1.5s; }

  /* Custom Colors Sesuai Referensi */
  .bg-sbl-yellow { background-color: #f4b41a; }
  .bg-sbl-blue { background-color: #0071bc; }
  .bg-sbl-darkblue { background-color: #005b9f; }
  /* Opacity ditingkatkan ke 0.85 sesuai permintaan */
  .bg-sbl-ticker { background-color: rgba(0, 91, 159, 0.85); }

  /* OBS Viewport */
  .obs-viewport { background-color: transparent !important; overflow: hidden; }

  ::-webkit-scrollbar { width: 8px; }
  ::-webkit-scrollbar-track { background: #f1f5f9; }
  ::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 4px; }
  ::-webkit-scrollbar-thumb:hover { background: #94a3b8; }
`;

// State Default 
const DEFAULT_STATE = {
  logos: [
    { id: 1, data: 'http://sbl.pinrangkab.go.id/wp-content/uploads/2026/03/Logo-SBL-Gold-Loop.webm', type: 'video', scale: 100 },
    { id: 2, data: 'http://sbl.pinrangkab.go.id/wp-content/uploads/2026/03/Logo-Pinrang-Loop-sweep.webm', type: 'video', scale: 100 }
  ], 
  logoDuration: 10,
  logoSize: 140, 
  showLogo: true,

  showLiveIndicator: true,
  liveTextMain: "LIVE STREAMING",
  liveLocation: "Studio Radio SBL",

  showProgram: true,
  programName: "JUDUL ACARA TALKSHOW / PODCAST",
  programTheme: "Tema atau Keterangan", 
  programLogosLeft: [
    { id: 1, data: 'http://sbl.pinrangkab.go.id/wp-content/uploads/2026/03/OASE-Ramadhan-Logo-Loop.webm', type: 'video', scale: 100 }
  ], 
  programLogoLeftDuration: 10,
  programLogoBoxWidth: 260, 
  programLogoRight: 'http://sbl.pinrangkab.go.id/wp-content/uploads/2026/03/gambar-preview.jpg', 
  programSize: 100, 
  
  themeColorStart: '#d98b00', 
  themeColorEnd: '#f4b41a',   
  themeColorLogoBox: '#9ca3af', 
  programNameColor: '#0f172a',
  programThemeColor: '#1e293b',

  lowerThirds: [
    { id: 1, name: "Nama Tamu", role: "NARASUMBER", show: false, x: 5 }, 
    { id: 2, name: "Nama Host", role: "HOST/PENYIAR", show: false, x: 75 } 
  ],
  lowerThirdSize: 100,
  lowerThirdY: 65, 

  showTicker: true,
  tickerLogo: null,
  runningText: "RADIO SBL 92.4 FM - RADIO STREAMING: sbl.pinrangkab.go.id - YOUTUBE/FACEBOOK/INSTAGRAM/TIKTOK: RADIO SUARA BUMI LASINRANG - WA: 0851-2256-1992",
  tickerSpeed: 25, 
  useRss: false,
  rssUrl: "https://sbl.pinrangkab.go.id/feed/",
  tickerRightMode: 'auto', 
};

export default function App() {
  const [view, setView] = useState(() => {
    const params = new URLSearchParams(window.location.search);
    const viewParam = params.get('view');
    if (viewParam === 'overlay') return 'overlay-landscape';
    if (viewParam === 'overlay-portrait') return 'overlay-portrait';
    return 'selection';
  }); 

  // --- FIREBASE AUTHENTICATION ---
  const [user, setUser] = useState(null);
  
  useEffect(() => {
    if (initError) return; // Jangan jalankan auth jika Firebase gagal init
    
    const initAuth = async () => {
      try {
        if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) {
          await signInWithCustomToken(auth, __initial_auth_token);
        } else {
          await signInAnonymously(auth);
        }
      } catch (err) {
        console.error("Gagal Login Anonymous Firebase:", err);
      }
    };
    initAuth();
    const unsubscribe = onAuthStateChanged(auth, setUser);
    return () => unsubscribe();
  }, []);

  // TAMPILAN ERROR JIKA FIREBASE GAGAL (MENGHINDARI LAYAR PUTIH)
  if (initError) {
    return (
      <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center p-6 font-montserrat">
        <style>{styles}</style>
        <div className="bg-red-500/10 border-2 border-red-500 p-8 rounded-3xl max-w-lg text-center shadow-2xl shadow-red-500/20">
          <Layers className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h1 className="text-2xl font-black text-white mb-2">Aplikasi Terhenti</h1>
          <p className="text-slate-300 font-medium mb-6">{initError}</p>
          <div className="bg-slate-800 p-4 rounded-xl text-left border border-slate-700">
             <p className="text-xs text-slate-400 font-bold mb-2">SOLUSI:</p>
             <ol className="text-xs text-slate-300 space-y-2 list-decimal list-inside">
                <li>Buka file <code className="text-yellow-400">App.jsx</code> di editor Anda.</li>
                <li>Cari kode <code className="text-emerald-400">const firebaseConfig = ...</code> (sekitar baris 20).</li>
                <li>Ganti nilai dummy dengan kredensial asli dari Firebase Console Anda.</li>
             </ol>
          </div>
        </div>
      </div>
    );
  }

  if (view === 'selection') {
    return (
      <div className="min-h-screen bg-slate-900 text-white flex flex-col items-center justify-center p-6 font-montserrat">
        <style>{styles}</style>
        <Radio className="w-24 h-24 text-[#f4b41a] mb-6 drop-shadow-[0_0_15px_rgba(244,180,26,0.5)]" />
        <h1 className="text-4xl font-black mb-2 tracking-tight text-center">Sistem Overlay Broadcast</h1>
        <p className="text-slate-400 mb-10 text-center max-w-md font-medium">
          Radio Suara Bumi Lasinrang. Pilih mode untuk memulai sesi live streaming Anda.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full max-w-4xl">
          <button
            onClick={() => setView('control')}
            className="flex flex-col items-center justify-center p-8 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-3xl transition-all cursor-pointer group shadow-xl hover:shadow-emerald-500/20"
          >
            <Settings className="w-16 h-16 text-emerald-500 mb-4 group-hover:rotate-90 transition-transform duration-500" />
            <h2 className="text-xl font-bold text-center">Control Panel</h2>
            <p className="text-xs text-slate-400 mt-2 text-center">Kendali utama untuk mengatur teks, gambar, dan warna.</p>
          </button>

          <button
            onClick={() => setView('overlay-landscape')}
            className="flex flex-col items-center justify-center p-8 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-3xl transition-all cursor-pointer group shadow-xl hover:shadow-[#0071bc]/30"
          >
            <Tv className="w-16 h-16 text-[#0071bc] mb-4 group-hover:scale-110 transition-transform duration-500" />
            <h2 className="text-xl font-bold text-center">Overlay (16:9)</h2>
            <p className="text-xs text-slate-400 mt-2 text-center">Format Horizontal untuk YouTube / Facebook.</p>
          </button>

          <button
            onClick={() => setView('overlay-portrait')}
            className="flex flex-col items-center justify-center p-8 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-3xl transition-all cursor-pointer group shadow-xl hover:shadow-purple-500/30"
          >
            <Smartphone className="w-16 h-16 text-purple-500 mb-4 group-hover:scale-110 transition-transform duration-500" />
            <h2 className="text-xl font-bold text-center">Overlay (9:16)</h2>
            <p className="text-xs text-slate-400 mt-2 text-center">Format Vertikal untuk TikTok / IG Live.</p>
          </button>
        </div>
      </div>
    );
  }

  if (view === 'overlay-landscape') return <OverlayDisplay mode="landscape" user={user} />;
  if (view === 'overlay-portrait') return <OverlayDisplay mode="portrait" user={user} />;
  return <ControlPanel onBack={() => setView('selection')} user={user} />;
}

// ==========================================
// 1. COMPONENT: CONTROL PANEL
// ==========================================
function ControlPanel({ onBack, user }) {
  const [state, setState] = useState(DEFAULT_STATE);
  const [activeTab, setActiveTab] = useState('banner'); 
  const [isCopied, setIsCopied] = useState(null); 
  const [previewMode, setPreviewMode] = useState('landscape'); 

  // Inisialisasi Sinkronisasi Real-time Firestore
  useEffect(() => {
    if (!user || !db) return;
    const docRef = doc(db, 'artifacts', appId, 'public', 'data', 'overlay_config', 'main');
    
    const unsubscribe = onSnapshot(docRef, 
      (docSnap) => {
        if (docSnap.exists()) {
          setState(prev => ({ ...DEFAULT_STATE, ...docSnap.data() }));
        }
      }, 
      (error) => {
        console.error("Error sinkronisasi real-time:", error);
      }
    );
    
    return () => unsubscribe();
  }, [user]);

  // Fungsi Update State Firestore
  const updateState = async (key, value) => {
    const newState = { ...state, [key]: value };
    setState(newState); // Optimistic UI update
    
    if (user && db) {
      const docRef = doc(db, 'artifacts', appId, 'public', 'data', 'overlay_config', 'main');
      try {
        await setDoc(docRef, newState);
      } catch (err) {
        console.warn("Peringatan: Ukuran media mungkin terlalu besar untuk disimpan di memori cloud. Silahkan kurangi ukuran Base64 gambar/video jika gagal tersimpan.", err);
      }
    }
  };

  const updateMultipleStates = async (updates) => {
    const newState = { ...state, ...updates };
    setState(newState); // Optimistic UI update
    
    if (user && db) {
      const docRef = doc(db, 'artifacts', appId, 'public', 'data', 'overlay_config', 'main');
      try {
        await setDoc(docRef, newState);
      } catch (err) {
        console.warn("Peringatan: Ukuran media mungkin terlalu besar untuk disimpan di memori cloud. Silahkan kurangi ukuran Base64 gambar/video jika gagal tersimpan.", err);
      }
    }
  };

  const addLowerThird = () => {
    const newLT = { id: Date.now(), name: "Nama Personel", role: "JABATAN", show: false, x: 50 };
    updateState('lowerThirds', [...state.lowerThirds, newLT]);
  };

  const removeLowerThird = (id) => updateState('lowerThirds', state.lowerThirds.filter(lt => lt.id !== id));
  
  const updateLowerThird = (id, key, value) => {
    updateState('lowerThirds', state.lowerThirds.map(lt => lt.id === id ? { ...lt, [key]: value } : lt));
  };

  // --- LOGIC TOGGLE EKSKLUSIF (Banner <-> LowerThird) ---
  const toggleProgram = () => {
    const newShowProgram = !state.showProgram;
    let updates = { showProgram: newShowProgram };
    if (newShowProgram) {
      updates.lowerThirds = state.lowerThirds.map(lt => ({ ...lt, show: false })); // Matikan semua nama
    }
    updateMultipleStates(updates);
  };

  const toggleLowerThird = (id) => {
    const targetLT = state.lowerThirds.find(lt => lt.id === id);
    if (!targetLT) return;
    const newShow = !targetLT.show;
    let updates = {};
    updates.lowerThirds = state.lowerThirds.map(lt => lt.id === id ? { ...lt, show: newShow } : lt);
    if (newShow) {
      updates.showProgram = false; // Matikan banner otomatis
    }
    updateMultipleStates(updates);
  };
  // ------------------------------------------------------

  const handleLogoArrayUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const isVideo = file.type.startsWith('video/') || file.name.toLowerCase().endsWith('.mov') || file.name.toLowerCase().endsWith('.webm');
    const reader = new FileReader();
    reader.onload = (event) => {
      updateState('logos', [...state.logos, { id: Date.now(), data: event.target.result, type: isVideo ? 'video' : 'image', scale: 100 }]);
    };
    reader.readAsDataURL(file);
    e.target.value = null; 
  };
  const removeLogoFromArray = (id) => updateState('logos', state.logos.filter(l => l.id !== id));
  const updateLogoScale = (id, scale) => updateState('logos', state.logos.map(l => l.id === id ? { ...l, scale } : l));

  const handleProgramLogoLeftUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const isVideo = file.type.startsWith('video/') || file.name.toLowerCase().endsWith('.mov') || file.name.toLowerCase().endsWith('.webm');
    const reader = new FileReader();
    reader.onload = (event) => {
      const currentLogos = state.programLogosLeft || [];
      updateState('programLogosLeft', [...currentLogos, { id: Date.now(), data: event.target.result, type: isVideo ? 'video' : 'image', scale: 100 }]);
    };
    reader.readAsDataURL(file);
    e.target.value = null;
  };

  const handleImageUpload = (e, stateKey) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => updateState(stateKey, event.target.result);
    reader.readAsDataURL(file);
    e.target.value = null;
  };

  const handleTickerLogoUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const isVideo = file.type.startsWith('video/') || file.name.toLowerCase().endsWith('.mov') || file.name.toLowerCase().endsWith('.webm');
    const reader = new FileReader();
    reader.onload = (event) => updateState('tickerLogo', { data: event.target.result, type: isVideo ? 'video' : 'image' });
    reader.readAsDataURL(file);
    e.target.value = null;
  };

  const tabs = [
    { id: 'logo', label: 'Logo & Live', icon: <Upload className="w-4 h-4" /> },
    { id: 'banner', label: 'Banner Acara', icon: <Tv className="w-4 h-4" /> },
    { id: 'personel', label: 'Personel', icon: <User className="w-4 h-4" /> },
    { id: 'ticker', label: 'Ticker & Info', icon: <Send className="w-4 h-4" /> },
  ];

  const handleCopyLink = (mode) => {
    const baseUrl = window.location.origin + window.location.pathname;
    const url = baseUrl + (mode === 'portrait' ? "?view=overlay-portrait" : "?view=overlay");
    
    const textArea = document.createElement("textarea");
    textArea.value = url;
    document.body.appendChild(textArea);
    textArea.select();
    try {
      document.execCommand('copy');
      setIsCopied(mode);
      setTimeout(() => setIsCopied(null), 2000);
    } catch (err) {
      console.error('Gagal menyalin link', err);
    }
    document.body.removeChild(textArea);
  };

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 p-4 md:p-6 font-montserrat overflow-y-auto">
      <style>{styles}</style>
      
      {/* Container Full Width */}
      <div className="w-full max-w-full px-2 md:px-6 mx-auto pb-20">
        
        {/* HEADER BAR */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-8 border-b border-slate-200 pb-4">
          <div className="flex items-center gap-4">
            <button onClick={onBack} className="p-2 bg-white rounded-full shadow-sm text-slate-500 hover:text-[#0071bc] border border-slate-200 transition-colors">
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div className="p-2.5 bg-[#0071bc] rounded-xl shadow-md shadow-[#0071bc]/30">
              <Radio className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-black text-slate-800 tracking-tight">Overlay Control</h1>
              <p className="text-sm text-slate-500 font-semibold">Suara Bumi Lasinrang</p>
            </div>
          </div>
          <div className="mt-4 md:mt-0 flex flex-wrap items-center gap-3">
            <button onClick={() => handleCopyLink('landscape')} className="flex items-center gap-2 text-sm px-4 py-2.5 bg-white border border-slate-200 text-slate-700 rounded-full font-bold shadow-sm hover:bg-slate-50 transition-colors">
              {isCopied === 'landscape' ? <span className="text-emerald-600">Tersalin!</span> : <><Tv className="w-4 h-4"/> Copy Link (16:9)</>}
            </button>
            <button onClick={() => handleCopyLink('portrait')} className="flex items-center gap-2 text-sm px-4 py-2.5 bg-white border border-slate-200 text-slate-700 rounded-full font-bold shadow-sm hover:bg-slate-50 transition-colors">
              {isCopied === 'portrait' ? <span className="text-purple-600">Tersalin!</span> : <><Smartphone className="w-4 h-4"/> Copy Link (9:16)</>}
            </button>
            <div className="flex items-center gap-2 text-sm px-5 py-2.5 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-full font-bold shadow-sm">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
              Firebase Cloud Sync Aktif
            </div>
          </div>
        </div>

        {/* MAIN LAYOUT */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10">
          
          {/* KIRI: PANEL TAB PENGATURAN */}
          <div className="lg:col-span-7 xl:col-span-8">
             <div className="flex flex-wrap gap-2 mb-6">
               {tabs.map(tab => (
                 <button key={tab.id} onClick={() => setActiveTab(tab.id)} className={`flex items-center gap-2 px-5 py-3 rounded-2xl font-bold text-sm transition-all ${activeTab === tab.id ? 'bg-[#0071bc] text-white shadow-lg shadow-blue-500/30' : 'bg-white text-slate-500 hover:bg-slate-50 border border-slate-200'}`}>
                   {tab.icon} {tab.label}
                 </button>
               ))}
             </div>

             <div className="bg-white p-6 md:p-8 rounded-3xl shadow-sm border border-slate-200 min-h-[500px]">
               
                {/* TAB 1: LOGO & LIVE */}
                {activeTab === 'logo' && (
                  <div className="animate-fade-scale-enter-active">
                    <h3 className="text-xl font-bold mb-6 flex items-center gap-2 border-b border-slate-100 pb-3">Pengaturan Logo & Indikator Live</h3>
                    <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
                      <div className="space-y-4">
                        <label className="text-sm font-bold text-slate-700 flex items-center gap-2"><ImageIcon className="w-4 h-4"/> Logo Stasiun Utama</label>
                        
                        <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200">
                          <div className="flex justify-between items-center text-xs font-bold text-slate-700 mb-2">
                             <span>Ukuran Area Logo</span>
                             <div className="flex items-center gap-1"><input type="number" value={state.logoSize} onChange={(e) => updateState('logoSize', parseInt(e.target.value) || 0)} className="w-14 border border-slate-300 rounded px-1 py-0.5 text-center outline-none" />px</div>
                          </div>
                          <input type="range" min="50" max="400" value={state.logoSize} onChange={(e) => updateState('logoSize', parseInt(e.target.value))} className="w-full accent-[#0071bc] h-1.5 mb-2" />
                          
                          <div className="flex justify-between items-center text-xs font-bold text-slate-600 mt-3 mb-2">
                              <span>Durasi Rotasi Logo Utama:</span>
                              <div className="flex items-center"><input type="number" value={state.logoDuration} onChange={(e) => updateState('logoDuration', parseInt(e.target.value) || 0)} className="w-12 border border-slate-300 rounded px-1 py-0.5 text-center text-blue-600 outline-none" />dtk</div>
                          </div>
                          
                          <label className="block text-xs font-semibold text-[#0071bc] cursor-pointer text-center bg-white border border-blue-200 py-3 rounded-xl hover:bg-blue-50 transition-colors shadow-sm mt-4">
                            + Upload Logo/Video Baru (.PNG/.MOV/.WEBM)
                            <input type="file" accept="image/*,video/webm,video/mp4,video/quicktime" onChange={handleLogoArrayUpload} className="hidden" />
                          </label>
                        </div>

                        <div className="flex gap-4 overflow-x-auto pb-4 pt-2 px-1">
                          {state.logos.map((logo) => (
                            <div key={logo.id} className="relative shrink-0 flex flex-col gap-2 p-3 bg-white rounded-2xl border border-slate-200 shadow-sm w-40">
                              <div className="w-full h-20 rounded-xl bg-slate-50 border border-slate-100 overflow-hidden flex items-center justify-center">
                                {logo.type === 'video' ? <video src={logo.data} className="w-full h-full object-contain p-1" autoPlay loop muted playsInline /> : <img src={logo.data} className="w-full h-full object-contain p-1" alt="" />}
                              </div>
                              <button onClick={() => removeLogoFromArray(logo.id)} className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1.5 shadow-md hover:bg-red-600 transition-colors"><Trash2 className="w-3 h-3" /></button>
                              
                              <div className="px-1 mt-2">
                                <div className="flex justify-between items-center text-[10px] font-bold text-slate-500 mb-1">
                                   <span>Skala:</span>
                                   <div className="flex items-center"><input type="number" value={logo.scale || 100} onChange={(e) => updateLogoScale(logo.id, parseInt(e.target.value) || 0)} className="w-10 border border-slate-300 rounded px-1 py-0.5 text-center outline-none" />%</div>
                                </div>
                                <input type="range" min="30" max="200" value={logo.scale || 100} onChange={(e) => updateLogoScale(logo.id, parseInt(e.target.value))} className="w-full accent-slate-500 h-1" />
                              </div>
                            </div>
                          ))}
                          {state.logos.length === 0 && <span className="text-sm text-slate-400 my-auto p-4 italic">Belum ada logo diunggah.</span>}
                        </div>
                      </div>

                      <div className="space-y-4">
                        <label className="text-sm font-bold text-slate-700 flex items-center gap-2"><MapPin className="w-4 h-4 text-red-500"/> Indikator "Live Streaming"</label>
                        
                        <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200 space-y-5">
                          <div>
                            <span className="block text-xs font-semibold text-slate-500 mb-1.5">Teks Utama</span>
                            <input type="text" value={state.liveTextMain} onChange={(e) => updateState('liveTextMain', e.target.value)} className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-red-500 font-bold outline-none text-sm uppercase shadow-sm" placeholder="LIVE STREAMING" />
                          </div>
                          <div>
                            <span className="block text-xs font-semibold text-slate-500 mb-1.5">Teks Kedua / Lokasi (Opsional)</span>
                            <input type="text" value={state.liveLocation} onChange={(e) => updateState('liveLocation', e.target.value)} className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-red-500 font-bold outline-none text-sm uppercase shadow-sm" placeholder="Contoh: PINRANG" />
                            <span className="text-[10px] text-slate-400 mt-2 block italic">*Kotak akan otomatis melebar mengikuti panjang teks.</span>
                            <span className="text-[10px] text-slate-500 mt-1 block font-medium">Posisi otomatis sejajar dan presisi di bawah Logo Stasiun.</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* TAB 2: BANNER ACARA */}
                {activeTab === 'banner' && (
                  <div className="animate-fade-scale-enter-active">
                     <h3 className="text-xl font-bold mb-6 flex items-center gap-2 border-b border-slate-100 pb-3">Desain Banner Acara (Presisi TV Broadcast)</h3>
                     
                     <div className="mb-6 bg-yellow-50 p-5 rounded-3xl border border-yellow-200 flex flex-col md:flex-row gap-6 items-center justify-between shadow-sm">
                        <div className="flex-1">
                           <label className="text-sm font-bold text-yellow-800 flex items-center gap-2 mb-1">Pengaturan Warna Tema</label>
                           <p className="text-[11px] text-yellow-700">Ubah warna kotak acara abu-abu dan gradasi kuning elegan.</p>
                        </div>
                        <div className="flex gap-4 items-center">
                           <div className="flex flex-col items-center border-r border-yellow-200 pr-5">
                              <span className="text-[10px] font-bold text-slate-500 mb-1.5">Kotak Logo Kiri</span>
                              <input type="color" value={state.themeColorLogoBox} onChange={(e) => updateState('themeColorLogoBox', e.target.value)} className="w-12 h-10 rounded-lg cursor-pointer border border-slate-300 shadow-sm" />
                           </div>
                           <div className="flex flex-col items-center">
                              <span className="text-[10px] font-bold text-yellow-900 mb-1.5">Kuning Atas</span>
                              <input type="color" value={state.themeColorStart} onChange={(e) => updateState('themeColorStart', e.target.value)} className="w-12 h-10 rounded-lg cursor-pointer border border-yellow-300 shadow-sm" />
                           </div>
                           <div className="flex flex-col items-center">
                              <span className="text-[10px] font-bold text-yellow-900 mb-1.5">Kuning Bawah</span>
                              <input type="color" value={state.themeColorEnd} onChange={(e) => updateState('themeColorEnd', e.target.value)} className="w-12 h-10 rounded-lg cursor-pointer border border-yellow-300 shadow-sm" />
                           </div>
                        </div>
                     </div>

                     <div className="mb-8 bg-blue-50 p-5 rounded-3xl border border-blue-100">
                        <label className="text-sm font-bold text-blue-800 flex items-center gap-2 mb-3"><Maximize className="w-4 h-4"/> Skala / Ukuran Keseluruhan Banner</label>
                        <div className="flex justify-between items-center text-xs font-bold text-blue-500 mb-2">
                           <span>Kecil</span>
                           <div className="flex items-center gap-1">Skala: <input type="number" value={state.programSize} onChange={(e) => updateState('programSize', parseInt(e.target.value) || 0)} className="w-14 border border-blue-300 rounded px-1 py-0.5 text-center text-blue-800 outline-none" />%</div>
                           <span>Besar</span>
                        </div>
                        <input type="range" min="50" max="150" value={state.programSize} onChange={(e) => updateState('programSize', e.target.value)} className="w-full accent-[#0071bc] h-2" />
                        <p className="text-xs text-slate-600 mt-4 font-medium bg-white p-3 rounded-xl border border-blue-200 shadow-sm">
                           💡 <b>Info Posisi:</b> Banner otomatis dikunci posisinya di tengah bawah layar (margin 50px) dengan titik kembang presisi di bagian "bawah-tengah".
                        </p>
                     </div>

                      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                          <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200 col-span-1 flex flex-col justify-between">
                            <label className="text-sm font-bold text-slate-700 block mb-4 text-center">Kotak Kiri (Logo Acara)</label>
                            
                            <div className="flex flex-col gap-3 justify-center items-center w-full">
                              <div className="flex gap-2 overflow-x-auto w-full pb-2">
                                {state.programLogosLeft && state.programLogosLeft.map((logo) => (
                                  <div key={logo.id} className="relative shrink-0 flex flex-col gap-2 p-2 bg-white rounded-xl border border-slate-200 shadow-sm w-24">
                                    <div className="w-full h-12 rounded-lg bg-slate-50 border border-slate-100 overflow-hidden flex items-center justify-center">
                                      {logo.type === 'video' ? <video src={logo.data} className="w-full h-full object-contain p-1" autoPlay loop muted playsInline /> : <img src={logo.data} className="w-full h-full object-contain p-1" alt="Logo" />}
                                    </div>
                                    <button onClick={() => updateState('programLogosLeft', state.programLogosLeft.filter(l => l.id !== logo.id))} className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 shadow-md hover:bg-red-600 transition-colors"><Trash2 className="w-3 h-3" /></button>
                                    <div className="px-1">
                                       <span className="text-[8px] font-bold text-slate-500 block mb-1">Skala: {logo.scale || 100}%</span>
                                       <input type="range" min="30" max="200" value={logo.scale || 100} onChange={(e) => updateState('programLogosLeft', state.programLogosLeft.map(l => l.id === logo.id ? { ...l, scale: parseInt(e.target.value) } : l))} className="w-full accent-slate-500 h-1" />
                                    </div>
                                  </div>
                                ))}
                                {(!state.programLogosLeft || state.programLogosLeft.length === 0) && <span className="text-xs text-slate-400 m-auto italic">Belum ada media</span>}
                              </div>

                              <div className="w-full px-2 mt-1">
                                  <div className="flex justify-between items-center text-[10px] font-bold text-slate-500 mb-1">
                                     <span>Rotasi (Jika &gt; 1):</span>
                                     <div className="flex items-center"><input type="number" value={state.programLogoLeftDuration} onChange={(e) => updateState('programLogoLeftDuration', parseInt(e.target.value) || 0)} className="w-10 border border-slate-300 rounded px-1 py-0.5 text-center outline-none" />dtk</div>
                                  </div>
                              </div>

                              <input type="file" id="uploadLogoLeft" accept="image/*,video/webm,video/mp4,video/quicktime" onChange={handleProgramLogoLeftUpload} className="hidden" />
                              <label htmlFor="uploadLogoLeft" className="text-sm bg-white border border-slate-300 px-4 py-2.5 rounded-xl cursor-pointer hover:bg-slate-100 font-bold text-slate-700 w-full text-center shadow-sm mt-1 transition-colors">+ Tambah Media</label>

                              <div className="w-full px-2 mt-4 border-t border-slate-200 pt-4">
                                <div className="flex justify-between items-center text-xs font-bold text-slate-600 mb-2">
                                   <span>Lebar Area Logo:</span>
                                   <div className="flex items-center"><input type="number" value={state.programLogoBoxWidth} onChange={(e) => updateState('programLogoBoxWidth', parseInt(e.target.value) || 0)} className="w-14 border border-slate-300 rounded px-1 py-0.5 text-center text-blue-600 outline-none" />px</div>
                                </div>
                                <input type="range" min="150" max="450" value={state.programLogoBoxWidth} onChange={(e) => updateState('programLogoBoxWidth', parseInt(e.target.value))} className="w-full accent-blue-500 h-1.5" />
                                <p className="text-[10px] text-slate-500 mt-2 leading-tight text-center">Geser ke kanan agar logo tidak tertimpa oleh kotak kuning.</p>
                              </div>
                            </div>

                          </div>

                          <div className="bg-yellow-50 p-5 rounded-2xl border border-yellow-200 col-span-1 lg:col-span-2">
                             <div className="flex items-center justify-between mb-4">
                                <label className="text-sm font-bold text-yellow-800 flex items-center gap-2"><Type className="w-4 h-4"/> Kotak Tengah (Judul & Tema)</label>
                                <div className="flex gap-2">
                                   <input type="color" value={state.programNameColor || '#0f172a'} onChange={(e) => updateState('programNameColor', e.target.value)} className="w-6 h-6 rounded cursor-pointer border border-yellow-300 p-0" title="Warna Judul" />
                                   <input type="color" value={state.programThemeColor || '#1e293b'} onChange={(e) => updateState('programThemeColor', e.target.value)} className="w-6 h-6 rounded cursor-pointer border border-yellow-300 p-0" title="Warna Tema" />
                                </div>
                             </div>
                             <input type="text" value={state.programName} onChange={(e) => updateState('programName', e.target.value)} className="w-full px-4 py-3 bg-white border border-yellow-300 rounded-xl focus:ring-2 focus:ring-yellow-500 outline-none font-semibold text-sm mb-4 uppercase shadow-sm" placeholder="Judul Acara Talkshow / Podcast..." />
                             <input type="text" value={state.programTheme} onChange={(e) => updateState('programTheme', e.target.value)} className="w-full px-4 py-3 bg-white border border-yellow-300 rounded-xl focus:ring-2 focus:ring-yellow-500 outline-none font-semibold text-sm shadow-sm" placeholder="Tema atau Keterangan..." />
                          </div>

                          <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200 col-span-1 lg:col-span-3">
                            <label className="text-sm font-bold text-slate-700 block mb-4">Kotak Kanan (Logo Stasiun Putih)</label>
                            <div className="flex flex-col sm:flex-row gap-6 items-center">
                              {state.programLogoRight && <img src={state.programLogoRight} className="h-20 object-contain bg-white rounded-xl p-2 border border-slate-200 shadow-sm" alt="Logo Kanan" />}
                              <div className="flex gap-3">
                                <input type="file" id="uploadLogoRight" accept="image/*" onChange={(e) => handleImageUpload(e, 'programLogoRight')} className="hidden" />
                                <label htmlFor="uploadLogoRight" className="text-sm bg-white border border-slate-300 px-5 py-2.5 rounded-xl cursor-pointer hover:bg-slate-100 font-bold text-slate-700 shadow-sm transition-colors">Upload Logo Ujung Kanan</label>
                                {state.programLogoRight && <button onClick={() => updateState('programLogoRight', null)} className="text-sm text-red-500 hover:bg-red-50 px-4 py-2 rounded-xl font-bold transition-colors">Hapus</button>}
                              </div>
                            </div>
                          </div>
                      </div>
                  </div>
                )}

                {/* TAB 3: LOWER THIRDS */}
                {activeTab === 'personel' && (
                  <div className="animate-fade-scale-enter-active">
                     <div className="flex flex-col md:flex-row items-start md:items-center justify-between border-b border-slate-100 pb-4 mb-6 gap-4">
                        <h3 className="text-xl font-bold">Lower Thirds (Personel Kuning-Abu)</h3>
                        <div className="flex flex-wrap items-center gap-3">
                           <div className="flex items-center gap-2 bg-yellow-50 px-4 py-2 rounded-xl border border-yellow-200 shadow-sm">
                             <span className="text-xs font-bold text-yellow-800">Posisi Vertikal Global (Y):</span>
                             <input type="number" value={state.lowerThirdY} onChange={(e) => updateState('lowerThirdY', parseInt(e.target.value) || 0)} className="w-14 text-center text-sm font-bold border border-yellow-300 rounded px-1 py-1 outline-none focus:ring-1 focus:ring-yellow-500" />%
                           </div>
                           <div className="flex items-center gap-2 bg-yellow-50 px-4 py-2 rounded-xl border border-yellow-200 shadow-sm">
                             <Maximize className="w-4 h-4 text-yellow-700" />
                             <span className="text-xs font-bold text-yellow-800">Skala Global:</span>
                             <input type="number" value={state.lowerThirdSize} onChange={(e) => updateState('lowerThirdSize', parseInt(e.target.value) || 0)} className="w-14 text-center text-sm font-bold border border-yellow-300 rounded px-1 py-1 outline-none focus:ring-1 focus:ring-yellow-500" />%
                           </div>
                        </div>
                     </div>

                     <div className="space-y-6 mb-6">
                        {state.lowerThirds.map((lt, index) => (
                          <div key={lt.id} className="p-5 bg-slate-50 border border-slate-200 rounded-3xl relative shadow-sm">
                            <div className="flex items-center justify-between mb-5 pb-3 border-b border-slate-200">
                              <span className="font-black text-slate-800 text-sm">Identitas Personel ke-{index + 1}</span>
                              {state.lowerThirds.length > 1 && (
                                <button onClick={() => removeLowerThird(lt.id)} className="text-red-500 hover:bg-red-100 p-2 rounded-lg transition-colors"><Trash2 className="w-5 h-5" /></button>
                              )}
                            </div>
                            
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-5">
                              <div>
                                <label className="block text-xs font-bold text-slate-500 mb-1.5">Nama Utama (Kuning Semi-Bold)</label>
                                <input type="text" value={lt.name} onChange={(e) => updateLowerThird(lt.id, 'name', e.target.value)} className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-[#f4b41a] font-semibold outline-none shadow-sm" placeholder="Tulis huruf besar/kecil" />
                              </div>
                              <div>
                                <label className="block text-xs font-bold text-slate-500 mb-1.5">Keterangan / Jabatan (Abu-abu)</label>
                                <input type="text" value={lt.role} onChange={(e) => updateLowerThird(lt.id, 'role', e.target.value)} className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-slate-400 font-bold outline-none uppercase shadow-sm" />
                              </div>
                            </div>

                            <div className="flex gap-5 items-center bg-white p-4 rounded-2xl border border-slate-200">
                              <Move className="w-5 h-5 text-slate-400 shrink-0" />
                              <div className="flex-1">
                                <div className="flex justify-between items-center text-xs font-bold text-slate-500 mb-2">
                                   <span>Posisi Horizontal (X)</span>
                                   <div className="flex items-center gap-1">X: <input type="number" value={lt.x} onChange={(e) => updateLowerThird(lt.id, 'x', parseInt(e.target.value) || 0)} className="w-14 border border-slate-300 rounded px-1 py-0.5 text-center text-slate-800 outline-none shadow-sm" />%</div>
                                </div>
                                <input type="range" min="0" max="100" value={lt.x} onChange={(e) => updateLowerThird(lt.id, 'x', e.target.value)} className="w-full accent-slate-500 h-2" />
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                      <button onClick={addLowerThird} className="w-full py-4 border-2 border-dashed border-[#f4b41a] text-[#d98b00] rounded-3xl font-bold hover:bg-yellow-50 flex items-center justify-center gap-2 transition-colors text-lg"><Plus className="w-6 h-6" /> Tambah Orang Lainnya</button>
                  </div>
                )}

                {/* TAB 4: TICKER */}
                {activeTab === 'ticker' && (
                  <div className="animate-fade-scale-enter-active">
                     <h3 className="text-xl font-bold mb-6 flex items-center gap-2 border-b border-slate-100 pb-3">Pengaturan Ticker & Info</h3>
                     
                     <div className="space-y-6">
                        
                        <div className="flex items-center gap-4 bg-slate-50 p-5 rounded-2xl border border-slate-200 shadow-sm">
                           <label className="text-sm font-bold text-slate-700 flex items-center gap-3 w-full">
                              Tampilan Sudut Kanan Ticker:
                              <select value={state.tickerRightMode} onChange={(e) => updateState('tickerRightMode', e.target.value)} className="ml-auto px-5 py-2.5 rounded-xl border border-slate-300 font-semibold text-sm bg-white outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer shadow-sm">
                                 <option value="jam">Menampilkan Jam Saja</option>
                                 <option value="cuaca">Menampilkan Cuaca Saja</option>
                                 <option value="auto">Jam & Cuaca (Bergantian)</option>
                              </select>
                           </label>
                        </div>

                        <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200 shadow-sm">
                          <div className="flex items-center justify-between mb-3">
                            <label className="text-sm font-bold text-slate-700 flex items-center gap-2"><Gauge className="w-4 h-4 text-[#0071bc]"/> Kecepatan Ticker</label>
                            <div className="flex items-center gap-2">
                               <input type="number" value={state.tickerSpeed} onChange={(e) => updateState('tickerSpeed', parseInt(e.target.value) || 0)} className="w-16 border border-[#0071bc] rounded-lg px-2 py-1 text-center font-black text-[#0071bc] outline-none shadow-sm" />
                               <span className="text-sm font-black text-[#0071bc]">Detik</span>
                            </div>
                          </div>
                          <input type="range" min="10" max="200" value={state.tickerSpeed} onChange={(e) => updateState('tickerSpeed', e.target.value)} className="w-full accent-[#0071bc] h-2 mt-2" />
                        </div>

                        <div>
                          <label className="block text-sm font-bold text-slate-700 mb-2">Teks Manual Berjalan</label>
                          <textarea value={state.runningText} onChange={(e) => updateState('runningText', e.target.value)} rows="3" className="w-full px-5 py-4 bg-white border border-slate-300 rounded-2xl focus:ring-2 focus:ring-[#0071bc] outline-none resize-none text-sm font-semibold uppercase shadow-sm" />
                        </div>

                        <div className="p-5 bg-slate-100 border border-slate-200 rounded-2xl shadow-sm">
                          <div className="flex items-center justify-between mb-4">
                            <div className="flex items-center gap-2 text-slate-800 font-bold text-sm"><Rss className="w-5 h-5 text-orange-500" /> Sisipkan Berita RSS Feed otomatis</div>
                            <label className="relative inline-flex items-center cursor-pointer">
                              <input type="checkbox" checked={state.useRss} onChange={(e) => updateState('useRss', e.target.checked)} className="sr-only peer" />
                              <div className="w-11 h-6 bg-slate-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#0071bc]"></div>
                            </label>
                          </div>
                          {state.useRss && <input type="url" value={state.rssUrl} onChange={(e) => updateState('rssUrl', e.target.value)} placeholder="Contoh: https://.../rss.xml" className="w-full px-5 py-3 bg-white border border-slate-300 rounded-xl outline-none text-sm shadow-sm" />}
                        </div>
                      </div>
                  </div>
                )}
             </div>
          </div>

          {/* KANAN: PREVIEW & SWITCHBOARD */}
          <div className="lg:col-span-5 xl:col-span-4 flex flex-col gap-6">
             
             {/* MENU FORMAT ORIENTASI HANYA UNTUK PREVIEW */}
             <div className="bg-slate-900 p-5 rounded-3xl shadow-xl border-4 border-slate-800">
               <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-3 text-center">Format Tampilan Preview</h3>
               <div className="flex bg-slate-800 rounded-xl p-1.5">
                 <button onClick={() => setPreviewMode('landscape')} className={`flex-1 py-2.5 text-sm font-bold rounded-lg transition-all flex items-center justify-center gap-2 ${previewMode === 'landscape' ? 'bg-[#0071bc] text-white shadow-md' : 'text-slate-400 hover:text-white'}`}>
                   <Tv className="w-4 h-4"/> Landscape
                 </button>
                 <button onClick={() => setPreviewMode('portrait')} className={`flex-1 py-2.5 text-sm font-bold rounded-lg transition-all flex items-center justify-center gap-2 ${previewMode === 'portrait' ? 'bg-purple-500 text-white shadow-md' : 'text-slate-400 hover:text-white'}`}>
                   <Smartphone className="w-4 h-4"/> Portrait
                 </button>
               </div>
             </div>

             {/* PREVIEW KECIL */}
             <div className="bg-white p-4 rounded-3xl shadow-sm border border-slate-200">
                <div className="flex justify-between items-center px-2 mb-3">
                  <h2 className="text-sm font-bold flex items-center gap-2 text-slate-800">
                    <MonitorPlay className="w-4 h-4 text-red-500" /> Preview Layar Live
                  </h2>
                  <span className="text-[10px] bg-slate-100 text-slate-500 px-2 py-1 rounded-md font-bold uppercase tracking-wider">
                     {previewMode === 'portrait' ? '1080x1920' : '1920x1080'}
                  </span>
                </div>
                <PreviewContainer mode={previewMode}>
                    <OverlayDisplay forcedState={state} isPreview={true} mode={previewMode} user={user} />
                </PreviewContainer>
             </div>

             {/* SWITCHBOARD CONTROLS */}
             <div className="bg-slate-900 p-6 rounded-3xl shadow-xl sticky top-8 border-4 border-slate-800">
                <h2 className="text-xl font-black mb-6 border-b border-slate-700 pb-4 text-white flex items-center gap-2">
                  <Layers className="w-5 h-5 text-[#f4b41a]" /> Switchboard
                </h2>
                
                <div className="space-y-3 mb-8">
                  <VisibilityToggleDark label="Logo Stasiun" isActive={state.showLogo} onClick={() => updateState('showLogo', !state.showLogo)} />
                  <VisibilityToggleDark label="Indikator Live" isActive={state.showLiveIndicator} onClick={() => updateState('showLiveIndicator', !state.showLiveIndicator)} />
                  <VisibilityToggleDark label="Banner Acara" isActive={state.showProgram} onClick={toggleProgram} />
                  <VisibilityToggleDark label="Ticker Berjalan" isActive={state.showTicker} onClick={() => updateState('showTicker', !state.showTicker)} />
                </div>

                <div className="pt-4 border-t border-slate-700">
                  <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-4">ON AIR - Personel</h3>
                  <div className="space-y-2">
                    {state.lowerThirds.map((lt, idx) => (
                      <VisibilityToggleDark key={lt.id} label={lt.name || `Penyiar ${idx + 1}`} isActive={lt.show} onClick={() => toggleLowerThird(lt.id)} highlight />
                    ))}
                  </div>
                </div>

             </div>
          </div>

        </div>
      </div>
    </div>
  );
}

function VisibilityToggleDark({ label, isActive, onClick, highlight }) {
  return (
    <div className={`flex items-center justify-between p-4 border-2 rounded-2xl transition-all cursor-pointer ${isActive ? 'bg-slate-800 border-slate-600 shadow-md' : 'bg-slate-800/50 border-transparent opacity-60 hover:opacity-100'}`} onClick={onClick}>
      <span className={`text-sm font-bold truncate pr-2 ${isActive ? 'text-white' : 'text-slate-400'}`}>{label}</span>
      <button className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-black transition-all whitespace-nowrap ${isActive ? 'bg-red-500 text-white shadow-[0_0_15px_rgba(239,68,68,0.4)]' : highlight ? 'bg-[#0071bc] text-white hover:bg-blue-600' : 'bg-slate-700 text-slate-300'}`}>
        {isActive ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
        {isActive ? 'OFF' : 'ON'}
      </button>
    </div>
  );
}

function PreviewContainer({ children, mode }) {
  const containerRef = useRef(null);
  const [scale, setScale] = useState(1);
  
  const targetW = mode === 'portrait' ? 1080 : 1920;
  const targetH = mode === 'portrait' ? 1920 : 1080;

  useEffect(() => {
    const observer = new ResizeObserver((entries) => {
      if (entries[0]) setScale(entries[0].contentRect.width / targetW);
    });
    if (containerRef.current) observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, [targetW]);

  return (
    <div ref={containerRef} className={`w-full ${mode === 'portrait' ? 'aspect-[9/16] max-w-[280px]' : 'aspect-video max-w-full'} mx-auto bg-cover bg-center rounded-2xl overflow-hidden relative shadow-inner ring-1 ring-slate-200 transition-all duration-500`} style={{ backgroundImage: "url('http://sbl.pinrangkab.go.id/wp-content/uploads/2026/03/bg_podcast.jpg')" }}>
      <div className="absolute inset-0 bg-black/10 z-0"></div>
      <div style={{ width: targetW, height: targetH, transform: `scale(${scale})`, transformOrigin: 'top left', position: 'absolute', top: 0, left: 0, zIndex: 10 }}>
        {children}
      </div>
    </div>
  );
}


// ==========================================
// 2. COMPONENT: OBS OVERLAY DISPLAY
// ==========================================
function OverlayDisplay({ forcedState = null, isPreview = false, mode = 'landscape', user }) {
  const [state, setState] = useState(forcedState || DEFAULT_STATE);
  const [time, setTime] = useState(new Date());
  const [currentLogoIdx, setCurrentLogoIdx] = useState(0);
  const [currentProgramLogoIdx, setCurrentProgramLogoIdx] = useState(0);
  const [rssText, setRssText] = useState("");
  const [weatherData, setWeatherData] = useState({ temp: '--', code: 0 });

  // Sinkronisasi Data via Firebase Firestore Real-Time
  useEffect(() => {
    if (isPreview && forcedState) {
       setState(forcedState);
       return;
    }
    
    if (!user || !db) return; // Mencegah pemanggilan query tanpa hak akses Firebase

    const docRef = doc(db, 'artifacts', appId, 'public', 'data', 'overlay_config', 'main');
    const unsubscribe = onSnapshot(docRef, 
      (docSnap) => {
        if (docSnap.exists()) {
          setState(prev => ({ ...DEFAULT_STATE, ...docSnap.data() }));
        }
      }, 
      (error) => {
        console.error("Gagal memuat status dari Firebase:", error);
      }
    );

    return () => unsubscribe();
  }, [isPreview, forcedState, user]);

  // Waktu Jam
  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Rotasi Logo Utama
  useEffect(() => {
    if (!state.logos || state.logos.length <= 1) { setCurrentLogoIdx(0); return; }
    const interval = setInterval(() => setCurrentLogoIdx(prev => (prev + 1) % state.logos.length), (state.logoDuration || 10) * 1000);
    return () => clearInterval(interval);
  }, [state.logos, state.logoDuration]);

  // Rotasi Logo Acara Kiri
  useEffect(() => {
    if (!state.programLogosLeft || state.programLogosLeft.length <= 1) { setCurrentProgramLogoIdx(0); return; }
    const interval = setInterval(() => setCurrentProgramLogoIdx(prev => (prev + 1) % state.programLogosLeft.length), (state.programLogoLeftDuration || 10) * 1000);
    return () => clearInterval(interval);
  }, [state.programLogosLeft, state.programLogoLeftDuration]);

  // Fetch RSS
  useEffect(() => {
    if (!state.useRss || !state.rssUrl) { setRssText(""); return; }
    const fetchRSS = async () => {
      try {
        const res = await fetch(`https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(state.rssUrl)}`);
        const data = await res.json();
        if (data.status === 'ok') setRssText(`   •   ${data.items.map(item => item.title).join("   •   ")}`);
      } catch (e) {}
    };
    fetchRSS();
    const rssTimer = setInterval(fetchRSS, 300000); 
    return () => clearInterval(rssTimer);
  }, [state.useRss, state.rssUrl]);

  // Fetch Cuaca
  useEffect(() => {
    const isWeatherNeeded = state.tickerRightMode === 'cuaca' || state.tickerRightMode === 'auto';
    if (!isWeatherNeeded) return;
    const fetchWeather = async () => {
      try {
        const res = await fetch('https://api.open-meteo.com/v1/forecast?latitude=-3.7969&longitude=119.6453&current_weather=true');
        const data = await res.json();
        if (data && data.current_weather) setWeatherData({ temp: Math.round(data.current_weather.temperature), code: data.current_weather.weathercode });
      } catch (e) {}
    };
    fetchWeather();
    const weatherTimer = setInterval(fetchWeather, 900000);
    return () => clearInterval(weatherTimer);
  }, [state.tickerRightMode]);

  const finalTickerText = `${state.runningText} ${rssText}`;
  const timeFormatted = [
    time.getHours().toString().padStart(2, '0'),
    time.getMinutes().toString().padStart(2, '0'),
    time.getSeconds().toString().padStart(2, '0')
  ].join(':');

  const renderWeatherLabel = () => {
    const { code, temp } = weatherData;
    let Icon = ThermometerSun;
    if (code >= 1 && code <= 3) Icon = Cloud;
    else if (code >= 51 && code <= 82) Icon = CloudRain;
    else if (code >= 95) Icon = CloudLightning;
    
    return (
      <div className="flex items-center gap-1.5 text-white font-bold text-[14px] tracking-wider">
        <Icon className="w-4 h-4 text-yellow-300 animate-pulse" />
        <span>{temp}°C</span>
      </div>
    );
  };

  const hasSecondLiveText = state.liveLocation && state.liveLocation.trim() !== '';

  // Kalkulasi Target Resolusi
  const isPortrait = mode === 'portrait';
  const targetW = isPortrait ? 1080 : 1920;
  const targetH = isPortrait ? 1920 : 1080;

  // Fitur Auto-Scale untuk Viewport Luar OBS (Laptop/HP/Tab Baru)
  const [windowScale, setWindowScale] = useState(1);
  useEffect(() => {
    if (isPreview) return;
    const calculateScale = () => {
      const scale = Math.min(window.innerWidth / targetW, window.innerHeight / targetH);
      setWindowScale(scale);
    };
    calculateScale();
    window.addEventListener('resize', calculateScale);
    return () => window.removeEventListener('resize', calculateScale);
  }, [isPreview, targetW, targetH]);

  const overlayContent = (
    <>
      <style>{styles}</style>
      
      {/* --- 1 & 2. KANAN ATAS: LOGO DAN LIVE INDICATOR --- */}
      <div className="absolute right-10 top-10 flex flex-col items-center gap-3 z-50">
        
        {/* LOGO UTAMA DENGAN CROSSFADE (Terpisah dari Live Indicator) */}
        <div 
           className={`relative flex items-center justify-center sweep-logo rounded-2xl overflow-hidden shrink-0 transition-all duration-1000 ${state.showLogo ? 'opacity-100 scale-100' : 'opacity-0 scale-90 pointer-events-none'}`} 
           style={{ width: state.logoSize, height: state.logoSize }}
        >
          {(!state.logos || state.logos.length === 0) ? (
             <span className="text-white/70 font-bold text-sm drop-shadow-md text-center leading-tight">LOGO<br/>UTAMA</span>
          ) : (
            state.logos.map((logo, idx) => (
              <div key={logo.id} className={`absolute inset-0 flex items-center justify-center transition-opacity duration-1000 ease-in-out ${idx === currentLogoIdx ? 'opacity-100 z-10' : 'opacity-0 z-0'}`}>
                {logo.type === 'video' ? (
                  <video src={logo.data} playsInline autoPlay loop muted style={{ transform: `scale(${logo.scale ? logo.scale / 100 : 1})` }} className="object-contain drop-shadow-2xl w-full h-full" />
                ) : (
                  <img src={logo.data} alt="Logo" style={{ transform: `scale(${logo.scale ? logo.scale / 100 : 1})` }} className="object-contain drop-shadow-2xl w-full h-full" />
                )}
              </div>
            ))
          )}
        </div>

        {/* INDIKATOR LIVE STREAMING (Anti-terpotong) */}
        <div 
          className={`transition-all duration-700 flex justify-center ${state.showLiveIndicator ? 'opacity-100 scale-100' : 'opacity-0 scale-90 pointer-events-none'}`}
        >
          <div className="flex items-center justify-center gap-2 bg-red-600 px-3 py-1.5 rounded-full shadow-lg min-w-min">
            <div className="w-2.5 h-2.5 bg-white rounded-full animate-pulse shrink-0"></div>
            
            <div className="relative flex items-center justify-center overflow-hidden">
               {/* Spacer Invisible (Digunakan agar kotak otomatis membentang selebar teks terpanjang tanpa terpotong) */}
               <span className="invisible text-white font-bold tracking-widest uppercase whitespace-nowrap px-1 text-center" style={{ fontSize: 'clamp(8px, 1.2vw, 12px)' }}>
                 {((state.liveTextMain?.length || 0) > (state.liveLocation?.length || 0)) ? (state.liveTextMain || "LIVE STREAMING") : state.liveLocation}
               </span>
               
              {hasSecondLiveText ? (
                <>
                  <div className="absolute inset-0 flex items-center justify-center animate-cycle-1 w-full">
                    <span className="text-white font-bold tracking-widest drop-shadow-sm uppercase whitespace-nowrap px-1 text-center" style={{ fontSize: 'clamp(8px, 1.2vw, 12px)' }}>{state.liveTextMain || "LIVE STREAMING"}</span>
                  </div>
                  <div className="absolute inset-0 flex items-center justify-center animate-cycle-2 w-full">
                    <span className="text-white font-bold tracking-widest drop-shadow-sm uppercase whitespace-nowrap px-1 text-center" style={{ fontSize: 'clamp(8px, 1.2vw, 12px)' }}>{state.liveLocation}</span>
                  </div>
                </>
              ) : (
                  <div className="absolute inset-0 flex items-center justify-center w-full">
                    <span className="text-white font-bold tracking-widest drop-shadow-sm uppercase whitespace-nowrap px-1 text-center" style={{ fontSize: 'clamp(8px, 1.2vw, 12px)' }}>{state.liveTextMain || "LIVE STREAMING"}</span>
                  </div>
              )}
            </div>
          </div>
        </div>
      </div>


      {/* --- 3. LOWER THIRDS (Kuning & Abu-abu) --- */}
      {state.lowerThirds?.map((lt) => (
        <div 
          key={lt.id}
          className={`absolute z-40 ${lt.show ? 'pointer-events-auto is-visible-left' : 'pointer-events-none is-hidden-left'}`}
          style={{ left: `${lt.x}%`, top: `${state.lowerThirdY}%`, transform: `scale(${state.lowerThirdSize / 100})` }}
        >
          <div className="flex flex-col items-center drop-shadow-xl">
            {/* Pill Utama Gradasi (Nama) */}
            <div 
              className="px-10 py-2 rounded-2xl z-10 stagger-item stagger-1 shadow-[0_5px_15px_rgba(0,0,0,0.2)] min-w-[200px] text-center"
              style={{ background: `linear-gradient(to bottom, ${state.themeColorStart}, ${state.themeColorEnd})`, border: '1px solid rgba(255,255,255,0.3)' }}
            >
               <h2 className="text-[26px] font-semibold text-slate-900 tracking-tight whitespace-nowrap">{lt.name || "Nama Host"}</h2>
            </div>
            {/* Pill Kecil Abu (Jabatan) */}
            <div className="bg-gradient-to-b from-gray-100/90 to-gray-300/90 backdrop-blur-sm px-8 py-1 rounded-b-xl mt-1 pt-1 stagger-item stagger-2 shadow-sm min-w-[180px] text-center border border-white/50">
               <p className="text-[12px] font-bold text-slate-800 uppercase tracking-widest whitespace-nowrap">{lt.role || "HOST/PENYIAR"}</p>
            </div>
          </div>
        </div>
      ))}

      {/* --- 4. PROGRAM BANNER (OVERLAP ASIMETRIS KIRI & KANAN PRESISI) --- */}
      <div 
        className={`absolute z-30 flex justify-center ${state.showProgram ? 'pointer-events-auto is-visible-up' : 'pointer-events-none is-hidden-up'}`}
        style={{
          left: `50%`,
          bottom: `85px`, 
          width: `calc(100% - 100px)`, 
          transformOrigin: 'bottom center', // Memastikan tetap di tengah saat di scale
          transform: `translateX(-50%) scale(${state.programSize / 100})` 
        }}
      >
        <div className="relative w-full h-[100px]">
          
          {/* Wrapper untuk Kotak Kiri & Tengah */}
          <div className="absolute left-0 bottom-[5px] w-[calc(100%-105px)] h-[90px]">
             
             {/* Kotak 2: Utama (Gradasi) */}
             <div 
               className="absolute right-0 top-0 h-[80px] rounded-2xl flex flex-col items-center justify-center px-8 shadow-[0_10px_30px_rgba(0,0,0,0.3)] z-10 overflow-hidden stagger-item stagger-up-2 sweep-2"
               style={{ 
                  width: `calc(100% - ${state.programLogoBoxWidth}px)`, 
                  background: `linear-gradient(to bottom, ${state.themeColorStart}, ${state.themeColorEnd})`, 
                  borderTop: '1px solid rgba(255,255,255,0.3)', borderBottom: '1px solid rgba(255,255,255,0.3)', borderLeft: '1px solid rgba(255,255,255,0.3)' 
               }}
             >
                <h1 
                  className="font-semibold uppercase tracking-tight leading-none mb-1 w-full text-center whitespace-nowrap overflow-hidden text-ellipsis"
                  style={{ fontSize: 'clamp(18px, 2.2vw, 32px)', color: state.programNameColor || '#0f172a' }}
                >
                  {state.programName || "JUDUL ACARA TALKSHOW / PODCAST"}
                </h1>
                <h2 
                  className="text-[16px] font-semibold tracking-widest whitespace-nowrap overflow-hidden text-ellipsis w-full text-center mt-0.5"
                  style={{ color: state.programThemeColor || '#1e293b' }}
                >
                  {state.programTheme || "Tema atau Keterangan"}
                </h2>
             </div>

             {/* Kotak 1: Logo Kiri (Abu-abu Semi Transparan) */}
             <div 
                className="backdrop-blur-md absolute left-0 bottom-0 h-[80px] rounded-2xl flex items-center justify-start pl-6 shadow-lg border border-white/40 z-0 stagger-item stagger-up-1 overflow-hidden sweep-1"
                style={{ 
                   width: `calc(100% - 120px)`, 
                   background: `linear-gradient(to bottom right, ${(state.themeColorLogoBox || '#cbd5e1')}e6, ${(state.themeColorLogoBox || '#cbd5e1')}99)` 
                }}
             >
                {/* Area Konten Logo */}
                <div className="flex items-center justify-center h-full shrink-0 relative pr-4" style={{ width: `${state.programLogoBoxWidth}px` }}>
                  {(!state.programLogosLeft || state.programLogosLeft.length === 0) ? (
                      <div className="flex flex-col items-center justify-center text-center opacity-60">
                        <span className="text-[10px] font-black text-slate-800 leading-tight">LOGO ACARA</span>
                      </div>
                  ) : (
                      state.programLogosLeft.map((logo, idx) => (
                        <div key={logo.id} className={`absolute inset-0 flex items-center justify-center transition-opacity duration-1000 ease-in-out pr-4 ${idx === currentProgramLogoIdx ? 'opacity-100 z-10' : 'opacity-0 z-0'}`}>
                           {logo.type === 'video' ? (
                             <video src={logo.data} playsInline autoPlay loop muted style={{ transform: `scale(${logo.scale ? logo.scale / 100 : 1})` }} className="max-h-[60px] w-full object-contain drop-shadow-sm" />
                           ) : (
                             <img src={logo.data} style={{ transform: `scale(${logo.scale ? logo.scale / 100 : 1})` }} className="max-h-[60px] w-full object-contain drop-shadow-sm" alt="Logo Kiri" />
                           )}
                        </div>
                      ))
                  )}
                </div>
             </div>

          </div>

          {/* Kotak 3: Logo Kanan (Putih) */}
          <div className="bg-white rounded-none absolute right-0 bottom-[-5px] flex items-center justify-center p-2 w-[100px] h-[100px] stagger-item stagger-up-3 shadow-lg border-t-4 border-r-4 border-l-4 border-white z-10 overflow-hidden sweep-3">
             {state.programLogoRight ? (
                <img src={state.programLogoRight} className="h-full w-full object-contain relative z-10" alt="Logo Kanan" />
             ) : (
                <div className="flex flex-col items-center justify-center text-center opacity-50 relative z-10">
                  <span className="text-[9px] font-black text-slate-800 leading-tight">LOGO<br/>STASIUN</span>
                </div>
             )}
          </div>

        </div>
      </div>

      {/* --- 5. RUNNING TEXT TICKER --- */}
      <div 
        className={`absolute bottom-[35px] left-[50%] w-[calc(100%-100px)] z-50 transition-all duration-700 ease-in-out ${state.showTicker ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-[150%] pointer-events-none'}`}
        style={{ transform: 'translateX(-50%)' }}
      >
        <div className="flex h-[45px] w-full bg-sbl-ticker backdrop-blur-md shadow-[0_-5px_20px_rgba(0,0,0,0.3)] rounded-none overflow-hidden border-t border-white/10">
          
          {/* Logo Ticker Opsional */}
          {state.tickerLogo && (
            <div className="bg-sbl-darkblue px-4 flex items-center justify-center z-20 shadow-[5px_0_15px_rgba(0,0,0,0.15)] shrink-0 border-r border-white/10">
               {state.tickerLogo.type === 'video' ? (
                 <video src={state.tickerLogo.data} playsInline autoPlay loop muted className="h-6 object-contain z-10 drop-shadow-md" />
               ) : (
                 <img src={state.tickerLogo.data} className="h-6 object-contain z-10 drop-shadow-md" alt="Ticker Logo" />
               )}
            </div>
          )}

          {/* Area Teks Berjalan */}
          <div className="flex-1 overflow-hidden relative flex items-center z-10 pl-6">
            <div 
              className="animate-marquee-dynamic text-white text-[16px] font-semibold tracking-wide drop-shadow-sm uppercase"
              style={{ animationDuration: `${state.tickerSpeed}s` }}
            >
              {finalTickerText}
              <img src="http://sbl.pinrangkab.go.id/wp-content/uploads/2026/03/separator.png" alt="Separator" className="inline-block mx-16 h-5 object-contain align-middle opacity-80 drop-shadow-sm" />
              {finalTickerText}
            </div>
          </div>

          {/* Jam / Cuaca Kanan */}
          <div className="bg-[#005b9f]/90 backdrop-blur-md flex items-center justify-center z-20 shadow-[-5px_0_15px_rgba(0,0,0,0.15)] w-[100px] shrink-0 border-l border-white/10 relative">
             {state.tickerRightMode === 'auto' ? (
                <>
                   <div className="absolute inset-0 flex items-center justify-center animate-cycle-1">
                      <span className="text-white font-bold text-[14px] tracking-wider drop-shadow-md">
                        {timeFormatted.slice(0, 5)} <span className="text-[9px] font-semibold text-white/80 ml-0.5">WITA</span>
                      </span>
                   </div>
                   <div className="absolute inset-0 flex items-center justify-center animate-cycle-2 drop-shadow-md">
                      {renderWeatherLabel()}
                   </div>
                </>
             ) : state.tickerRightMode === 'cuaca' ? (
                renderWeatherLabel()
             ) : (
                <span className="text-white font-bold text-[14px] tracking-wider drop-shadow-md">
                  {timeFormatted.slice(0, 5)} <span className="text-[9px] font-semibold text-white/80 ml-0.5">WITA</span>
                </span>
             )}
          </div>
          
        </div>
      </div>

    </>
  );

  if (isPreview) {
    return (
      <div style={{ width: targetW, height: targetH }} className="obs-viewport relative font-montserrat overflow-hidden">
        {overlayContent}
      </div>
    );
  }

  return (
    <div className="w-screen h-screen overflow-hidden flex items-center justify-center bg-transparent">
      <div 
        className="obs-viewport relative font-montserrat overflow-hidden"
        style={{ 
          width: targetW, 
          height: targetH, 
          transform: `scale(${windowScale})`, 
          transformOrigin: 'center' 
        }}
      >
        {overlayContent}
      </div>
    </div>
  );
}