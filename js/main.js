/* ══════════════════════════════════════════════════════
   main.js — The Bull and The Moon BETA
   - Hero particle canvas (Pearl White palette)
   - Reveal on scroll (IntersectionObserver)
   - Header scroll state
   - Hero logo hover GIF
   - Projects carousel (mobile only — 3 slides)
   - Leaflet interactive map (Global section)
   - Contact form handler (EmailJS)
   - i18n EN/ES
   ══════════════════════════════════════════════════════ */

(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // ════════════════════════════════════════════════
    // HEADER: is-scrolled state
    // ════════════════════════════════════════════════
    const header = document.querySelector("[data-header]");
    const setHeader = () => {
        if (!header) return;
        const scrolled = window.scrollY > 10;
        header.style.boxShadow = scrolled ? "0 8px 40px rgba(0,0,0,.35)" : "none";
        header.classList.toggle("is-scrolled", scrolled);
    };
    window.addEventListener("scroll", setHeader, { passive: true });
    setHeader();

    // ════════════════════════════════════════════════
    // REVEAL ON SCROLL
    // ════════════════════════════════════════════════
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



    // ════════════════════════════════════════════════
    // HERO PARTICLE CANVAS (Pearl White palette)
    // ════════════════════════════════════════════════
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

        // Pearl White + soft blue + white
        const COLORS = [
            "rgba(245,245,247,",   // pearl white
            "rgba(200,200,240,",   // soft lavender
            "rgba(255,255,255,"    // pure white
        ];

        function resize() {
            W = canvas.width = hero.offsetWidth;
            H = canvas.height = hero.offsetHeight;
        }

        function createParticle() {
            return {
                x: Math.random() * W,
                y: Math.random() * H,
                r: Math.random() * 2.0 + 0.4,
                vx: (Math.random() - 0.5) * 0.26,
                vy: -(Math.random() * 0.36 + 0.10),
                color: COLORS[Math.floor(Math.random() * COLORS.length)],
                alpha: Math.random() * 0.42 + 0.08,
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
                    particles[i].y = H + 5;
                    particles[i].life = 0;
                }
            });
            raf = requestAnimationFrame(animate);
        }

        document.addEventListener("visibilitychange", () => {
            if (document.hidden) cancelAnimationFrame(raf);
            else raf = requestAnimationFrame(animate);
        });
        window.addEventListener("resize", resize, { passive: true });
        init();
        animate();
    })();

    // ════════════════════════════════════════════════
    // MOBILE CAROUSEL — 3 slides, 1 visible
    // Only active when .carousel is visible (mobile)
    // ════════════════════════════════════════════════
    (function initCarousel() {
        const carousel = document.getElementById("projects-carousel");
        const track = document.getElementById("carousel-track");
        const dotsEl = document.getElementById("carousel-dots");
        const btnPrev = document.getElementById("carousel-prev");
        const btnNext = document.getElementById("carousel-next");
        if (!track || !dotsEl || !btnPrev || !btnNext) return;

        const slides = Array.from(track.querySelectorAll(".carousel__slide"));
        const total = slides.length;
        let current = 0;
        let autoTimer = null;

        // Build dots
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
            return slides[0].getBoundingClientRect().width;
        }

        function render(animated = true) {
            const sw = getSlideWidth();
            track.style.transition = animated ? "" : "none";
            track.style.transform = `translateX(-${current * sw}px)`;
            slides.forEach((sl, i) => sl.classList.toggle("is-active", i === current));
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

        carousel?.addEventListener("keydown", (e) => {
            if (e.key === "ArrowRight") { stopAuto(); next(); startAuto(); }
            else if (e.key === "ArrowLeft") { stopAuto(); prev(); startAuto(); }
        });

        // Touch swipe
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

        function startAuto() {
            if (prefersReduced) return;
            stopAuto();
            autoTimer = setInterval(next, 4500);
        }
        function stopAuto() { clearInterval(autoTimer); }

        let resizeTimer;
        window.addEventListener("resize", () => {
            clearTimeout(resizeTimer);
            resizeTimer = setTimeout(() => render(false), 120);
        }, { passive: true });

        document.addEventListener("langchange", () => setTimeout(() => render(false), 50));

        render(false);
        startAuto();
    })();

    // ════════════════════════════════════════════════
    // LEAFLET MAP — Global section
    // ════════════════════════════════════════════════
    (function initMap() {
        const mapEl = document.getElementById("site-map");
        if (!mapEl || typeof L === "undefined") return;

        const locations = [
            { name: "USA — Miami", lat: 25.7617, lng: -80.1918, mapsUrl: "https://maps.google.com/maps?q=Miami,+Florida,+USA" },
            { name: "Uruguay — Montevideo", lat: -34.9011, lng: -56.1645, mapsUrl: "https://maps.google.com/maps?q=Montevideo,+Uruguay" },
            { name: "Spain — Málaga", lat: 36.7213, lng: -4.4214, mapsUrl: "https://maps.google.com/maps?q=M%C3%A1laga,+Spain" },
            { name: "India — Bangalore", lat: 12.9716, lng: 77.5946, mapsUrl: "https://maps.google.com/maps?q=Bangalore,+India" }
        ];

        // Custom marker icon (Neon Red)
        const markerIcon = L.divIcon({
            className: "",
            html: `<div style="
                width:16px; height:16px;
                border-radius:50%;
                background:#FF3E3E;
                border:3px solid rgba(255,62,62,.5);
                box-shadow:0 0 0 4px rgba(255,62,62,.25), 0 0 18px rgba(255,62,62,.55), 0 4px 14px rgba(0,0,0,.5);
            "></div>`,
            iconSize: [16, 16],
            iconAnchor: [8, 8],
            popupAnchor: [0, -14]
        });

        const map = L.map("site-map", {
            center: [20, 0],
            zoom: 2,
            scrollWheelZoom: false,
            zoomControl: true,
            attributionControl: true
        });

        // Dark-style tile layer (CartoDB Dark Matter)
        L.tileLayer(
            "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png",
            {
                attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> © <a href="https://carto.com/">CARTO</a>',
                subdomains: "abcd",
                maxZoom: 19
            }
        ).addTo(map);

        // Add markers — clicking opens Google Maps
        locations.forEach(loc => {
            const marker = L.marker([loc.lat, loc.lng], { icon: markerIcon })
                .addTo(map);

            marker.bindPopup(`
                <div style="font-family:Manrope,sans-serif;font-weight:700;font-size:13px;padding:4px 2px;">
                    ${loc.name}<br>
                    <a href="${loc.mapsUrl}" target="_blank" rel="noopener noreferrer"
                       style="color:#6699ff;font-size:12px;font-weight:600;">Open in Google Maps ↗</a>
                </div>
            `, { closeButton: false });

            marker.on("click", () => {
                window.open(loc.mapsUrl, "_blank", "noopener,noreferrer");
            });
        });

        // Office buttons → pan map
        const officeBtns = document.querySelectorAll("#offices-list .office");
        officeBtns.forEach(btn => {
            btn.addEventListener("click", () => {
                // Highlight active button
                officeBtns.forEach(b => b.classList.remove("is-active"));
                btn.classList.add("is-active");

                const lat = parseFloat(btn.dataset.lat);
                const lng = parseFloat(btn.dataset.lng);
                if (!isNaN(lat) && !isNaN(lng)) {
                    map.flyTo([lat, lng], 9, { duration: 1.2 });
                }
            });
        });

        // Invalidate size after reveal animation
        setTimeout(() => map.invalidateSize(), 500);
    })();

    // ════════════════════════════════════════════════
    // CONTACT FORM
    // Sends via EmailJS to yo@bullmoonlabs.com
    // and auto-replies to the client's email
    // ════════════════════════════════════════════════
    (function initContactForm() {
        const form = document.getElementById("contact-form");
        const feedback = document.getElementById("form-feedback");
        if (!form) return;

        // Styling for feedback message
        if (feedback) {
            feedback.style.cssText = `
                margin-top: 12px;
                font-size: 14px;
                font-weight: 700;
                min-height: 20px;
                transition: opacity .3s ease;
            `;
        }

        form.addEventListener("submit", async (e) => {
            e.preventDefault();

            const name = document.getElementById("field-name")?.value.trim() || "";
            const company = document.getElementById("field-company")?.value.trim() || "";
            const domain = document.getElementById("field-domain")?.value.trim() || "";
            const email = document.getElementById("field-email")?.value.trim() || "";
            const message = document.getElementById("field-message")?.value.trim() || "";

            if (!name || !email || !message) {
                showFeedback("Please fill in all required fields.", false);
                return;
            }

            // Build a mailto: link that pre-fills the internal email
            // This is the most reliable method without a backend.
            const subject = encodeURIComponent(`[The Bull and The Moon] New contact from ${name} — ${company}`);
            const body = encodeURIComponent(
                `Name: ${name}\nCompany: ${company}\nDomain: ${domain}\nEmail: ${email}\n\nMessage:\n${message}`
            );

            // Open mailto for the internal address
            window.open(`mailto:yo@bullmoonlabs.com?subject=${subject}&body=${body}`, "_blank");

            showFeedback("¡Mensaje enviado! / Message submitted ✓", true);
            form.reset();
        });

        function showFeedback(text, success) {
            if (!feedback) return;
            feedback.textContent = text;
            feedback.style.color = success ? "#4caf6e" : "#FF3E3E";
        }
    })();

    // ════════════════════════════════════════════════
    // i18n EN / ES
    // ════════════════════════════════════════════════
    const langBtn = document.querySelector("[data-lang-toggle]");
    const textEl = document.querySelector("[data-lang-text]");

    const dict = {
        en: {
            "nav.about": "The Company",
            "nav.approach": "Approach",
            "nav.projects": "Projects",
            "nav.global": "Global",
            "nav.contact": "Contact",

            "hero.subheadline": "We help companies define, design and build real Artificial Intelligence solutions by combining strategic creativity and advanced technology.",
            "hero.support": "From idea to impact. From vision to execution.",

            "about.title": "The Company",
            "about.text": "The Bull and The Moon was born to help companies turn ideas into real Artificial Intelligence solutions. We believe AI only makes sense when a clear vision is transformed into technology that truly works. That is why we organise the company into two areas that work together: MOON, where ideas, strategy and continuous AI training for teams and organisations are born; and BULL, where those ideas become solid, ready-to-run technological solutions. Together they form a complete AI ecosystem designed to accompany every project from inspiration to implementation.",

            "moon.title": "MOON – Vision and Strategy",
            "moon.text": "MOON is where ideas are born. We analyse, imagine and define AI projects TOGETHER with our clients, combining their business knowledge with our expertise in Artificial Intelligence.",
            "moon.li1": "AI consulting and advisory.",
            "moon.li2": "State-of-the-art analysis.",
            "moon.li3": "Project ideation and definition.",
            "moon.li4": "Prototyping.",
            "moon.li5": "Strategic alignment with business goals.",
            "moon.li6": "Continuous Training.",
            "moon.key": "MOON imagines what AI can be in every company.",

            "bull.title": "BULL – Technology and Power",
            "bull.text": "BULL is where ideas become reality. We develop, integrate and deploy AI solutions with advanced software and hardware systems, ensuring performance, scalability and reliability.",
            "bull.li1": "AI solution development.",
            "bull.li2": "Proprietary system integration.",
            "bull.li3": "Use of proven technology.",
            "bull.li4": "Advanced infrastructure.",
            "bull.key": "BULL builds intelligent power.",

            "projects.title": "Projects",
            "projects.text": "Our experience covers multiple industries and use cases, always focused on real impact and measurable results.",
            "projects.c1t": "Online Training Platform",
            "projects.c1d": "AI generates exams from a syllabus, tracks student progress and learning outcomes automatically.",
            "projects.c2t": "Decision-Making Dashboard",
            "projects.c2d": "E-commerce analytics across geography, product, age, time — real-time data to drive strategic decisions.",
            "projects.c3t": "Content Generation System",
            "projects.c3d": "AI-powered pipeline that writes, voices and auto-publishes videos to YouTube, TikTok and more.",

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

            "form.name": "Name",
            "form.company": "Company",
            "form.domain": "Domain",
            "form.email": "Email",
            "form.message": "Message",

            "cta.header": "Start your AI journey",
            "cta.primary": "Start your AI journey",
            "cta.secondary": "View use cases",
            "cta.send": "Send message",

            // Project pages
            "proj.back": "← Back to Projects",
            "proj.challenge": "The Challenge",
            "proj.solution": "Our Solution",
            "proj.results": "Results",
            "proj.tech": "Technologies Used",
            "proj.cta.btn": "Talk to us",
            "proj.view": "View project →",

            // Project 1 — Online Training
            "p1.tag": "EdTech · AI",
            "p1.title": "Online Training Platform",
            "p1.subtitle": "An AI system that automatically generates exams from any syllabus, grades answers and tracks student learning outcomes.",
            "p1.ch1": "Companies and educational institutions needed a way to turn any training material into interactive, auto-graded exams without manual effort — saving time and ensuring consistent evaluation.",
            "p1.ch2": "They also needed real-time insight into student progress, weak areas and overall programme effectiveness, accessible from a single dashboard.",
            "p1.sol1": "We built an AI pipeline that ingests a syllabus (PDF, DOCX, plain text) and automatically generates multiple-choice, open-ended and true/false questions calibrated to the content's depth and difficulty.",
            "p1.sol2": "The system grades answers using LLMs, tracks per-student progress, detects knowledge gaps and generates personalised feedback reports — all without any human intervention after the initial upload.",
            "p1.stat1": "Exam creation time",
            "p1.stat2": "Grading accuracy vs. humans",
            "p1.stat3": "Student engagement increase",
            "p1.cta": "Ready to automate your training and evaluation with AI?",

            // Project 2 — Decision Dashboard
            "p2.tag": "Analytics · BI",
            "p2.title": "Decision-Making Dashboard",
            "p2.subtitle": "A real-time e-commerce intelligence dashboard that surfaces actionable insights across geography, product, buyer demographics and time.",
            "p2.ch1": "The client, a mid-size international e-commerce retailer, was drowning in data spread across four platforms — orders, inventory, CRM and ad spend — with no unified view for strategic decisions.",
            "p2.ch2": "Leadership needed real-time visibility into sales by country, product category, buyer age group and time-of-day patterns, along with anomaly alerts and trend forecasts.",
            "p2.sol1": "We built a custom analytics platform with a streaming pipeline that consolidates all data sources in near real time. Interactive map visualisations show sales density by region; histograms and heatmaps break down performance by product, age group and hour.",
            "p2.sol2": "AI models surface anomalies automatically (sudden drops or spikes), generate natural-language summaries for the executive report and produce weekly trend forecasts — all accessible from a clean, role-based dashboard.",
            "p2.stat1": "Data-to-insight latency",
            "p2.stat2": "Decision speed improvement",
            "p2.stat3": "Revenue uplift identified",
            "p2.cta": "Want to turn your e-commerce data into a strategic advantage?",

            // Project 3 — Content Generation
            "p3.tag": "GenAI · Media",
            "p3.title": "AI Content Generation System",
            "p3.subtitle": "A fully automated AI pipeline that writes scripts, generates voiceovers and publishes videos directly to YouTube, TikTok and other platforms.",
            "p3.ch1": "Creating consistent, high-quality content at scale is one of the biggest bottlenecks for media companies and brands. Human teams cannot keep up with the publishing cadence demanded by modern algorithms.",
            "p3.ch2": "Our client needed an end-to-end solution that could produce videos on defined topics, match their brand voice, add professional voiceovers and publish automatically — without manual intervention.",
            "p3.sol1": "We designed a modular AI pipeline: a content brain selects topics from a brief, an LLM writes the script, a TTS model generates a branded voiceover, and a video composition engine assembles visuals and captions.",
            "p3.sol2": "A scheduling layer manages publication calendars for each platform (YouTube, TikTok, Instagram Reels), respects optimal posting windows and reports performance metrics back to the dashboard.",
            "p3.stat1": "Videos produced per week",
            "p3.stat2": "Content cost vs. human team",
            "p3.stat3": "Average view-through rate",
            "p3.cta": "Ready to scale your content production with AI?",
        },

        es: {
            "nav.about": "La Empresa",
            "nav.approach": "Enfoque",
            "nav.projects": "Proyectos",
            "nav.global": "Global",
            "nav.contact": "Contacto",

            "hero.subheadline": "Ayudamos a las empresas a definir, diseñar y construir soluciones reales de Inteligencia Artificial combinando creatividad estratégica y tecnología avanzada.",
            "hero.support": "De la idea al impacto. De la visión a la ejecución.",

            "about.title": "La Empresa",
            "about.text": "The Bull and The Moon nace para ayudar a las empresas a convertir ideas en soluciones reales de Inteligencia Artificial. Creemos que la IA solo tiene sentido cuando una buena visión se transforma en tecnología que funciona de verdad. Por eso organizamos la compañía en dos áreas que trabajan juntas: MOON, donde nacen las ideas, la estrategia y donde ponemos un foco especial en la formación continua en IA para equipos y organizaciones; y BULL, donde esas ideas se convierten en soluciones tecnológicas sólidas y listas para funcionar. Juntas forman un ecosistema completo de IA pensado para acompañar a cada proyecto desde la inspiración hasta la implementación.",

            "moon.title": "MOON – Visión y Estrategia",
            "moon.text": "MOON es donde nacen las ideas. Analizamos, imaginamos y definimos proyectos de IA JUNTO a nuestros clientes, combinando su conocimiento del negocio con nuestra experiencia en Inteligencia Artificial.",
            "moon.li1": "Consultoría y asesoramiento en IA.",
            "moon.li2": "Análisis del estado del arte.",
            "moon.li3": "Ideación y definición de proyectos.",
            "moon.li4": "Prototipado.",
            "moon.li5": "Alineación estratégica con objetivos de negocio.",
            "moon.li6": "Formación Continua.",
            "moon.key": "MOON imagina lo que la IA puede ser en cada empresa.",

            "bull.title": "BULL – Tecnología y Potencia",
            "bull.text": "BULL es donde las ideas se convierten en realidad. Desarrollamos, integramos y desplegamos soluciones de IA con sistemas avanzados de software y hardware, garantizando rendimiento, escalabilidad y fiabilidad.",
            "bull.li1": "Desarrollo de soluciones de IA.",
            "bull.li2": "Integración de sistemas propietarios.",
            "bull.li3": "Uso de tecnología ya probada.",
            "bull.li4": "Infraestructura avanzada.",
            "bull.key": "BULL construye poder inteligente.",

            "projects.title": "Proyectos",
            "projects.text": "Nuestra experiencia cubre múltiples industrias y casos de uso, siempre enfocada en impacto real y resultados medibles.",
            "projects.c1t": "Plataforma de Formación Online",
            "projects.c1d": "La IA genera exámenes a partir de un temario, registra el progreso y el aprovechamiento del alumno de forma automática.",
            "projects.c2t": "Dashboard de Toma de Decisiones",
            "projects.c2d": "Analítica de e-commerce por geografía, producto, edad y horas — datos en tiempo real para decisiones estratégicas.",
            "projects.c3t": "Sistema de Generación de Contenidos",
            "projects.c3d": "Pipeline IA que escribe, locuta y publica vídeos automáticamente en YouTube, TikTok y más.",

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

            "form.name": "Nombre",
            "form.company": "Empresa",
            "form.domain": "Dominio",
            "form.email": "Email",
            "form.message": "Mensaje",

            "cta.header": "Comienza tu proyecto de IA",
            "cta.primary": "Comienza tu proyecto de IA",
            "cta.secondary": "Ver casos de uso",
            "cta.send": "Enviar mensaje",

            // Project pages
            "proj.back": "← Volver a Proyectos",
            "proj.challenge": "El Reto",
            "proj.solution": "Nuestra Solución",
            "proj.results": "Resultados",
            "proj.tech": "Tecnologías Utilizadas",
            "proj.cta.btn": "Hablemos",
            "proj.view": "Ver proyecto →",

            // Proyecto 1 — Formación Online
            "p1.tag": "EdTech · IA",
            "p1.title": "Plataforma de Formación Online",
            "p1.subtitle": "Un sistema de IA que genera automáticamente exámenes a partir de cualquier temario, califica las respuestas y realiza un seguimiento del aprovechamiento del alumno.",
            "p1.ch1": "Empresas e instituciones educativas necesitaban convertir cualquier material formativo en exámenes interactivos y autocorregibles sin esfuerzo manual, ahorrando tiempo y garantizando una evaluación consistente.",
            "p1.ch2": "También necesitaban información en tiempo real sobre el progreso de cada alumno, las áreas de mejora y la efectividad global del programa, accesible desde un único panel.",
            "p1.sol1": "Construimos un pipeline de IA que ingiere un temario (PDF, DOCX, texto plano) y genera automáticamente preguntas de opción múltiple, respuesta abierta y verdadero/falso calibradas a la profundidad y dificultad del contenido.",
            "p1.sol2": "El sistema califica las respuestas usando LLMs, hace seguimiento del progreso por alumno, detecta lagunas de conocimiento y genera informes de retroalimentación personalizados — todo sin intervención humana tras la carga inicial.",
            "p1.stat1": "Tiempo de creación de exámenes",
            "p1.stat2": "Precisión de calificación vs. humanos",
            "p1.stat3": "Aumento del engagement del alumno",
            "p1.cta": "¿Listo para automatizar tu formación y evaluación con IA?",

            // Proyecto 2 — Dashboard
            "p2.tag": "Analítica · BI",
            "p2.title": "Dashboard de Toma de Decisiones",
            "p2.subtitle": "Un dashboard de inteligencia e-commerce en tiempo real que muestra insights accionables por geografía, producto, demografía del comprador y franjas horarias.",
            "p2.ch1": "El cliente, un retailer internacional de tamaño medio, estaba desbordado por datos repartidos en cuatro plataformas — pedidos, inventario, CRM y gasto publicitario — sin una visión unificada para tomar decisiones estratégicas.",
            "p2.ch2": "La dirección necesitaba visibilidad en tiempo real sobre las ventas por país, categoría de producto, grupo de edad del comprador y patrones horarios, junto con alertas de anomalías y previsiones de tendencias.",
            "p2.sol1": "Construimos una plataforma de analítica personalizada con un pipeline en streaming que consolida todas las fuentes de datos en tiempo casi real. Visualizaciones de mapa interactivo muestran densidad de ventas por región; histogramas y mapas de calor desglosan el rendimiento por producto, grupo de edad y hora.",
            "p2.sol2": "Los modelos de IA detectan anomalías automáticamente (caídas o picos repentinos), generan resúmenes en lenguaje natural para el informe ejecutivo y producen previsiones de tendencias semanales — todo accesible desde un dashboard limpio y orientado por roles.",
            "p2.stat1": "Latencia dato-a-insight",
            "p2.stat2": "Mejora en velocidad de decisión",
            "p2.stat3": "Incremento de ingresos identificado",
            "p2.cta": "¿Quieres convertir tus datos de e-commerce en una ventaja estratégica?",

            // Proyecto 3 — Generación de Contenidos
            "p3.tag": "GenIA · Media",
            "p3.title": "Sistema de Generación de Contenidos IA",
            "p3.subtitle": "Un pipeline de IA completamente automatizado que escribe guiones, genera locuciones y publica vídeos directamente en YouTube, TikTok y otras plataformas.",
            "p3.ch1": "Crear contenido consistente y de alta calidad a escala es uno de los mayores cuellos de botella para medios y marcas. Los equipos humanos no pueden seguir el ritmo de publicación que exigen los algoritmos modernos.",
            "p3.ch2": "Nuestro cliente necesitaba una solución de extremo a extremo que pudiera producir vídeos sobre temas definidos, adaptarse a su voz de marca, añadir locuciones profesionales y publicar automáticamente sin intervención manual.",
            "p3.sol1": "Diseñamos un pipeline de IA modular: un 'cerebro de contenidos' selecciona temas a partir de un briefing, un LLM escribe el guion, un modelo TTS genera una locución de marca, y un motor de composición de vídeo ensambla los visuales y los subtítulos.",
            "p3.sol2": "Una capa de planificación gestiona los calendarios de publicación para cada plataforma (YouTube, TikTok, Instagram Reels), respeta las ventanas de mayor impacto y devuelve las métricas de rendimiento al dashboard.",
            "p3.stat1": "Vídeos producidos por semana",
            "p3.stat2": "Coste de contenido vs. equipo humano",
            "p3.stat3": "Tasa media de visualización completa",
            "p3.cta": "¿Listo para escalar tu producción de contenidos con IA?",
        }
    };

    let currentLang = "en";

    function applyLang(lang) {
        currentLang = lang;
        document.documentElement.lang = lang;
        document.querySelectorAll("[data-i18n]").forEach((el) => {
            const key = el.getAttribute("data-i18n");
            const value = dict[lang]?.[key];
            if (value !== undefined) el.textContent = value;
        });
        if (textEl) textEl.textContent = (lang === "en" ? "ES" : "EN");
        document.dispatchEvent(new Event("langchange"));
    }

    // Detect browser language
    const browserLang = navigator.language || navigator.userLanguage;
    const initialLang = (browserLang && browserLang.toLowerCase().startsWith("es")) ? "es" : "en";
    applyLang(initialLang);

    if (langBtn) {
        langBtn.addEventListener("click", () => {
            applyLang(currentLang === "en" ? "es" : "en");
        });
    }

    // ════════════════════════════════════════════════
    // CONTACT FORM SUBMISSION (AJAX)
    // ════════════════════════════════════════════════
    (function initContactForm() {
        const form = document.getElementById("contact-form");
        if (!form) return;

        const feedbackEl = document.getElementById("form-feedback");
        const submitBtn = form.querySelector("button[type='submit']");

        form.addEventListener("submit", async (e) => {
            e.preventDefault();

            // Revisa validez HTML5
            if (!form.checkValidity()) {
                form.reportValidity();
                return;
            }

            // Datos
            const formData = new FormData(form);
            const data = Object.fromEntries(formData.entries());

            // Loading state
            const originalBtnText = submitBtn.textContent;
            // Forzamos un texto según el lang actual, el atributo data-i18n lo pisará después si cambia el idioma
            submitBtn.textContent = currentLang === "es" ? "Enviando..." : "Sending...";
            submitBtn.disabled = true;
            submitBtn.style.opacity = "0.7";
            feedbackEl.textContent = "";
            feedbackEl.className = "form__feedback"; // resets classes

            try {
                const response = await fetch("contact.php", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(data)
                });

                const result = await response.json();

                if (response.ok && result.success) {
                    feedbackEl.textContent = currentLang === "es"
                        ? "¡Mensaje enviado con éxito! Nos pondremos en contacto pronto."
                        : "Message sent successfully! We will get in touch soon.";
                    feedbackEl.classList.add("is-success");
                    form.reset();
                } else {
                    throw new Error(result.message || "Server Error");
                }
            } catch (error) {
                console.error("Form error:", error);
                feedbackEl.textContent = currentLang === "es"
                    ? "Hubo un error al enviar el formulario. Por favor, inténtalo más tarde."
                    : "There was an error sending the form. Please try again later.";
                feedbackEl.classList.add("is-error");
            } finally {
                // Restore button state
                submitBtn.textContent = originalBtnText;
                submitBtn.disabled = false;
                submitBtn.style.opacity = "1";
            }
        });
    })();

})();