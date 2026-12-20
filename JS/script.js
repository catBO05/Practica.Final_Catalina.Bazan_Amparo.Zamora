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
        .from('.final-frase', { autoAlpha: 0, y: 30, duration: 0.8 }, '-=0.4');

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