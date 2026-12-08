/* ==========================================================
   Texto que se escribe solo, con el cursor moviéndose.
   Se activa en cualquier elemento con  data-typewriter.
   Si el visitante prefiere menos movimiento, el texto se
   muestra completo y sin animación.
   ========================================================== */
(() => {
  const el = document.querySelector('[data-typewriter]');
  if (!el) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  // Texto accesible + copia visible que se anima
  const plain = el.textContent.replace(/\s+/g, ' ').trim();
  const visible = document.createElement('span');
  visible.setAttribute('aria-hidden', 'true');
  visible.innerHTML = el.innerHTML;

  const sr = document.createElement('span');
  sr.className = 'sr-only';
  sr.textContent = plain;

  el.textContent = '';
  el.append(sr, visible);

  // Convertir cada letra en un <span> (respetando el texto con contorno)
  const chars = [];
  (function wrap(node) {
    [...node.childNodes].forEach((child) => {
      if (child.nodeType === Node.TEXT_NODE) {
        const frag = document.createDocumentFragment();
        for (const ch of child.textContent.replace(/\s+/g, ' ')) {
          const s = document.createElement('span');
          s.className = 'tw-char';
          s.textContent = ch;
          chars.push(s);
          frag.appendChild(s);
        }
        child.replaceWith(frag);
      } else if (child.nodeType === Node.ELEMENT_NODE) {
        wrap(child);
      }
    });
  })(visible);

  // Cursor
  const cursor = document.createElement('span');
  cursor.className = 'tw-cursor';
  cursor.setAttribute('aria-hidden', 'true');
  chars[0].before(cursor);

  let i = 0;
  function step() {
    if (i >= chars.length) return;
    const ch = chars[i];
    ch.classList.add('on');
    i++;
    if (i < chars.length) chars[i].before(cursor);
    else ch.after(cursor);

    const pause = /[.,]/.test(ch.textContent) ? 320 : 24 + Math.random() * 30;
    setTimeout(step, pause);
  }

  // Empieza cuando el texto entra en pantalla
  new IntersectionObserver((entries, obs) => {
    if (entries[0].isIntersecting) {
      obs.disconnect();
      setTimeout(step, 300);
    }
  }, { threshold: 0.4 }).observe(el);
})();

/* ==========================================================
   Cursor creativo (solo en ordenadores con ratón):
   - un punto que sigue al ratón con un poco de retraso
   - se abre en anillo sobre los enlaces
   - se convierte en un círculo con texto sobre los proyectos
     ("Ver") y el email ("Escribe"), con data-cursor="..."
   - sobre la foto del inicio deja estrellitas
   ========================================================== */
(() => {
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!fine || reduce) return;

  document.documentElement.classList.add('has-cursor');

  const cur = document.createElement('div');
  cur.className = 'cursor';
  cur.setAttribute('aria-hidden', 'true');
  cur.innerHTML = '<div class="cursor__dot"><span class="cursor__label"></span></div>';
  document.body.appendChild(cur);
  const label = cur.querySelector('.cursor__label');

  let x = 0, y = 0, tx = 0, ty = 0, first = true;
  let lastStarX = 0, lastStarY = 0;

  function trail(e) {
    if (!e.target.closest('.hero')) return;
    if (Math.hypot(e.clientX - lastStarX, e.clientY - lastStarY) < 70) return;
    lastStarX = e.clientX;
    lastStarY = e.clientY;
    const s = document.createElement('span');
    s.className = 'trail-star';
    s.textContent = '✶';
    s.style.left = e.clientX + 'px';
    s.style.top = e.clientY + 'px';
    s.style.setProperty('--rot', (Math.random() * 180 - 90) + 'deg');
    document.body.appendChild(s);
    s.addEventListener('animationend', () => s.remove());
  }

  window.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    tx = e.clientX;
    ty = e.clientY;
    if (first) { x = tx; y = ty; first = false; }
    cur.classList.add('is-visible');
    trail(e);
  });

  document.addEventListener('mouseleave', () => cur.classList.remove('is-visible'));
  document.addEventListener('mousedown', () => cur.classList.add('is-down'));
  document.addEventListener('mouseup', () => cur.classList.remove('is-down'));

  document.addEventListener('mouseover', (e) => {
    const t = e.target;
    const labelEl = t.closest('[data-cursor]');
    cur.classList.toggle('is-link', !!t.closest('a, button'));
    cur.classList.toggle('has-label', !!labelEl);
    label.textContent = labelEl ? labelEl.dataset.cursor : '';
    cur.classList.toggle('is-light', !!t.closest('.hero, .contact'));
  });

  (function loop() {
    x += (tx - x) * 0.22;
    y += (ty - y) * 0.22;
    cur.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    requestAnimationFrame(loop);
  })();
})();

/* ==========================================================
   Aparición suave: los bloques suben un poco y se muestran
   al llegar a la pantalla (movimiento vertical, no lateral).
   ========================================================== */
(() => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (!('IntersectionObserver' in window)) return;

  const targets = document.querySelectorAll(
    '.project, .service, .about__photo, .about__text, .contact__title, .contact__text, .contact__mail, .contact__links'
  );

  targets.forEach((el, i) => {
    el.classList.add('reveal');
    if (el.classList.contains('project')) {
      el.style.setProperty('--d', `${(i % 4) * 0.08}s`);
    }
  });

  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-in');
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });

  targets.forEach((el) => io.observe(el));
})();


/* MENÚ HAMBURGUESA MÓVIL */

const navToggle = document.getElementById('navToggle');
const navGlass = document.querySelector('.nav-glass');
const navLinks = document.getElementById('navLinks');

if (navToggle && navGlass && navLinks) {

  navToggle.addEventListener('click', () => {
    const isOpen = navGlass.classList.toggle('menu-open');

    navToggle.setAttribute('aria-expanded', isOpen);
    navToggle.setAttribute(
      'aria-label',
      isOpen ? 'Cerrar menú' : 'Abrir menú'
    );
  });

  navLinks.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      navGlass.classList.remove('menu-open');
      navToggle.setAttribute('aria-expanded', 'false');
      navToggle.setAttribute('aria-label', 'Abrir menú');
    });
  });

}


/* VENTANA DE PROYECTOS */

const projectContent = {
  uno: {
    title: "Balanzen",
    category: "Café y Pilates Studio",
    description: "Se buscó conectar dos mundos que comparten una misma esencia: el movimiento y equilibrio del pilates y el ritual del café. Una identidad que juega con esa conexión de forma fresca, dinámica y divertida, transmitiendo bienestar sin renunciar al disfrute.",
  },

  dos: {
    title: "Biophest",
    category: "Folleto Festival Biofílico",
    description: "Un folleto desplegable que busca transmitir la esencia del festival de una forma fresca y diferente. A través de colores llamativos, tipografías con mucha personalidad e ilustraciones inspiradas en la naturaleza.",
  },

  tres: {
    title: "Arkitekt",
    category: "Revista de Aqrquitectura",
    description: "Diseño editorial de la revista ARKITEKT dedicado a la arquitectura Googie. Una propuesta que mezcla estética retro, tipografías llamativas y colores vibrantes para transmitir el optimismo futurista de los años 50 y 60.",
  },

  cuatro: {
  title: "Raíz España",
  category: "Branding y experiencia digital",
  description: "Proyecto que busca dar visibilidad y fomentar el consumo de productos hortofrutícolas españoles en los supermercados. Su identidad se materializa en sellos propios que identifican el origen de cada producto y funcionan como códigos QR. Al escanearlos, el consumidor accede a una aplicación móvil donde puede consultar información sobre su procedencia, descubrir descuentos y localizar puntos de venta.",
  link: "https://cintiagarciia.github.io/raiz-espana/",
  linkText: "Haz clic aquí para ver el prototipo de la App"
},
};


const popup = document.getElementById('projectPopup');

document.querySelectorAll('[data-project]').forEach(link => {
  link.addEventListener('click', event => {
    event.preventDefault();

    const project = projectContent[link.dataset.project];
    if (!project) return;

    document.getElementById('popupTitle').textContent = project.title;
    document.getElementById('popupCategory').textContent = project.category;
      const description = document.getElementById('popupDescription');

  description.textContent = project.description;

  // Eliminar enlace anterior si existe
  const oldLink = document.getElementById('popupAppLink');
  if (oldLink) oldLink.remove();

  // Añadir enlace si el proyecto lo tiene
  if (project.link) {
    const appLink = document.createElement('a');
    appLink.id = 'popupAppLink';
    appLink.href = project.link;
    appLink.target = '_blank';
    appLink.rel = 'noopener noreferrer';
    appLink.textContent = project.linkText;
    appLink.classList.add('popup__app-link');

    description.insertAdjacentElement('afterend', appLink);
  }

    // Mostrar la galería correspondiente
    document.querySelectorAll('.project-gallery').forEach(gallery => {
      gallery.classList.remove('active');
    });

    const selectedGallery = document.getElementById(
      'gallery-' + link.dataset.project
    );

    if (selectedGallery) {
      selectedGallery.classList.add('active');
    }

    popup.classList.add('active');
    document.body.style.overflow = 'hidden';
  });
});


function closeProjectPopup() {
  popup.classList.remove('active');
  document.body.style.overflow = '';
}

document.getElementById('closePopup').addEventListener('click', closeProjectPopup);

popup.addEventListener('click', event => {
  if (event.target === popup) closeProjectPopup();
});

document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && popup.classList.contains('active')) {
    closeProjectPopup();
  }
});

/* =================================================
   TRADUCCIÓN ES / EN
   ================================================= */
