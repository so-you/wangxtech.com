"use client";

import { useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Bank,
  Brain,
  Buildings,
  CaretDown,
  CarProfile,
  ChartLineUp,
  CheckCircle,
  Circuitry,
  Cloud,
  Code,
  Database,
  Factory,
  GlobeHemisphereEast,
  Handshake,
  HardDrives,
  List,
  MagnifyingGlass,
  MapPin,
  ShieldCheck,
  Stack,
  UsersThree,
  X,
} from "@phosphor-icons/react";

const productTabs = [
  {
    id: "industrial",
    label: "工业数字化",
    short: "连接生产现场与经营决策",
    icon: Factory,
    title: "工业数字化",
    eyebrow: "平台与应用",
    description:
      "面向能源化工与制造企业的生产、设备、安全、能耗等核心场景，打通现场数据与业务系统，建设透明、协同、可持续演进的数字化底座。",
    image: "/images/smart-factory-isometric.webp",
    points: [
      ["生产一体化平台", "连接 MES、储运、化验、安环与能耗管理"],
      ["数据中台", "统一数据资产、标准、质量与服务能力"],
      ["工业应用套件", "覆盖设备、质量、能源与风险场景"],
      ["集成与开放", "连接现场设备、业务平台及外部生态"],
    ],
  },
  {
    id: "ai",
    label: "AI 智能化转型",
    short: "让模型能力进入真实业务",
    icon: Brain,
    title: "AI 智能化转型",
    eyebrow: "咨询与落地",
    description:
      "从 AI 战略与场景识别，到知识工程、模型应用和持续运营，帮助企业构建安全、可控、可迭代的智能能力。",
    image: "/images/industrial-ops-dashboard.webp",
    points: [
      ["AI 转型咨询", "场景规划、价值评估与实施路线图"],
      ["大模型应用", "知识助手、智能问答与流程自动化"],
      ["智能分析", "预测、预警、推荐与辅助决策"],
      ["AI 工程平台", "模型接入、评测、治理与运营"],
    ],
  },
  {
    id: "software",
    label: "软件与数字技术服务",
    short: "覆盖系统建设全生命周期",
    icon: Stack,
    title: "软件与数字技术服务",
    eyebrow: "工程与交付",
    description:
      "提供咨询、设计、研发、测试、集成、运维与产品工程服务，以成熟工程体系持续交付稳定、可靠的企业级系统。",
    image: "/images/industry-smart-manufacturing.webp",
    points: [
      ["定制软件开发", "企业级应用与行业系统研发"],
      ["云与数据技术", "云原生、大数据与物联网能力"],
      ["测试与质量", "全流程测试和质量保障体系"],
      ["运维与 DevOps", "持续集成、交付与稳定性运营"],
    ],
  },
  {
    id: "operation",
    label: "数字化运营",
    short: "持续提升效率与客户体验",
    icon: ChartLineUp,
    title: "数字化运营",
    eyebrow: "服务与增长",
    description:
      "协同业务流程、技术资源与数据能力，为客户提供数字内容、客户服务、数字营销和业务流程服务。",
    image: "/images/industry-finance.webp",
    points: [
      ["数字内容服务", "多媒体内容的加工、整合与应用"],
      ["客户服务", "多渠道客户触达与服务体验优化"],
      ["数字营销", "数据驱动的精细化运营与增长"],
      ["流程服务", "业务流程优化与专业化运营支持"],
    ],
  },
];

const industries = [
  {
    title: "能源化工",
    icon: HardDrives,
    image: "/images/industry-energy-chemical.webp",
    description: "聚焦炼化生产、储运、化验、安环与能耗，建设生产信息化一体化平台。",
    tags: ["生产一体化", "设备管理", "数据平台"],
  },
  {
    title: "智能制造",
    icon: Factory,
    image: "/images/industry-smart-manufacturing.webp",
    description: "连接产品研发、生产执行与设备数据，提升质量、效率和精益运营能力。",
    tags: ["智能工厂", "质量追溯", "预测维护"],
  },
  {
    title: "汽车",
    icon: CarProfile,
    image: "/images/industry-automotive.webp",
    description: "围绕车联网、智能助理、数字商城与售后服务，建设持续演进的数字体验。",
    tags: ["车联网", "云平台", "客户体验"],
  },
  {
    title: "企业金融",
    icon: Bank,
    image: "/images/industry-finance.webp",
    description: "为银行、保险和企业金融提供数据治理、风险控制与数字化业务平台。",
    tags: ["数据治理", "风险管理", "业务平台"],
  },
];

