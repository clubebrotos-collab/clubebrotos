
import React, { useState, useEffect } from 'react';
import { supabase } from './lib/supabaseClient';
import { 
    BrandLogo, MenuIcon, CloseIcon, UsersIcon, ChartBarIcon, LogoutIcon, 
    AcademicCapIcon, ShoppingCartIcon, PackageIcon, TruckIcon, TrendingUpIcon, 
    BanknotesIcon, CalendarIcon, QrCodeIcon, CreditCardIcon, DocumentDuplicateIcon, 
    CheckCircleIcon, PhotoIcon, DownloadIcon, ClipboardCopyIcon, UserPlusIcon, 
    CurrencyDollarIcon, TagIcon, CalculatorIcon, PlayCircleIcon, SparklesIcon, 
    WhatsAppIcon, LocationIcon, SearchIcon, PlusIcon, MinusIcon, EyeIcon, 
    FilterIcon, LockClosedIcon, BriefcaseIcon
} from './components/Icons';
import { Consultant, ConsultantStats, Sale, Notification, PrivateCustomer, PrivateSale } from './types';

// --- Interfaces para os dados do DB ---

interface Material {
    id: number;
    title: string;
    category: string;
    type: string;
    url?: string;
}

interface Lesson {
    id: number;
    title: string;
    category: string;
    duration: string;
    thumbnail_class: string;
}

interface Order {
    id: string;
    consultant_id: string;
    items_desc: string;
    quantity: number;
    total_amount: string;
    status: string;
    created_at: string;
}

interface FinancialInfo {
    pix_key: string;
    bank_name: string;
    account_number: string;
    agency: string;
}

// --- Helper Functions ---
const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
        style: 'currency',
        currency: 'BRL',
    }).format(value);
};

// --- Components ---

