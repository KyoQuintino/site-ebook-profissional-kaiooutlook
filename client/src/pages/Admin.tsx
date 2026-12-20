import { useState } from "react";
import { Link } from "wouter";
import {
  Activity, ArrowUpRight, BookOpen, ChartNoAxesCombined, CircleAlert,
  CreditCard, ExternalLink, LayoutDashboard, LogOut, Settings, ShieldCheck,
  ShoppingBag, Users,
} from "lucide-react";
import { trpc } from "@/lib/trpc";
import { startLogin } from "@/const";
import "./Admin.css";

type Section = "overview" | "catalog" | "orders" | "settings";

const navigation = [
  { id: "overview" as const, label: "Visão geral", icon: LayoutDashboard },
  { id: "catalog" as const, label: "Catálogo", icon: BookOpen },
  { id: "orders" as const, label: "Pedidos", icon: ShoppingBag },
  { id: "settings" as const, label: "Configurações", icon: Settings },
];

export default function Admin() {
  const [section, setSection] = useState<Section>("overview");
  const logout = trpc.auth.logout.useMutation({ onSuccess: () => window.location.reload() });
  const { data: user, isLoading, error, refetch } = trpc.auth.me.useQuery();

  if (isLoading) {
    return <main className="admin-loading"><span className="admin-spinner" />Verificando acesso administrativo…</main>;
  }

  if (!user) {
    return (
      <main className="admin-gate">
        <div className="admin-gate-card">
          <div className="admin-brand-mark">DQ</div>
          <ShieldCheck size={30} />
          <p className="admin-eyebrow">DIGITALQUINTINO · ÁREA RESTRITA</p>
          <h1>Acesso administrativo</h1>
          <p>Entre com sua conta autorizada para acessar o painel de gerenciamento.</p>
          {error && <p className="admin-error">Não foi possível validar sua sessão. Tente entrar novamente.</p>}
          <button className="admin-primary" onClick={() => startLogin()}>Entrar com minha conta</button>
          <Link href="/vitrine" className="admin-back-link">Voltar à vitrine</Link>
        </div>
      </main>
    );
  }

  if (user.role !== "admin") {
    return (
      <main className="admin-gate">
        <div className="admin-gate-card">
          <ShieldCheck size={32} />
          <p className="admin-eyebrow">ACESSO RESTRITO</p>
          <h1>Permissão necessária</h1>
          <p>Sua conta está autenticada, mas ainda não possui a função de administrador. Peça ao responsável pelo projeto para autorizar seu usuário.</p>
          <button className="admin-secondary" onClick={() => refetch()}>Verificar novamente</button>
          <Link href="/vitrine" className="admin-back-link">Voltar à vitrine</Link>
        </div>
      </main>
    );
  }

  const active = navigation.find(item => item.id === section) ?? navigation[0];
  const ActiveIcon = active.icon;

  return (
    <main className="admin-shell">
      <aside className="admin-sidebar">
        <Link href="/vitrine" className="admin-brand">
          <span className="admin-brand-mark">DQ</span>
          <span><strong>DigitalQuintino</strong><small>PAINEL ADMINISTRATIVO</small></span>
        </Link>
        <div className="admin-nav-label">GERENCIAMENTO</div>
        <nav className="admin-nav" aria-label="Navegação administrativa">
          {navigation.map(item => {
            const Icon = item.icon;
            return <button key={item.id} className={section === item.id ? "active" : ""} onClick={() => setSection(item.id)}><Icon size={18} />{item.label}</button>;
          })}
        </nav>
        <div className="admin-sidebar-bottom">
          <div className="admin-user-avatar">{(user.name || user.email || "A").slice(0, 1).toUpperCase()}</div>
          <div className="admin-user-copy"><strong>{user.name || "Administrador"}</strong><small>{user.email || "Conta autorizada"}</small></div>
          <button className="admin-icon-button" title="Sair" aria-label="Sair" onClick={() => logout.mutate()}><LogOut size={17} /></button>
        </div>
      </aside>

      <section className="admin-main">
        <header className="admin-topbar">
          <div><span className="admin-live-dot" /> SISTEMA OPERACIONAL</div>
          <Link href="/vitrine" className="admin-view-site">Ver site <ExternalLink size={15} /></Link>
        </header>

        <div className="admin-content">
          <div className="admin-heading">
            <div><p className="admin-eyebrow">DIGITALQUINTINO / ADMIN</p><h1>{active.label}</h1><p className="admin-subtitle">Gerencie sua loja digital em um só lugar.</p></div>
            <span className="admin-secure-label"><ShieldCheck size={15} /> Sessão protegida</span>
          </div>

          {section === "overview" && <>
            <div className="admin-welcome">
              <div><span>ÁREA DE CONTROLE</span><h2>Bem-vindo ao seu painel.</h2><p>A estrutura administrativa está pronta para receber as rotinas de catálogo, pedidos e integrações.</p></div>
              <div className="admin-welcome-icon"><ChartNoAxesCombined size={38} /></div>
            </div>
            <div className="admin-section-title"><div><h2>Central de gerenciamento</h2><p>Atalhos para as áreas da loja.</p></div></div>
            <div className="admin-feature-grid">
              <button className="admin-feature-card" onClick={() => setSection("catalog")}><span className="admin-feature-icon"><BookOpen /></span><strong>Catálogo de e-books</strong><p>Área para cadastrar títulos, capas, categorias, preços e links de checkout.</p><span className="admin-card-action">Abrir catálogo <ArrowUpRight size={15} /></span></button>
              <button className="admin-feature-card" onClick={() => setSection("orders")}><span className="admin-feature-icon"><CreditCard /></span><strong>Pedidos e vendas</strong><p>Central para acompanhar pedidos e conectar os dados dos meios de pagamento.</p><span className="admin-card-action">Ver pedidos <ArrowUpRight size={15} /></span></button>
              <button className="admin-feature-card" onClick={() => setSection("settings")}><span className="admin-feature-icon"><Settings /></span><strong>Configurações</strong><p>Preferências da loja, acesso administrativo e integrações.</p><span className="admin-card-action">Configurar loja <ArrowUpRight size={15} /></span></button>
            </div>
            <div className="admin-notice"><Activity size={19} /><div><strong>Próxima etapa de integração</strong><p>O painel visual e o controle de acesso estão preparados. Para salvar alterações do catálogo e consultar vendas entre dispositivos, será necessário conectar uma API persistente e os webhooks dos pagamentos.</p></div></div>
          </>}

          {section === "catalog" && <div className="admin-placeholder"><BookOpen size={30} /><h2>Gestão do catálogo</h2><p>Esta área será conectada ao cadastro real de e-books. A vitrine atual continua funcionando normalmente enquanto a integração é preparada.</p><button className="admin-primary" onClick={() => window.location.href = "/vitrine"}>Visualizar vitrine <ArrowUpRight size={16} /></button></div>}
          {section === "orders" && <div className="admin-placeholder"><ShoppingBag size={30} /><h2>Pedidos e vendas</h2><p>Nenhuma venda é exibida aqui ainda. Os dados precisam ser recebidos diretamente da Kiwify ou Hotmart por integração autorizada.</p></div>}
          {section === "settings" && <div className="admin-placeholder"><Settings size={30} /><h2>Configurações da loja</h2><p>O acesso administrativo é validado no servidor. As configurações de pagamento e catálogo serão habilitadas após conectar os serviços correspondentes.</p></div>}
          <footer className="admin-footer">DIGITALQUINTINO <span>•</span> PAINEL ADMINISTRATIVO</footer>
        </div>
      </section>
    </main>
  );
}
