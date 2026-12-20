// MENÚ MÓVIL

function iniciarMenu() {
    const boton = document.getElementById('menu-btn');
    const menu = document.getElementById('menu-movil');
    if (!boton || !menu) return;

    function abrir(si) {
        boton.setAttribute('aria-expanded', String(si));
        boton.setAttribute('aria-label', si ? 'Cerrar menú' : 'Abrir menú');
        menu.classList.toggle('hidden', !si);
    }

    boton.addEventListener('click', function () {
        abrir(boton.getAttribute('aria-expanded') !== 'true');
    });
    menu.querySelectorAll('a').forEach(function (a) {
        a.addEventListener('click', function () { abrir(false); });
    });
    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') abrir(false);
    });
    window.matchMedia('(min-width: 768px)').addEventListener('change', function (e) {
        if (e.matches) abrir(false);
    });
}
iniciarMenu();


// REDUCIR MOVIMIENTO

const verMarcadores = window.location.search.includes('marcadores');
const reducirMovimiento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

gsap.registerPlugin(ScrollTrigger);

const lenis = new Lenis({ anchors: true });   // sin autoRaf: lo mueve el reloj de GSAP

lenis.on('scroll', ScrollTrigger.update);     // cada vez que Lenis mueve la página, ScrollTrigger se entera
gsap.ticker.add(function (tiempo) {
    lenis.raf(tiempo * 1000);                 // GSAP cuenta en segundos y Lenis en milisegundos
});
gsap.ticker.lagSmoothing(0);


if (reducirMovimiento) {
    document.documentElement.classList.remove('js');
} else {
    animarPagina();
    animarCronologia();
    animarOjos();
}


function animarPagina() {

    const portada = gsap.timeline({
        scrollTrigger: {
            trigger: '.portada',
            start: 'top top',
            end: '+=850%',
            pin: true,
            scrub: 1,
            markers: verMarcadores
        }
    });

    portada
        .to('.persiana', { yPercent: -100, ease: 'none' })
        .from('.portada-foto', { scale: 2, ease: 'none' }, 0)

        .from('.portada-sub', { autoAlpha: 0, y: 20, stagger: 0.1 }, 0.65)
        .to('.portada-sub', { autoAlpha: 0, y: -20, stagger: 0.1 }, 1.6)

        .from('.portada-nombre', { autoAlpha: 0, y: 20, stagger: 0.1 }, 2.3)
        .to('.portada-nombre', { autoAlpha: 0, y: -20, stagger: 0.1 }, 3.6);
}

// TIMELINE ANIMACION 
function animarCronologia() {

    const mm = gsap.matchMedia();

    // ESCRITORIO: horizontal con pin (tu código de siempre)
    mm.add('(min-width: 768px)', function () {

        const track = document.querySelector('.cronologia-track');
        const distancia = () => Math.max(1, track.scrollWidth - window.innerWidth);

        const scrollHorizontal = gsap.to(track, {
            x: () => -distancia(),
            ease: 'none',
            scrollTrigger: {
                trigger: '.cronologia',
                start: 'top top',
                end: () => '+=' + distancia(),
                pin: true,
                scrub: 1,
                invalidateOnRefresh: true,
                markers: verMarcadores
            }
        });

        gsap.fromTo('.cronologia-linea',
            { scaleX: 0 },
            {
                scaleX: 1,
                ease: 'none',
                scrollTrigger: {
                    trigger: '.cronologia',
                    start: 'top top',
                    end: () => '+=' + distancia(),
                    scrub: 1,
                    invalidateOnRefresh: true
                }
            }
        );

        gsap.utils.toArray('.hito').forEach(function (hito, i) {
            const aparicion = gsap.timeline({
                scrollTrigger: i === 0
                    ? {
                        trigger: '.cronologia',
                        start: 'top 60%',
                        toggleActions: 'play none none reverse'
                      }
                    : {
                        trigger: hito,
                        containerAnimation: scrollHorizontal,
                        start: 'left 75%',
                        toggleActions: 'play none none reverse'
                      }
            });

            aparicion
                .from(hito.querySelector('.hito-punto'), { scale: 0, duration: 0.3 })
                .from(hito.querySelector('.hito-img'),   { autoAlpha: 0, y: 40, duration: 0.6 }, '<0.1')
                .from(hito.querySelector('.hito-texto'), { autoAlpha: 0, y: 40, duration: 0.6 }, '<0.15');
        });
    });

    // MÓVIL: vertical, sin pin
    mm.add('(max-width: 767px)', function () {

        // La línea se dibuja hacia abajo mientras se avanza por la cronología
        gsap.fromTo('.cronologia-linea',
            { scaleY: 0 },
            {
                scaleY: 1,
                ease: 'none',
                scrollTrigger: {
                    trigger: '.cronologia-track',
                    start: 'top 70%',
                    end: 'bottom 70%',
                    scrub: 1
                }
            }
        );

        // Cada hito aparece al entrar por abajo
        gsap.utils.toArray('.hito').forEach(function (hito) {
            gsap.timeline({
                scrollTrigger: {
                    trigger: hito,
                    start: 'top 80%',
                    toggleActions: 'play none none reverse'
                }
            })
                .from(hito.querySelector('.hito-punto'), { scale: 0, duration: 0.3 })
                .from(hito.querySelector('.hito-texto'), { autoAlpha: 0, y: 30, duration: 0.6 }, '<0.1')
                .from(hito.querySelector('.hito-img'),   { autoAlpha: 0, y: 30, duration: 0.6 }, '<0.15');
        });
    });
}