const OrderDetailsModal = ({ order, onClose }: { order: Order, onClose: () => void }) => {
    if (!order) return null;
    const qty = order.quantity || 1;
    const totalValue = parseFloat(order.total_amount.replace('R$', '').replace('.', '').replace(',', '.').trim() || "0");
    const unitPrice = 210.00;
    const subtotal = qty * unitPrice;
    const shipping = totalValue - subtotal > 0 ? totalValue - subtotal : 0; 
    const dateFormatted = new Date(order.created_at).toLocaleDateString('pt-BR');

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 animate-fade-in">
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity" onClick={onClose}></div>
            <div className="bg-white rounded-[2rem] w-full max-w-3xl relative z-10 overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
                <div className="bg-gray-50 px-8 py-6 border-b border-gray-100 flex justify-between items-center">
                    <div>
                        <div className="flex items-center gap-3">
                            <h3 className="text-2xl font-serif font-bold text-brand-green-dark">Pedido #{order.id}</h3>
                            <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest border ${
                                order.status === 'Entregue' ? 'bg-green-100 text-green-700 border-green-200' :
                                order.status === 'Em trânsito' ? 'bg-blue-100 text-blue-700 border-blue-200' :
                                'bg-gray-100 text-gray-700 border-gray-200'
                            }`}>
                                {order.status}
                            </span>
                        </div>
                        <p className="text-gray-500 text-sm font-medium mt-1">Realizado em {dateFormatted}</p>
                    </div>
                    <button onClick={onClose} className="h-10 w-10 bg-white rounded-full border border-gray-200 flex items-center justify-center text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors">
                        <CloseIcon className="h-5 w-5" />
                    </button>
                </div>
                <div className="p-8 overflow-y-auto custom-scrollbar">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
                        <div className="md:col-span-2 space-y-6">
                            <h4 className="text-sm font-extrabold text-gray-400 uppercase tracking-widest mb-4">Itens do Pedido</h4>
                            <div className="flex gap-4 p-4 rounded-2xl border border-gray-100 bg-gray-50/50 hover:bg-white hover:shadow-md transition-all">
                                <div className="h-20 w-20 bg-white rounded-xl p-2 border border-gray-100 shrink-0">
                                    <img src="https://i.imgur.com/yNKoBxr.png" alt="Product" className="w-full h-full object-contain" />
                                </div>
                                <div className="flex-1">
                                    <h5 className="font-bold text-gray-800">Caixa Pomada de Copaíba</h5>
                                    <p className="text-xs text-gray-500 mb-2">{order.items_desc}</p>
                                    <div className="flex justify-between items-center">
                                        <span className="text-sm font-medium text-gray-600">Qtd: {qty}</span>
                                        <span className="font-bold text-brand-green-dark">{formatCurrency(subtotal)}</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="space-y-6">
                            <h4 className="text-sm font-extrabold text-gray-400 uppercase tracking-widest mb-4">Entrega</h4>
                            <div className="bg-gray-50 p-4 rounded-2xl border border-gray-100">
                                <div className="flex items-start gap-3 mb-4">
                                    <LocationIcon />
                                    <div>
                                        <p className="text-sm font-bold text-gray-800">Endereço de Entrega</p>
                                        <p className="text-xs text-gray-500 mt-1 leading-relaxed">
                                            Rua das Flores, 123<br />Jardim Botânico<br />São Paulo - SP<br />CEP: 01234-567
                                        </p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3 pt-4 border-t border-gray-200">
                                    <TruckIcon className="h-4 w-4 text-brand-green-mid" />
                                    <p className="text-xs font-medium text-brand-green-dark">Sedex Express</p>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="bg-gray-50 rounded-2xl p-6 border border-gray-100">
                         <div className="space-y-3">
                            <div className="flex justify-between text-sm text-gray-500">
                                <span>Subtotal</span>
                                <span>{formatCurrency(subtotal)}</span>
                            </div>
                            <div className="flex justify-between text-sm text-gray-500">
                                <span>Frete</span>
                                <span>{shipping <= 1 ? 'Grátis' : formatCurrency(shipping)}</span>
                            </div>
                            <div className="h-px bg-gray-200 my-2"></div>
                            <div className="flex justify-between items-center text-xl font-bold text-brand-green-dark">
                                <span>Total</span>
                                <span>{order.total_amount}</span>
                            </div>
                         </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

const EarningsSimulator = () => {
    const [dailyGoal, setDailyGoal] = useState(4);
    const profitPerUnit = 17.50;
    const workingDays = 30;
    const calculateMonthly = (daily: number) => daily * profitPerUnit * workingDays;

    return (
        <div className="bg-[#2E5C31] rounded-[2rem] p-8 shadow-xl border border-[#374151] animate-slide-up mt-8 text-white">
            <div className="flex items-start gap-4 mb-8">
                <div className="bg-white/10 p-3 rounded-xl text-[#4ADE80]"><CurrencyDollarIcon className="h-8 w-8" /></div>
                <div>
                    <h3 className="text-2xl font-serif font-bold text-white">Simulador de Ganhos</h3>
                    <p className="text-gray-300 mt-1 max-w-2xl">Visualize o potencial do seu esforço. <span className="text-xs block mt-1 opacity-70">*Considerando 30 dias e lucro de R$ 17,50 por unidade.</span></p>
                </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
                {[2, 5, 10].map((units) => (
                    <div key={units} className="bg-[#1F2937] rounded-2xl p-6 border border-[#374151] hover:border-[#4ADE80]/30 transition-colors">
                        <p className="text-[10px] font-extrabold uppercase tracking-widest text-gray-400 mb-2">Meta Diária</p>
                        <p className="text-gray-300 font-medium mb-4">Vender <strong className="text-[#4ADE80]">{units}</strong> pomadas</p>
                        <hr className="border-gray-700 mb-4" />
                        <p className="text-[10px] font-extrabold uppercase tracking-widest text-gray-400 mb-1">Ganho Mensal Estimado</p>
                        <p className="text-2xl font-bold text-white">{formatCurrency(calculateMonthly(units))}</p>
                    </div>
                ))}
            </div>
            <div className="bg-[#1F2937] rounded-2xl p-8 border border-[#374151]">
                <div className="text-center mb-8">
                    <h4 className="text-lg font-bold text-white mb-6">Quanto você quer ganhar este mês?</h4>
                    <div className="flex items-center justify-center gap-4 flex-wrap">
                         <span className="text-5xl md:text-6xl font-bold text-[#4ADE80] tracking-tight">{formatCurrency(calculateMonthly(dailyGoal))}</span>
                        <div className="px-4 py-2 bg-[#374151] rounded-lg shadow-sm border border-gray-600">
                             <span className="text-sm font-bold text-white">~{dailyGoal} un/dia</span>
                        </div>
                    </div>
                </div>
                <div className="max-w-3xl mx-auto px-4">
                    <input type="range" min="1" max="20" step="1" value={dailyGoal} onChange={(e) => setDailyGoal(parseInt(e.target.value))} className="w-full h-3 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-[#4ADE80] hover:accent-brand-green-mid transition-all" />
                    <div className="flex justify-between mt-3 text-xs font-bold text-gray-400 uppercase tracking-widest"><span>R$ 500</span><span>R$ 3.000</span><span>R$ 10.000+</span></div>
                </div>
            </div>
        </div>
    );
};

const BusinessModelSection = () => {
    const [mode, setMode] = useState<'sales' | 'team'>('sales');
    return (
        <div className="flex flex-col gap-6">
            <div className="bg-[#2E5C31] text-white p-8 md:p-12 rounded-[2rem] flex flex-col lg:flex-row gap-12 items-center shadow-2xl overflow-hidden relative transition-all duration-500">
                <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-green-900/20 blur-[100px] rounded-full pointer-events-none -translate-y-1/2 translate-x-1/2"></div>
                <div className="flex-1 space-y-8 relative z-10 w-full">
                    <span className="inline-block px-4 py-1.5 rounded-full bg-[#1F2937] text-[#4ADE80] text-xs font-extrabold tracking-widest uppercase border border-[#374151]">Modelo de Negócio</span>
                    <h2 className="text-4xl md:text-5xl font-serif font-bold leading-[1.1]">Faça seu negócio <br /><span className="text-[#4ADE80]">do seu jeito</span></h2>
                    <p className="text-gray-400 text-lg leading-relaxed max-w-lg">Liberdade total. Escolha entre lucro rápido com vendas diretas ou construa um legado duradouro formando sua própria equipe.</p>
                    <div className="flex flex-col sm:flex-row gap-4 pt-4">
                        <button onClick={() => setMode('sales')} className={`flex items-center justify-center sm:justify-start gap-4 px-8 py-5 rounded-2xl font-bold transition-all duration-300 w-full sm:w-auto group ${mode === 'sales' ? 'bg-white text-black shadow-[0_0_20px_rgba(255,255,255,0.3)] scale-105' : 'bg-[#1F2937] text-white hover:bg-[#374151] border border-[#374151]'}`}>
                            <ShoppingCartIcon className={`h-6 w-6 ${mode === 'sales' ? 'text-black' : 'text-[#4ADE80]'}`} />
                            <div className="text-left leading-tight"><span className="block text-sm opacity-80 uppercase tracking-wider text-[10px]">Foco em</span><span className="text-lg">Venda Direta</span></div>
                        </button>
                        <button onClick={() => setMode('team')} className={`flex items-center justify-center sm:justify-start gap-4 px-8 py-5 rounded-2xl font-bold transition-all duration-300 w-full sm:w-auto group ${mode === 'team' ? 'bg-white text-black shadow-[0_0_20px_rgba(255,255,255,0.3)] scale-105' : 'bg-[#1F2937] text-white hover:bg-[#374151] border border-[#374151]'}`}>
                            <UsersIcon className={`h-6 w-6 ${mode === 'team' ? 'text-black' : 'text-[#4ADE80]'}`} />
                            <div className="text-left leading-tight"><span className="block text-sm opacity-80 uppercase tracking-wider text-[10px]">Foco em</span><span className="text-lg">Construção de Time</span></div>
                        </button>
                    </div>
                </div>
                <div className="flex-1 w-full max-w-md relative z-10">
                    <div className="bg-[#0F1115] p-8 rounded-[2rem] border border-[#1F2937] shadow-xl relative overflow-hidden h-full min-h-[420px] flex flex-col">
                        <div className="flex bg-[#050608] p-1.5 rounded-xl mb-10 border border-[#1F2937]">
                            <button onClick={() => setMode('sales')} className={`flex-1 py-3 rounded-lg text-sm font-bold transition-all duration-300 ${mode === 'sales' ? 'bg-white text-black shadow-md' : 'text-gray-500 hover:text-gray-300'}`}>Revenda</button>
                            <button onClick={() => setMode('team')} className={`flex-1 py-3 rounded-lg text-sm font-bold transition-all duration-300 ${mode === 'team' ? 'bg-white text-black shadow-md' : 'text-gray-500 hover:text-gray-300'}`}>Liderança</button>
                        </div>
                        <div className="flex-1">
                            {mode === 'sales' ? (
                                <div className="space-y-8 animate-fade-in">
                                    <div className="flex gap-5 group"><div className="bg-[#112918] p-4 rounded-2xl h-fit text-[#4ADE80] border border-[#1a3f24] group-hover:bg-[#1a3f24] transition-colors"><TagIcon className="h-7 w-7" /></div><div><h3 className="text-xl font-bold text-white mb-2">Lucro de 100%</h3><p className="text-gray-400 leading-relaxed font-medium">Margem excepcional. Compre por R$ 17,50 e revenda por R$ 35,00.</p></div></div>
                                    <div className="flex gap-5 group"><div className="bg-[#112918] p-4 rounded-2xl h-fit text-[#4ADE80] border border-[#1a3f24] group-hover:bg-[#1a3f24] transition-colors"><TruckIcon className="h-7 w-7" /></div><div><h3 className="text-xl font-bold text-white mb-2">Pronta Entrega</h3><p className="text-gray-400 leading-relaxed font-medium">Receba produtos em casa e atenda seus clientes com agilidade.</p></div></div>
                                </div>
                            ) : (
                                <div className="space-y-8 animate-fade-in">
                                    <div className="flex gap-5 group"><div className="bg-[#132238] p-4 rounded-2xl h-fit text-[#60A5FA] border border-[#1c304d] group-hover:bg-[#1c304d] transition-colors"><TrendingUpIcon className="h-7 w-7" /></div><div><h3 className="text-xl font-bold text-white mb-2">Bônus Recorrente</h3><p className="text-gray-400 leading-relaxed font-medium">Receba comissões automáticas sobre todas as vendas da sua rede.</p></div></div>
                                    <div className="flex gap-5 group"><div className="bg-[#132238] p-4 rounded-2xl h-fit text-[#60A5FA] border border-[#1c304d] group-hover:bg-[#1c304d] transition-colors"><AcademicCapIcon className="h-7 w-7" /></div><div><h3 className="text-xl font-bold text-white mb-2">Carreira Executiva</h3><p className="text-gray-400 leading-relaxed font-medium">Acesso a mentorias exclusivas e plano de carreira.</p></div></div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
            {mode === 'sales' && <EarningsSimulator />}
        </div>
    );
};

const LoginScreen = ({ onLogin, onRegisterClick }: { onLogin: (user: Consultant) => void, onRegisterClick: () => void }) => {
    const [id, setId] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        try {
            const { data: consultant, error: consultantError } = await supabase
                .from('consultants')
                .select('*')
                .eq('id', id)
                .single();
            if (consultantError || !consultant) throw new Error('ID de consultor não encontrado.');

            const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
                email: consultant.email,
                password: password,
            });
            if (authError) throw new Error('Senha incorreta.');

            onLogin(consultant as Consultant);
        } catch (err: any) {
            setError(err.message || 'Erro ao acessar o sistema.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4 font-sans">
            <div className="bg-white rounded-2xl shadow-2xl p-8 md:p-10 max-w-md w-full border-t-4 border-brand-green-dark relative z-10 animate-fade-in">
                <div className="flex flex-col items-center mb-8">
                    <BrandLogo className="h-16 w-auto mb-6 drop-shadow-sm" />
                    <h2 className="text-3xl font-serif font-extrabold text-brand-green-dark tracking-tight">Clube Brotos <span className="text-brand-green-mid">🌱</span></h2>
                    <p className="text-gray-600 mt-2 text-base font-semibold">Área restrita para consultores.</p>
                </div>
                <form onSubmit={handleLogin} className="space-y-6">
                    <div>
                        <label className="block text-xs font-bold text-gray-600 uppercase tracking-widest mb-2">ID de Consultor</label>
                        <input type="text" placeholder="Ex: 000000" className="block w-full rounded-lg border-2 border-gray-200 bg-gray-50 text-gray-900 p-3.5 font-bold focus:ring-2 focus:ring-brand-green-mid focus:border-brand-green-mid outline-none transition-all placeholder-gray-400" value={id} onChange={(e) => setId(e.target.value)} required />
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-gray-600 uppercase tracking-widest mb-2">Sua Senha</label>
                        <input type="password" placeholder="••••••••" className="block w-full rounded-lg border-2 border-gray-200 bg-gray-50 text-gray-900 p-3.5 font-bold focus:ring-2 focus:ring-brand-green-mid focus:border-brand-green-mid outline-none transition-all placeholder-gray-400" value={password} onChange={(e) => setPassword(e.target.value)} required />
                    </div>
                    {error && <p className="text-red-500 text-sm font-bold text-center bg-red-50 p-2 rounded">{error}</p>}
                    <button type="submit" disabled={loading} className="w-full bg-brand-green-dark hover:bg-brand-green-mid text-white font-bold py-4 rounded-lg shadow-lg hover:shadow-xl transform hover:-translate-y-1 transition-all duration-200 uppercase tracking-wide text-sm">{loading ? 'Entrando...' : 'Entrar no Sistema'}</button>
                </form>
                <div className="mt-8 text-center"><span className="text-gray-400 text-sm font-medium">ou</span></div>
                <div className="mt-6"><button onClick={onRegisterClick} className="w-full bg-transparent border-2 border-brand-green-dark text-brand-green-dark font-bold py-3.5 rounded-lg hover:bg-brand-green-dark hover:text-white transition-all duration-200 uppercase tracking-wide text-sm">Quero ser um Consultor</button></div>
            </div>
        </div>
    );
};

const ConsultantRegister = ({ onBack, onRegisterSuccess }: { onBack: () => void, onRegisterSuccess: () => void }) => {
    const [formData, setFormData] = useState({ name: '', email: '', whatsapp: '', cpf: '', password: '', confirmPassword: '', parentId: '' });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        const params = new URLSearchParams(window.location.search);
        const ref = params.get('ref');
        if (ref) setFormData(prev => ({ ...prev, parentId: ref }));
    }, []);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleRegister = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        if (formData.password !== formData.confirmPassword) {
            setError('As senhas não coincidem.');
            setLoading(false);
            return;
        }

        try {
            const { data: authData, error: authError } = await supabase.auth.signUp({
                email: formData.email,
                password: formData.password,
            });
            if (authError) throw authError;

            if (authData.user) {
                const newId = Math.floor(100000 + Math.random() * 900000).toString();
                const { error: dbError } = await supabase.from('consultants').insert([{
                    id: newId,
                    auth_id: authData.user.id,
                    name: formData.name,
                    email: formData.email,
                    whatsapp: formData.whatsapp,
                    document_id: formData.cpf,
                    role: 'consultant',
                    parent_id: formData.parentId || null
                }]);
                if (dbError) throw dbError;
                onRegisterSuccess();
            }
        } catch (err: any) {
            setError(err.message || 'Erro no cadastro.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4 font-sans my-8">
            <div className="bg-white rounded-2xl shadow-2xl p-8 md:p-10 max-w-lg w-full relative z-10 animate-slide-up">
                <button onClick={onBack} className="absolute top-6 right-6 text-gray-400 hover:text-brand-green-dark transition-colors"><CloseIcon /></button>
                <div className="mb-6"><h2 className="text-2xl font-serif font-bold text-brand-green-dark">Cadastro de Consultor</h2><p className="text-gray-500 text-sm">Preencha seus dados para iniciar sua jornada.</p></div>
                <form onSubmit={handleRegister} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div><label className="text-xs font-bold text-gray-500 uppercase">Nome Completo</label><input type="text" name="name" value={formData.name} onChange={handleChange} className="w-full p-3 border rounded-lg bg-gray-50 font-medium text-sm" required /></div>
                        <div><label className="text-xs font-bold text-gray-500 uppercase">CPF</label><input type="text" name="cpf" value={formData.cpf} onChange={handleChange} className="w-full p-3 border rounded-lg bg-gray-50 font-medium text-sm" required /></div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div><label className="text-xs font-bold text-gray-500 uppercase">Email</label><input type="email" name="email" value={formData.email} onChange={handleChange} className="w-full p-3 border rounded-lg bg-gray-50 font-medium text-sm" required /></div>
                        <div><label className="text-xs font-bold text-gray-500 uppercase">WhatsApp</label><input type="text" name="whatsapp" value={formData.whatsapp} onChange={handleChange} className="w-full p-3 border rounded-lg bg-gray-50 font-medium text-sm" required /></div>
                    </div>
                    <div><label className="text-xs font-bold text-gray-500 uppercase">ID do Patrocinador (Opcional)</label><input type="text" name="parentId" value={formData.parentId} onChange={handleChange} className="w-full p-3 border rounded-lg bg-gray-50 font-medium text-sm" placeholder="Quem te indicou?" /></div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div><label className="text-xs font-bold text-gray-500 uppercase">Senha</label><input type="password" name="password" value={formData.password} onChange={handleChange} className="w-full p-3 border rounded-lg bg-gray-50 font-medium text-sm" required /></div>
                        <div><label className="text-xs font-bold text-gray-500 uppercase">Confirmar Senha</label><input type="password" name="confirmPassword" value={formData.confirmPassword} onChange={handleChange} className="w-full p-3 border rounded-lg bg-gray-50 font-medium text-sm" required /></div>
                    </div>
                    {error && <p className="text-red-500 text-xs font-bold bg-red-50 p-2 rounded">{error}</p>}
                    <button type="submit" disabled={loading} className="w-full bg-brand-green-dark hover:bg-brand-green-mid text-white font-bold py-3.5 rounded-lg shadow-lg uppercase text-xs tracking-wider transition-all">{loading ? 'Cadastrando...' : 'Finalizar Cadastro'}</button>
                </form>
            </div>
        </div>
    );
};

const Dashboard = ({ user, onLogout }: { user: Consultant; onLogout: () => void }) => {
    const [activeTab, setActiveTab] = useState<'dashboard' | 'finance' | 'orders' | 'team' | 'materials' | 'university'>('dashboard');
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [materials, setMaterials] = useState<Material[]>([]);
    const [lessons, setLessons] = useState<Lesson[]>([]);
    const [orders, setOrders] = useState<Order[]>([]);
    const [team, setTeam] = useState<Consultant[]>([]);
    const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
    const [financialInfo, setFinancialInfo] = useState<FinancialInfo>({
        pix_key: '', bank_name: '', account_number: '', agency: ''
    });
    const [savingFinance, setSavingFinance] = useState(false);

    useEffect(() => {
        fetchData();
    }, [user.id]);

    const fetchData = async () => {
        // Buscar Materiais
        const { data: materialsData } = await supabase.from('materials').select('*');
        if (materialsData) setMaterials(materialsData);

        // Buscar Aulas
        const { data: lessonsData } = await supabase.from('lessons').select('*');
        if (lessonsData) setLessons(lessonsData);

        // Buscar Pedidos do Usuário
        const { data: ordersData } = await supabase.from('orders').select('*').eq('consultant_id', user.id);
        if (ordersData) setOrders(ordersData);

        // Buscar Equipe (Downline)
        const { data: teamData } = await supabase.from('consultants').select('*').eq('parent_id', user.id);
        if (teamData) setTeam(teamData);

        // Buscar Dados Financeiros
        const { data: financeData } = await supabase.from('financial_info').select('*').eq('consultant_id', user.id).single();
        if (financeData) setFinancialInfo(financeData);
    };

    const handleSaveFinance = async (e: React.FormEvent) => {
        e.preventDefault();
        setSavingFinance(true);
        try {
            const { error } = await supabase.from('financial_info').upsert({
                consultant_id: user.id,
                ...financialInfo
            });
            if (error) throw error;
            alert('Dados financeiros atualizados com sucesso!');
        } catch (error) {
            console.error(error);
            alert('Erro ao salvar dados.');
        } finally {
            setSavingFinance(false);
        }
    };

    const copyReferralLink = () => {
        const link = `${window.location.origin}?ref=${user.id}`;
        navigator.clipboard.writeText(link);
        alert('Link de indicação copiado!');
    };

    const NavItem = ({ id, label, icon: Icon }: any) => (
        <button 
            onClick={() => { setActiveTab(id); setIsMobileMenuOpen(false); }}
            className={`flex items-center gap-3 px-4 py-3 rounded-xl w-full transition-all duration-200 ${activeTab === id ? 'bg-brand-green-dark text-white shadow-lg shadow-brand-green-dark/20 font-bold' : 'text-gray-500 hover:bg-gray-100 hover:text-gray-900 font-medium'}`}
        >
            <Icon className={`h-5 w-5 ${activeTab === id ? 'text-brand-green-mid' : ''}`} />
            <span>{label}</span>
        </button>
    );

    return (
        <div className="flex min-h-screen bg-gray-50">
             {/* Mobile Overlay */}
             {isMobileMenuOpen && <div className="fixed inset-0 bg-black/50 z-40 md:hidden" onClick={() => setIsMobileMenuOpen(false)} />}
             
             {/* Sidebar */}
            <aside className={`fixed md:sticky top-0 left-0 h-screen w-72 bg-white border-r border-gray-100 z-50 transform transition-transform duration-300 ease-in-out ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'} flex flex-col`}>
                <div className="p-8 flex items-center gap-3">
                    <BrandLogo className="h-8 w-auto" />
                    <div>
                        <h1 className="font-serif font-bold text-lg text-brand-green-dark leading-none">Clube Brotos</h1>
                        <span className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Consultor</span>
                    </div>
                </div>
                <div className="px-6 pb-6 border-b border-gray-50">
                    <div className="bg-gray-50 p-4 rounded-2xl flex items-center gap-3">
                        <div className="h-10 w-10 bg-brand-green-light rounded-full flex items-center justify-center text-brand-green-dark font-bold text-sm">
                            {user.name.charAt(0)}
                        </div>
                        <div className="overflow-hidden">
                            <p className="text-sm font-bold text-gray-900 truncate">{user.name}</p>
                            <p className="text-xs text-gray-500 font-mono">ID: {user.id}</p>
                        </div>
                    </div>
                </div>
                <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto custom-scrollbar">
                    <NavItem id="dashboard" label="Visão Geral" icon={ChartBarIcon} />
                    <NavItem id="orders" label="Meus Pedidos" icon={PackageIcon} />
                    <NavItem id="team" label="Minha Equipe" icon={UsersIcon} />
                    <NavItem id="finance" label="Financeiro" icon={BanknotesIcon} />
                    <div className="pt-4 pb-2"><p className="px-4 text-[10px] font-extrabold text-gray-400 uppercase tracking-widest">Educação & Ferramentas</p></div>
                    <NavItem id="materials" label="Materiais de Apoio" icon={DownloadIcon} />
                    <NavItem id="university" label="UniBrotos" icon={AcademicCapIcon} />
                </nav>
                <div className="p-4 border-t border-gray-100">
                    <button onClick={onLogout} className="flex items-center gap-3 px-4 py-3 rounded-xl w-full text-red-500 hover:bg-red-50 font-bold transition-all"><LogoutIcon /><span>Sair do Sistema</span></button>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 overflow-x-hidden">
                <header className="bg-white border-b border-gray-100 sticky top-0 z-30 px-6 py-4 flex justify-between items-center md:hidden">
                    <BrandLogo className="h-8 w-auto" />
                    <button onClick={() => setIsMobileMenuOpen(true)} className="text-brand-green-dark"><MenuIcon /></button>
                </header>

                <div className="p-6 md:p-12 max-w-7xl mx-auto space-y-8 animate-fade-in">
                    
                    {/* DASHBOARD TAB */}
                    {activeTab === 'dashboard' && (
                        <>
                            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                                <div>
                                    <h2 className="text-3xl font-serif font-bold text-gray-900">Olá, {user.name.split(' ')[0]}! 👋</h2>
                                    <p className="text-gray-500 mt-1">Aqui está o resumo do seu negócio hoje.</p>
                                </div>
                                <button onClick={copyReferralLink} className="flex items-center gap-2 bg-brand-green-light text-brand-green-dark px-4 py-2 rounded-lg font-bold text-sm hover:bg-brand-green-mid hover:text-white transition-colors">
                                    <ClipboardCopyIcon className="h-4 w-4" /> Copiar Link de Indicação
                                </button>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                                {[
                                    { label: 'Vendas Totais', value: 'R$ 0,00', icon: CurrencyDollarIcon, color: 'text-green-600', bg: 'bg-green-50' },
                                    { label: 'Lucro Estimado', value: 'R$ 0,00', icon: TrendingUpIcon, color: 'text-blue-600', bg: 'bg-blue-50' },
                                    { label: 'Equipe Ativa', value: team.length.toString(), icon: UsersIcon, color: 'text-purple-600', bg: 'bg-purple-50' },
                                    { label: 'Pedidos Mês', value: orders.length.toString(), icon: PackageIcon, color: 'text-orange-600', bg: 'bg-orange-50' },
                                ].map((stat, i) => (
                                    <div key={i} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
                                        <div className="flex justify-between items-start mb-4">
                                            <div className={`${stat.bg} ${stat.color} p-3 rounded-xl`}><stat.icon className="h-6 w-6" /></div>
                                        </div>
                                        <p className="text-gray-500 text-xs font-bold uppercase tracking-widest">{stat.label}</p>
                                        <p className="text-2xl font-bold text-gray-900 mt-1">{stat.value}</p>
                                    </div>
                                ))}
                            </div>
                            
                            <BusinessModelSection />
                        </>
                    )}

                    {/* FINANCE TAB */}
                    {activeTab === 'finance' && (
                        <div className="space-y-6">
                            <h2 className="text-3xl font-serif font-bold text-gray-900">Dados Financeiros</h2>
                            <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 max-w-2xl">
                                <form onSubmit={handleSaveFinance} className="space-y-6">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div><label className="block text-xs font-bold text-gray-500 uppercase mb-2">Chave PIX</label><input type="text" value={financialInfo.pix_key} onChange={e => setFinancialInfo({...financialInfo, pix_key: e.target.value})} className="w-full p-3 border rounded-lg" placeholder="CPF, Email ou Aleatória" /></div>
                                        <div><label className="block text-xs font-bold text-gray-500 uppercase mb-2">Banco</label><input type="text" value={financialInfo.bank_name} onChange={e => setFinancialInfo({...financialInfo, bank_name: e.target.value})} className="w-full p-3 border rounded-lg" placeholder="Nome do Banco" /></div>
                                        <div><label className="block text-xs font-bold text-gray-500 uppercase mb-2">Agência</label><input type="text" value={financialInfo.agency} onChange={e => setFinancialInfo({...financialInfo, agency: e.target.value})} className="w-full p-3 border rounded-lg" /></div>
                                        <div><label className="block text-xs font-bold text-gray-500 uppercase mb-2">Conta</label><input type="text" value={financialInfo.account_number} onChange={e => setFinancialInfo({...financialInfo, account_number: e.target.value})} className="w-full p-3 border rounded-lg" /></div>
                                    </div>
                                    <button type="submit" disabled={savingFinance} className="bg-brand-green-dark text-white px-6 py-3 rounded-xl font-bold hover:bg-brand-green-mid transition-colors">
                                        {savingFinance ? 'Salvando...' : 'Salvar Dados Bancários'}
                                    </button>
                                </form>
                            </div>
                        </div>
                    )}

                    {/* ORDERS TAB */}
                    {activeTab === 'orders' && (
                        <div className="space-y-6">
                            <h2 className="text-3xl font-serif font-bold text-gray-900">Meus Pedidos</h2>
                            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                                {orders.length === 0 ? (
                                    <div className="p-12 text-center text-gray-400">Você ainda não realizou nenhum pedido.</div>
                                ) : (
                                    <table className="w-full text-left">
                                        <thead className="bg-gray-50 border-b border-gray-100">
                                            <tr>
                                                <th className="p-4 text-xs font-extrabold text-gray-500 uppercase">ID</th>
                                                <th className="p-4 text-xs font-extrabold text-gray-500 uppercase">Data</th>
                                                <th className="p-4 text-xs font-extrabold text-gray-500 uppercase">Valor</th>
                                                <th className="p-4 text-xs font-extrabold text-gray-500 uppercase">Status</th>
                                                <th className="p-4 text-xs font-extrabold text-gray-500 uppercase">Ações</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-100">
                                            {orders.map(order => (
                                                <tr key={order.id} className="hover:bg-gray-50/50">
                                                    <td className="p-4 font-mono text-sm font-bold text-brand-green-dark">#{order.id}</td>
                                                    <td className="p-4 text-sm text-gray-600">{new Date(order.created_at).toLocaleDateString()}</td>
                                                    <td className="p-4 text-sm font-bold text-gray-900">{order.total_amount}</td>
                                                    <td className="p-4"><span className="px-2 py-1 rounded-full text-xs font-bold bg-blue-100 text-blue-700">{order.status}</span></td>
                                                    <td className="p-4"><button onClick={() => setSelectedOrder(order)} className="text-brand-green-mid hover:text-brand-green-dark font-bold text-sm">Ver Detalhes</button></td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                )}
                            </div>
                        </div>
                    )}

                    {/* TEAM TAB */}
                    {activeTab === 'team' && (
                        <div className="space-y-6">
                            <h2 className="text-3xl font-serif font-bold text-gray-900">Minha Equipe</h2>
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {team.length === 0 ? (
                                    <div className="col-span-full p-12 text-center bg-white rounded-2xl border border-dashed border-gray-300">
                                        <UsersIcon className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                                        <p className="text-gray-500 font-medium">Você ainda não tem consultores indicados.</p>
                                        <button onClick={copyReferralLink} className="mt-4 text-brand-green-dark font-bold hover:underline">Comece a indicar agora</button>
                                    </div>
                                ) : (
                                    team.map(member => (
                                        <div key={member.id} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4">
                                            <div className="h-12 w-12 bg-gray-100 rounded-full flex items-center justify-center font-bold text-gray-600">{member.name.charAt(0)}</div>
                                            <div>
                                                <h4 className="font-bold text-gray-900">{member.name}</h4>
                                                <p className="text-xs text-gray-500">{member.email}</p>
                                                <p className="text-xs text-brand-green-mid font-mono mt-1">ID: {member.id}</p>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>
                    )}

                    {/* MATERIALS TAB */}
                    {activeTab === 'materials' && (
                        <div className="space-y-6">
                            <h2 className="text-3xl font-serif font-bold text-gray-900">Materiais de Apoio</h2>
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                                {materials.map((item) => (
                                    <div key={item.id} className="bg-white group hover:shadow-lg transition-all duration-300 rounded-2xl border border-gray-100 overflow-hidden">
                                        <div className="h-32 bg-gray-100 flex items-center justify-center relative">
                                            {item.type === 'pdf' ? <DocumentDuplicateIcon className="h-10 w-10 text-gray-400" /> : <PhotoIcon className="h-10 w-10 text-gray-400" />}
                                            <div className="absolute inset-0 bg-brand-green-dark/80 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                                <button className="bg-white text-brand-green-dark px-4 py-2 rounded-lg font-bold text-sm flex items-center gap-2 transform translate-y-2 group-hover:translate-y-0 transition-transform">
                                                    <DownloadIcon className="h-4 w-4" /> Baixar
                                                </button>
                                            </div>
                                        </div>
                                        <div className="p-5">
                                            <span className="text-[10px] font-extrabold uppercase tracking-widest text-brand-green-mid mb-2 block">{item.category}</span>
                                            <h3 className="font-bold text-gray-900 leading-tight">{item.title}</h3>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* UNIBROTOS TAB */}
                    {activeTab === 'university' && (
                        <div className="space-y-6">
                            <h2 className="text-3xl font-serif font-bold text-gray-900">UniBrotos</h2>
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {lessons.map((lesson) => (
                                    <div key={lesson.id} className="bg-white rounded-2xl border border-gray-100 overflow-hidden group cursor-pointer hover:shadow-xl transition-all">
                                        <div className={`h-40 ${lesson.thumbnail_class} relative p-6 flex flex-col justify-end`}>
                                            <div className="absolute inset-0 bg-black/10 group-hover:bg-black/0 transition-colors"></div>
                                            <PlayCircleIcon className="text-white relative z-10 opacity-80 group-hover:opacity-100 group-hover:scale-110 transition-all duration-300" />
                                        </div>
                                        <div className="p-6">
                                            <div className="flex justify-between items-center mb-3">
                                                <span className="text-[10px] font-extrabold uppercase tracking-widest text-brand-green-mid">{lesson.category}</span>
                                                <span className="text-xs font-bold text-gray-400 flex items-center gap-1"><CalendarIcon /> {lesson.duration}</span>
                                            </div>
                                            <h3 className="font-bold text-lg text-gray-900 leading-tight group-hover:text-brand-green-dark transition-colors">{lesson.title}</h3>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </main>

            {/* Modal de Pedidos */}
            {selectedOrder && <OrderDetailsModal order={selectedOrder} onClose={() => setSelectedOrder(null)} />}
        </div>
    );
};

export const ConsultantApp = () => {
    const [user, setUser] = useState<Consultant | null>(null);
    const [view, setView] = useState<'login' | 'register'>('login');

    const handleLogin = (loggedUser: Consultant) => setUser(loggedUser);
    const handleLogout = async () => {
        await supabase.auth.signOut();
        setUser(null);
        setView('login');
    };

    if (user) return <Dashboard user={user} onLogout={handleLogout} />;
    if (view === 'register') return <ConsultantRegister onBack={() => setView('login')} onRegisterSuccess={() => setView('login')} />;
    return <LoginScreen onLogin={handleLogin} onRegisterClick={() => setView('register')} />;
};