const caseStudies = [
  {
    type: "能源集团",
    title: "IT 运维一体化平台",
    description: "以监控、流程、自动化、云资源和配置数据库为核心，建立透明、可追溯的 IT 运营体系。",
    result: "承载 73 个业务系统",
  },
  {
    type: "智能汽车",
    title: "数字化生态与云服务",
    description: "参与车联网、个人智能助理、云生活、数字商城及售后服务等核心体验建设。",
    result: "覆盖用户全生命周期",
  },
  {
    type: "工业科技",
    title: "全球协同研发交付",
    description: "为工业云与数字化电厂提供研发、测试及技术服务，支持多区域团队协作。",
    result: "跨区域稳定交付",
  },
];

const navItems = [
  {
    label: "产品与服务",
    href: "#products",
    links: ["工业数字化", "AI 智能化转型", "软件与数字技术服务", "数字化运营"],
  },
  {
    label: "解决方案",
    href: "#industries",
    links: ["能源化工", "智能制造", "汽车", "企业金融"],
  },
  {
    label: "行业实践",
    href: "#cases",
    links: ["客户案例", "交付能力", "全球服务网络"],
  },
  {
    label: "关于网橙",
    href: "#about",
    links: ["公司介绍", "使命与愿景", "人才与生态"],
  },
];

