const services = [
  {
    number: "01",
    eyebrow: "INDUSTRIAL INTELLIGENCE",
    title: "工业数字化",
    description:
      "围绕生产、储运、化验、安环与能耗等核心场景，建设生产信息化一体化平台，让数据真正进入业务闭环。",
    tags: ["生产一体化", "智慧工厂", "工业互联网"],
  },
  {
    number: "02",
    eyebrow: "AI TRANSFORMATION",
    title: "AI 智能化转型",
    description:
      "从战略规划、场景设计到模型工程与持续运营，融合大模型与行业知识，构建可落地、可迭代的企业级 AI 能力。",
    tags: ["AI 咨询", "大模型应用", "智能运营"],
  },
  {
    number: "03",
    eyebrow: "DIGITAL TECHNOLOGY",
    title: "软件与数字技术服务",
    description:
      "提供咨询与解决方案、数字技术服务及通用技术服务，覆盖系统设计、研发、测试、运维与产品工程全生命周期。",
    tags: ["云计算", "大数据", "物联网"],
  },
  {
    number: "04",
    eyebrow: "DATA-DRIVEN OPERATION",
    title: "数字化运营",
    description:
      "通过数据内容、客户服务、数字营销和流程服务，连接技术资源与业务流程，持续提升运营效率与用户体验。",
    tags: ["数据运营", "流程服务", "体验增长"],
  },
];

const industries = [
  "能源化工",
  "智能制造",
  "高科技",
  "汽车",
  "金融",
  "通信",
  "物流供应链",
  "零售",
  "互联网",
];

const cases = [
  {
    index: "01",
    category: "智能汽车",
    title: "汽车数字化生态",
    text: "围绕车联网、个人智能助理、云生活集成、商城及售后服务，参与汽车数字化体验的持续建设。",
    metrics: ["Car Cloud", "全生命周期"],
  },
  {
    index: "02",
    category: "工业科技",
    title: "全球协同交付",
    text: "为工业云与数字化电厂项目提供开发、测试及驻场服务，与跨区域技术团队协同保障系统稳定运行。",
    metrics: ["跨国协同", "研发与测试"],
  },
  {
    index: "03",
    category: "工业运营",
    title: "一体化运维平台",
    text: "整合监控、流程、展现、自动化操作、云资源和配置数据库，构建可观测、可追溯的 IT 运营体系。",
    metrics: ["73 个业务系统", "五台一库"],
  },
];

const stages = [
  ["战略与规划", "AI 战略 / 数字化转型 / IT 路线图"],
  ["运营模式设计", "产品服务 / 关键流程 / 业务能力"],
  ["信息平台规划", "应用架构 / 数据架构 / 安全体系"],
  ["系统实施运营", "产品研发 / 集成实施 / 持续运营"],
];

function ArrowIcon() {
  return <span aria-hidden="true">↗</span>;
}

