"use client";
import { CookieNotice } from "./cookie-notice";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  ArrowUpRight,
  ArrowRight,
  ShieldCheck,
  ScanLine,
  Activity,
  ChevronRight,
  Truck,
  Gauge,
  Check,
  Menu,
  X,
  CircleDot,
  BarChart3,
} from "lucide-react";
import {planCatalog} from "../lib/plan-catalog";
import {PlanBenefits} from "./plan-access";
import { Brand } from "./brand";
import { TireMap, Tire } from "./tire-map";
const positions = [
  "1EE",
  "1DE",
  "2EE",
  "2EI",
  "2DI",
  "2DE",
  "3EE",
  "3EI",
  "3DI",
  "3DE",
  "STEP1",
];
const demo: Tire[] = positions.map((position, i) => ({
  id: String(i),
  position,
  code: `P00${123 + i}`,
  tread_mm: i === 4 ? 2.4 : i === 7 ? 4.2 : 8.5,
  status: i === 4 ? "critico" : i === 7 ? "alerta" : "ok",
}));
export default function Home() {
  const [offers, setOffers] = useState<(typeof planCatalog[number] & {
    display_price_cents?: number;
  })[] | null>(null);
  const [trialDays, setTrialDays] = useState<number | null>(null);
  useEffect(() => {
    let active = true;
    let request: AbortController | undefined;

    const refresh = async () => {
      if (document.visibilityState !== "visible" || request) return;
      const controller = new AbortController();
      request = controller;
      try {
        const response = await fetch("/api/backend/plans", {
          cache: "no-store",
          signal: controller.signal,
        });
        if (!response.ok) throw new Error("Catálogo indisponível");
        const catalog = await response.json();
        if (!Array.isArray(catalog.plans)) throw new Error("Catálogo inválido");
        if (active) {
          setOffers(catalog.plans);
          setTrialDays(Number.isInteger(catalog.trial_days) && catalog.trial_days > 0
            ? catalog.trial_days
            : null);
        }
      } catch {
        if (active) {
          setOffers(null);
          setTrialDays(null);
        }
      } finally {
        request = undefined;
      }
    };

    void refresh();
    const timer = window.setInterval(refresh, 15_000);
    window.addEventListener("focus", refresh);
    return () => {
      active = false;
      request?.abort();
      window.clearInterval(timer);
      window.removeEventListener("focus", refresh);
    };
  }, []);
  const trialLabel = trialDays ? `Começar teste de ${trialDays} dias` : "Começar teste gratuito";
  const landingRef = useRef<HTMLElement>(null);
  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const elements = Array.from(
      landingRef.current?.querySelectorAll<HTMLElement>(
        ".section-heading, .center-heading, .feature, .calculator, .plan, .faq > div, .cta",
      ) || [],
    );
    const played = new WeakSet<Element>();
    const animations = new Set<Animation>();
    let observer: IntersectionObserver | undefined;
    const configure = () => {
      observer?.disconnect();
      if (preference.matches) {
        animations.forEach((animation) => animation.cancel());
        animations.clear();
        return;
      }
      if (!("IntersectionObserver" in window)) return;
      observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting || played.has(entry.target)) return;
            played.add(entry.target);
            observer?.unobserve(entry.target);
            const index = elements.indexOf(entry.target as HTMLElement);
            const animation = entry.target.animate(
              [
                { opacity: 0, transform: "translate3d(0, 24px, 0)" },
                { opacity: 1, transform: "translate3d(0, 0, 0)" },
              ],
              {
                duration: 680,
                delay: (index % 3) * 70,
                easing: "cubic-bezier(.22,1,.36,1)",
                fill: "backwards",
              },
            );
            animations.add(animation);
            animation.onfinish = () => animations.delete(animation);
          });
        },
        { threshold: 0.12 },
      );
      elements.forEach((element) => {
        if (!played.has(element)) observer?.observe(element);
      });
    };
    configure();
    preference.addEventListener("change", configure);
    return () => {
      observer?.disconnect();
      preference.removeEventListener("change", configure);
      animations.forEach((animation) => animation.cancel());
    };
  }, []);
  const [menu, setMenu] = useState(false);
  const [selected, setSelected] = useState<Tire>(demo[4]);
  const [fleet, setFleet] = useState(30);
  const [spend, setSpend] = useState(180000);
  const [reduction, setReduction] = useState(8);
  const money = (n: number) =>
    n.toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL",
      maximumFractionDigits: 0,
    });
  return (
    <>
      <header className="site-header">
        <div className="container nav">
          <Brand />
          <button
            className="menu-toggle"
            onClick={() => setMenu(!menu)}
            aria-label={menu ? "Fechar menu" : "Abrir menu"}
          >
            {menu ? <X /> : <Menu />}
          </button>
          <nav className={menu ? "open" : ""}>
            <a href="#plataforma" onClick={() => setMenu(false)}>
              A plataforma
            </a>
            <a href="#economia" onClick={() => setMenu(false)}>
              Sua economia
            </a>
            <a href="#planos" onClick={() => setMenu(false)}>
              Planos
            </a>
          </nav>
          <div className="nav-actions">
            <Link href="/login">
              Entrar <ArrowUpRight size={15} />
            </Link>
            <Link className="button small" href="/cadastro">
              Começar agora <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </header>
      <main ref={landingRef}>
        <section className="hero">
          <div className="container hero-grid">
            <div className="hero-copy">
              <div className="eyebrow">
                <span />
                GESTÃO DE PNEUS PARA QUEM MOVE O BRASIL
              </div>
              <h1>
                Mais estrada.{" "}
                <br />
                Menos custos.{" "}
                <br />
                <em>Cada pneu conta.</em>
              </h1>
              <p>
                Da primeira instalação à última recapagem, tenha clareza sobre
                cada pneu da sua frota. Transforme inspeções em decisões
                melhores.
              </p>
              <div className="hero-buttons">
                <Link href="/cadastro" className="button">
                  {trialLabel} <ArrowUpRight size={19} />
                </Link>
                <a className="text-link" href="#plataforma">
                  Conhecer a plataforma <ChevronRight size={17} />
                </a>
              </div>
              <div className="hero-notes">
                <ShieldCheck size={16} />
                Sem cartão de crédito <span>•</span> Feito para sua operação
              </div>
            </div>
            <div className="product-preview">
              <div className="preview-toolbar">
                <div>
                  <span className="preview-symbol">
                    <CircleDot size={18} />
                  </span>
                  <b>Visão da frota</b>
                </div>
                <span className="live-label">Exemplo ilustrativo</span>
              </div>
              <div className="preview-content">
                <div className="preview-info">
                  <span className="label">MAPA DE PNEUS</span>
                  <h3>
                    ABC-1234 <span>6×2</span>
                  </h3>
                  <p>Cavalo mecânico · 184.250 km</p>
                </div>
                <TireMap
                  positions={positions}
                  tires={demo}
                  onSelect={setSelected}
                />
                <div
                  key={selected.id}
                  className={`preview-alert ${selected.status}`}
                >
                  <Activity size={20} />
                  <div>
                    <b>
                      {selected.code} · {selected.position}
                    </b>
                    <p>
                      {selected.status === "critico"
                        ? "Sulco crítico. Planeje uma intervenção imediata."
                        : selected.status === "alerta"
                          ? "Atenção ao desgaste. Planeje a próxima avaliação."
                          : "Medição dentro da referência de sulco."}
                    </p>
                  </div>
                  <strong>
                    {selected.tread_mm.toLocaleString("pt-BR")} <small>mm</small>
                  </strong>
                </div>
              </div>
              <div className="preview-bottom">
                <span>
                  <i className="dot ok" /> Toque nos pneus para explorar o mapa
                </span>
                <ScanLine size={17} />
              </div>
            </div>
          </div>
          <div className="container hero-strip">
            <span>DO PÁTIO À GESTÃO</span>
            <span>
              <Truck />
              Frota sob controle
            </span>
            <span>
              <ScanLine />
              Inspeção simplificada
            </span>
            <span>
              <Gauge />
              Custo por quilômetro
            </span>
            <span>
              <ShieldCheck />
              Dados por empresa
            </span>
          </div>
        </section>
        <section id="plataforma" className="section container">
          <div className="section-heading">
            <div>
              <div className="eyebrow dark">
                UMA OPERAÇÃO. UMA VISÃO COMPLETA.
              </div>
              <h2>
                O pneu deixa sinais.{" "}
                <br />
                Sua gestão precisa enxergar.
              </h2>
            </div>
            <p>
              Site, painel e aplicativo conectados à mesma operação. Informação
              onde sua equipe precisa.
            </p>
          </div>
          <div className="feature-grid">
            <article className="feature">
              <span className="feature-number">01 / VISIBILIDADE</span>
              <CircleDot />
              <h3>
                Saiba onde cada{" "}
                <br />
                pneu está.
              </h3>
              <p>
                Mapa por veículo e posição, medições de sulco e alertas para
                priorizar a atenção da equipe.
              </p>
              <a href="/cadastro">
                Organizar minha frota <ArrowUpRight size={18} />
              </a>
            </article>
            <article className="feature">
              <span className="feature-number">02 / OPERAÇÃO</span>
              <ScanLine />
              <h3>
                Do pátio direto{" "}
                <br />
                para a decisão.
              </h3>
              <p>
                Registre inspeções e acompanhe o histórico. O aplicativo
                compartilha a mesma conta do painel.
              </p>
              <a href="/cadastro">
                Conhecer o fluxo <ArrowUpRight size={18} />
              </a>
            </article>
            <article className="feature feature-navy">
              <span className="feature-number">03 / EVOLUÇÃO</span>
              <BarChart3 />
              <h3>
                Construa uma gestão{" "}
                <br />
                guiada por dados.
              </h3>
              <p>
                Acompanhe o estoque, as movimentações e a manutenção dos pneus.
                O cálculo do custo por quilômetro e os recursos de inteligência
                artificial estão previstos para as próximas etapas.
              </p>
              <a href="#planos">
                Ver os benefícios dos planos <ArrowUpRight size={18} />
              </a>
            </article>
          </div>
        </section>
        <section className="savings-section" id="economia">
          <div className="container savings-grid">
            <div>
              <div className="eyebrow dark">COLOQUE NA PONTA DO LÁPIS</div>
              <h2>
                Pequenas melhorias.{" "}
                <br />
                Mais economia.
              </h2>
              <p>
                Simule o impacto de reduzir o gasto anual com pneus. Ajuste os
                valores à realidade da sua transportadora.
              </p>
              <span className="caption">
                Simulação financeira, sem garantia de resultado.
              </span>
            </div>
            <div className="calculator">
              <label>
                Veículos na frota <strong>{fleet}</strong>
                <input
                  aria-label="Veículos na frota"
                  type="range"
                  min="5"
                  max="200"
                  value={fleet}
                  onChange={(e) => {
                    setFleet(+e.target.value);
                    setSpend(+e.target.value * 6000);
                  }}
                />
              </label>
              <label>
                Gasto anual com pneus (R$)
                <input
                  type="number"
                  min="0"
                  max="1000000000"
                  value={spend}
                  onChange={(e) =>
                    setSpend(Math.max(0, Math.min(1e9, +e.target.value)))
                  }
                />
              </label>
              <label>
                Redução estimada <strong>{reduction}%</strong>
                <input
                  aria-label="Redução estimada"
                  type="range"
                  min="1"
                  max="20"
                  value={reduction}
                  onChange={(e) => setReduction(+e.target.value)}
                />
              </label>
              <div className="calculation-result">
                <span>ECONOMIA ANUAL SIMULADA</span>
                <strong>{money((spend * reduction) / 100)}</strong>
                <small>
                  {money((spend * reduction) / 100 / 12)} por mês para investir
                  na sua operação
                </small>
              </div>
            </div>
          </div>
        </section>
        <section id="planos" className="section container">
          <div className="center-heading">
            <div className="eyebrow dark">CRESÇA NO SEU RITMO</div>
            <h2>Escolha o plano ideal para a sua frota.</h2>
            <p>
              {trialDays ? `Teste gratuito de ${trialDays} dias` : "Teste gratuito"}, sem cartão de crédito.{" "}
              {offers?.some((p) => (p.display_price_cents || 0) > 0)
                ? "Confira os valores mensais publicados e os recursos de cada plano."
                : offers?.length
                  ? "Planos sem preço publicado estão disponíveis sob consulta."
                  : "Consulte a equipe para informações sobre planos e valores."}
            </p>
          </div>
          <div className="plans">
            {offers?.map((p) => {
              const featured = p.id === "pro";
              const price = p.display_price_cents ?? 0;
              return (
                <article
                  className={`plan ${featured ? "featured" : ""}`}
                  key={p.id}
                >
                  {featured && (
                    <span className="plan-tag">GESTÃO AVANÇADA</span>
                  )}
                  <span className="label">{p.name}</span>
                  <p>{p.summary}</p>
                  <div className="price">
                    {price > 0 ? (
                      <>
                        <span>R$</span>{" "}
                        {(price / 100).toLocaleString(
                          "pt-BR",
                          { minimumFractionDigits: 2 },
                        )}
                        <small> / mês</small>
                      </>
                    ) : (
                      <span className="price-consult">Sob consulta</span>
                    )}
                  </div>
                  <Link
                    href="/cadastro"
                    className={`button ${featured ? "" : "outline"}`}
                  >
                    Iniciar avaliação{" "}
                    <ArrowUpRight size={16} />
                  </Link>
                  <p className="plan-quota">
                    {p.vehicle_limit
                      ? `Até ${p.vehicle_limit} veículos e ${p.user_limit} usuários`
                      : "Limites e atendimento sob consulta"}
                  </p>
                  <PlanBenefits features={p.features} planned={p.planned} />
                </article>
              );
            })}
          </div>
          <div className="plans-trust-strip" aria-label="Garantias da plataforma">
            <span>
              <ShieldCheck size={16} /> Sem cartão de crédito no teste
            </span>
            <span>
              <Check size={16} /> Cadastro rápido pelo CNPJ
            </span>
            <span>
              <Check size={16} /> Dados isolados por empresa
            </span>
            <span>
              <Check size={16} /> Painel web e app conectados
            </span>
          </div>
          <p className="pricing-note caption">
            O cadastro inicia uma avaliação com os recursos do plano{" "}
            {offers?.find((p) => p.id === "starter")?.name || "Starter"}.
            Consulte as opções em Plano e cobrança depois de entrar ou fale com a equipe para contratar.
          </p>
          <a
            className="button outline"
            href={`mailto:getuliomoreira.engsoftware@gmail.com?subject=${encodeURIComponent("Contratação do GeevheitTire")}`}
          >
            Contratar por e-mail <ArrowUpRight size={16} />
          </a>
        </section>
        <section className="section faq container">
          <div className="faq-intro">
            <div className="eyebrow dark">SEM DÚVIDAS NA ESTRADA</div>
            <h2>
              Antes de dar{" "}
              <br />a partida.
            </h2>
            <p>
              Veja como funciona o período de avaliação, o acesso da sua equipe e
              a segurança dos dados da sua transportadora.
            </p>
            <Link href="/cadastro" className="text-link">
              Criar conta gratuita <ChevronRight size={17} />
            </Link>
          </div>
          <div className="faq-list">
            {[
              [
                "Preciso cadastrar cartão para começar?",
                "Não. Você pode iniciar a avaliação gratuita sem cadastrar cartão de crédito.",
              ],
              [
                "Minha equipe usa a mesma conta da empresa?",
                "Cada pessoa tem seu próprio login e perfil, vinculado à empresa. O painel e o aplicativo usam a mesma API em tempo real.",
              ],
              [
                "Os dados de outras empresas ficam separados?",
                "Sim. O backend vincula cada registro à empresa autenticada e o banco aplica políticas rigorosas de isolamento por empresa.",
              ],
              [
                "Todos os recursos dos planos já estão disponíveis?",
                "A avaliação libera os recursos Starter: operação essencial, inspeções, alertas e relatórios. Recursos avançados como recapagens, comparação de marcas e regras personalizadas estão disponíveis nos planos Pro e Enterprise.",
              ],
            ].map(([q, a]) => (
              <details key={q}>
                <summary>
                  {q}
                  <span>+</span>
                </summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
        </section>
        <section className="cta container">
          <div className="cta-copy">
            <div className="eyebrow">SUA PRÓXIMA ROTA COMEÇA AQUI</div>
            <h2>
              Leve a gestão dos seus pneus{" "}
              <br />
              para o próximo nível.
            </h2>
            <p>
              Evite surpresas na estrada, acompanhe sulcos em tempo real e tenha
              o histórico completo de cada carcaça desde o primeiro dia.
            </p>
          </div>
          <div className="cta-actions">
            <Link href="/cadastro" className="button">
              {trialLabel} <ArrowUpRight size={21} />
            </Link>
            <Link href="/login" className="cta-secondary-link">
              Já tenho conta <ChevronRight size={16} />
            </Link>
          </div>
        </section>
      </main>
      <CookieNotice />
      <footer className="container footer">
        <div className="footer-main">
          <div className="footer-brand-col">
            <Brand />
            <p className="footer-tagline">
              Gestão completa de pneus, inspeções e ciclo de vida para frotas e
              transportadoras.
            </p>
            <span className="footer-company">
              Geevheit Software Solutions · São Paulo, SP
            </span>
          </div>
          <div className="footer-links-group">
            <div>
              <strong>Plataforma</strong>
              <Link href="/cadastro">Criar conta grátis</Link>
              <Link href="/login">
                Acessar minha conta <ArrowUpRight size={14} />
              </Link>
              <Link href="/admin/login">Acesso administrativo</Link>
            </div>
            <div>
              <strong>Legal</strong>
              <Link href="/termos">Termos de Uso</Link>
              <Link href="/privacidade">Privacidade</Link>
              <Link href="/cookies">Cookies</Link>
              <Link href="/reembolso">Reembolso</Link>
            </div>
          </div>
        </div>
        <div className="footer-bottom">
          <span>
            © 2026 Geevheit Software Solutions · São Paulo, SP
          </span>
          <span>GeevheitTire · Cada pneu conta.</span>
        </div>
      </footer>
    </>
  );
}
