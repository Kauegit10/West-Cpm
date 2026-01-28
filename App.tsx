
import React, { useState, useEffect, useCallback } from 'react';
import { CPMApi } from './services/api';
import { PlayerData, LocationData, ShopAccount } from './types';
import { 
  User, MapPin, Menu, X, LogOut, Crown, Loader2, ShieldCheck,
  Wallet, Coins, Store, Package, CheckCircle, ShoppingBag,
  Cpu, QrCode, Copy, Clock, AlertTriangle, RefreshCw, Send,
  MessageCircle, LayoutDashboard, Info, ExternalLink, Lock,
  ChevronRight, Plus, Trash2, Users, BarChart3, Mail, Key,
  TrendingUp, CreditCard, DollarSign, Eye, EyeOff, Search,
  Settings, Layers, Image as ImageIcon, Tag, History
} from 'lucide-react';

// --- CONFIGURAÇÕES ---
const MP_ACCESS_TOKEN = "APP_USR-6808532253078741-112221-c04cbe90fdae9a3f686ec052b0fb3807-778681188";
const PROXY_URL = "https://corsproxy.io/?";

// --- TIPOS ---
type AppView = 'dashboard' | 'shop' | 'inventory' | 'cpm-tool' | 'admin-products' | 'admin-sales' | 'admin-users';

interface SiteUser { 
  email: string; 
  password: string; 
  name: string; 
  isAdmin?: boolean; 
  dateJoined: string; 
}

interface Transaction { 
  id: string; 
  user: string; 
  product: string; 
  price: number; 
  date: string; 
}

interface Product { 
  id: string; 
  name: string; 
  description: string; 
  price: number; 
  category: string; 
  image: string; 
  isSpecial?: boolean;
  accountEmail?: string; 
  accountPassword?: string;
  isSold?: boolean; // Estoque Inteligente
  buyerEmail?: string; // Quem comprou
}

// --- CREDENCIAIS ADMIN ---
const ADMIN_EMAIL = "Kauemito24ff@gmail.com";
const ADMIN_PASSWORD = "324562yzx";

