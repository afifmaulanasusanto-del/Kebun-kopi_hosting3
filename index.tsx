import React, { useState, useRef, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { GoogleGenAI } from "@google/genai";

const Navbar = ({ activeSection, setActiveSection }: any) => (
  <nav className="nav-gradient text-white sticky top-0 z-50 shadow-lg">
    <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
      <div className="text-2xl font-bold tracking-tight cursor-pointer" onClick={() => setActiveSection('home')}>KebunKopi</div>
      <ul className="flex items-center gap-8 font-semibold">
        <li><button onClick={() => setActiveSection('home')} className={`hover:text-green-300 transition-colors ${activeSection === 'home' ? 'text-green-400' : ''}`}>Home</button></li>
        <li><button onClick={() => setActiveSection('about')} className={`hover:text-green-300 transition-colors ${activeSection === 'about' ? 'text-green-400' : ''}`}>About</button></li>
        <li><button onClick={() => setActiveSection('service')} className={`hover:text-green-300 transition-colors ${activeSection === 'service' ? 'text-green-400' : ''}`}>Service</button></li>
        <li><button onClick={() => setActiveSection('stok')} className={`hover:text-green-300 transition-colors ${activeSection === 'stok' ? 'text-green-400' : ''} bg-green-600 px-4 py-2 rounded-lg hover:bg-green-700 transition-all`}>Stok</button></li>
        <li><a href="registrasi.html" className="border border-white/30 px-4 py-2 rounded-lg hover:bg-white/10 transition-all">Registrasi</a></li>
        <li><a href="login.html" className="bg-white text-brown-900 px-4 py-2 rounded-lg hover:bg-gray-100 transition-all" style={{color: '#4b3621'}}>Login</a></li>
      </ul>
    </div>
  </nav>
);

const Hero = ({ onStartService }: any) => (
  <main className="hero-bg min-h-[90vh] flex items-center px-12 overflow-hidden">
    <div className="max-w-2xl">
      <p className="text-green-700 font-bold text-xl mb-4 bg-green-100 w-fit px-4 py-1 rounded-full">Tempat Tanaman Kopi</p>
      <h2 className="text-5xl font-extrabold text-[#4b3621] leading-tight mb-6">
        KebunKopi adalah sebuah website menyediakan berbagai jenis tanaman kopi
        berkualitas bagi pecinta kopi, petani, maupun penghobi tanaman..
      </h2>
      <p className="text-xl text-gray-700 mb-8 leading-relaxed">
       Website ini dirancang sebagai tempat yang mudah, informatif, dan terpercaya untuk mendapatkan bibit kopi terbaik langsung dari kebun.
      </p>
      <button 
        onClick={onStartService}
        className="btn-green px-10 py-4 rounded-xl text-lg font-bold shadow-xl shadow-green-900/20"
      >
        Mulai Vision Studio
      </button>
    </div>
    <div className="flex-1 flex justify-center">
      <img 
        src="https://www.pngplay.com/wp-content/uploads/12/Coffee-Plant-PNG-Clipart-Background.png" 
        alt="Coffee Plant" 
        className="max-w-md drop-shadow-2xl animate-bounce-slow"
        style={{ animation: 'float 6s ease-in-out infinite' }}
      />
    </div>
    <style>{`
      @keyframes float {
        0%, 100% { transform: translateY(0); }
        50% { transform: translateY(-20px); }
      }
    `}</style>
  </main>
);

const About = () => (
  <section className="py-24 bg-white">
    <div className="max-w-7xl mx-auto px-12 flex items-center gap-20">
      <div className="w-1/2">
        <img 
          src="https://img.freepik.com/free-vector/coffee-shop-logo-design-vector_5381-482.jpg" 
          alt="KebunKopi Logo" 
          className="rounded-3xl shadow-2xl"
        />
      </div>
      <div className="w-1/2">
        <p className="text-green-700 font-bold mb-2 uppercase tracking-widest">Tujuan kami</p>
        <h2 className="text-4xl font-bold text-[#4b3621] mb-6">Mempermudah Akses Pembelian</h2>
        <p className="text-lg text-gray-600 leading-relaxed">
          Memberikan kemudahan kepada masyarakat untuk mendapatkan bibit kopi tanpa harus datang langsung ke kebun, cukup dengan memesan melalui website kami yang informatif dan terpercaya.
        </p>
      </div>
    </div>
  </section>
);

const App = () => {
  const [activeSection, setActiveSection] = useState('home');
  const [history, setHistory] = useState<string[]>([]);
  const [currentIndex, setCurrentIndex] = useState(-1);
  const [prompt, setPrompt] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [status, setStatus] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const currentImage = currentIndex >= 0 ? history[currentIndex] : null;

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const base64 = event.target?.result as string;
        setHistory([base64]);
        setCurrentIndex(0);
      };
      reader.readAsDataURL(file);
    }
  };

  const processEdit = async (instruction: string) => {
    if (!currentImage || isLoading) return;
    setIsLoading(true);
    setStatus('Menganalisis bibit kopi...');

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const [header, data] = currentImage.split(',');
      const mimeType = header.match(/:(.*?);/)?.[1] || 'image/png';

      setStatus('Memproses tampilan visual...');
      
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: {
          parts: [
            { inlineData: { data: data, mimeType: mimeType } },
            { text: instruction },
          ],
        },
      });

      let newImage: string | null = null;
      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData) {
          newImage = `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
          break;
        }
      }

      if (newImage) {
        const newHistory = history.slice(0, currentIndex + 1);
        newHistory.push(newImage);
        setHistory(newHistory);
        setCurrentIndex(newHistory.length - 1);
        setPrompt('');
      }
    } catch (error) {
      alert("Terjadi kesalahan.");
    } finally {
      setIsLoading(false);
      setStatus('');
    }
  };

  const presets = [
    { name: 'Hapus Background', icon: 'fa-scissors', prompt: 'remove the background, leave only the coffee plant' },
    { name: 'Studio Putih', icon: 'fa-circle-dot', prompt: 'change the background to pure clean professional white for product catalog' },
    { name: 'Cahaya Kebun', icon: 'fa-leaf', prompt: 'enhance lighting to be bright natural garden morning sunlight' },
    { name: 'Efek Embun', icon: 'fa-droplet', prompt: 'make the leaves look fresh with subtle dew drops' },
  ];

  const renderContent = () => {
    switch (activeSection) {
      case 'home':
        return <Hero onStartService={() => setActiveSection('service')} />;
      case 'about':
        return <About />;
      case 'stok':
        return (
          <section className="py-20 px-12 max-w-7xl mx-auto min-h-screen">
            <h2 className="text-3xl font-bold mb-8 text-[#4b3621]">Manajemen Stok Tanaman Kopi</h2>
            <div className="bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-100">
              <table className="w-full text-left">
                <thead className="bg-[#4b3621] text-white">
                  <tr>
                    <th className="px-6 py-4">No.</th>
                    <th className="px-6 py-4">Nama Kopi</th>
                    <th className="px-6 py-4">Jenis</th>
                    <th className="px-6 py-4">Stok (Unit)</th>
                    <th className="px-6 py-4">Harga</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  <tr>
                    <td className="px-6 py-4 text-gray-500">1</td>
                    <td className="px-6 py-4 font-bold">Arabika Gayo</td>
                    <td className="px-6 py-4">Arabika</td>
                    <td className="px-6 py-4 text-green-600 font-bold">150</td>
                    <td className="px-6 py-4">Rp 50.000</td>
                  </tr>
                  <tr>
                    <td className="px-6 py-4 text-gray-500">2</td>
                    <td className="px-6 py-4 font-bold">Robusta Lampung</td>
                    <td className="px-6 py-4">Robusta</td>
                    <td className="px-6 py-4 text-green-600 font-bold">250</td>
                    <td className="px-6 py-4">Rp 35.000</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>
        );
      case 'service':
        return (
          <section className="py-20 px-12 max-w-7xl mx-auto min-h-screen">
            <div className="text-center mb-12">
              <h2 className="text-4xl font-bold text-[#4b3621] mb-4">KebunKopi Vision Studio</h2>
              <p className="text-gray-600">Gunakan untuk membersihkan foto bibit kopi Anda secara profesional.</p>
            </div>
            
            <div className="grid grid-cols-12 gap-8">
              <div className="col-span-3 space-y-4">
                <h3 className="font-bold text-gray-400 uppercase text-xs tracking-widest mb-4">Quick Presets</h3>
                {presets.map(p => (
                  <button
                    key={p.name}
                    disabled={!currentImage || isLoading}
                    onClick={() => processEdit(p.prompt)}
                    className="w-full text-left flex items-center gap-3 p-4 rounded-xl bg-white border border-gray-200 hover:border-green-500 hover:shadow-lg transition-all disabled:opacity-50"
                  >
                    <i className={`fas ${p.icon} text-green-700`}></i>
                    <span className="font-bold text-sm">{p.name}</span>
                  </button>
                ))}
                
                {history.length > 0 && (
                  <div className="mt-8 space-y-3">
                    <h3 className="font-bold text-gray-400 uppercase text-xs tracking-widest">History</h3>
                    <div className="grid grid-cols-2 gap-2">
                      {history.map((img, idx) => (
                        <div 
                          key={idx} 
                          onClick={() => setCurrentIndex(idx)}
                          className={`aspect-square rounded-lg border-2 cursor-pointer overflow-hidden ${idx === currentIndex ? 'border-green-600' : 'border-transparent'}`}
                        >
                          <img src={img} className="w-full h-full object-cover" />
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="col-span-9 bg-white rounded-3xl border border-gray-100 shadow-2xl p-8 relative overflow-hidden flex flex-col min-h-[600px]">
                {!currentImage ? (
                  <div 
                    onClick={() => fileInputRef.current?.click()}
                    className="flex-1 border-2 border-dashed border-gray-200 rounded-2xl flex flex-col items-center justify-center cursor-pointer hover:bg-gray-50 transition-colors group"
                  >
                    <div className="w-20 h-20 bg-green-50 rounded-full flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                      <i className="fas fa-camera text-3xl text-green-600"></i>
                    </div>
                    <p className="font-bold text-xl text-[#4b3621]">Upload Foto Tanaman</p>
                    <p className="text-gray-500">Format JPG atau PNG didukung</p>
                    <input type="file" ref={fileInputRef} onChange={handleFileUpload} accept="image/*" className="hidden" />
                  </div>
                ) : (
                  <div className="flex-1 flex flex-col">
                    <div className="flex-1 relative flex items-center justify-center bg-gray-50 rounded-2xl p-4 mb-6">
                      <img src={currentImage} className={`max-w-full max-h-[500px] rounded-lg shadow-lg ${isLoading ? 'opacity-30' : 'opacity-100'}`} />
                      {isLoading && (
                        <div className="absolute inset-0 flex flex-col items-center justify-center">
                          <span className="loader mb-4"></span>
                          <p className="font-bold text-green-800 animate-pulse">{status}</p>
                        </div>
                      )}
                    </div>
                    
                    <div className="flex gap-4">
                      <div className="flex-1 relative">
                        <input
                          type="text"
                          value={prompt}
                          onChange={(e) => setPrompt(e.target.value)}
                          onKeyDown={(e) => e.key === 'Enter' && processEdit(prompt)}
                          placeholder="Ketik instruksi (misal: 'buat daun lebih berkilau')..."
                          className="w-full p-4 pl-12 rounded-xl bg-gray-50 border border-gray-200 focus:outline-none focus:ring-2 focus:ring-green-500"
                        />
                        <i className="fas fa-magic absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"></i>
                      </div>
                      <button 
                        onClick={() => processEdit(prompt)}
                        disabled={!prompt.trim() || isLoading}
                        className="btn-green px-8 py-4 rounded-xl font-bold disabled:opacity-50"
                      >
                        Terapkan
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </section>
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-[#fdfaf5]">
      <Navbar activeSection={activeSection} setActiveSection={setActiveSection} />
      <div className="transition-all duration-300">
        {renderContent()}
      </div>
      
      <footer className="py-12 bg-[#4b3621] text-white/60 text-center text-sm">
        <div className="max-w-7xl mx-auto px-12 flex justify-between items-center">
          <p>&copy; 2025 KebunKopi. All rights reserved.</p>
          <div className="flex gap-6">
            <a href="#" className="hover:text-white">Instagram</a>
            <a href="#" className="hover:text-white">Facebook</a>
            <a href="#" className="hover:text-white">WhatsApp</a>
          </div>
        </div>
      </footer>
    </div>
  );
};

const root = createRoot(document.getElementById('root')!);
root.render(<App />);