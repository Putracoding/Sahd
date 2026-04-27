/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Gamepad2, 
  Wallet, 
  History, 
  User, 
  Search, 
  Menu, 
  X,
  ChevronRight,
  TrendingUp,
  ShieldCheck,
  Zap,
  ArrowDownCircle,
  ArrowUpCircle,
  LogOut,
  LogIn,
  Plus,
  Clock,
  MessageSquare,
  LayoutGrid,
  Trophy,
  Users
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { GAMES, PRODUCTS, PAYMENT_METHODS } from './constants';
import { Game, Product, TransactionType, TransactionStatus, PaymentMethod, UserProfile, Transaction } from './types';
import { auth, db } from './lib/firebase';
import { 
  onAuthStateChanged, 
  signInWithPopup, 
  GoogleAuthProvider, 
  signOut,
  User as FirebaseUser
} from 'firebase/auth';
import { 
  doc, 
  onSnapshot, 
  setDoc, 
  getDoc, 
  collection, 
  query, 
  where, 
  orderBy, 
  serverTimestamp,
  addDoc 
} from 'firebase/firestore';

export default function App() {
  const [activeTab, setActiveTab] = useState<'home' | 'wallet' | 'history' | 'profile'>('home');
  const [selectedGame, setSelectedGame] = useState<Game | null>(null);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [selectedMethod, setSelectedMethod] = useState<string | null>(null);
  const [userId, setUserId] = useState('');
  const [zoneId, setZoneId] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);

  // Auth Listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      if (firebaseUser) {
        // Sync Profile
        const userDocRef = doc(db, 'users', firebaseUser.uid);
        const userDoc = await getDoc(userDocRef);
        
        if (!userDoc.exists()) {
          const newProfile = {
            uid: firebaseUser.uid,
            email: firebaseUser.email || '',
            displayName: firebaseUser.displayName || 'Gamer',
            balance: 0,
            role: 'user',
            createdAt: new Date(),
          };
          await setDoc(userDocRef, newProfile);
        }

        // Real-time Profile Listener
        onSnapshot(userDocRef, (doc) => {
          if (doc.exists()) setProfile(doc.data() as UserProfile);
        });

        // Real-time Transactions Listener
        const q = query(
          collection(db, 'transactions'),
          where('userId', '==', firebaseUser.uid),
          orderBy('createdAt', 'desc')
        );
        onSnapshot(q, (snapshot) => {
          const docs = snapshot.docs.map(d => ({ 
            id: d.id, 
            ...d.data(),
            createdAt: d.data().createdAt?.toDate() || new Date()
          } as Transaction));
          setTransactions(docs);
        });
      } else {
        setProfile(null);
        setTransactions([]);
      }
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const handleLogin = async () => {
    const provider = new GoogleAuthProvider();
    try {
      await signInWithPopup(auth, provider);
    } catch (error) {
      console.error('Login failed:', error);
    }
  };

  const handleLogout = () => signOut(auth);

  const handlePurchase = async () => {
    if (!user) {
      alert('Silahkan login terlebih dahulu!');
      return;
    }
    if (!selectedProduct || !selectedMethod || !userId) {
      alert('Mohon lengkapi data pembelian!');
      return;
    }

    setIsProcessing(true);
    try {
      // Direct Firebase write for transaction
      const transactionData = {
        userId: user.uid,
        gameId: selectedGame?.id,
        productId: selectedProduct.id,
        amount: selectedProduct.price,
        type: TransactionType.TOPUP,
        status: TransactionStatus.PENDING,
        paymentMethod: selectedMethod,
        createdAt: serverTimestamp(),
        details: {
          gameUserId: userId,
          zoneId: zoneId,
          productName: selectedProduct.name,
        }
      };

      await addDoc(collection(db, 'transactions'), transactionData);
      
      alert(`Pesanan ID ${selectedProduct.name} berhasil dibuat! Silahkan selesaikan pembayaran.`);
      setSelectedGame(null);
      setSelectedProduct(null);
      setActiveTab('history');
    } catch (error) {
      console.error('Purchase failed:', error);
      alert('Terjadi kesalahan. Silahkan coba lagi.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleManualContact = () => {
    window.open('https://wa.me/6281234567890?text=Halo%20Admin%20Shad%20Agil,%20saya%20ingin%20deposit/topup%20manual.', '_blank');
  };

  const handleWithdrawal = () => {
    if (!profile || profile.balance <= 0) {
      alert('Saldo anda tidak mencukupi.');
      return;
    }
    const amountStr = prompt('Masukkan nominal saldo yang ingin ditarik:');
    if (amountStr) {
      const amount = parseInt(amountStr);
      if (isNaN(amount) || amount <= 0) return;
      if (amount > profile.balance) {
        alert('Saldo tidak mencukupi untuk penarikan ini.');
        return;
      }
      alert(`Permintaan penarikan Rp ${amount.toLocaleString()} sedang diproses. Mohon tunggu konfirmasi admin.`);
    }
  };

  const renderHome = () => (
    <div className="space-y-8">
      {/* Hero Section */}
      <section className="relative overflow-hidden rounded-3xl bg-slate-900 p-8 md:p-12">
        <div className="relative z-10 max-w-2xl space-y-4">
          <h1 className="text-4xl font-bold tracking-tight text-white md:text-6xl">
            Top Up Cepat, <br />
            <span className="text-blue-500">Harga Sahabat.</span>
          </h1>
          <p className="text-lg text-slate-400">
            Shad Agil menyediakan layanan top up game termurah, tercepat, dan terpercaya di Indonesia.
          </p>
          <div className="flex flex-wrap gap-4 pt-4">
            <button className="rounded-full bg-blue-600 px-8 py-3 font-semibold text-white transition-all hover:bg-blue-700 hover:shadow-lg hover:shadow-blue-500/30">
              Mulai Top Up
            </button>
            <button className="flex items-center gap-2 rounded-full border border-slate-700 bg-slate-800/50 px-8 py-3 font-semibold text-white backdrop-blur-sm transition-all hover:bg-slate-800">
              Lihat Promo <TrendingUp className="h-4 w-4" />
            </button>
          </div>
        </div>
        <div className="absolute right-0 top-0 -mr-20 -mt-20 h-96 w-96 rounded-full bg-blue-600/10 blur-3xl"></div>
        <div className="absolute bottom-0 left-0 -ml-20 -mb-20 h-64 w-64 rounded-full bg-purple-600/10 blur-3xl"></div>
      </section>

      {/* Features */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {[
          { icon: Zap, title: 'Proses Instan', desc: 'Top up diproses hitungan detik.' },
          { icon: ShieldCheck, title: '100% Aman', desc: 'Transaksi legal & terverifikasi.' },
          { icon: Wallet, title: 'Multi Pembayaran', desc: 'QRIS, Bank, & E-Wallet.' },
        ].map((f, i) => (
          <div key={i} className="flex items-center gap-4 rounded-2xl border border-slate-800 bg-slate-900/50 p-6 backdrop-blur-sm">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-600/10 text-blue-500">
              <f.icon className="h-6 w-6" />
            </div>
            <div>
              <h3 className="font-bold text-white">{f.title}</h3>
              <p className="text-sm text-slate-400">{f.desc}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Games Grid */}
      <section>
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-2xl font-bold text-white">Pilih Game</h2>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <input 
              type="text" 
              placeholder="Cari game..." 
              className="rounded-full border border-slate-800 bg-slate-900 py-2 pl-10 pr-4 text-sm text-white focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {GAMES.map((game) => (
            <motion.button
              key={game.id}
              whileHover={{ y: -5 }}
              onClick={() => setSelectedGame(game)}
              className="group relative overflow-hidden rounded-2xl bg-slate-900 transition-all hover:ring-2 hover:ring-blue-500"
            >
              <div className="aspect-[3/4] w-full overflow-hidden">
                <img 
                  src={game.image} 
                  alt={game.name} 
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                />
              </div>
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent opacity-80"></div>
              <div className="absolute bottom-0 w-full p-4 text-left">
                <p className="text-xs font-medium text-blue-400">{game.publisher}</p>
                <h3 className="font-bold text-white">{game.name}</h3>
              </div>
            </motion.button>
          ))}
        </div>
      </section>
    </div>
  );

  const renderWallet = () => (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="rounded-3xl bg-gradient-to-br from-blue-600 to-indigo-700 p-8 text-white shadow-xl shadow-blue-500/20">
        <div className="flex justify-between items-start">
          <div>
            <p className="text-blue-100 font-medium">Saldo Akun</p>
            <h2 className="text-5xl font-bold mt-1">Rp {(profile?.balance || 0).toLocaleString()}</h2>
          </div>
          <div className="bg-white/20 p-3 rounded-2xl backdrop-blur-md">
            <Wallet className="h-8 w-8" />
          </div>
        </div>
        <div className="mt-8 grid grid-cols-2 gap-4">
          <button 
            onClick={() => setActiveTab('wallet')}
            className="flex items-center justify-center gap-2 rounded-xl bg-white py-3 font-bold text-blue-600 transition-all hover:bg-blue-50"
          >
            <ArrowDownCircle className="h-5 w-5" /> Deposit
          </button>
          <button 
            onClick={handleWithdrawal}
            className="flex items-center justify-center gap-2 rounded-xl bg-blue-500/20 border border-white/20 py-3 font-bold text-white transition-all hover:bg-blue-500/30"
          >
            <ArrowUpCircle className="h-5 w-5" /> Tarik Saldo
          </button>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
          <h3 className="text-xl font-bold text-white mb-4">Auto Deposit</h3>
          <p className="text-slate-400 text-sm mb-4">Deposit menggunakan QRIS atau Virtual Account. Saldo masuk otomatis.</p>
          <div className="space-y-3">
            {PAYMENT_METHODS.filter(m => m.type === 'auto').map(m => (
              <button key={m.id} className="w-full flex items-center justify-between p-4 rounded-xl bg-slate-800/50 border border-slate-700 hover:border-blue-500 transition-colors group">
                <div className="text-left">
                  <p className="font-bold text-white group-hover:text-blue-400 transition-colors">{m.name}</p>
                  <p className="text-xs text-slate-500">{m.description}</p>
                </div>
                <ChevronRight className="h-4 w-4 text-slate-600" />
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
          <h3 className="text-xl font-bold text-white mb-4">Manual Deposit</h3>
          <p className="text-slate-400 text-sm mb-4">Hubungi admin untuk deposit manual melalui transfer bank atau e-wallet lainnya.</p>
          <button 
            onClick={handleManualContact}
            className="w-full flex items-center justify-center gap-2 rounded-xl bg-green-600 py-3 font-bold text-white hover:bg-green-700 transition-all"
          >
            Hubungi WhatsApp Admin
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex flex-col h-screen bg-slate-950 text-slate-200 font-sans overflow-hidden">
      {/* Header Navigation */}
      <nav className="h-16 border-b border-slate-800 bg-slate-900/50 flex items-center justify-between px-6 shrink-0 z-50">
        <div className="flex items-center gap-8">
          <div 
            className="text-2xl font-black tracking-tighter text-cyan-400 cursor-pointer flex items-center gap-2"
            onClick={() => {setActiveTab('home'); setSelectedGame(null);}}
          >
            SHAD <span className="text-white">AGIL</span>
          </div>
          <div className="hidden md:flex gap-6 text-xs font-bold uppercase tracking-widest text-slate-400">
            <button 
              onClick={() => {setActiveTab('home'); setSelectedGame(null);}}
              className={`hover:text-white transition-colors ${activeTab === 'home' || selectedGame ? 'text-cyan-400 border-b-2 border-cyan-500 pb-1' : ''}`}
            >
              Store
            </button>
            <button className="hover:text-white transition-colors">Tournament</button>
            <button className="hover:text-white transition-colors">Community</button>
          </div>
        </div>

        <div className="flex items-center gap-4">
          {user && (
            <div className="bg-slate-800 px-3 py-1.5 rounded-lg flex items-center gap-3 border border-slate-700/50">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">Balance:</span>
              <span className="font-bold text-emerald-400 text-sm">Rp {(profile?.balance || 0).toLocaleString()}</span>
              <button 
                onClick={() => setActiveTab('wallet')}
                className="bg-emerald-500/20 text-emerald-400 p-1 rounded hover:bg-emerald-500/40 transition-colors"
              >
                <Plus className="h-3 w-3" />
              </button>
            </div>
          )}
          
          {user ? (
            <button 
              onClick={() => setActiveTab('profile')}
              className="flex items-center gap-2 group"
            >
              <div className="w-10 h-10 rounded-lg bg-slate-800 border border-slate-700 overflow-hidden group-hover:border-cyan-500 transition-colors">
                {user.photoURL ? <img src={user.photoURL} className="w-full h-full object-cover" alt="" /> : <User className="w-full h-full p-2 text-slate-400" />}
              </div>
            </button>
          ) : (
            <button 
              onClick={handleLogin}
              className="bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold px-4 py-2 rounded-lg transition-all shadow-lg shadow-cyan-500/20"
            >
              LOGIN
            </button>
          )}
          
          <button className="md:hidden" onClick={() => setIsMenuOpen(!isMenuOpen)}>
            {isMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </nav>

      <div className="flex flex-1 overflow-hidden relative">
        {/* Mobile Menu Overlay */}
        <AnimatePresence>
          {isMenuOpen && (
            <motion.div 
              initial={{ x: -300 }} animate={{ x: 0 }} exit={{ x: -300 }}
              className="fixed inset-0 z-40 bg-slate-950 md:hidden p-6"
            >
              <div className="flex flex-col gap-4 mt-12">
                 {['home', 'wallet', 'history', 'profile'].map(tab => (
                   <button 
                    key={tab}
                    onClick={() => {setActiveTab(tab as any); setIsMenuOpen(false);}}
                    className={`p-4 rounded-xl text-left font-bold uppercase tracking-widest ${activeTab === tab ? 'bg-cyan-600 text-white' : 'bg-slate-900 text-slate-500'}`}
                   >
                     {tab}
                   </button>
                 ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Sidebar */}
        <aside className="hidden md:flex w-60 border-r border-slate-800 bg-slate-900/30 p-4 flex-col gap-8 shrink-0 overflow-y-auto">
          <section>
            <h3 className="text-[10px] uppercase tracking-widest text-slate-500 mb-4 font-black">Finances</h3>
            <div className="flex flex-col gap-2">
              <button 
                onClick={() => setActiveTab('wallet')}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-bold transition-all ${activeTab === 'wallet' ? 'bg-cyan-600 text-white shadow-lg shadow-cyan-500/20' : 'bg-slate-800/50 hover:bg-slate-800 text-slate-300'}`}
              >
                <Zap className="h-4 w-4" /> Auto Deposit
              </button>
              <button 
                onClick={handleManualContact}
                className="w-full flex items-center gap-3 px-3 py-2.5 bg-slate-800/50 hover:bg-slate-800 rounded-lg text-xs font-bold text-slate-300 transition-all"
              >
                <MessageSquare className="h-4 w-4 text-emerald-400" /> Manual Topup
              </button>
              <button 
                onClick={handleWithdrawal}
                className="w-full flex items-center gap-3 px-3 py-2.5 bg-slate-800/50 hover:bg-slate-800 rounded-lg text-xs font-bold text-slate-300 transition-all"
              >
                <ArrowUpCircle className="h-4 w-4 text-red-400" /> Withdrawal
              </button>
            </div>
          </section>

          <section>
            <h3 className="text-[10px] uppercase tracking-widest text-slate-500 mb-4 font-black">Navigation</h3>
            <div className="flex flex-col gap-1">
              {[
                { id: 'home', label: 'Dashboard', icon: LayoutGrid },
                { id: 'history', label: 'History', icon: History },
                { id: 'profile', label: 'Profile Settings', icon: User },
              ].map(item => (
                <button 
                  key={item.id}
                  onClick={() => {setActiveTab(item.id as any); setSelectedGame(null);}}
                  className={`w-full flex items-center gap-3 px-3 py-2 text-xs font-bold rounded-lg transition-all ${activeTab === item.id && !selectedGame ? 'text-cyan-400 bg-cyan-400/5' : 'text-slate-500 hover:text-slate-300 hover:bg-slate-800/30'}`}
                >
                  <item.icon className="h-4 w-4" /> {item.label}
                </button>
              ))}
            </div>
          </section>

          <section>
            <h3 className="text-[10px] uppercase tracking-widest text-slate-500 mb-4 font-black">Categories</h3>
            <ul className="space-y-1">
              <li className="px-3 py-2 text-xs font-bold text-slate-400 hover:text-cyan-400 bg-slate-800/20 rounded-md cursor-pointer transition-colors">Popular Games</li>
              <li className="px-3 py-2 text-xs font-bold text-slate-500 hover:text-slate-300 hover:bg-slate-800/30 rounded-md cursor-pointer transition-colors">Mobile Esports</li>
              <li className="px-3 py-2 text-xs font-bold text-slate-500 hover:text-slate-300 hover:bg-slate-800/30 rounded-md cursor-pointer transition-colors">PC Master Race</li>
            </ul>
          </section>

          <div className="mt-auto p-4 bg-gradient-to-br from-cyan-950/40 to-slate-900 rounded-xl border border-cyan-500/20">
            <p className="text-[10px] font-black text-cyan-400 mb-1 uppercase tracking-wider">Shad Agil VIP</p>
            <p className="text-[9px] text-slate-400 mb-3 leading-relaxed">Join affiliate & earn up to 5% commission on every top-up!</p>
            <button className="w-full py-1.5 bg-cyan-600 hover:bg-cyan-500 text-[10px] font-black uppercase rounded transition-colors">Details</button>
          </div>
        </aside>

        {/* Main Content Area */}
        <main className="flex-1 overflow-y-auto p-6 md:p-8 bg-slate-950/50 relative">
          <AnimatePresence mode="wait">
            {!selectedGame ? (
              <motion.div 
                key={activeTab}
                initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
                className="max-w-5xl mx-auto h-full"
              >
                {activeTab === 'home' && (
                  <div className="space-y-8">
                    <header className="flex justify-between items-end">
                      <div>
                        <h1 className="text-3xl font-black text-white tracking-tight">Flash Deals</h1>
                        <p className="text-slate-500 text-sm font-medium">Premium gaming currencies at competitive rates.</p>
                      </div>
                      <div className="hidden sm:block">
                        <span className="bg-slate-900 border border-slate-800 px-3 py-1.5 rounded-lg text-[10px] text-slate-400 font-bold uppercase tracking-wider flex items-center gap-2">
                          <Clock className="h-3 w-3 text-cyan-400" /> Refreshing in 15m
                        </span>
                      </div>
                    </header>

                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                      {GAMES.map((game) => (
                        <motion.div 
                          key={game.id}
                          whileHover={{ scale: 1.02 }}
                          onClick={() => setSelectedGame(game)}
                          className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden hover:border-cyan-500/50 group cursor-pointer transition-all"
                        >
                          <div className="h-36 relative overflow-hidden">
                            <img src={game.image} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" alt="" />
                            <div className="absolute inset-0 bg-gradient-to-t from-slate-900 to-transparent"></div>
                            <div className="absolute bottom-3 left-4 font-black text-xs uppercase tracking-wider text-white">{game.name}</div>
                          </div>
                          <div className="p-4">
                            <div className="flex justify-between items-center mb-2">
                              <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest">{game.publisher}</span>
                              <span className="text-[10px] bg-cyan-500/10 text-cyan-400 font-black px-1.5 py-0.5 rounded uppercase">Store</span>
                            </div>
                            <div className="text-[10px] text-slate-400 leading-tight">Instant Delivery & Guaranteed Safe</div>
                            <div className="text-cyan-400 text-xs font-black mt-3 flex items-center gap-1">
                              View Products <ChevronRight className="h-3 w-3" />
                            </div>
                          </div>
                        </motion.div>
                      ))}
                      {/* Browse All Placeholder */}
                      <div className="bg-slate-900/50 border border-dashed border-slate-800 rounded-xl p-4 flex flex-col items-center justify-center text-center gap-3 group cursor-not-allowed">
                        <div className="w-10 h-10 rounded-full bg-slate-900 flex items-center justify-center text-slate-700 group-hover:text-slate-500 transition-colors">
                          <Plus className="h-6 w-6" />
                        </div>
                        <span className="text-[10px] font-bold text-slate-600 uppercase tracking-widest group-hover:text-slate-500 transition-colors">Coming Soon</span>
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === 'wallet' && (
                  <div className="max-w-3xl mx-auto space-y-8">
                    <h1 className="text-3xl font-black text-white tracking-tight">Finances</h1>
                    <div className="bg-gradient-to-br from-cyan-600 to-indigo-800 rounded-2xl p-8 text-white shadow-2xl shadow-cyan-500/20 relative overflow-hidden">
                       <div className="relative z-10">
                          <p className="text-[10px] font-black uppercase tracking-widest text-cyan-100 opacity-70">Total Available Balance</p>
                          <h2 className="text-5xl font-black mt-2">Rp {(profile?.balance || 0).toLocaleString()}</h2>
                          <div className="mt-8 flex gap-4">
                             <button className="px-6 py-2 bg-white text-cyan-600 rounded-lg text-xs font-black uppercase tracking-wider hover:bg-cyan-50 transition-colors">Quick Deposit</button>
                             <button onClick={handleWithdrawal} className="px-6 py-2 bg-cyan-500/20 border border-white/20 text-white rounded-lg text-xs font-black uppercase tracking-wider hover:bg-cyan-500/30 transition-colors">Withdraw</button>
                          </div>
                       </div>
                       <div className="absolute right-0 top-0 opacity-10 -mr-12 -mt-12 scale-150">
                         <Wallet className="h-64 w-64" />
                       </div>
                    </div>

                    <div className="grid md:grid-cols-2 gap-6">
                      <section className="bg-slate-900 border border-slate-800 p-6 rounded-2xl">
                         <h3 className="text-sm font-black text-white uppercase tracking-widest mb-4 flex items-center gap-2">
                           <Zap className="h-4 w-4 text-cyan-400" /> Automated Gateways
                         </h3>
                         <div className="space-y-2">
                            {PAYMENT_METHODS.filter(m => m.type === 'auto').map(m => (
                               <button key={m.id} className="w-full flex items-center justify-between p-3 rounded-xl bg-slate-950 border border-slate-800 hover:border-cyan-500 transition-all group">
                                 <div className="text-left">
                                   <div className="text-xs font-bold text-white mb-0.5">{m.name}</div>
                                   <div className="text-[10px] text-slate-500 uppercase font-bold tracking-tighter">{m.description}</div>
                                 </div>
                                 <Plus className="h-3 w-3 text-slate-700 group-hover:text-cyan-400" />
                               </button>
                            ))}
                         </div>
                      </section>
                      <section className="bg-slate-900 border border-slate-800 p-6 rounded-2xl flex flex-col justify-between">
                         <div>
                            <h3 className="text-sm font-black text-white uppercase tracking-widest mb-2">Live Support Topup</h3>
                            <p className="text-xs text-slate-500 leading-relaxed">Dedicated assistance for bulk orders or alternative payment methods.</p>
                         </div>
                         <button onClick={handleManualContact} className="mt-6 w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-black uppercase rounded-xl transition-all shadow-lg shadow-emerald-500/20">
                            Chat with Agent
                         </button>
                      </section>
                    </div>
                  </div>
                )}

                {activeTab === 'history' && (
                  <div className="space-y-6">
                    <h1 className="text-3xl font-black text-white tracking-tight">Activity Log</h1>
                    <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
                      {transactions.length > 0 ? (
                        <table className="w-full text-left">
                          <thead className="bg-slate-950 text-[10px] font-black uppercase tracking-widest text-slate-500 border-b border-slate-800">
                            <tr>
                              <th className="px-6 py-4">Transaction ID</th>
                              <th className="px-6 py-4">Item / Product</th>
                              <th className="px-6 py-4">Amount</th>
                              <th className="px-6 py-4">Status</th>
                              <th className="px-6 py-4 text-right">Timestamp</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-800/50">
                            {transactions.map(trx => (
                              <tr key={trx.id} className="hover:bg-slate-800/20 transition-colors">
                                <td className="px-6 py-4 text-[10px] font-bold text-slate-400">#{trx.id.substring(0, 8)}</td>
                                <td className="px-6 py-4">
                                  <div className="text-xs font-black text-white">{trx.details?.productName || 'Wallet Topup'}</div>
                                  <div className="text-[10px] text-slate-500">{trx.paymentMethod}</div>
                                </td>
                                <td className="px-6 py-4">
                                  <div className={`text-xs font-black ${trx.type === 'topup' ? 'text-white' : 'text-emerald-400'}`}>
                                    {trx.type === 'topup' ? '-' : '+'} Rp {trx.amount.toLocaleString()}
                                  </div>
                                </td>
                                <td className="px-6 py-4">
                                  <span className={`text-[9px] font-black px-2 py-0.5 rounded-full uppercase ${trx.status === 'completed' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-amber-500/10 text-amber-400'}`}>
                                    {trx.status}
                                  </span>
                                </td>
                                <td className="px-6 py-4 text-right text-[10px] font-bold text-slate-500">
                                  {trx.createdAt.toLocaleDateString()} {trx.createdAt.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      ) : (
                        <div className="p-20 text-center text-slate-600">
                           <Clock className="w-12 h-12 mx-auto mb-4 opacity-20" />
                           <p className="text-xs font-bold uppercase tracking-widest translate-y-1">No Recent Activity Detected</p>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {activeTab === 'profile' && (
                  <div className="max-w-2xl mx-auto space-y-8">
                    <h1 className="text-3xl font-black text-white tracking-tight">Account System</h1>
                    <div className="bg-slate-900 border border-slate-800 p-8 rounded-2xl flex flex-col items-center">
                       <div className="w-24 h-24 rounded-2xl bg-slate-800 border-2 border-cyan-500/50 p-1 mb-6 relative group overflow-hidden">
                          {user?.photoURL ? <img src={user.photoURL} className="w-full h-full object-cover rounded-xl" alt="" /> : <User className="w-full h-full p-4 text-slate-600" />}
                          <div className="absolute inset-0 bg-cyan-600/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white text-[10px] font-black uppercase">Edit</div>
                       </div>
                       <h2 className="text-xl font-black text-white uppercase">{profile?.displayName || user?.displayName}</h2>
                       <p className="text-xs text-slate-500 font-bold mb-6">{user?.email}</p>
                       
                       <div className="flex gap-3 mb-8">
                          <span className="bg-cyan-500/10 text-cyan-400 text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-lg border border-cyan-500/20">
                            {profile?.role === 'admin' ? 'Super Admin' : 'Basic Member'}
                          </span>
                          <span className="bg-emerald-500/10 text-emerald-400 text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-lg border border-emerald-500/20">Verified</span>
                       </div>

                       <div className="grid grid-cols-2 gap-4 w-full">
                          <button className="bg-slate-950 border border-slate-800 p-4 rounded-xl hover:border-cyan-500 transition-all text-left">
                             <Trophy className="h-5 w-5 text-amber-400 mb-2" />
                             <div className="text-xs font-black text-white uppercase">Achievments</div>
                             <div className="text-[10px] text-slate-500 uppercase font-bold tracking-tighter">View Badges</div>
                          </button>
                          <button className="bg-slate-950 border border-slate-800 p-4 rounded-xl hover:border-cyan-500 transition-all text-left">
                             <ShieldCheck className="h-5 w-5 text-cyan-400 mb-2" />
                             <div className="text-xs font-black text-white uppercase">Security</div>
                             <div className="text-[10px] text-slate-500 uppercase font-bold tracking-tighter">Pin & Password</div>
                          </button>
                       </div>

                       <button onClick={handleLogout} className="mt-8 flex items-center gap-2 text-[10px] font-black uppercase text-red-500/70 hover:text-red-500 transition-colors">
                          <LogOut className="h-3 w-3" /> Terminate Session
                       </button>
                    </div>
                  </div>
                )}
              </motion.div>
            ) : (
              <motion.div 
                key="product-selector"
                initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 1.02 }}
                className="max-w-5xl mx-auto grid lg:grid-cols-12 gap-8"
              >
                {/* Product Detail Sidebar */}
                <div className="lg:col-span-4 flex flex-col gap-6">
                  <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
                    <img src={selectedGame.image} className="w-full aspect-video object-cover" alt="" />
                    <div className="p-6">
                      <h2 className="text-2xl font-black text-white tracking-tight uppercase">{selectedGame.name}</h2>
                      <div className="text-[10px] font-black text-cyan-400 uppercase tracking-widest mb-4">{selectedGame.publisher}</div>
                      <div className="space-y-3 p-4 bg-slate-950 rounded-xl border border-slate-800">
                         {['Enter ID', 'Select Package', 'Choose Payment', 'Success Delivery'].map((step, i) => (
                           <div key={step} className="flex items-center gap-3">
                              <span className={`w-4 h-4 rounded-full flex items-center justify-center text-[9px] font-black border ${i < 2 ? 'bg-cyan-500 border-cyan-500 text-white' : 'border-slate-700 text-slate-700'}`}>{i+1}</span>
                              <span className={`text-[10px] font-bold uppercase tracking-widest ${i < 2 ? 'text-slate-300' : 'text-slate-700'}`}>{step}</span>
                           </div>
                         ))}
                      </div>
                    </div>
                  </div>
                  <button onClick={() => setSelectedGame(null)} className="w-full py-3 bg-slate-900 border border-slate-800 text-[10px] font-black uppercase tracking-widest text-slate-500 hover:text-white transition-all rounded-xl">
                    Back to Store
                  </button>
                </div>

                {/* Main Order Form */}
                <div className="lg:col-span-8 space-y-6">
                  <section className="bg-slate-900 border border-slate-800 p-8 rounded-2xl">
                    <h3 className="text-xs font-black text-slate-500 uppercase tracking-widest mb-6 flex items-center gap-2">
                       <Users className="h-4 w-4 text-cyan-500" /> Account Identity
                    </h3>
                    <div className="grid gap-4 md:grid-cols-2">
                      <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-500 uppercase tracking-wider">User ID</label>
                        <input 
                          type="text" value={userId} onChange={(e) => setUserId(e.target.value)}
                          placeholder="862419..." 
                          className="w-full bg-slate-950 border border-slate-800 rounded-xl p-4 text-sm font-bold text-white focus:border-cyan-500 outline-none" 
                        />
                      </div>
                      {selectedGame.id === 'mobile-legends' && (
                        <div className="space-y-2">
                          <label className="text-[10px] font-black text-slate-500 uppercase tracking-wider">Zone ID</label>
                          <input 
                            type="text" value={zoneId} onChange={(e) => setZoneId(e.target.value)}
                            placeholder="(2001)" 
                            className="w-full bg-slate-950 border border-slate-800 rounded-xl p-4 text-sm font-bold text-white focus:border-cyan-500 outline-none" 
                          />
                        </div>
                      )}
                    </div>
                  </section>

                  <section className="bg-slate-900 border border-slate-800 p-8 rounded-2xl">
                    <h3 className="text-xs font-black text-slate-500 uppercase tracking-widest mb-6 flex items-center gap-2">
                       <LayoutGrid className="h-4 w-4 text-emerald-500" /> Select Currency Package
                    </h3>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                      {PRODUCTS.filter(p => p.gameId === selectedGame.id).map(p => (
                        <button 
                          key={p.id} onClick={() => setSelectedProduct(p)}
                          className={`p-4 rounded-xl border text-left transition-all ${selectedProduct?.id === p.id ? 'border-cyan-500 bg-cyan-500/5 ring-1 ring-cyan-500' : 'bg-slate-950 border-slate-800 hover:border-slate-700'}`}
                        >
                          <div className="text-xs font-black text-slate-300 uppercase tracking-tight mb-1">{p.name}</div>
                          <div className="text-cyan-400 text-xs font-black">Rp {p.price.toLocaleString()}</div>
                        </button>
                      ))}
                    </div>
                  </section>

                  <section className="bg-slate-900 border border-slate-800 p-8 rounded-2xl">
                    <h3 className="text-xs font-black text-slate-500 uppercase tracking-widest mb-6 flex items-center gap-2">
                       <Wallet className="h-4 w-4 text-cyan-500" /> Payment Architecture
                    </h3>
                    <div className="space-y-2">
                      {PAYMENT_METHODS.map(m => (
                        <button 
                          key={m.id} onClick={() => setSelectedMethod(m.id)}
                          className={`w-full flex items-center justify-between p-4 rounded-xl border transition-all ${selectedMethod === m.id ? 'border-emerald-500 bg-emerald-500/5 ring-1 ring-emerald-500' : 'bg-slate-950 border-slate-800 hover:border-slate-700'}`}
                        >
                          <div className="text-left flex items-center gap-4">
                             <div className={`p-2 rounded-lg ${selectedMethod === m.id ? 'bg-emerald-500/20 text-emerald-400' : 'bg-slate-900 text-slate-600'}`}>
                                <Zap className="h-4 w-4" />
                             </div>
                             <div>
                                <div className="text-xs font-black text-white uppercase">{m.name}</div>
                                <div className="text-[10px] font-bold text-slate-600 uppercase tracking-widest">{m.description}</div>
                             </div>
                          </div>
                          <div className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-full ${m.type === 'auto' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-amber-500/10 text-amber-400'}`}>{m.type}</div>
                        </button>
                      ))}
                    </div>

                    <div className="mt-8 flex flex-col gap-4">
                      <div className="p-4 bg-slate-950/50 border border-slate-800 rounded-xl flex justify-between items-center">
                         <span className="text-[10px] font-black text-slate-500 uppercase tracking-tighter">Total Payable:</span>
                         <span className="text-xl font-black text-white">Rp {(selectedProduct?.price || 0).toLocaleString()}</span>
                      </div>
                      <button 
                        disabled={isProcessing} onClick={handlePurchase}
                        className="w-full py-4 bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 text-white font-black uppercase tracking-[0.2em] rounded-xl transition-all shadow-xl shadow-cyan-600/20"
                      >
                        {isProcessing ? 'Processing Transaction...' : 'Initiate Secure Purchase'}
                      </button>
                    </div>
                  </section>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </main>

        {/* Right Panel: Activity Feed */}
        <aside className="hidden lg:flex w-72 border-l border-slate-800 bg-slate-900/40 p-5 flex-col gap-6 shrink-0 overflow-hidden">
          <h3 className="text-xs font-black uppercase tracking-widest text-white flex items-center gap-2">
            <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse-soft shadow-[0_0_10px_rgba(16,185,129,0.5)]"></span>
            Network Feed
          </h3>
          
          <div className="flex flex-col gap-3 overflow-y-auto pr-2 custom-scrollbar flex-1">
            {transactions.slice(0, 10).map((trx, i) => (
              <motion.div 
                key={trx.id}
                initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.1 }}
                className="p-3 bg-slate-800/30 rounded-lg border border-slate-700/50 hover:bg-slate-800/50 transition-colors"
              >
                <div className="flex justify-between items-start mb-1.5 text-[9px] font-black tracking-widest">
                   <span className="text-slate-500 uppercase">Order #{trx.id.substring(0, 6)}</span>
                   <span className={`px-1.5 py-0.5 rounded uppercase ${trx.status === 'completed' ? 'text-emerald-400 bg-emerald-400/10' : 'text-amber-400 bg-amber-400/10'}`}>{trx.status}</span>
                </div>
                <div className="text-xs font-black text-slate-200 truncate">{trx.details?.productName || 'Deposit'}</div>
                <div className="flex justify-between items-end mt-2">
                   <span className="text-[9px] font-bold text-slate-600 flex items-center gap-1"><Clock className="h-2.5 w-2.5" /> Just now</span>
                   <span className="text-[10px] font-black text-cyan-400">Rp {trx.amount.toLocaleString()}</span>
                </div>
              </motion.div>
            ))}
            {transactions.length === 0 && (
              <div className="text-[10px] font-bold text-slate-600 text-center py-10 uppercase tracking-widest">Awaiting Connections...</div>
            )}
          </div>

          <div className="mt-auto">
            <div className="p-4 bg-slate-800/80 rounded-xl relative overflow-hidden ring-1 ring-white/5">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 bg-cyan-600/20 rounded-lg text-cyan-400">
                  <MessageSquare className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs font-black text-slate-200 uppercase tracking-wider">Live Intel</div>
                  <div className="text-[9px] text-emerald-400 font-black flex items-center gap-1.5">
                    <span className="w-1 h-1 bg-emerald-400 rounded-full"></span> AGENTS ONLINE
                  </div>
                </div>
              </div>
              <button 
                onClick={handleManualContact}
                className="w-full py-2 bg-slate-700 border border-slate-600 hover:bg-slate-600 text-[10px] font-black uppercase tracking-widest text-slate-300 rounded-lg transition-colors"
              >
                Contact Operator
              </button>
            </div>
          </div>
        </aside>
      </div>

      {/* Footer Status Bar */}
      <footer className="h-8 bg-slate-900 border-t border-slate-800 px-6 flex items-center justify-between shrink-0 z-50">
        <div className="flex items-center gap-6 text-[9px] font-black uppercase tracking-[0.15em] text-slate-500">
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full shadow-[0_0_8px_rgba(16,185,129,0.4)]"></span>
            System Status: Nominal
          </div>
          <div className="hidden sm:flex items-center gap-2 border-l border-slate-800 pl-6">
             Latency: 14ms
          </div>
          <div className="hidden sm:flex items-center gap-2 border-l border-slate-800 pl-6">
             Version: 2.1.0-STABLE
          </div>
        </div>
        <div className="text-[9px] font-black uppercase tracking-widest text-slate-600">© 2026 SHAD AGIL GAMING NETWORK</div>
      </footer>
    </div>
  );
}