const translations = {
  es: {
    nav_home: "Inicio",
    nav_work: "Trabajo",
    nav_about: "Sobre mí",
    nav_services: "Qué hago",
    nav_cta: "Hablemos",
    intro_text: 'Soy <span class="outline">digital designer</span> con experiencia en marketing y negocios. Me gusta la tipografía cuidada, las composiciones limpias y esos detalles distintivos que hacen que un diseño se sienta completo (y los números, a veces...)',
    work_sr: "Trabajo",
    work_marquee: "Trabajo",
    work_featured: "Trabajo destacado",
    p1_type: "Café y Pilates",
    p2_type: "Festival Biofílico",
    p3_type: "Revista de Arquitectura",
    p4_type: "Branding y experiencia digital hortofrutícola.",
    about_marquee: "SOBRE MÍ",
    about_title: 'Hola, soy <span class="outline">Cintia</span>',
    about_lead: "Curiosa y optimista por naturaleza",
    about_body: "Vengo del mundo del marketing y el business, hasta que me crucé con el diseño. Por eso no solo busco que las cosas se vean bonitas, sino que comuniquen y tengan un porqué. Me encanta experimentar hasta dar con ese detalle que marca la diferencia.",
    services_marquee: "Qué hago",
    s1_title: "Diseño Digital",
    s1_desc: "Creatividades publicitarias · Banners · Campañas digitales",
    s2_title: "Diseño Gráfico",
    s2_desc: "Branding · Identidad Visual · Composición",
    s3_desc: "Diseño · UX/UI · Interfaces y Prototipos",
    s4_title: "Dirección de Arte",
    s4_desc: "Conceptualización · Storytelling · Dirección Visual",
    s5_desc: "Integración de código · Ajustes menores · Personalización",
    contact_title: '¿Tienes un proyecto <span class="outline">en mente?</span>',
    contact_text: "Cuéntame un poco sobre él.",
    f_col1: "Estudio",
    f_col2: "Trabajo",
    f_projects: "Proyectos",
    f_contact: "Contacto",
    cursor_view: "Ver",
    cursor_write: "Escribe"
  },
  en: {
    nav_home: "Home",
    nav_work: "Work",
    nav_about: "About me",
    nav_services: "What I do",
    nav_cta: "Let's talk",
    intro_text: 'I\'m a <span class="outline">digital designer</span> with a background in marketing and business. I love thoughtful typography, clean layouts, and those distinctive details that make a design feel complete.',
    work_sr: "Work",
    work_marquee: "Work",
    work_featured: "Featured work",
    p1_type: "Café & Pilates",
    p2_type: "Biophilic Festival",
    p3_type: "Architecture Magazine",
    p4_type: "Branding & digital experience for Spanish produce.",
    about_marquee: "ABOUT ME",
    about_title: 'Hi, I\'m <span class="outline">Cintia</span>',
    about_lead: "Curious and optimistic by nature",
    about_body: "I come from the world of marketing and business, until I crossed paths with design. That's why I don't just want things to look pretty—I want them to communicate and have a purpose. I love experimenting until I find that detail that makes all the difference.",
    services_marquee: "What I do",
    s1_title: "Digital Design",
    s1_desc: "Ad creatives · Banners · Digital campaigns",
    s2_title: "Graphic Design",
    s2_desc: "Branding · Visual Identity · Layout",
    s3_desc: "Design · UX/UI · Interfaces & Prototypes",
    s4_title: "Art Direction",
    s4_desc: "Concept development · Storytelling · Visual Direction",
    s5_desc: "Code integration · Minor tweaks · Customization",
    contact_title: 'Have a project <span class="outline">in mind?</span>',
    contact_text: "Tell me a little about it.",
    f_col1: "Studio",
    f_col2: "Work",
    f_projects: "Projects",
    f_contact: "Contact",
    cursor_view: "View",
    cursor_write: "Write"
  }
};

function setLanguage(lang) {
  const dict = translations[lang];
  if (!dict) return;

  document.documentElement.lang = lang;

  // Textos simples
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const key = el.getAttribute("data-i18n");
    if (dict[key]) el.textContent = dict[key];
  });

  // Textos con etiquetas internas (como <span class="outline">)
  document.querySelectorAll("[data-i18n-html]").forEach((el) => {
    const key = el.getAttribute("data-i18n-html");
    if (dict[key]) el.innerHTML = dict[key];
  });

  // Etiquetas del cursor personalizado
  document.querySelectorAll("[data-project]").forEach((el) => {
    el.setAttribute("data-cursor", dict.cursor_view);
  });
  const mailLink = document.querySelector(".contact__mail");
  if (mailLink) mailLink.setAttribute("data-cursor", dict.cursor_write);

  // Estado activo en los botones ES | EN
  document.querySelectorAll(".nav-language button").forEach((btn) => {
    btn.classList.toggle("active", btn.getAttribute("data-lang") === lang);
  });

  localStorage.setItem("portfolioLang", lang);
}

// Eventos de clic en ES / EN
document.querySelectorAll(".nav-language button").forEach((btn) => {
  btn.addEventListener("click", () => {
    setLanguage(btn.getAttribute("data-lang"));
  });
});

// Mantener el idioma elegido si ya se había seleccionado antes
const savedLang = localStorage.getItem("portfolioLang");
if (savedLang && savedLang !== "es") {
  setLanguage(savedLang);
}




