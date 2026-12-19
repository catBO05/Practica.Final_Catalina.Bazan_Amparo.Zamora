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
    // Sin animaciones: quitamos la clase .js y la web se ve "normal" (sin persiana ni scroll horizontal)
    document.documentElement.classList.remove('js');
} else {
    animarPagina();
}


function animarPagina() {

    /* ---------- 1 · LA PERSIANA: pin + scrub ----------
       Una timeline atada al scroll. Mientras la portada está fijada (pin),
       el scroll hace avanzar la timeline como si fuera la barra de un vídeo. */
    const portada = gsap.timeline({
        scrollTrigger: {
            trigger: '.portada',
            start: 'top top',      // cuando la parte de arriba de la portada toca arriba de la pantalla
            end: '+=120%',         // ...y durante 1,2 pantallas de scroll
            pin: true,             // la portada se queda fija mientras tanto
            scrub: 1,              // la animación sigue al scroll (con 1 s de suavizado)
            markers: verMarcadores
        }
    });

    portada
        .to('.persiana', { yPercent: -100, ease: 'none' })
        .from('.portada-foto', { scale: 1.25, ease: 'none' }, 0)
        .from('.portada-titulo .linea-texto', { yPercent: 110, stagger: 0.15 }, 0.45)
        .from('.portada-sub', { autoAlpha: 0, y: 20, stagger: 0.1 }, '<0.2');
}
