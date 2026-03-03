/* main.js
   - Hero particle canvas
   - Reveal on scroll (IntersectionObserver)
   - Parallax suave en watermarks
   - Morph wave on scroll
   - Header scroll state (is-scrolled + shadow)
   - Projects carousel (infinite loop, dots, keyboard, swipe, auto-rotate)
   - i18n EN/ES (slogan "Where Vision Meets Power" stays always in English)
*/

(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // ===== Projects Carousel =====
    (function initCarousel() {
        const track = document.getElementById("carousel-track");
        const dotsEl = document.getElementById("carousel-dots");
        const btnPrev = document.getElementById("carousel-prev");
        const btnNext = document.getElementById("carousel-next");
        if (!track || !dotsEl || !btnPrev || !btnNext) return;

        const slides = Array.from(track.querySelectorAll(".carousel__slide"));
        const total = slides.length;
        let current = 0;    // index of the slide that is "center / active"
        let autoTimer = null;

        // Determine how many slides are visible given the viewport width
        function visibleCount() {
            const vw = window.innerWidth;
            if (vw <= 580) return 1;
            if (vw <= 860) return 2;
            return 3;
        }

        // Build dot buttons once
        slides.forEach((_, i) => {
            const dot = document.createElement("button");
            dot.className = "carousel__dot";
            dot.setAttribute("role", "tab");
            dot.setAttribute("aria-label", `Slide ${i + 1}`);
            dot.addEventListener("click", () => goTo(i));
            dotsEl.appendChild(dot);
        });
        const dots = Array.from(dotsEl.querySelectorAll(".carousel__dot"));

        function getSlideWidth() {
            // Width of one slide + gap (20px)
            return slides[0].getBoundingClientRect().width + 20;
        }

        function render(animated = true) {
            const vc = visibleCount();
            // Center the "current" slide when there are ≥3 visible:
            // offset so that current sits in the middle slot
            const halfVisible = Math.floor(vc / 2);
            let offset = current - halfVisible;

            // Clamp: never show empty space before first or after last
            const maxOffset = total - vc;
            offset = Math.max(0, Math.min(offset, maxOffset));

            const sw = getSlideWidth();
            track.style.transition = animated ? "" : "none";
            track.style.transform = `translateX(-${offset * sw}px)`;

            // Active class
            slides.forEach((sl, i) => sl.classList.toggle("is-active", i === current));

            // Dots
            dots.forEach((d, i) => d.classList.toggle("is-active", i === current));
        }

        function goTo(idx, animated = true) {
            current = Math.max(0, Math.min(idx, total - 1));
            render(animated);
        }

        function next() { goTo((current + 1) % total); }
        function prev() { goTo((current - 1 + total) % total); }

        btnNext.addEventListener("click", () => { stopAuto(); next(); startAuto(); });
        btnPrev.addEventListener("click", () => { stopAuto(); prev(); startAuto(); });

        // Keyboard navigation when carousel is focused
        document.getElementById("projects-carousel")?.addEventListener("keydown", (e) => {
            if (e.key === "ArrowRight") { stopAuto(); next(); startAuto(); }
            else if (e.key === "ArrowLeft") { stopAuto(); prev(); startAuto(); }
        });

        // Touch / swipe support
        let touchX = null;
        track.addEventListener("touchstart", e => { touchX = e.touches[0].clientX; }, { passive: true });
        track.addEventListener("touchend", e => {
            if (touchX === null) return;
            const dx = e.changedTouches[0].clientX - touchX;
            touchX = null;
            if (Math.abs(dx) < 40) return;
            stopAuto();
            dx < 0 ? next() : prev();
            startAuto();
        }, { passive: true });

        // Auto-rotate every 4.5 s (skip if reduced-motion)
        function startAuto() {
            if (prefersReduced) return;
            stopAuto();
            autoTimer = setInterval(next, 4500);
        }
        function stopAuto() {
            clearInterval(autoTimer);
        }

        // Recalculate on resize (debounced)
        let resizeTimer;
        window.addEventListener("resize", () => {
            clearTimeout(resizeTimer);
            resizeTimer = setTimeout(() => render(false), 120);
        }, { passive: true });

        // Also re-render after i18n swaps (give DOM time to settle)
        document.addEventListener("langchange", () => setTimeout(() => render(false), 50));

        // Init
        render(false);
        startAuto();
    })();

    // ===== Header: is-scrolled + shadow =====

    const header = document.querySelector("[data-header]");
    const setHeader = () => {
        if (!header) return;
        const scrolled = window.scrollY > 10;
        header.style.boxShadow = scrolled ? "0 12px 40px rgba(0,0,0,.25)" : "none";
        header.classList.toggle("is-scrolled", scrolled);
    };
    window.addEventListener("scroll", setHeader, { passive: true });
    setHeader();

    // ===== Hero particle canvas =====
    (function initParticles() {
        if (prefersReduced) return;

        const hero = document.querySelector(".hero");
        if (!hero) return;

        const canvas = document.createElement("canvas");
        canvas.id = "hero-canvas";
        canvas.setAttribute("aria-hidden", "true");
        hero.prepend(canvas);

        const ctx = canvas.getContext("2d");
        let W, H, particles;

        const COLORS = [
            "rgba(212,166,76,",   // gold
            "rgba(140,170,255,",  // blue
            "rgba(255,255,255,"   // white
        ];

        function resize() {
            W = canvas.width = hero.offsetWidth;
            H = canvas.height = hero.offsetHeight;
        }

        function createParticle() {
            return {
                x: Math.random() * W,
                y: Math.random() * H,
                r: Math.random() * 2.2 + 0.4,
                vx: (Math.random() - 0.5) * 0.28,
                vy: -(Math.random() * 0.38 + 0.12),
                color: COLORS[Math.floor(Math.random() * COLORS.length)],
                alpha: Math.random() * 0.45 + 0.10,
                life: 0,
                maxLife: Math.random() * 380 + 200
            };
        }

        function init() {
            resize();
            particles = Array.from({ length: 72 }, createParticle);
        }

        let raf;
        function animate() {
            ctx.clearRect(0, 0, W, H);

            particles.forEach((p, i) => {
                p.life++;
                p.x += p.vx;
                p.y += p.vy;

                // fade in / out
                const progress = p.life / p.maxLife;
                const fade = progress < 0.15
                    ? progress / 0.15
                    : progress > 0.75
                        ? 1 - (progress - 0.75) / 0.25
                        : 1;

                ctx.beginPath();
                ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
                ctx.fillStyle = p.color + (p.alpha * fade) + ")";
                ctx.fill();

                if (p.life >= p.maxLife || p.y < -10 || p.x < -10 || p.x > W + 10) {
                    particles[i] = createParticle();
                    particles[i].y = H + 5; // start from bottom
                    particles[i].life = 0;
                }
            });

            raf = requestAnimationFrame(animate);
        }

        // Pause when tab is hidden
        document.addEventListener("visibilitychange", () => {
            if (document.hidden) cancelAnimationFrame(raf);
            else raf = requestAnimationFrame(animate);
        });

        window.addEventListener("resize", () => {
            resize();
        }, { passive: true });

        init();
        animate();
    })();

    // ===== Reveal on scroll (IntersectionObserver) =====
    const reveals = Array.from(document.querySelectorAll(".reveal"));
    if (!prefersReduced && "IntersectionObserver" in window) {
        const io = new IntersectionObserver((entries) => {
            entries.forEach((e) => {
                if (e.isIntersecting) {
                    e.target.classList.add("is-in");
                    io.unobserve(e.target);
                }
            });
        }, { threshold: 0.10 });

        reveals.forEach(el => io.observe(el));
    } else {
        reveals.forEach(el => el.classList.add("is-in"));
    }

    // ===== Parallax suave en watermarks =====
    const parallaxEls = Array.from(document.querySelectorAll(".watermark"));
    const parallax = () => {
        if (prefersReduced) return;
        const y = window.scrollY;
        parallaxEls.forEach((el, i) => {
            const speed = 0.04 + (i * 0.015);
            el.style.transform = `translateY(calc(-50% + ${y * speed}px))`;
        });
    };
    window.addEventListener("scroll", parallax, { passive: true });

    // ===== Morph wave on scroll =====
    const morphPath = document.querySelector("[data-morph-path]");
    if (!prefersReduced && morphPath) {
        const d1 = "M0,80 C240,150 420,20 720,90 C1020,160 1200,40 1440,95 L1440,180 L0,180 Z";
        const d2 = "M0,95 C260,20 460,160 720,80 C980,0 1200,150 1440,85 L1440,180 L0,180 Z";

        let lastTarget = d1;
        const onScrollMorph = () => {
            const rect = morphPath.getBoundingClientRect();
            const inView = rect.top < window.innerHeight && rect.bottom > 0;
            if (!inView) return;

            const t = Math.min(1, Math.max(0,
                (window.innerHeight - rect.top) / (window.innerHeight + rect.height)
            ));
            const target = (t > 0.5) ? d2 : d1;
            if (target === lastTarget) return;
            lastTarget = target;

            morphPath.animate(
                [{ d: morphPath.getAttribute("d") }, { d: target }],
                { duration: 900, easing: "ease-in-out", fill: "forwards" }
            );
            morphPath.setAttribute("d", target);
        };

        window.addEventListener("scroll", onScrollMorph, { passive: true });
        onScrollMorph();
    }

    // ===== i18n EN/ES =====
    // NOTE: "Where Vision Meets Power" (hero__title) has NO data-i18n attribute,
    // so it always stays in English regardless of the selected language.
    const langBtn = document.querySelector("[data-lang-toggle]");
    const flagEl = document.querySelector("[data-lang-flag]");
    const textEl = document.querySelector("[data-lang-text]");

    const flags = {
        en: "assets/flags/flag-en.svg",
        es: "assets/flags/flag-es.svg",
    };

    const dict = {
        en: {
            "nav.about": "About",
            "nav.approach": "Approach",
            "nav.projects": "Projects",
            "nav.global": "Global",
            "nav.contact": "Contact",

            // hero.headline intentionally omitted — title is hardcoded in HTML
            "hero.subheadline": "We help companies define, design and build real Artificial Intelligence solutions by combining strategic creativity and advanced technology.",
            "hero.support": "From idea to impact. From vision to execution.",

            "about.title": "A new way to build Artificial Intelligence",
            "about.text": "The Bull and The Moon was created to bridge the gap between imagination and execution in Artificial Intelligence. We believe AI projects must start with a clear vision and end with powerful, reliable technology. That is why we structured our company around two complementary departments: MOON and BULL. Together, they form a complete AI ecosystem.",

            "moon.title": "MOON – Vision and Strategy",
            "moon.text": "MOON is where ideas are born. We analyze, imagine and define AI projects together with our clients, combining their business knowledge with our expertise in Artificial Intelligence.",
            "moon.li1": "AI consulting and advisory",
            "moon.li2": "State-of-the-art analysis",
            "moon.li3": "Project ideation and definition",
            "moon.li4": "Strategic alignment with business goals",
            "moon.li5": "Local, national and international projects",
            "moon.key": "MOON imagines what AI can be.",

            "bull.title": "BULL – Technology and Power",
            "bull.text": "BULL is where ideas become reality. We develop, integrate and deploy AI solutions using advanced software and hardware systems, ensuring performance, scalability and reliability.",
            "bull.li1": "AI solution development",
            "bull.li2": "System integration",
            "bull.li3": "Advanced infrastructure",
            "bull.li4": "Scalable architectures",
            "bull.li5": "High-performance execution",
            "bull.key": "BULL builds intelligent power.",

            "projects.title": "Projects Developed",
            "projects.text": "Our experience covers multiple industries and use cases, always focused on real impact and measurable results.",
            "projects.c1t": "Online Training Platforms",
            "projects.c1d": "End-to-end AI-powered learning systems.",
            "projects.c2t": "AI-Driven Content Social Networks",
            "projects.c2d": "Automated content generation integrated with profiles.",
            "projects.c3t": "E-commerce & Proprietary System Integration",
            "projects.c3d": "Automation and operational efficiency improvements.",
            "projects.c4t": "Smart & Integrated Websites",
            "projects.c4d": "Intelligent interactive websites integrated with AI services.",
            "projects.c5t": "Decision-Making Dashboards",
            "projects.c5d": "Real-time data analysis for strategic decisions.",
            "projects.more": "…and more.",

            "global.title": "Global Offices",
            "global.text": "We operate internationally, working with clients across different markets and cultures.",

            "why.title": "Why choose us",
            "why.li1": "Strategic and technological expertise in one partner",
            "why.li2": "Clear methodology from idea to execution",
            "why.li3": "Strong focus on real business impact",
            "why.li4": "Scalable and future-proof solutions",
            "why.li5": "International vision with local execution",

            "contact.title": "Contact us",
            "contact.text": "Tell us about your idea, challenge or project. We will help you explore how Artificial Intelligence can create real value.",

            "form.company": "Company Name",
            "form.person": "Contact Person",
            "form.email": "Email",
            "form.domain": "Domain or Domains",
            "form.message": "Message",

            "cta.header": "Start your AI journey",
            "cta.primary": "Start your AI journey",
            "cta.secondary": "View use cases",
            "cta.projects": "Explore projects",
            "cta.send": "Send message",

            // ── Shared project page labels ──
            "proj.back": "← Back to Projects",
            "proj.challenge": "The Challenge",
            "proj.solution": "Our Solution",
            "proj.results": "Results",
            "proj.tech": "Technologies Used",
            "proj.cta.btn": "Talk to us",
            "proj.view": "View project →",

            // ── Project 1: Online Training ──
            "p1.tag": "EdTech · AI",
            "p1.title": "Online Training Platforms",
            "p1.subtitle": "End-to-end AI-powered learning systems that adapt to each learner and scale with your organization.",
            "p1.ch1": "Traditional e-learning platforms struggle to engage learners and adapt to individual progress. Companies investing in employee training face high drop-off rates, inefficient content delivery, and limited visibility into actual learning outcomes.",
            "p1.ch2": "Our clients needed a solution that could handle thousands of concurrent users, personalise learning paths in real time, and provide actionable analytics for L&D teams.",
            "p1.sol1": "We designed and developed a full-stack AI-powered training platform integrating adaptive learning algorithms, natural language processing for content generation, and a real-time recommendation engine.",
            "p1.sol2": "The platform automatically adjusts difficulty, pacing and content format based on each learner's interaction patterns, dramatically improving engagement and knowledge retention.",
            "p1.stat1": "Course completion rate",
            "p1.stat2": "Faster skill acquisition",
            "p1.stat3": "Training cost per employee",
            "p1.cta": "Ready to transform your training programs with AI?",

            // ── Project 2: AI Social Networks ──
            "p2.tag": "Social · GenAI",
            "p2.title": "AI-Driven Content Social Networks",
            "p2.subtitle": "Automated content generation integrated with user profiles to power the next generation of social platforms.",
            "p2.ch1": "Social network operators face an ever-increasing pressure to keep feeds fresh and personalised. Manual content curation is unsustainable at scale, while generic algorithmic feeds fail to build genuine user engagement and community value.",
            "p2.ch2": "The client needed a system capable of generating, filtering and distributing high-quality original content tailored to each user's profile — automatically and at scale.",
            "p2.sol1": "We built a generative AI pipeline deeply integrated with the social graph. The system analyses user interests, interaction history and trending topics to produce contextually relevant posts, images and short-form video scripts.",
            "p2.sol2": "A multi-model ensemble handles content safety, originality scoring and tone calibration, ensuring every piece fits the platform's brand voice and community guidelines.",
            "p2.stat1": "Daily active engagement",
            "p2.stat2": "Content output vs. editorial team",
            "p2.stat3": "Content moderation incidents",
            "p2.cta": "Want to supercharge your platform with AI-generated content?",

            // ── Project 3: E-commerce ──
            "p3.tag": "E-comm · Automation",
            "p3.title": "E-commerce & Proprietary System Integration",
            "p3.subtitle": "Intelligent automation and seamless integration between e-commerce platforms and proprietary business systems.",
            "p3.ch1": "Retail and e-commerce businesses operating at scale struggle with fragmented data across multiple platforms — ERP systems, warehouse management, custom CRMs and third-party marketplaces rarely communicate in real time, creating bottlenecks, stock errors and poor customer experiences.",
            "p3.ch2": "Our client needed a unified, AI-augmented integration layer that could reconcile data from disparate systems, automate key workflows and provide a single source of truth for operations.",
            "p3.sol1": "We engineered a custom middleware platform with AI-powered data mapping and anomaly detection. The system integrates the client's proprietary ERP with their Shopify Plus storefront, three third-party marketplaces and a legacy warehouse management system.",
            "p3.sol2": "Automated AI agents handle order routing, inventory synchronisation and exception management, with predictive restocking recommendations delivered to operations teams in real time.",
            "p3.stat1": "Manual order processing time",
            "p3.stat2": "Inventory accuracy",
            "p3.stat3": "Operational margin improvement",
            "p3.cta": "Need to unify your systems and automate your operations?",

            // ── Project 4: Smart Websites ──
            "p4.tag": "Web · AI Services",
            "p4.title": "Smart & Integrated Websites",
            "p4.subtitle": "Intelligent, interactive websites that connect seamlessly with AI services to deliver truly personalised digital experiences.",
            "p4.ch1": "Modern businesses expect their websites to do far more than display information — they need sites that understand visitor intent, respond dynamically, and convert intelligently. Traditional CMS-based websites can't keep up with the demand for real-time personalisation and intelligent interactions.",
            "p4.ch2": "Our clients needed web presences that integrate AI services natively: conversational interfaces, dynamic content personalisation, intelligent search and automated lead qualification.",
            "p4.sol1": "We design and build websites from the ground up with AI integration at the core — not as an afterthought. Our stack connects the frontend to a suite of AI services including conversational AI, semantic search engines, recommendation systems and real-time A/B testing driven by behavioural models.",
            "p4.sol2": "The result is a website that continuously learns from visitor behaviour, optimises its own content and guides users to conversion through intelligent, context-aware interactions.",
            "p4.stat1": "Qualified lead generation",
            "p4.stat2": "Bounce rate reduction",
            "p4.stat3": "Conversion rate uplift",
            "p4.cta": "Ready to build a website that thinks and converts?",

            // ── Project 5: Decision Dashboards ──
            "p5.tag": "Analytics · BI",
            "p5.title": "Decision-Making Dashboards",
            "p5.subtitle": "Real-time AI-powered analytics dashboards that transform raw data into strategic intelligence for executive teams.",
            "p5.ch1": "Executive teams at fast-growing companies drown in data yet thirst for insight. Legacy BI tools produce static reports hours or days after events occur, making proactive decision-making impossible. Critical signals get lost in spreadsheet noise.",
            "p5.ch2": "Our client needed a real-time intelligence platform that could ingest data from 12 different sources, surface anomalies automatically, predict trends and present everything through an intuitive executive interface — with zero tolerance for lag.",
            "p5.sol1": "We built a custom AI analytics platform with a streaming data pipeline that processes millions of events per day in near real time. Machine learning models continuously monitor KPIs, detect statistically significant deviations and generate natural-language explanations for anomalies.",
            "p5.sol2": "The executive dashboard surfaces prioritised alerts, trend forecasts and scenario simulations, enabling leadership to act on intelligence — not hindsight.",
            "p5.stat1": "Data-to-insight latency",
            "p5.stat2": "Anomaly detection accuracy",
            "p5.stat3": "Decision speed improvement",
            "p5.cta": "Want to turn your data into a strategic advantage?",
        },

        es: {
            "nav.about": "Sobre nosotros",
            "nav.approach": "Enfoque",
            "nav.projects": "Proyectos",
            "nav.global": "Global",
            "nav.contact": "Contacto",

            // hero.headline intentionally omitted — slogan stays in English
            "hero.subheadline": "Ayudamos a las empresas a definir, diseñar y construir soluciones reales de Inteligencia Artificial combinando creatividad estratégica y tecnología avanzada.",
            "hero.support": "De la idea al impacto. De la visión a la ejecución.",

            "about.title": "Una nueva forma de construir Inteligencia Artificial",
            "about.text": "The Bull and The Moon nació para cerrar la brecha entre la imaginación y la ejecución en Inteligencia Artificial. Creemos que los proyectos de IA deben empezar con una visión clara y terminar con tecnología potente y fiable. Por eso estructuramos la empresa en dos departamentos complementarios: MOON y BULL. Juntos forman un ecosistema completo de IA.",

            "moon.title": "MOON – Visión y Estrategia",
            "moon.text": "MOON es donde nacen las ideas. Analizamos, imaginamos y definimos proyectos de IA junto a nuestros clientes, combinando su conocimiento del negocio con nuestra experiencia en Inteligencia Artificial.",
            "moon.li1": "Consultoría y asesoramiento en IA",
            "moon.li2": "Análisis del estado del arte",
            "moon.li3": "Ideación y definición de proyectos",
            "moon.li4": "Alineación estratégica con objetivos de negocio",
            "moon.li5": "Proyectos locales, nacionales e internacionales",
            "moon.key": "MOON imagina lo que la IA puede ser.",

            "bull.title": "BULL – Tecnología y Potencia",
            "bull.text": "BULL es donde las ideas se convierten en realidad. Desarrollamos, integramos y desplegamos soluciones de IA con sistemas avanzados de software y hardware, garantizando rendimiento, escalabilidad y fiabilidad.",
            "bull.li1": "Desarrollo de soluciones de IA",
            "bull.li2": "Integración de sistemas",
            "bull.li3": "Infraestructura avanzada",
            "bull.li4": "Arquitecturas escalables",
            "bull.li5": "Ejecución de alto rendimiento",
            "bull.key": "BULL construye poder inteligente.",

            "projects.title": "Proyectos Desarrollados",
            "projects.text": "Nuestra experiencia cubre múltiples industrias y casos de uso, siempre enfocada en impacto real y resultados medibles.",
            "projects.c1t": "Plataformas de Formación Online",
            "projects.c1d": "Sistemas de aprendizaje de extremo a extremo impulsados por IA.",
            "projects.c2t": "Redes Sociales de Contenido con IA",
            "projects.c2d": "Generación automatizada de contenido integrada con perfiles.",
            "projects.c3t": "E-commerce e Integración con Sistemas Propios",
            "projects.c3d": "Automatización y mejoras de eficiencia operativa.",
            "projects.c4t": "Webs Inteligentes e Integradas",
            "projects.c4d": "Webs interactivas integradas con servicios de IA.",
            "projects.c5t": "Dashboards de Decisión",
            "projects.c5d": "Análisis en tiempo real para decisiones estratégicas.",
            "projects.more": "…y más.",

            "global.title": "Oficinas Globales",
            "global.text": "Operamos internacionalmente, trabajando con clientes en distintos mercados y culturas.",

            "why.title": "Por qué elegirnos",
            "why.li1": "Experiencia estratégica y tecnológica en un solo partner",
            "why.li2": "Metodología clara desde la idea hasta la ejecución",
            "why.li3": "Enfoque fuerte en impacto real de negocio",
            "why.li4": "Soluciones escalables y preparadas para el futuro",
            "why.li5": "Visión internacional con ejecución local",

            "contact.title": "Contacto",
            "contact.text": "Cuéntanos tu idea, reto o proyecto. Te ayudaremos a explorar cómo la Inteligencia Artificial puede crear valor real.",

            "form.company": "Nombre de la empresa",
            "form.person": "Persona de contacto",
            "form.email": "Email",
            "form.domain": "Sector o sectores",
            "form.message": "Mensaje",

            "cta.header": "Comienza tu proyecto de IA",
            "cta.primary": "Comienza tu proyecto de IA",
            "cta.secondary": "Ver casos de uso",
            "cta.projects": "Explorar proyectos",
            "cta.send": "Enviar mensaje",

            // ── Etiquetas compartidas de páginas de proyecto ──
            "proj.back": "← Volver a Proyectos",
            "proj.challenge": "El Reto",
            "proj.solution": "Nuestra Solución",
            "proj.results": "Resultados",
            "proj.tech": "Tecnologías Utilizadas",
            "proj.cta.btn": "Hablemos",
            "proj.view": "Ver proyecto →",

            // ── Proyecto 1: Formación Online ──
            "p1.tag": "EdTech · IA",
            "p1.title": "Plataformas de Formación Online",
            "p1.subtitle": "Sistemas de aprendizaje de extremo a extremo impulsados por IA que se adaptan a cada alumno y escalan con tu organización.",
            "p1.ch1": "Las plataformas de e-learning tradicionales tienen dificultades para enganchar a los alumnos y adaptarse al progreso individual. Las empresas que invierten en formación se enfrentan a altas tasas de abandono, entrega de contenido ineficiente y escasa visibilidad sobre los resultados reales de aprendizaje.",
            "p1.ch2": "Nuestros clientes necesitaban una solución capaz de gestionar miles de usuarios simultáneos, personalizar rutas de aprendizaje en tiempo real y proporcionar analíticas accionables para los equipos de L&D.",
            "p1.sol1": "Diseñamos y desarrollamos una plataforma de formación full-stack impulsada por IA que integra algoritmos de aprendizaje adaptativo, procesamiento de lenguaje natural para la generación de contenidos y un motor de recomendación en tiempo real.",
            "p1.sol2": "La plataforma ajusta automáticamente la dificultad, el ritmo y el formato del contenido en función de los patrones de interacción de cada alumno, mejorando drásticamente el compromiso y la retención del conocimiento.",
            "p1.stat1": "Tasa de finalización de cursos",
            "p1.stat2": "Adquisición de habilidades más rápida",
            "p1.stat3": "Coste de formación por empleado",
            "p1.cta": "¿Listo para transformar tus programas de formación con IA?",

            // ── Proyecto 2: Redes Sociales con IA ──
            "p2.tag": "Social · GenIA",
            "p2.title": "Redes Sociales de Contenido con IA",
            "p2.subtitle": "Generación automatizada de contenido integrada con perfiles de usuario para impulsar la próxima generación de plataformas sociales.",
            "p2.ch1": "Los operadores de redes sociales se enfrentan a una presión creciente para mantener los feeds frescos y personalizados. La curación manual de contenidos es insostenible a escala, mientras que los feeds algorítmicos genéricos no logran construir un compromiso real ni valor de comunidad.",
            "p2.ch2": "El cliente necesitaba un sistema capaz de generar, filtrar y distribuir contenido original de alta calidad adaptado al perfil de cada usuario, de forma automática y a escala.",
            "p2.sol1": "Construimos un pipeline de IA generativa profundamente integrado con el grafo social. El sistema analiza los intereses del usuario, el historial de interacciones y los temas tendencia para producir publicaciones, imágenes y guiones de vídeo contextualmente relevantes.",
            "p2.sol2": "Un ensemble de múltiples modelos gestiona la seguridad del contenido, la puntuación de originalidad y la calibración del tono, asegurando que cada pieza encaja con la voz de la marca y las normas de la comunidad.",
            "p2.stat1": "Engagement diario activo",
            "p2.stat2": "Producción vs. equipo editorial",
            "p2.stat3": "Incidencias de moderación",
            "p2.cta": "¿Quieres potenciar tu plataforma con contenido generado por IA?",

            // ── Proyecto 3: E-commerce ──
            "p3.tag": "E-comm · Automatización",
            "p3.title": "E-commerce e Integración de Sistemas Propios",
            "p3.subtitle": "Automatización inteligente e integración fluida entre plataformas de e-commerce y sistemas propios de negocio.",
            "p3.ch1": "Los negocios de retail y e-commerce a escala sufren datos fragmentados en múltiples plataformas — los ERPs, la gestión de almacén, los CRMs personalizados y los marketplaces de terceros raramente se comunican en tiempo real, generando cuellos de botella, errores de stock y malas experiencias de cliente.",
            "p3.ch2": "Nuestro cliente necesitaba una capa de integración unificada y aumentada con IA capaz de reconciliar datos de sistemas dispares, automatizar flujos de trabajo clave y proporcionar una única fuente de verdad para las operaciones.",
            "p3.sol1": "Diseñamos una plataforma de middleware personalizada con mapeo de datos impulsado por IA y detección de anomalías. El sistema integra el ERP propio del cliente con su tienda Shopify Plus, tres marketplaces externos y un sistema legado de gestión de almacén.",
            "p3.sol2": "Agentes de IA automatizados gestionan el enrutamiento de pedidos, la sincronización de inventario y la gestión de excepciones, con recomendaciones de reposición predictiva entregadas a los equipos de operaciones en tiempo real.",
            "p3.stat1": "Tiempo de procesamiento manual de pedidos",
            "p3.stat2": "Precisión de inventario",
            "p3.stat3": "Mejora del margen operativo",
            "p3.cta": "¿Necesitas unificar tus sistemas y automatizar tus operaciones?",

            // ── Proyecto 4: Webs Inteligentes ──
            "p4.tag": "Web · Servicios IA",
            "p4.title": "Webs Inteligentes e Integradas",
            "p4.subtitle": "Sitios web inteligentes e interactivos que se conectan de forma fluida con servicios de IA para ofrecer experiencias digitales verdaderamente personalizadas.",
            "p4.ch1": "Las empresas modernas esperan que sus webs hagan mucho más que mostrar información — necesitan sitios que entiendan la intención del visitante, respondan de forma dinámica y conviertan de manera inteligente. Las webs basadas en CMS tradicionales no pueden seguir el ritmo de la demanda de personalización en tiempo real e interacciones inteligentes.",
            "p4.ch2": "Nuestros clientes necesitaban presencias web que integren servicios de IA de forma nativa: interfaces conversacionales, personalización dinámica de contenido, búsqueda inteligente y cualificación automatizada de leads.",
            "p4.sol1": "Diseñamos y construimos sitios web desde cero con la integración de IA en el núcleo, no como un extra. Nuestro stack conecta el frontend con un conjunto de servicios de IA que incluyen IA conversacional, motores de búsqueda semántica, sistemas de recomendación y tests A/B en tiempo real impulsados por modelos de comportamiento.",
            "p4.sol2": "El resultado es un sitio web que aprende continuamente del comportamiento de los visitantes, optimiza su propio contenido y guía a los usuarios hacia la conversión mediante interacciones inteligentes y contextuales.",
            "p4.stat1": "Generación de leads cualificados",
            "p4.stat2": "Reducción de tasa de rebote",
            "p4.stat3": "Incremento de tasa de conversión",
            "p4.cta": "¿Listo para construir una web que piensa y convierte?",

            // ── Proyecto 5: Dashboards de Decisión ──
            "p5.tag": "Analítica · BI",
            "p5.title": "Dashboards de Toma de Decisiones",
            "p5.subtitle": "Dashboards de analítica en tiempo real impulsados por IA que transforman datos brutos en inteligencia estratégica para equipos directivos.",
            "p5.ch1": "Los equipos directivos de empresas en crecimiento se ahogan en datos pero tienen sed de insights. Las herramientas de BI heredadas producen informes estáticos horas o días después de que ocurran los eventos, haciendo imposible la toma de decisiones proactiva. Las señales críticas se pierden en el ruido de las hojas de cálculo.",
            "p5.ch2": "Nuestro cliente necesitaba una plataforma de inteligencia en tiempo real capaz de ingestar datos de 12 fuentes distintas, detectar anomalías automáticamente, predecir tendencias y presentar todo a través de una interfaz ejecutiva intuitiva, con tolerancia cero a la latencia.",
            "p5.sol1": "Construimos una plataforma de analítica con IA personalizada con un pipeline de datos en streaming que procesa millones de eventos al día en tiempo casi real. Los modelos de machine learning monitorizan continuamente los KPIs, detectan desviaciones estadísticamente significativas y generan explicaciones en lenguaje natural sobre las anomalías.",
            "p5.sol2": "El dashboard ejecutivo muestra alertas priorizadas, previsiones de tendencias y simulaciones de escenarios, permitiendo al liderazgo actuar sobre la inteligencia, no sobre el pasado.",
            "p5.stat1": "Latencia dato-a-insight",
            "p5.stat2": "Precisión de detección de anomalías",
            "p5.stat3": "Mejora de la velocidad de decisión",
            "p5.cta": "¿Quieres convertir tus datos en una ventaja estratégica?",
        }
    };

    let current = "en";

    function applyLang(lang) {
        current = lang;
        document.documentElement.lang = lang;

        document.querySelectorAll("[data-i18n]").forEach((el) => {
            const key = el.getAttribute("data-i18n");
            const value = dict[lang]?.[key];
            if (value) el.textContent = value;
        });

        if (flagEl) flagEl.src = flags[lang];
        // Show the OTHER language — the one the user would switch TO (UX standard)
        if (textEl) textEl.textContent = (lang === "en" ? "ES" : "EN");
    }

    // Initial: EN
    applyLang("en");

    if (langBtn) {
        langBtn.addEventListener("click", () => {
            const next = (current === "en") ? "es" : "en";
            applyLang(next);
        });
    }
})();