// PRUEBA ANIMAR OJOS

function animarOjos() {

    const ojos = gsap.utils.toArray('.ojo');
    const imagenes = gsap.utils.toArray('.ojo-img');
    let siguienteMirada = null;

    gsap.set(imagenes, { scale: 1.6 });

    gsap.timeline({
        scrollTrigger: {
            trigger: '.final',
            start: 'top 60%',
            toggleActions: 'play none none reverse'
        }
    })
        .from(ojos, { autoAlpha: 0, scale: 0.8, duration: 1, stagger: 0.15 })
        .from('.final-frase', { autoAlpha: 0, y: 30, duration: 0.8 }, '-=0.4')
        .from('.final-boton', { autoAlpha: 0, y: 20, duration: 0.6 }, '-=0.3');

    function mirar() {
        if (siguienteMirada) siguienteMirada.kill();

        gsap.to(imagenes, {
            xPercent: gsap.utils.random(-6, 6),
            yPercent: gsap.utils.random(-6, 6),
            duration: gsap.utils.random(0.25, 0.6),
            ease: 'power3.out'
        });

        siguienteMirada = gsap.delayedCall(gsap.utils.random(0.8, 2.6), mirar);
    }

    function dejarDeMirar() {
        if (siguienteMirada) siguienteMirada.kill();
    }

    ScrollTrigger.create({
        trigger: '.final',
        start: 'top 80%',
        end: 'bottom top',
        onEnter: mirar,
        onEnterBack: mirar,
        onLeave: dejarDeMirar,
        onLeaveBack: dejarDeMirar
    });
}


// ESTRELLAS ACTUALIZADAS

function iniciarEstrellas() {
    const contenedor = document.getElementById('estrellas');
    if (!contenedor) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const COLORES = ['#ff0176', '#ffbc0f', '#9201f6'];

    function cantidadSegunPantalla() {
        return Math.min(180, Math.floor((innerWidth * innerHeight) / 9000));
    }

    function crearEstrella() {
        const el = document.createElement('span');
        el.className = 'estrella';
        if (Math.random() < 0.35) el.classList.add('estrella--flotante');

        const tam = 1 + Math.random() * 2;
        const color = COLORES[Math.floor(Math.random() * COLORES.length)];

        el.style.setProperty('--color-estrella', color);
        el.style.setProperty('--dur', (1.6 + Math.random() * 3.2) + 's');
        el.style.setProperty('--delay', (-Math.random() * 5) + 's');
        el.style.setProperty('--max-op', (0.4 + Math.random() * 0.6).toFixed(2));

        el.style.left = (Math.random() * 100) + '%';
        el.style.top  = (Math.random() * 100) + '%';
        el.style.width  = tam + 'px';
        el.style.height = tam + 'px';

        if (el.classList.contains('estrella--flotante')) {
            el.style.setProperty('--dx', ((Math.random() - 0.5) * 14).toFixed(1) + 'px');
            el.style.setProperty('--dy', ((Math.random() - 0.5) * 14).toFixed(1) + 'px');
        }

        return el;
    }

    function poblar() {
        contenedor.innerHTML = '';
        const n = cantidadSegunPantalla();
        const frag = document.createDocumentFragment();
        for (let i = 0; i < n; i++) frag.appendChild(crearEstrella());
        contenedor.appendChild(frag);
    }

    poblar();

    let t;
    window.addEventListener('resize', () => {
        clearTimeout(t);
        t = setTimeout(poblar, 250);
    });
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', iniciarEstrellas);
} else {
    iniciarEstrellas();
}