const App: React.FC = () => {
  const [siteUser, setSiteUser] = useState<SiteUser | null>(null);
  const [isRegistering, setIsRegistering] = useState(false);
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authName, setAuthName] = useState('');
  const [currentView, setCurrentView] = useState<AppView>('dashboard');
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [cpmIsLoggedIn, setCpmIsLoggedIn] = useState(false);
  const [cpmEmail, setCpmEmail] = useState('');
  const [cpmPassword, setCpmPassword] = useState('');
  const [playerData, setPlayerData] = useState<PlayerData | null>(null);
  const [api] = useState(new CPMApi());
  const [products, setProducts] = useState<Product[]>([]);
  const [sales, setSales] = useState<Transaction[]>([]);
  const [allUsers, setAllUsers] = useState<SiteUser[]>([]);
  const [myOrders, setMyOrders] = useState<Product[]>([]);
  const [pixData, setPixData] = useState<any>(null);
  const [showPass, setShowPass] = useState<Record<string, boolean>>({});
  
  // States for Product Creation
  const [showAddProductModal, setShowAddProductModal] = useState(false);
  const [newProduct, setNewProduct] = useState<Partial<Product>>({
    category: 'Contas',
    image: 'https://images.unsplash.com/photo-1544636331-e26879cd4d9b?auto=format&fit=crop&q=80&w=800'
  });

  useEffect(() => {
    const v = "v16"; // Versão do Banco Local
    const savedProducts = localStorage.getItem(`webcpm_products_${v}`);
    const savedSales = localStorage.getItem(`webcpm_sales_${v}`);
    const savedUsers = localStorage.getItem(`webcpm_users_${v}`);
    const savedOrders = localStorage.getItem(`webcpm_orders_${v}`);
    const savedSession = localStorage.getItem(`webcpm_session_${v}`);

    if (savedProducts) setProducts(JSON.parse(savedProducts));
    else {
      const initial: Product[] = [
        { 
          id: '1', 
          name: 'CONTA KING 50M + 30K GOLD', 
          description: 'A conta mais braba do jogo com tudo liberado e muito money.', 
          price: 5.00, 
          category: 'Contas', 
          image: 'https://images.unsplash.com/photo-1544636331-e26879cd4d9b?auto=format&fit=crop&q=80&w=800',
          accountEmail: 'exemplo@webcpm.com',
          accountPassword: 'password123',
          isSold: false
        }
      ];
      setProducts(initial);
      localStorage.setItem(`webcpm_products_${v}`, JSON.stringify(initial));
    }

    if (savedSales) setSales(JSON.parse(savedSales));
    if (savedUsers) setAllUsers(JSON.parse(savedUsers));
    if (savedOrders) setMyOrders(JSON.parse(savedOrders));
    if (savedSession) setSiteUser(JSON.parse(savedSession));
  }, []);

  const saveAll = useCallback(() => {
    const v = "v16";
    localStorage.setItem(`webcpm_products_${v}`, JSON.stringify(products));
    localStorage.setItem(`webcpm_sales_${v}`, JSON.stringify(sales));
    localStorage.setItem(`webcpm_users_${v}`, JSON.stringify(allUsers));
    localStorage.setItem(`webcpm_orders_${v}`, JSON.stringify(myOrders));
  }, [products, sales, allUsers, myOrders]);

  useEffect(() => saveAll(), [saveAll]);

  const handleSiteLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg(null);
    setTimeout(() => {
      if (authEmail === ADMIN_EMAIL && authPassword === ADMIN_PASSWORD) {
        const admin: SiteUser = { email: authEmail, password: authPassword, name: 'Kauê Mito', isAdmin: true, dateJoined: '01/01/2024' };
        setSiteUser(admin);
        localStorage.setItem(`webcpm_session_v16`, JSON.stringify(admin));
        setCurrentView('admin-products');
        setSuccessMsg("Modo Deus Ativado, Kauê!");
      } else {
        const user = allUsers.find(u => u.email === authEmail && u.password === authPassword);
        if (user) {
          setSiteUser(user);
          localStorage.setItem(`webcpm_session_v16`, JSON.stringify(user));
          setCurrentView('dashboard');
        } else {
          setErrorMsg("Gmail ou Senha incorretos.");
        }
      }
      setLoading(false);
    }, 600);
  };

  const handleCpmLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await api.login(cpmEmail, cpmPassword);
      if (res.ok && res.auth) {
        api.setAuthToken(res.auth);
        const player = await api.getPlayerData();
        if (player.ok) {
          setPlayerData(player.data || null);
          setCpmIsLoggedIn(true);
          setSuccessMsg("Sincronizado com WEB CPM!");
        } else {
          setErrorMsg("Erro ao ler dados do servidor CPM.");
        }
      } else {
        setErrorMsg("Conta CPM inválida.");
      }
    } catch (err) {
      setErrorMsg("Falha na conexão com o servidor CPM.");
    } finally {
      setLoading(false);
    }
  };

  const handleGeneratePix = async (prod: Product) => {
    if (prod.isSold) {
      setErrorMsg("Este item acabou de ser vendido.");
      return;
    }
    setLoading(true);
    setErrorMsg(null);
    
    const names = (siteUser?.name || "Comprador Hub").split(' ');
    const firstName = names[0] || "Comprador";
    const lastName = names.length > 1 ? names[names.length - 1] : "CPM";

    const paymentData = {
      transaction_amount: prod.price,
      description: `WEB CPM: ${prod.name}`,
      payment_method_id: "pix",
      payer: { 
        email: siteUser?.email || "cliente@webcpm.com", 
        first_name: firstName, 
        last_name: lastName, 
        identification: { type: "CPF", number: "19119119100" } 
      }
    };

    try {
      const url = `${PROXY_URL}${encodeURIComponent("https://api.mercadopago.com/v1/payments")}`;
      const response = await fetch(url, {
        method: "POST",
        headers: { 
          "Authorization": `Bearer ${MP_ACCESS_TOKEN}`, 
          "Content-Type": "application/json",
          "X-Idempotency-Key": `${Date.now()}-${Math.random()}`
        },
        body: JSON.stringify(paymentData)
      });
      
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Erro na geração do PIX");
      
      setPixData({ 
        id: data.id, 
        qrCode: data.point_of_interaction.transaction_data.qr_code, 
        qrCodeBase64: data.point_of_interaction.transaction_data.qr_code_base64, 
        product: prod 
      });
    } catch (e: any) {
      setErrorMsg(`Falha ao gerar PIX: ${e.message}`);
    } finally {
      setLoading(false);
    }
  };

  const verifyPaymentStatus = async () => {
    if (!pixData) return;
    setLoading(true);
    setErrorMsg(null);
    
    try {
      const url = `${PROXY_URL}${encodeURIComponent(`https://api.mercadopago.com/v1/payments/${pixData.id}`)}`;
      const response = await fetch(url, {
        method: "GET",
        headers: { "Authorization": `Bearer ${MP_ACCESS_TOKEN}` }
      });
      
      const data = await response.json();
      
      if (data.status === 'approved') {
        const isKing = pixData.product.isSpecial && pixData.product.id === 'rank-king-service';
        
        if (isKing) {
          const ok = await api.setPlayerRank();
          if (ok) setSuccessMsg("PAGAMENTO APROVADO! RANK KING ATIVADO!");
          else setErrorMsg("Pago com sucesso, mas erro ao aplicar Rank. Chame Kauê Mito.");
        } else {
          // LÓGICA DE ESTOQUE INTELIGENTE
          const updatedProducts = products.map(p => {
            if (p.id === pixData.product.id) {
              return { ...p, isSold: true, buyerEmail: siteUser?.email };
            }
            return p;
          });
          setProducts(updatedProducts);

          // Adiciona aos pedidos do usuário logado
          const boughtItem = { ...pixData.product, isSold: true, buyerEmail: siteUser?.email };
          setMyOrders([boughtItem, ...myOrders]);
          
          setSuccessMsg(`PAGAMENTO APROVADO! Conta liberada no seu Inventário.`);
        }

        setSales([{ 
          id: pixData.id.toString(), 
          user: siteUser?.email || "---", 
          product: pixData.product.name, 
          price: pixData.product.price, 
          date: new Date().toLocaleString('pt-BR') 
        }, ...sales]);
        
        setPixData(null);
        if (!isKing) setCurrentView('inventory');
      } else if (data.status === 'pending' || data.status === 'in_process') {
        setErrorMsg("Pagamento ainda pendente no banco.");
      } else {
        setErrorMsg(`Status: ${data.status}. Caso tenha pagado, chame o suporte.`);
      }
    } catch (e: any) {
      setErrorMsg(`Erro: ${e.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleAddProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProduct.name || !newProduct.price || !newProduct.accountEmail || !newProduct.accountPassword) {
      setErrorMsg("Preencha todos os campos obrigatórios.");
      return;
    }
    const product: Product = {
      id: Date.now().toString(),
      name: newProduct.name || '',
      description: newProduct.description || 'Produto Premium WEB CPM',
      price: Number(newProduct.price),
      category: newProduct.category || 'Contas',
      image: newProduct.image || 'https://images.unsplash.com/photo-1544636331-e26879cd4d9b?auto=format&fit=crop&q=80&w=800',
      accountEmail: newProduct.accountEmail,
      accountPassword: newProduct.accountPassword,
      isSold: false
    };
    setProducts([product, ...products]);
    setSuccessMsg("Produto cadastrado com sucesso!");
    setShowAddProductModal(false);
    setNewProduct({ category: 'Contas', image: 'https://images.unsplash.com/photo-1544636331-e26879cd4d9b?auto=format&fit=crop&q=80&w=800' });
  };

  if (!siteUser) {
    return (
      <div className="min-h-screen bg-[#0a0a0c] flex items-center justify-center p-6 font-sans">
        <div className="w-full max-w-md bg-zinc-900/50 border border-white/5 rounded-[3rem] p-10 shadow-2xl relative overflow-hidden animate-in fade-in duration-700 text-center">
          <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-emerald-500 via-cyan-600 to-blue-500"></div>
          <div className="w-16 h-16 bg-emerald-500/10 rounded-3xl flex items-center justify-center mx-auto mb-6 border border-emerald-500/20">
            <ShieldCheck className="w-8 h-8 text-emerald-500" />
          </div>
          <h1 className="text-3xl font-black text-white tracking-tighter uppercase">WEB CPM</h1>
          <p className="text-zinc-600 text-[10px] font-bold uppercase tracking-[0.4em] mt-2 mb-8">HUB Oficial de Contas</p>

          <form onSubmit={isRegistering ? (e) => { e.preventDefault(); setAllUsers([{ email: authEmail, password: authPassword, name: authName, dateJoined: new Date().toLocaleDateString('pt-BR') }, ...allUsers]); setSuccessMsg("Conta criada!"); setIsRegistering(false); } : handleSiteLogin} className="space-y-4">
            {isRegistering && (
              <input type="text" placeholder="Nome" autoComplete="off" value={authName} onChange={e => setAuthName(e.target.value)} className="w-full bg-zinc-950 border border-white/5 rounded-2xl px-6 py-4.5 text-xs text-white focus:outline-none focus:border-emerald-500" required />
            )}
            <input type="email" placeholder="Gmail" autoComplete="off" value={authEmail} onChange={e => setAuthEmail(e.target.value)} className="w-full bg-zinc-950 border border-white/5 rounded-2xl px-6 py-4.5 text-xs text-white focus:outline-none focus:border-emerald-500" required />
            <input type="password" placeholder="Senha" autoComplete="off" value={authPassword} onChange={e => setAuthPassword(e.target.value)} className="w-full bg-zinc-950 border border-white/5 rounded-2xl px-6 py-4.5 text-xs text-white focus:outline-none focus:border-emerald-500" required />
            <button type="submit" disabled={loading} className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-black uppercase tracking-widest py-5 rounded-2xl shadow-xl transition-all text-xs">
              {loading ? <Loader2 className="w-5 h-5 animate-spin mx-auto" /> : (isRegistering ? 'Criar Conta' : 'Acessar Painel')}
            </button>
          </form>

          <div className="mt-10">
            <button onClick={() => setIsRegistering(!isRegistering)} className="text-zinc-600 text-[10px] hover:text-white transition-all font-black uppercase tracking-widest">
              {isRegistering ? 'Já tem conta? Login' : 'Não tem conta? Registre-se'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0a0c] text-zinc-400 font-sans selection:bg-emerald-500/30">
      <nav className="sticky top-0 z-50 bg-[#121214]/80 backdrop-blur-xl border-b border-white/5 px-6 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3 cursor-pointer group" onClick={() => setCurrentView('dashboard')}>
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-cyan-600 flex items-center justify-center shadow-lg group-hover:rotate-12 transition-all">
              <ShieldCheck className="text-white w-6 h-6" />
            </div>
            <div>
              <h2 className="font-black text-xl text-white tracking-tighter uppercase leading-none">WEB CPM</h2>
              <span className="text-[8px] font-black uppercase opacity-40 tracking-widest">Dono: Kauê Mito</span>
            </div>
          </div>
          <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="p-3 bg-zinc-900 border border-white/5 rounded-2xl text-white shadow-xl hover:scale-105 transition-all">
            {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </nav>

      {/* SIDEBAR MENU */}
      <div className={`fixed inset-0 z-[60] transition-all duration-500 ${isMenuOpen ? 'visible' : 'invisible'}`}>
        <div className={`absolute inset-0 bg-black/95 transition-opacity duration-500 ${isMenuOpen ? 'opacity-100' : 'opacity-0'}`} onClick={() => setIsMenuOpen(false)}></div>
        <div className={`absolute top-0 right-0 h-full w-80 bg-[#0e0e10] border-l border-white/5 transition-transform duration-500 transform ${isMenuOpen ? 'translate-x-0' : 'translate-x-full'} shadow-2xl flex flex-col`}>
          <div className="p-10 pt-24 flex-1 space-y-4">
            <button onClick={() => { setCurrentView('dashboard'); setIsMenuOpen(false); }} className={`w-full flex items-center gap-4 p-5 rounded-3xl transition-all text-xs font-black uppercase tracking-widest ${currentView === 'dashboard' ? 'bg-emerald-600 text-white shadow-lg' : 'hover:bg-white/5'}`}>
              <LayoutDashboard className="w-5 h-5" /> Início
            </button>
            <button onClick={() => { setCurrentView('shop'); setIsMenuOpen(false); }} className={`w-full flex items-center gap-4 p-5 rounded-3xl transition-all text-xs font-black uppercase tracking-widest ${currentView === 'shop' ? 'bg-cyan-600 text-white shadow-lg' : 'hover:bg-white/5'}`}>
              <Store className="w-5 h-5" /> Marketplace
            </button>
            <button onClick={() => { setCurrentView('inventory'); setIsMenuOpen(false); }} className={`w-full flex items-center gap-4 p-5 rounded-3xl transition-all text-xs font-black uppercase tracking-widest ${currentView === 'inventory' ? 'bg-indigo-600 text-white shadow-lg' : 'hover:bg-white/5'}`}>
              <ShoppingBag className="w-5 h-5" /> Meus Pedidos
            </button>
            <button onClick={() => { setCurrentView('cpm-tool'); setIsMenuOpen(false); }} className={`w-full flex items-center gap-4 p-5 rounded-3xl transition-all text-xs font-black uppercase tracking-widest ${currentView === 'cpm-tool' ? 'bg-orange-600 text-white shadow-lg' : 'hover:bg-white/5'}`}>
              <Crown className="w-5 h-5" /> Ferramentas
            </button>

            {siteUser.isAdmin && (
              <div className="pt-8 mt-8 border-t border-white/5 space-y-3">
                <p className="px-5 text-[10px] font-black opacity-30 uppercase tracking-[0.3em] mb-4">Administração</p>
                <button onClick={() => { setCurrentView('admin-products'); setIsMenuOpen(false); }} className={`w-full flex items-center gap-4 p-5 rounded-3xl transition-all text-xs font-black uppercase tracking-widest ${currentView === 'admin-products' ? 'bg-red-600 text-white shadow-lg' : 'hover:bg-white/5'}`}>
                  <Package className="w-5 h-5" /> Estoque Inteligente
                </button>
                <button onClick={() => { setCurrentView('admin-sales'); setIsMenuOpen(false); }} className={`w-full flex items-center gap-4 p-5 rounded-3xl transition-all text-xs font-black uppercase tracking-widest ${currentView === 'admin-sales' ? 'bg-blue-600 text-white shadow-lg' : 'hover:bg-white/5'}`}>
                  <BarChart3 className="w-5 h-5" /> Registro Vendas
                </button>
                <button onClick={() => { setCurrentView('admin-users'); setIsMenuOpen(false); }} className={`w-full flex items-center gap-4 p-5 rounded-3xl transition-all text-xs font-black uppercase tracking-widest ${currentView === 'admin-users' ? 'bg-zinc-700 text-white shadow-lg' : 'hover:bg-white/5'}`}>
                  <Users className="w-5 h-5" /> Usuários
                </button>
              </div>
            )}
          </div>
          <div className="p-10 border-t border-white/5">
            <button onClick={() => { setSiteUser(null); localStorage.removeItem('webcpm_session_v16'); }} className="w-full flex items-center justify-center gap-3 p-5 bg-red-500/10 text-red-500 rounded-3xl font-black uppercase text-[10px] tracking-widest hover:bg-red-500 hover:text-white transition-all">
              <LogOut className="w-5 h-5" /> Sair do Painel
            </button>
          </div>
        </div>
      </div>

      <main className="max-w-6xl mx-auto p-6 py-12">
        {successMsg && (
          <div className="mb-10 p-6 bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 rounded-[2rem] text-xs flex items-center justify-between shadow-2xl animate-in slide-in-from-top-6">
            <span className="flex items-center gap-4 font-black uppercase"><CheckCircle className="w-6 h-6" /> {successMsg}</span>
            <X className="w-5 h-5 cursor-pointer" onClick={() => setSuccessMsg(null)} />
          </div>
        )}
        {errorMsg && (
          <div className="mb-10 p-6 bg-red-500/10 border border-red-500/20 text-red-500 rounded-[2rem] text-xs flex items-center justify-between shadow-2xl animate-in slide-in-from-top-6">
            <span className="flex items-center gap-4 font-black uppercase"><AlertTriangle className="w-6 h-6" /> {errorMsg}</span>
            <X className="w-5 h-5 cursor-pointer" onClick={() => setErrorMsg(null)} />
          </div>
        )}

        {/* DASHBOARD */}
        {currentView === 'dashboard' && (
          <div className="space-y-10 animate-in fade-in">
            <div className="bg-zinc-900/40 rounded-[4rem] border border-white/5 p-12 md:p-16 shadow-2xl relative overflow-hidden group">
                <div className="absolute top-0 right-0 w-80 h-80 bg-emerald-500/5 blur-[120px] rounded-full group-hover:bg-emerald-500/10 transition-all duration-1000"></div>
                <div className="flex flex-col md:flex-row items-center gap-10 relative z-10">
                   <div className="w-24 h-24 bg-emerald-500/10 rounded-[2.5rem] flex items-center justify-center border border-emerald-500/20 shadow-lg">
                      <User className="w-10 h-10 text-emerald-500" />
                   </div>
                   <div className="text-center md:text-left">
                      <h3 className="text-4xl font-black text-white tracking-tighter uppercase">Painel WEB CPM</h3>
                      <p className="text-zinc-500 text-[11px] font-black uppercase tracking-[0.3em] mt-2">Bem-vindo, {siteUser.name}!</p>
                   </div>
                </div>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
                <div className="bg-zinc-900/30 p-10 rounded-[3rem] border border-white/5 text-center flex flex-col items-center">
                   <ShoppingBag className="w-8 h-8 text-indigo-500 mb-4" />
                   <span className="text-3xl font-black text-white tracking-tighter">{myOrders.length}</span>
                   <p className="text-[10px] font-black opacity-30 uppercase tracking-widest mt-1">Meus Pedidos</p>
                </div>
                <div className="bg-zinc-900/30 p-10 rounded-[3rem] border border-white/5 text-center flex flex-col items-center">
                   <TrendingUp className="w-8 h-8 text-emerald-500 mb-4" />
                   <span className="text-3xl font-black text-white tracking-tighter">PREMIUM</span>
                   <p className="text-[10px] font-black opacity-30 uppercase tracking-widest mt-1">Nível de Conta</p>
                </div>
                <div className="bg-zinc-900/30 p-10 rounded-[3rem] border border-white/5 text-center flex flex-col items-center">
                   <History className="w-8 h-8 text-orange-500 mb-4" />
                   <span className="text-[10px] font-black text-white uppercase tracking-widest">{siteUser.dateJoined}</span>
                   <p className="text-[10px] font-black opacity-30 uppercase tracking-widest mt-1">Desde</p>
                </div>
            </div>
          </div>
        )}

        {/* SHOP (MARKETPLACE COM ESTOQUE INTELIGENTE) */}
        {currentView === 'shop' && (
          <div className="space-y-10 animate-in slide-in-from-bottom-10">
             <div className="flex items-end justify-between">
                <h3 className="text-5xl font-black text-white tracking-tighter uppercase leading-none">Marketplace</h3>
                <span className="text-[10px] font-black opacity-20 uppercase tracking-[0.4em]">WEB CPM STORE</span>
             </div>
             <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-10">
                {products.map(prod => (
                  <div key={prod.id} className={`bg-zinc-900/40 rounded-[3rem] border border-white/5 overflow-hidden shadow-2xl flex flex-col group transition-all duration-500 relative ${prod.isSold ? 'grayscale opacity-60 pointer-events-none' : 'hover:border-emerald-500/30'}`}>
                      {prod.isSold && (
                        <div className="absolute inset-0 z-20 flex items-center justify-center">
                           <div className="bg-red-600 text-white font-black uppercase text-xl px-10 py-4 rounded-2xl shadow-2xl rotate-12 border-4 border-white">
                              ESGOTADO
                           </div>
                        </div>
                      )}
                      <div className="h-52 relative overflow-hidden">
                        <img src={prod.image} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-1000 opacity-80" alt={prod.name} />
                        <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/20 to-transparent"></div>
                      </div>
                      <div className="p-10 flex-1 flex flex-col justify-between">
                        <div>
                            <div className="flex items-center justify-between mb-2">
                               <span className="text-[9px] font-black uppercase text-emerald-500/60 tracking-widest bg-emerald-500/10 px-3 py-1 rounded-full">{prod.category}</span>
                            </div>
                            <h4 className="text-xl font-black text-white mb-3 uppercase tracking-tight">{prod.name}</h4>
                            <p className="text-[11px] text-zinc-500 leading-relaxed line-clamp-2">{prod.description}</p>
                        </div>
                        <div className="flex items-center justify-between mt-auto pt-8 border-t border-white/5">
                            <span className="text-3xl font-black text-emerald-500 tracking-tighter">R$ {prod.price.toFixed(2)}</span>
                            {!prod.isSold ? (
                              <button onClick={() => handleGeneratePix(prod)} className="p-5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-[2rem] shadow-xl active:scale-90 transition-all">
                                <ShoppingBag className="w-6 h-6" />
                              </button>
                            ) : (
                              <div className="p-5 bg-zinc-800 text-zinc-500 rounded-[2rem]">
                                <X className="w-6 h-6" />
                              </div>
                            )}
                        </div>
                      </div>
                  </div>
                ))}
                {products.length === 0 && (
                  <div className="col-span-full py-20 text-center text-xs font-black uppercase opacity-20 tracking-widest">Aguardando novos produtos de Kauê Mito.</div>
                )}
             </div>
          </div>
        )}

        {/* INVENTÁRIO */}
        {currentView === 'inventory' && (
          <div className="space-y-10 animate-in slide-in-from-left-10">
             <h3 className="text-5xl font-black text-white tracking-tighter uppercase">Minhas Compras</h3>
             {myOrders.length === 0 ? (
               <div className="bg-zinc-900/40 rounded-[4rem] p-24 text-center border border-white/5 opacity-30 flex flex-col items-center">
                  <Package className="w-20 h-20 mb-8" />
                  <p className="font-black uppercase tracking-[0.5em] text-xs">Suas contas aparecerão aqui após a compra.</p>
               </div>
             ) : (
               <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                 {myOrders.map((ord, idx) => (
                   <div key={idx} className="bg-zinc-900/40 border border-emerald-500/20 rounded-[3rem] p-10 shadow-xl flex flex-col gap-8 animate-in zoom-in-95 duration-700">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-5">
                           <div className="w-14 h-14 bg-emerald-500/10 rounded-[1.8rem] flex items-center justify-center">
                              <CheckCircle className="w-8 h-8 text-emerald-500" />
                           </div>
                           <div>
                             <h4 className="font-black text-white text-lg uppercase leading-tight">{ord.name}</h4>
                             <p className="text-[10px] font-black opacity-30 uppercase tracking-widest mt-1">Acesso Pessoal</p>
                           </div>
                        </div>
                      </div>

                      <div className="bg-zinc-950/80 p-8 rounded-[2rem] border border-white/5 space-y-6">
                         <div className="flex items-center justify-between">
                            <div>
                               <p className="text-[9px] font-black opacity-30 uppercase tracking-widest mb-1">Gmail de Acesso</p>
                               <p className="text-sm font-mono text-white select-all">{ord.accountEmail || '---'}</p>
                            </div>
                            <button onClick={() => { if(ord.accountEmail) { navigator.clipboard.writeText(ord.accountEmail); setSuccessMsg("Gmail Copiado!"); } }} className="p-3 hover:bg-white/10 rounded-xl transition-all"><Copy className="w-5 h-5" /></button>
                         </div>
                         <div className="flex items-center justify-between border-t border-white/5 pt-6">
                            <div>
                               <p className="text-[9px] font-black opacity-30 uppercase tracking-widest mb-1">Senha de Acesso</p>
                               <p className="text-sm font-mono text-white select-all">
                                 {showPass[idx] ? ord.accountPassword : '••••••••••••'}
                               </p>
                            </div>
                            <div className="flex items-center gap-3">
                               <button onClick={() => setShowPass(prev => ({ ...prev, [idx]: !prev[idx] }))} className="p-3 hover:bg-white/10 rounded-xl transition-all">
                                 {showPass[idx] ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                               </button>
                               <button onClick={() => { if(ord.accountPassword) { navigator.clipboard.writeText(ord.accountPassword); setSuccessMsg("Senha Copiada!"); } }} className="p-3 hover:bg-white/10 rounded-xl transition-all"><Copy className="w-5 h-5" /></button>
                            </div>
                         </div>
                      </div>
                      <p className="text-[10px] text-zinc-600 font-black uppercase italic tracking-widest">* Lembre-se: nunca passe sua senha para ninguém.</p>
                   </div>
                 ))}
               </div>
             )}
          </div>
        )}

        {/* CPM TOOLS */}
        {currentView === 'cpm-tool' && (
          <div className="max-w-4xl mx-auto animate-in zoom-in-95 duration-700">
            {!cpmIsLoggedIn ? (
              <div className="bg-zinc-900/40 rounded-[4rem] border border-white/5 p-16 shadow-2xl">
                 <div className="text-center mb-12">
                    <Crown className="w-16 h-16 text-orange-500 mx-auto mb-6" />
                    <h3 className="text-3xl font-black text-white uppercase tracking-tighter">Login no Jogo</h3>
                    <p className="text-[10px] text-zinc-600 font-bold uppercase tracking-[0.3em] mt-3">Sync Car Parking Multiplayer</p>
                 </div>
                 <form onSubmit={handleCpmLogin} className="space-y-6 max-w-sm mx-auto">
                    <input type="email" placeholder="Gmail CPM" autoComplete="off" value={cpmEmail} onChange={e => setCpmEmail(e.target.value)} className="w-full bg-zinc-950 border border-white/5 rounded-[1.5rem] px-8 py-5 text-sm text-white focus:outline-none focus:border-orange-500 shadow-inner" required />
                    <input type="password" placeholder="Senha CPM" autoComplete="off" value={cpmPassword} onChange={e => setCpmPassword(e.target.value)} className="w-full bg-zinc-950 border border-white/5 rounded-[1.5rem] px-8 py-5 text-sm text-white focus:outline-none focus:border-orange-500 shadow-inner" required />
                    <button type="submit" disabled={loading} className="w-full bg-orange-600 hover:bg-orange-500 text-white font-black uppercase tracking-widest py-6 rounded-[1.5rem] shadow-xl text-xs active:scale-95 transition-all">
                      {loading ? <Loader2 className="w-6 h-6 animate-spin mx-auto" /> : 'Sincronizar Conta'}
                    </button>
                 </form>
              </div>
            ) : (
              <div className="bg-zinc-900/40 rounded-[4rem] border border-white/5 p-16 shadow-2xl text-center">
                 <div className="w-20 h-20 bg-orange-500/10 rounded-[2rem] flex items-center justify-center mx-auto mb-8 border border-orange-500/20">
                    <Crown className="w-10 h-10 text-orange-500" />
                 </div>
                 <h3 className="text-4xl font-black text-white tracking-tighter uppercase">{playerData?.Name || 'CONTA ATIVA'}</h3>
                 <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 mt-16">
                    <div className="bg-zinc-950 p-12 rounded-[3rem] border border-white/5">
                       <Wallet className="w-10 h-10 text-emerald-500 mx-auto mb-6" />
                       <div className="text-4xl font-black text-white tracking-tighter">${playerData?.money?.toLocaleString() || 0}</div>
                       <p className="text-[10px] font-black opacity-30 uppercase tracking-widest mt-2">Money</p>
                    </div>
                    <div className="bg-zinc-950 p-12 rounded-[3rem] border border-white/5">
                       <Coins className="w-10 h-10 text-yellow-500 mx-auto mb-6" />
                       <div className="text-4xl font-black text-white tracking-tighter">G {playerData?.coin?.toLocaleString() || 0}</div>
                       <p className="text-[10px] font-black opacity-30 uppercase tracking-widest mt-2">Ouro</p>
                    </div>
                 </div>

                 <div className="mt-16 pt-12 border-t border-white/5">
                   <div className="bg-yellow-500/5 p-10 rounded-[3rem] border border-yellow-500/10 w-full max-w-lg mx-auto">
                      <h4 className="text-yellow-500 font-black uppercase text-lg mb-4">Rank King Ativo?</h4>
                      <p className="text-[11px] opacity-60 mb-8 font-black uppercase tracking-widest">Apenas R$ 2,50 no PIX para vitalício</p>
                      <button onClick={() => {
                        handleGeneratePix({
                          id: 'rank-king-service',
                          name: 'RANK KING ATIVAÇÃO',
                          description: 'Serviço de Rank King.',
                          price: 2.50,
                          category: 'Serviço',
                          image: '',
                          isSpecial: true
                        });
                      }} className="w-full py-6 bg-yellow-600 hover:bg-yellow-500 text-white rounded-[1.5rem] font-black uppercase text-xs tracking-widest shadow-2xl transition-all">
                        Pagar e Ativar Rank
                      </button>
                   </div>
                   <button onClick={() => { setCpmIsLoggedIn(false); setPlayerData(null); }} className="mt-12 text-zinc-600 text-[10px] font-black uppercase hover:text-white transition-all tracking-widest">
                     Desvincular Game
                   </button>
                 </div>
              </div>
            )}
          </div>
        )}

        {/* ADMIN: ESTOQUE INTELIGENTE */}
        {currentView === 'admin-products' && (
          <div className="space-y-12 animate-in fade-in">
            <div className="flex items-center justify-between">
              <h3 className="text-5xl font-black text-white tracking-tighter uppercase">Estoque Inteligente</h3>
              <button onClick={() => setShowAddProductModal(true)} className="px-8 py-5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-[1.8rem] font-black uppercase text-[10px] tracking-widest flex items-center gap-3 transition-all shadow-xl">
                <Plus className="w-5 h-5" /> Adicionar Conta
              </button>
            </div>
            
            <div className="bg-zinc-900/40 border border-white/5 rounded-[3rem] overflow-hidden shadow-2xl">
               <table className="w-full text-left">
                 <thead className="bg-white/5">
                   <tr className="text-[11px] font-black uppercase opacity-30 tracking-[0.2em]">
                     <th className="p-8">Status</th>
                     <th className="p-8">Nome da Conta</th>
                     <th className="p-8">Preço</th>
                     <th className="p-8 text-center">Gestão</th>
                   </tr>
                 </thead>
                 <tbody>
                   {products.map(p => (
                     <tr key={p.id} className={`border-t border-white/5 hover:bg-white/2 transition-all ${p.isSold ? 'opacity-40' : ''}`}>
                       <td className="p-8">
                         {p.isSold ? (
                           <span className="px-3 py-1 bg-red-500/10 text-red-500 rounded-lg text-[9px] font-black uppercase border border-red-500/20">Vendido</span>
                         ) : (
                           <span className="px-3 py-1 bg-emerald-500/10 text-emerald-500 rounded-lg text-[9px] font-black uppercase border border-emerald-500/20">Em Estoque</span>
                         )}
                       </td>
                       <td className="p-8">
                         <div className="font-black text-white text-sm uppercase">{p.name}</div>
                         <div className="text-[10px] opacity-40 font-bold uppercase tracking-widest">{p.accountEmail}</div>
                       </td>
                       <td className="p-8 text-emerald-500 font-black text-sm">R$ {p.price.toFixed(2)}</td>
                       <td className="p-8 text-center">
                         <button onClick={() => setProducts(products.filter(i => i.id !== p.id))} className="p-3 bg-red-500/10 text-red-500 rounded-xl hover:bg-red-500 hover:text-white transition-all">
                           <Trash2 className="w-5 h-5" />
                         </button>
                       </td>
                     </tr>
                   ))}
                 </tbody>
               </table>
            </div>
          </div>
        )}

        {/* ADMIN: VENDAS */}
        {currentView === 'admin-sales' && (
           <div className="space-y-12 animate-in fade-in">
              <h3 className="text-5xl font-black text-white tracking-tighter uppercase">Vendas Reais</h3>
              <div className="bg-zinc-900/40 border border-white/5 rounded-[3rem] overflow-hidden shadow-2xl">
                 <table className="w-full text-left">
                    <thead className="bg-white/5">
                       <tr className="text-[11px] font-black uppercase opacity-30 tracking-[0.2em]">
                         <th className="p-8">Transação ID</th>
                         <th className="p-8">Comprador</th>
                         <th className="p-8">Item</th>
                         <th className="p-8">Valor</th>
                       </tr>
                    </thead>
                    <tbody>
                       {sales.map(s => (
                         <tr key={s.id} className="border-t border-white/5">
                            <td className="p-8 text-[11px] font-mono opacity-50 uppercase tracking-widest">{s.id}</td>
                            <td className="p-8 font-black text-white text-xs">{s.user}</td>
                            <td className="p-8 text-zinc-400 text-xs font-bold uppercase tracking-widest">{s.product}</td>
                            <td className="p-8 text-emerald-500 font-black text-sm">R$ {s.price.toFixed(2)}</td>
                         </tr>
                       ))}
                    </tbody>
                 </table>
              </div>
           </div>
        )}

        {/* ADMIN: USUÁRIOS */}
        {currentView === 'admin-users' && (
          <div className="space-y-12 animate-in fade-in">
             <h3 className="text-5xl font-black text-white tracking-tighter uppercase">Membros HUB</h3>
             <div className="bg-zinc-900/40 border border-white/5 rounded-[3rem] overflow-hidden shadow-2xl">
                 <table className="w-full text-left">
                    <thead className="bg-white/5">
                       <tr className="text-[11px] font-black uppercase opacity-30 tracking-[0.2em]">
                         <th className="p-8">Membro</th>
                         <th className="p-8">Gmail</th>
                         <th className="p-8">Acesso</th>
                         <th className="p-8">Desde</th>
                       </tr>
                    </thead>
                    <tbody>
                       {allUsers.map((u, i) => (
                         <tr key={i} className="border-t border-white/5 hover:bg-white/2 transition-all">
                            <td className="p-8">
                               <div className="flex items-center gap-4">
                                  <div className="w-10 h-10 bg-zinc-800 rounded-full flex items-center justify-center font-black text-xs text-emerald-500">
                                     {u.name.charAt(0)}
                                  </div>
                                  <span className="font-black text-white text-xs uppercase">{u.name}</span>
                               </div>
                            </td>
                            <td className="p-8 text-xs text-zinc-500">{u.email}</td>
                            <td className="p-8 text-[10px] font-mono opacity-40 uppercase tracking-widest">{u.password}</td>
                            <td className="p-8 text-[10px] font-bold opacity-30 uppercase tracking-widest">{u.dateJoined}</td>
                         </tr>
                       ))}
                    </tbody>
                 </table>
              </div>
          </div>
        )}
      </main>

      {/* PIX MODAL */}
      {pixData && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
          <div className="absolute inset-0 bg-black/98 backdrop-blur-3xl" onClick={() => setPixData(null)}></div>
          <div className="bg-[#121214] w-full max-w-xl rounded-[4rem] p-12 md:p-16 border border-emerald-500/20 relative shadow-2xl animate-in zoom-in-95 duration-500">
            <button onClick={() => setPixData(null)} className="absolute top-12 right-12 p-4 hover:bg-white/5 rounded-2xl transition-all">
              <X className="w-8 h-8" />
            </button>
            <div className="text-center mb-10">
               <h4 className="text-2xl font-black text-white tracking-tight uppercase">MERCADO PAGO PIX</h4>
               <p className="text-[10px] font-black text-zinc-500 mt-2 uppercase tracking-[0.4em]">{pixData.product.name}</p>
            </div>
            
            <div className="bg-white p-10 rounded-[3rem] mb-10 flex flex-col items-center justify-center shadow-2xl">
               <img src={`data:image/jpeg;base64,${pixData.qrCodeBase64}`} alt="QR Code" className="w-60 h-60 mb-6" />
               <div className="bg-zinc-100 px-8 py-3 rounded-[1.5rem] text-sm font-black text-zinc-900 uppercase tracking-widest">
                  Valor Total: R$ {pixData.product.price.toFixed(2)}
               </div>
            </div>

            <div className="space-y-5">
              <button onClick={() => { navigator.clipboard.writeText(pixData.qrCode); setSuccessMsg("PIX Copiado!"); }} className="w-full py-6 bg-zinc-900 border border-white/5 rounded-[1.5rem] font-black text-xs uppercase tracking-widest flex items-center justify-center gap-3 hover:bg-zinc-800 transition-all shadow-lg">
                <Copy className="w-5 h-5" /> Copiar Código Pix
              </button>
              
              <button onClick={verifyPaymentStatus} disabled={loading} className="w-full py-7 bg-emerald-600 hover:bg-emerald-500 text-white rounded-[1.8rem] font-black uppercase tracking-widest flex items-center justify-center gap-4 text-xs shadow-2xl transition-all active:scale-95 disabled:opacity-50">
                {loading ? <Loader2 className="w-6 h-6 animate-spin" /> : <RefreshCw className="w-6 h-6" />} Verificar Pagamento Real
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ADMIN: ADD PRODUCT MODAL */}
      {showAddProductModal && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-6">
          <div className="absolute inset-0 bg-black/98 backdrop-blur-3xl" onClick={() => setShowAddProductModal(false)}></div>
          <div className="bg-[#121214] w-full max-w-2xl rounded-[3.5rem] p-10 md:p-14 border border-white/5 relative shadow-2xl animate-in zoom-in-95 duration-500 overflow-y-auto max-h-[90vh]">
             <button onClick={() => setShowAddProductModal(false)} className="absolute top-10 right-10 p-3 hover:bg-white/5 rounded-2xl transition-all">
                <X className="w-7 h-7" />
             </button>
             <div className="mb-10">
                <h4 className="text-3xl font-black text-white tracking-tighter uppercase">Adicionar Conta</h4>
                <p className="text-[10px] font-black opacity-30 uppercase tracking-widest mt-2">Cada cadastro é uma conta única (Estoque inteligente)</p>
             </div>
             
             <form onSubmit={handleAddProduct} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                   <p className="text-[10px] font-black uppercase opacity-20 tracking-widest">Detalhes do Anúncio</p>
                   <input type="text" placeholder="Nome do Produto (Ex: Conta King)" value={newProduct.name || ''} onChange={e => setNewProduct({...newProduct, name: e.target.value})} className="w-full bg-zinc-950 border border-white/5 rounded-2xl px-6 py-4 text-xs text-white focus:outline-none focus:border-emerald-500" required />
                   <textarea placeholder="Descrição (O que tem na conta?)" value={newProduct.description || ''} onChange={e => setNewProduct({...newProduct, description: e.target.value})} className="w-full bg-zinc-950 border border-white/5 rounded-2xl px-6 py-4 text-xs text-white focus:outline-none focus:border-emerald-500 h-24 resize-none" />
                   <div className="flex gap-4">
                      <input type="number" step="0.01" placeholder="Preço (R$)" value={newProduct.price || ''} onChange={e => setNewProduct({...newProduct, price: e.target.value})} className="w-1/2 bg-zinc-950 border border-white/5 rounded-2xl px-6 py-4 text-xs text-white focus:outline-none focus:border-emerald-500" required />
                      <select value={newProduct.category} onChange={e => setNewProduct({...newProduct, category: e.target.value})} className="w-1/2 bg-zinc-950 border border-white/5 rounded-2xl px-6 py-4 text-xs text-white focus:outline-none focus:border-emerald-500">
                         <option value="Contas">Contas</option>
                         <option value="Especiais">Especiais</option>
                      </select>
                   </div>
                   <input type="text" placeholder="URL da Imagem" value={newProduct.image || ''} onChange={e => setNewProduct({...newProduct, image: e.target.value})} className="w-full bg-zinc-950 border border-white/5 rounded-2xl px-6 py-4 text-xs text-white focus:outline-none focus:border-emerald-500" />
                </div>
                
                <div className="space-y-4">
                   <p className="text-[10px] font-black uppercase opacity-20 tracking-widest">Dados Privados da Conta</p>
                   <div className="bg-emerald-500/5 border border-emerald-500/10 p-6 rounded-3xl space-y-4">
                      <input type="email" placeholder="Gmail da Conta" value={newProduct.accountEmail || ''} onChange={e => setNewProduct({...newProduct, accountEmail: e.target.value})} className="w-full bg-zinc-950 border border-white/5 rounded-2xl px-6 py-4 text-xs text-white focus:outline-none focus:border-emerald-500" required />
                      <input type="text" placeholder="Senha da Conta" value={newProduct.accountPassword || ''} onChange={e => setNewProduct({...newProduct, accountPassword: e.target.value})} className="w-full bg-zinc-950 border border-white/5 rounded-2xl px-6 py-4 text-xs text-white focus:outline-none focus:border-emerald-500" required />
                   </div>
                   <button type="submit" className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-black uppercase py-6 rounded-2xl shadow-xl text-xs transition-all mt-6 active:scale-95">
                      Confirmar Cadastro
                   </button>
                </div>
             </form>
          </div>
        </div>
      )}

      {/* LOADER GLOBAL */}
      {loading && (
        <div className="fixed inset-0 z-[200] bg-black/95 backdrop-blur-3xl flex flex-col items-center justify-center">
          <div className="w-20 h-20 rounded-full border-[6px] border-emerald-500/10 border-t-emerald-500 animate-spin"></div>
          <p className="text-emerald-500 font-black uppercase tracking-[1em] text-[11px] mt-12 animate-pulse">Aguarde...</p>
        </div>
      )}
    </div>
  );
};

export default App;