export default function Home() {
  return (
    <main>
      <header className="site-header">
        <a className="brand" href="#top" aria-label="上海网橙首页">
          <img
            src="/brand/wangcheng-logo-primary.png"
            alt="上海网橙信息技术有限公司"
          />
        </a>

        <nav className="desktop-nav" aria-label="主导航">
          <a href="#about">关于网橙</a>
          <a href="#services">服务能力</a>
          <a href="#industries">行业实践</a>
          <a href="#delivery">全球交付</a>
        </nav>

        <a className="header-cta" href="#contact">
          联系我们 <ArrowIcon />
        </a>

        <details className="mobile-menu">
          <summary aria-label="打开导航菜单">
            <span />
            <span />
          </summary>
          <nav aria-label="移动端导航">
            <a href="#about">关于网橙</a>
            <a href="#services">服务能力</a>
            <a href="#industries">行业实践</a>
            <a href="#delivery">全球交付</a>
            <a href="#contact">联系我们</a>
          </nav>
        </details>
      </header>

      <section className="hero" id="top">
        <div className="hero-grid" aria-hidden="true" />
        <div className="hero-glow" aria-hidden="true" />
        <div className="hero-copy">
          <p className="kicker"><i /> AI · INDUSTRIAL DIGITALIZATION</p>
          <h1>
            让数据流动
            <br />
            让<span>智能生长</span>
          </h1>
          <p className="hero-intro">
            上海网橙以软件、数字技术与人工智能，连接战略、平台与运营，
            为企业构建面向未来的数字化增长引擎。
          </p>
          <div className="hero-actions">
            <a className="primary-button" href="#services">
              探索解决方案 <ArrowIcon />
            </a>
            <a className="text-button" href="#about">
              了解上海网橙 <span aria-hidden="true">→</span>
            </a>
          </div>
          <div className="hero-proof" aria-label="企业关键数据">
            <div><strong>2021</strong><span>成立于上海</span></div>
            <div><strong>1,000+</strong><span>专业人才</span></div>
            <div><strong>20+</strong><span>国内外客户</span></div>
          </div>
        </div>

        <div className="hero-visual" aria-label="数字化能力网络视觉">
          <div className="orbit orbit-one" />
          <div className="orbit orbit-two" />
          <div className="orbit orbit-three" />
          <div className="visual-core">
            <img src="/brand/wangcheng-logo-symbol.png" alt="网橙品牌标识" />
          </div>
          <div className="node node-ai"><b>AI</b><span>模型能力</span></div>
          <div className="node node-data"><b>DATA</b><span>数据资产</span></div>
          <div className="node node-cloud"><b>CLOUD</b><span>云端协同</span></div>
          <div className="node node-iot"><b>IOT</b><span>万物互联</span></div>
          <div className="visual-status">
            <span className="pulse-dot" />
            DIGITAL ENGINE ONLINE
          </div>
        </div>

        <div className="scroll-cue" aria-hidden="true">
          <span>SCROLL TO EXPLORE</span><i />
        </div>
      </section>

      <section className="statement" id="about">
        <div className="section-label">01 / ABOUT WANGCHENG</div>
        <div className="statement-content">
          <p className="statement-lead">
            不止于完成一次系统建设，
            <span>更关注每一项技术如何创造长期业务价值。</span>
          </p>
          <div className="statement-detail">
            <p>
              上海网橙是数字信息技术及人工智能创新研发企业。我们坚持科技创新，
              以软硬全栈能力提供软件与数字技术服务、数字化运营服务，成为企业数字化与智能化转型可信赖的合作伙伴。
            </p>
            <div className="mission-row">
              <div><span>使命</span><b>用数字技术提升客户价值</b></div>
              <div><span>愿景</span><b>成为具有全球影响力的数字化及人工智能技术服务供应商</b></div>
            </div>
          </div>
        </div>
      </section>

      <section className="services section-dark" id="services">
        <div className="section-heading light-heading">
          <div>
            <div className="section-label">02 / WHAT WE DO</div>
            <h2>端到端数字化服务能力</h2>
          </div>
          <p>从洞察到落地，从技术到运营，让复杂的数字化转型成为清晰、可持续的增长路径。</p>
        </div>
        <div className="service-grid">
          {services.map((service) => (
            <article className="service-card" key={service.number}>
              <div className="card-top">
                <span>{service.number}</span>
                <ArrowIcon />
              </div>
              <p className="card-eyebrow">{service.eyebrow}</p>
              <h3>{service.title}</h3>
              <p className="card-description">{service.description}</p>
              <div className="tag-row">
                {service.tags.map((tag) => <span key={tag}>{tag}</span>)}
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="method">
        <div className="section-heading">
          <div>
            <div className="section-label">03 / DELIVERY METHOD</div>
            <h2>一体两翼，全程陪伴</h2>
          </div>
          <p>以产品研发为核心，以 AI 转型咨询与解决方案为两翼，形成从规划到运营的端到端交付能力。</p>
        </div>

        <div className="method-layout">
          <div className="method-core">
            <span className="method-caption">ONE CORE</span>
            <div className="core-disc">
              <span>产品研发</span>
              <strong>PRODUCT<br />ENGINEERING</strong>
            </div>
            <div className="wing wing-left"><span>AI 转型咨询</span><small>STRATEGY</small></div>
            <div className="wing wing-right"><span>行业解决方案</span><small>SOLUTION</small></div>
          </div>
          <div className="stage-list">
            {stages.map(([title, description], index) => (
              <div className="stage" key={title}>
                <span>0{index + 1}</span>
                <div><h3>{title}</h3><p>{description}</p></div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="industries section-muted" id="industries">
        <div className="industry-copy">
          <div className="section-label">04 / INDUSTRY EXPERIENCE</div>
          <h2>懂技术，更懂行业</h2>
          <p>
            将云计算、大数据、人工智能、物联网等技术，与行业知识和真实场景深度融合，
            为关键业务带来可衡量的改变。
          </p>
          <div className="industry-tags">
            {industries.map((industry, index) => (
              <span key={industry}><i>{String(index + 1).padStart(2, "0")}</i>{industry}</span>
            ))}
          </div>
        </div>
        <div className="industry-radar" aria-hidden="true">
          <div className="radar-grid" />
          <div className="radar-sweep" />
          <div className="radar-center">
            <img src="/brand/wangcheng-logo-symbol.png" alt="" />
          </div>
          <span className="radar-dot dot-one" />
          <span className="radar-dot dot-two" />
          <span className="radar-dot dot-three" />
          <span className="radar-dot dot-four" />
          <span className="radar-code code-one">31.2304° N</span>
          <span className="radar-code code-two">121.4737° E</span>
        </div>
      </section>

      <section className="cases">
        <div className="section-heading">
          <div>
            <div className="section-label">05 / SELECTED EXPERIENCE</div>
            <h2>让能力在场景中被验证</h2>
          </div>
          <p>以下为公司核心团队代表性服务实践，覆盖智能汽车、工业科技与企业 IT 运营等方向。</p>
        </div>
        <div className="case-list">
          {cases.map((item) => (
            <article className="case-row" key={item.index}>
              <span className="case-index">{item.index}</span>
              <div className="case-title"><span>{item.category}</span><h3>{item.title}</h3></div>
              <p>{item.text}</p>
              <div className="case-metrics">{item.metrics.map((metric) => <span key={metric}>{metric}</span>)}</div>
              <ArrowIcon />
            </article>
          ))}
        </div>
      </section>

      <section className="delivery section-dark" id="delivery">
        <div className="delivery-map" aria-hidden="true">
          <div className="map-grid" />
          <div className="map-route route-one" />
          <div className="map-route route-two" />
          <div className="map-route route-three" />
          <div className="city city-shanghai"><i /><b>上海</b><span>总部 / 研发交付</span></div>
          <div className="city city-qingdao"><i /><b>青岛</b><span>研发交付基地</span></div>
          <div className="city city-singapore"><i /><b>新加坡</b><span>国际交付中心</span></div>
          <div className="map-label">GLOBAL DELIVERY NETWORK</div>
        </div>
        <div className="delivery-copy">
          <div className="section-label">06 / GLOBAL DELIVERY</div>
          <h2>跨区域协同，<br />构建全球交付网络</h2>
          <p>
            以上海、青岛、新加坡三大软件开发与技术服务基地为支点，
            联动北美、日本及东南亚市场，建立灵活、稳定的协同交付体系。
          </p>
          <div className="delivery-stats">
            <div><strong>3</strong><span>研发与交付基地</span></div>
            <div><strong>Global</strong><span>国际化服务能力</span></div>
          </div>
        </div>
      </section>

      <section className="contact" id="contact">
        <div className="contact-orbit" aria-hidden="true" />
        <p className="kicker"><i /> BUILD THE NEXT, TOGETHER</p>
        <h2>一起，把下一个想法<br />变成增长的现实。</h2>
        <p className="contact-intro">从一个真实业务问题出发，开启你的数字化与智能化升级。</p>
        <a className="contact-button" href="http://120.46.87.172/" target="_blank" rel="noreferrer">
          联系项目团队 <ArrowIcon />
        </a>
        <div className="contact-meta">
          <div><span>SHANGHAI OFFICE</span><p>上海市宝山区顾村顾北东路 575 弄 1-17 号</p></div>
          <div><span>OFFICIAL WEBSITE</span><p>www.aifactory.com</p></div>
        </div>
      </section>

      <footer>
        <img src="/brand/wangcheng-logo-primary.png" alt="上海网橙信息技术有限公司" />
        <p>数字技术产品和服务创新企业</p>
        <div className="footer-links">
          <a href="#about">关于网橙</a>
          <a href="#services">服务能力</a>
          <a href="#industries">行业实践</a>
          <a href="#contact">联系我们</a>
        </div>
        <small>© 2026 上海网橙信息技术有限公司. All rights reserved.</small>
      </footer>
    </main>
  );
}
