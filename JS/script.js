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
        .from('.portada-foto', { scale: 1.25, ease: 'none' }, 0)

        .from('.portada-sub', { autoAlpha: 0, y: 20, stagger: 0.1 }, 0.65)
        .to('.portada-sub', { autoAlpha: 0, y: -20, stagger: 0.1 }, 1.6)

        .from('.portada-nombre', { autoAlpha: 0, y: 20, stagger: 0.1 }, 2.3)
        .to('.portada-nombre', { autoAlpha: 0, y: -20, stagger: 0.1 }, 3.6);
}

// TIMELINE ANIMACION 
function animarCronologia() {

    const track = document.querySelector('.cronologia-track');
    const distancia = () => Math.max(1, track.scrollWidth - window.innerWidth);

    // 1) La pista se mueve en horizontal mientras la sección está fija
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

    // 2) La línea crece con el mismo scroll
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

    // 3) Cada hito aparece al entrar por la derecha (el primero, al llegar a la sección)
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
}