export default function Home() {
  const [activeProduct, setActiveProduct] = useState("industrial");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const product = productTabs.find((item) => item.id === activeProduct) ?? productTabs[0];

  return (
    <main>
      <section className="hero-shell" id="top">
        <img className="hero-background" src="/images/hero-industrial-refinery.webp" alt="现代能源化工生产基地" />
        <div className="hero-shade" />

        <header className="site-header">
          <a className="brand" href="#top" aria-label="上海网橙首页">
            <img src="/brand/wangcheng-logo-on-white.webp" alt="上海网橙信息技术有限公司" />
          </a>

          <nav className="desktop-nav" aria-label="主导航">
            <a className="active" href="#top">首页</a>
            {navItems.map((item) => (
              <div className="nav-group" key={item.label}>
                <a href={item.href}>{item.label}<CaretDown size={13} weight="bold" /></a>
                <div className="nav-dropdown">
                  {item.links.map((link) => <a href={item.href} key={link}>{link}<ArrowRight size={13} /></a>)}
                </div>
              </div>
            ))}
          </nav>

          <div className="header-actions">
            <button className="search-trigger" onClick={() => setSearchOpen((open) => !open)} aria-label="搜索">
              <MagnifyingGlass size={20} />
            </button>
            <a className="header-contact" href="#contact">联系我们</a>
            <button className="menu-trigger" onClick={() => setMobileOpen((open) => !open)} aria-label="打开菜单">
              {mobileOpen ? <X size={24} /> : <List size={25} />}
            </button>
          </div>

          {searchOpen && (
            <form className="search-panel" onSubmit={(event) => event.preventDefault()}>
              <MagnifyingGlass size={20} />
              <input autoFocus aria-label="搜索网站内容" placeholder="搜索产品、解决方案或行业案例" />
              <button type="button" onClick={() => setSearchOpen(false)} aria-label="关闭搜索"><X size={18} /></button>
            </form>
          )}

          {mobileOpen && (
            <nav className="mobile-nav" aria-label="移动端导航">
              <a href="#top" onClick={() => setMobileOpen(false)}>首页</a>
              {navItems.map((item) => (
                <a href={item.href} key={item.label} onClick={() => setMobileOpen(false)}>{item.label}<ArrowRight size={16} /></a>
              ))}
              <a href="#contact" onClick={() => setMobileOpen(false)}>联系我们<ArrowRight size={16} /></a>
            </nav>
          )}
        </header>

        <div className="hero-content page-width">
          <div className="hero-copy">
            <p className="eyebrow"><span /> 企业数字化与人工智能技术服务</p>
            <h1>面向产业场景，<br />构建可落地的<br /><em>智能能力</em></h1>
            <p className="hero-description">
              深入工业数字化与企业智能化场景，融合 AI、数据与业务经验，
              提供从咨询规划到平台建设、应用落地和持续运营的端到端服务。
            </p>
            <div className="hero-buttons">
              <a className="button button-primary" href="#products">探索解决方案<ArrowRight size={17} /></a>
              <a className="button button-secondary" href="#cases">查看行业案例<ArrowRight size={17} /></a>
            </div>
          </div>

          <div className="hero-product">
            <div className="product-window">
              <img loading="lazy" src="/images/industrial-ops-dashboard.webp" alt="工业生产运营平台界面" />
            </div>
            <div className="product-caption">
              <span><CheckCircle size={16} weight="fill" /> 系统运行正常</span>
              <strong>工业生产运营平台</strong>
              <small>实时数据 · 设备健康 · 能效分析</small>
            </div>
          </div>
        </div>
      </section>

      <section className="trust-strip">
        <div className="page-width trust-content">
          <p>服务行业与产业</p>
          <div><Factory size={20} /><span>智能制造</span></div>
          <div><HardDrives size={20} /><span>能源化工</span></div>
          <div><CarProfile size={20} /><span>汽车</span></div>
          <div><Bank size={20} /><span>企业金融</span></div>
          <div><GlobeHemisphereEast size={20} /><span>全球化交付</span></div>
        </div>
      </section>

      <section className="value-strip">
        <div className="page-width value-grid">
          <div><Circuitry size={34} /><span><strong>深耕产业，场景驱动</strong><small>聚焦真实业务问题，沉淀方法论与可复用方案</small></span></div>
          <div><Database size={34} /><span><strong>AI 与数据双轮驱动</strong><small>构建数据平台与 AI 能力中台，让数据成为生产力</small></span></div>
          <div><Handshake size={34} /><span><strong>端到端交付与运营</strong><small>从咨询规划、平台建设到应用落地和持续优化</small></span></div>
        </div>
      </section>

      <section className="products section-space" id="products">
        <div className="page-width">
          <div className="section-heading">
            <div><p className="section-kicker">产品与服务</p><h2>以技术与数据能力，<br />构建企业数字化核心引擎</h2></div>
            <p>从底层平台到场景应用，从软件工程到持续运营，为企业提供完整、可靠、可演进的数字化能力。</p>
          </div>

          <div className="product-explorer">
            <div className="product-tabs" role="tablist" aria-label="产品与服务分类">
              {productTabs.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    className={activeProduct === item.id ? "selected" : ""}
                    onClick={() => setActiveProduct(item.id)}
                    role="tab"
                    aria-selected={activeProduct === item.id}
                  >
                    <Icon size={24} /><span><strong>{item.label}</strong><small>{item.short}</small></span><ArrowRight size={16} />
                  </button>
                );
              })}
              <a href="#contact">查看全部产品与服务<ArrowRight size={15} /></a>
            </div>

            <div className="product-detail" role="tabpanel">
              <div className="product-intro">
                <div>
                  <span>{product.eyebrow}</span>
                  <h3>{product.title}</h3>
                  <p>{product.description}</p>
                </div>
                <img loading="lazy" src={product.image} alt={`${product.title}能力展示`} />
              </div>
              <div className="product-points">
                {product.points.map(([title, description]) => (
                  <a href="#contact" key={title}>
                    <strong>{title}</strong><p>{description}</p><span>了解更多<ArrowRight size={13} /></span>
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="industries section-space" id="industries">
        <div className="page-width">
          <div className="section-heading compact-heading">
            <div><p className="section-kicker">行业解决方案</p><h2>理解行业，才能让技术真正落地</h2></div>
            <a href="#contact">查看全部行业方案<ArrowRight size={15} /></a>
          </div>
          <div className="industry-grid">
            {industries.map((industry) => {
              const Icon = industry.icon;
              return (
                <article className="industry-card" key={industry.title}>
                  <div className="industry-image"><img loading="lazy" src={industry.image} alt={`${industry.title}行业场景`} /></div>
                  <div className="industry-body">
                    <div className="industry-title"><Icon size={23} /><h3>{industry.title}</h3><ArrowUpRight size={18} /></div>
                    <p>{industry.description}</p>
                    <div>{industry.tags.map((tag) => <span key={tag}>{tag}</span>)}</div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="cases section-space" id="cases">
        <div className="page-width">
          <div className="section-heading">
            <div><p className="section-kicker">客户实践</p><h2>让能力在真实业务中被验证</h2></div>
            <p>公司核心团队持续服务全球化企业与行业客户，在复杂业务场景中积累稳定交付经验。</p>
          </div>
          <div className="case-list">
            {caseStudies.map((item, index) => (
              <a href="#contact" className="case-item" key={item.title}>
                <span className="case-number">0{index + 1}</span>
                <span className="case-type">{item.type}</span>
                <span className="case-copy"><strong>{item.title}</strong><small>{item.description}</small></span>
                <span className="case-result"><CheckCircle size={17} weight="fill" />{item.result}</span>
                <ArrowUpRight size={20} />
              </a>
            ))}
          </div>
        </div>
      </section>

      <section className="about-section section-space" id="about">
        <div className="page-width about-grid">
          <div className="about-image">
            <img loading="lazy" src="/images/industry-finance.webp" alt="全球化数字技术交付团队工作环境" />
          </div>
          <div className="about-copy">
            <p className="section-kicker">关于上海网橙</p>
            <h2>用数字技术，持续提升客户价值</h2>
            <p>上海网橙是数字信息技术及人工智能创新研发企业，致力于成为企业数字化与智能化转型可信赖的合作伙伴。</p>
            <div className="about-stats">
              <div><strong>2021</strong><span>成立于上海</span></div>
              <div><strong>1,000+</strong><span>专业人才</span></div>
              <div><strong>20+</strong><span>国内外客户</span></div>
              <div><strong>3</strong><span>研发与交付基地</span></div>
            </div>
            <a className="text-link" href="#delivery">了解公司与交付能力<ArrowRight size={15} /></a>
          </div>
        </div>
      </section>

      <section className="delivery-section" id="delivery">
        <div className="page-width delivery-grid">
          <div>
            <p className="section-kicker light">全球交付</p>
            <h2>跨区域协同，<br />服务全球市场</h2>
            <p>以上海、青岛、新加坡三大软件开发与技术服务基地为支点，联动北美、日本与东南亚市场，构建灵活、稳定的协同交付体系。</p>
          </div>
          <div className="delivery-locations">
            <div><MapPin size={22} weight="fill" /><span><strong>上海</strong><small>总部 · 研发与交付</small></span></div>
            <div><MapPin size={22} weight="fill" /><span><strong>青岛</strong><small>研发交付基地</small></span></div>
            <div><MapPin size={22} weight="fill" /><span><strong>新加坡</strong><small>国际交付中心</small></span></div>
          </div>
        </div>
      </section>

      <section className="contact-section" id="contact">
        <div className="page-width contact-grid">
          <div><p className="section-kicker">开启合作</p><h2>从一个真实业务问题开始</h2><p>告诉我们你的目标与挑战，一起寻找适合的数字化与智能化路径。</p></div>
          <a className="contact-cta" href="http://120.46.87.172/" target="_blank" rel="noreferrer">联系项目团队<ArrowUpRight size={21} /></a>
        </div>
      </section>

      <footer>
        <div className="page-width footer-main">
          <div className="footer-brand"><img loading="lazy" src="/brand/wangcheng-logo-on-white.webp" alt="上海网橙信息技术有限公司" /><p>企业数字化与智能化转型可信赖的合作伙伴</p></div>
          <div className="footer-links"><strong>产品与服务</strong><a href="#products">工业数字化</a><a href="#products">AI 智能化转型</a><a href="#products">软件与数字技术服务</a><a href="#products">数字化运营</a></div>
          <div className="footer-links"><strong>行业与实践</strong><a href="#industries">能源化工</a><a href="#industries">智能制造</a><a href="#industries">汽车</a><a href="#cases">客户案例</a></div>
          <div className="footer-links"><strong>关于我们</strong><a href="#about">公司介绍</a><a href="#delivery">全球交付</a><a href="#contact">联系我们</a><span>上海市宝山区顾村顾北东路 575 弄 1-17 号</span></div>
        </div>
        <div className="page-width footer-bottom"><span>© 2026 上海网橙信息技术有限公司</span><span>www.aifactory.com</span></div>
      </footer>
    </main>
  );
}
