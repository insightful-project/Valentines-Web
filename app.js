/**
 * main app.js
 * Extracted from index.html
 */

// 1. GSAP ScrollTrigger Animations
export function initAnimations() {
    gsap.registerPlugin(ScrollTrigger);

    gsap.from(".letter-reveal", {
        scrollTrigger: {
            trigger: "#letter",
            start: "top center",
            end: "bottom center",
            scrub: true
        },
        opacity: 0,
        y: 50,
        duration: 1
    });

    // Automatic Gallery Animation on Viewport
    const parallaxItems = document.querySelectorAll('.parallax-item');
    parallaxItems.forEach(item => {
        const bg = item.querySelector('.parallax-bg');
        const img = item.querySelector('img');

        gsap.to(bg, {
            scrollTrigger: {
                trigger: item,
                start: "top 90%",
                toggleActions: "play none none reverse"
            },
            filter: "sepia(0)",
            duration: 2,
            ease: "power2.out"
        });

        gsap.to(img, {
            scrollTrigger: {
                trigger: item,
                start: "top 90%",
                toggleActions: "play none none reverse"
            },
            filter: "brightness(1)",
            scale: 1.05,
            duration: 2.5,
            ease: "power2.out"
        });
    });

    // Kinetic Typography Logic
    const questionSpans = document.querySelectorAll('#question-text span');
    gsap.to(questionSpans, {
        scrollTrigger: {
            trigger: "#the-question",
            start: "top bottom",
            end: "bottom top",
            scrub: 1
        },
        scaleY: (i) => 1 + Math.sin(i * 0.5) * 0.5,
        skewX: (i) => Math.cos(i * 0.5) * 20,
        y: (i) => Math.sin(i * 0.8) * 30,
        opacity: (i) => 0.5 + Math.random() * 0.5,
        ease: "none",
        stagger: {
            each: 0.02,
            from: "random"
        }
    });
}

// 2. Biometric Scanner Logic
export function initBiometricScanner() {
    const scanner = document.getElementById('scanner');
    const progressCircle = document.getElementById('progress-circle');
    const biometricGate = document.getElementById('biometric-gate');
    const statusText = document.getElementById('biometric-status');
    let scanProgress = 0;
    let scanInterval;
    const circumference = 48 * 2 * Math.PI;

    function startScan(e) {
        if (e.cancelable) e.preventDefault();
        statusText.innerText = "Scanning Soul...";
        statusText.classList.add('animate-pulse');

        // Only vibrate if the user has interacted
        const triggerHaptic = (ms) => {
            if ("vibrate" in navigator && navigator.userActivation?.hasBeenActive) {
                try { navigator.vibrate(ms); } catch (err) { }
            }
        };

        triggerHaptic(10);

        scanInterval = setInterval(() => {
            scanProgress += 2;
            const offset = circumference - (scanProgress / 100) * circumference;
            progressCircle.style.strokeDashoffset = offset;

            triggerHaptic(20);

            if (scanProgress >= 100) {
                completeScan();
            }
        }, 50);
    }

    function stopScan() {
        if (scanProgress < 100) {
            clearInterval(scanInterval);
            scanProgress = 0;
            progressCircle.style.strokeDashoffset = circumference;
            statusText.innerText = "Please hold it down and Retry.";
            statusText.classList.remove('animate-pulse');
        }
    }

    function completeScan() {
        clearInterval(scanInterval);
        statusText.innerText = "Welcome home, My Love";
        statusText.style.color = "#c5a059";
        statusText.style.letterSpacing = "0.8em";
        statusText.classList.remove('animate-pulse');

        gsap.to(biometricGate, {
            opacity: 0,
            duration: 2,
            ease: "power3.inOut",
            onComplete: () => {
                biometricGate.style.display = 'none';
            }
        });
    }

    scanner.addEventListener('mousedown', startScan);
    scanner.addEventListener('touchstart', startScan, { passive: false });
    window.addEventListener('mouseup', stopScan);
    window.addEventListener('touchend', stopScan);
}

// 3. Scratch to Reveal Logic
export function initScratchReveal() {
    const canvas = document.getElementById('scratch-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let isDrawing = false;

    function initCanvas() {
        canvas.width = canvas.offsetWidth;
        canvas.height = canvas.offsetHeight;
        ctx.fillStyle = '#1a0202';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.globalCompositeOperation = 'destination-out';
    }

    function scratch(e) {
        if (!isDrawing) return;
        const rect = canvas.getBoundingClientRect();
        const x = (e.touches ? e.touches[0].clientX : e.clientX) - rect.left;
        const y = (e.touches ? e.touches[0].clientY : e.clientY) - rect.top;

        ctx.beginPath();
        ctx.arc(x, y, 35, 0, Math.PI * 2);
        ctx.fill();
    }

    canvas.addEventListener('mousedown', () => isDrawing = true);
    canvas.addEventListener('touchstart', () => isDrawing = true);
    window.addEventListener('mouseup', () => isDrawing = false);
    window.addEventListener('touchend', () => isDrawing = false);
    canvas.addEventListener('mousemove', scratch);
    canvas.addEventListener('touchmove', (e) => {
        if (e.cancelable) e.preventDefault();
        scratch(e);
    }, { passive: false });

    window.addEventListener('load', initCanvas);
    window.addEventListener('resize', initCanvas);
}

// 4. Parallax Logic
export function initParallax() {
    const parallaxBgs = document.querySelectorAll('.parallax-bg');

    function handleOrientation(e) {
        const beta = e.beta;
        const gamma = e.gamma;
        const xMove = (gamma / 45) * 5;
        const yMove = (beta / 45) * 5;

        parallaxBgs.forEach(bg => {
            gsap.to(bg, {
                x: `${xMove}%`,
                y: `${yMove}%`,
                duration: 1,
                ease: "power2.out"
            });
        });
    }

    if (window.DeviceOrientationEvent) {
        window.addEventListener('deviceorientation', handleOrientation);
    }

    window.addEventListener('mousemove', (e) => {
        const x = (e.clientX / window.innerWidth - 0.5) * 10;
        const y = (e.clientY / window.innerHeight - 0.5) * 10;

        parallaxBgs.forEach(bg => {
            gsap.to(bg, {
                x: `${x}%`,
                y: `${y}%`,
                duration: 1.5,
                ease: "power2.out"
            });
        });
    });
}

// 5. Lissajous Curve Logic
export function initLissajous() {
    const lCanvas = document.getElementById('lissajous-canvas');
    if (!lCanvas) return;
    const lCtx = lCanvas.getContext('2d');
    const pulseStatus = document.getElementById('pulse-status');
    let time = 0;
    let isSyncing = false;

    const params = {
        a: 3,
        b: 2,
        delta: Math.PI / 2,
        A: 150,
        B: 150,
        color: '#3d0202'
    };

    function resizeLissajous() {
        lCanvas.width = lCanvas.offsetWidth;
        lCanvas.height = lCanvas.offsetHeight;
        params.A = lCanvas.width * 0.35;
        params.B = lCanvas.height * 0.35;
    }

    window.addEventListener('resize', resizeLissajous);
    resizeLissajous();

    function drawLissajous() {
        lCtx.clearRect(0, 0, lCanvas.width, lCanvas.height);
        lCtx.beginPath();
        lCtx.strokeStyle = params.color;
        lCtx.lineWidth = 2;
        lCtx.lineCap = 'round';
        lCtx.lineJoin = 'round';

        const centerX = lCanvas.width / 2;
        const centerY = lCanvas.height / 2;

        for (let t = 0; t < Math.PI * 2; t += 0.01) {
            let x, y;
            if (isSyncing) {
                x = 16 * Math.pow(Math.sin(t), 3);
                y = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
                x *= (params.A / 16);
                y *= (params.B / 16);
            } else {
                x = params.A * Math.sin(params.a * t + params.delta + time);
                y = params.B * Math.sin(params.b * t + time * 0.5);
            }

            if (t === 0) lCtx.moveTo(centerX + x, centerY + y);
            else lCtx.lineTo(centerX + x, centerY + y);
        }

        lCtx.stroke();
        lCtx.globalAlpha = 0.2;
        lCtx.lineWidth = 10;
        lCtx.stroke();
        lCtx.globalAlpha = 1.0;

        time += isSyncing ? 0.01 : 0.005;
        requestAnimationFrame(drawLissajous);
    }

    function toggleSync(active) {
        isSyncing = active;
        if (active) {
            pulseStatus.innerText = "You are my forever , forever meant to be with you , forever will i love you.";
            pulseStatus.style.color = "#c5a059";
            gsap.to(params, { color: '#c5a059', duration: 1 });
        } else {
            pulseStatus.innerText = "Hold to tie our ribbons";
            pulseStatus.style.color = "#f5f5f5";
            gsap.to(params, { color: '#3d0202', duration: 1 });
        }
    }

    lCanvas.addEventListener('mousedown', () => toggleSync(true));
    lCanvas.addEventListener('touchstart', (e) => {
        if (e.cancelable) e.preventDefault();
        toggleSync(true);
    }, { passive: false });
    window.addEventListener('mouseup', () => toggleSync(false));
    window.addEventListener('touchend', () => toggleSync(false));

    requestAnimationFrame(drawLissajous);
}

// 6. Acceptance Celebration
export function accept() {
    for (let i = 0; i < 50; i++) {
        createPetal();
    }

    const arCallout = document.getElementById('ar-callout');
    arCallout.classList.remove('opacity-0', 'scale-95', 'pointer-events-none');
    arCallout.classList.add('opacity-100', 'scale-100');

    const alertBox = document.createElement('div');
    alertBox.className = "fixed bottom-12 left-1/2 -translate-x-1/2 z-[3000] px-10 py-5 glass border-gold/30 text-gold-light uppercase tracking-[0.5em] font-bold text-[10px] text-center";
    alertBox.innerText = "I Love you | Always.";
    document.body.appendChild(alertBox);
    gsap.from(alertBox, { y: 100, opacity: 0 });
    setTimeout(() => {
        gsap.to(alertBox, { y: 100, opacity: 0, onComplete: () => alertBox.remove() });
    }, 4000);
}

export function decline() {
    for (let i = 0; i < 50; i++) {
        createSad();
    }

    const arCallout = document.getElementById('ar-callout');
    arCallout.classList.remove('opacity-0', 'scale-95', 'pointer-events-none');
    arCallout.classList.add('opacity-100', 'scale-100');

    const alertBox = document.createElement('div');
    alertBox.className = "fixed bottom-12 left-1/2 -translate-x-1/2 z-[3000] px-10 py-5 glass border-gold/30 text-gold-light uppercase tracking-[0.5em] font-bold text-[10px] text-center";
    alertBox.innerText = "I Love you | Always.";
    document.body.appendChild(alertBox);
    gsap.from(alertBox, { y: 100, opacity: 0 });
    setTimeout(() => {
        gsap.to(alertBox, { y: 100, opacity: 0, onComplete: () => alertBox.remove() });
    }, 4000);
}

// 7. AR Interaction
export function openAR() {
    document.getElementById('ar-container').style.display = 'flex';
    document.body.style.overflow = 'hidden';
    gsap.from('#ar-container', { opacity: 0, duration: 0.5 });
}

export function closeAR() {
    gsap.to('#ar-container', {
        opacity: 0,
        duration: 0.5,
        onComplete: () => {
            document.getElementById('ar-container').style.display = 'none';
            document.body.style.overflow = 'auto';
        }
    });
}

function createPetal(isShatter = false) {
    const petal = document.createElement('div');
    petal.innerHTML = '🌹';
    petal.className = 'petal text-2xl';

    if (isShatter) {
        petal.style.left = '50vw';
        petal.style.top = '50vh';
        gsap.to(petal, {
            x: (Math.random() - 0.5) * window.innerWidth * 1.5,
            y: (Math.random() - 0.5) * window.innerHeight * 1.5,
            rotation: Math.random() * 720,
            opacity: 0,
            duration: 2,
            ease: "power2.out",
            onComplete: () => petal.remove()
        });
    } else {
        petal.style.left = Math.random() * 100 + 'vw';
        petal.style.top = '-5vh';
        petal.style.opacity = Math.random();
        gsap.to(petal, {
            y: '110vh',
            x: (Math.random() - 0.5) * 200,
            rotation: Math.random() * 360,
            duration: Math.random() * 3 + 2,
            ease: "power1.out",
            onComplete: () => petal.remove()
        });
    }
    document.body.appendChild(petal);
}

function createSad(isShatter = false) {
    const face = document.createElement('div');
    face.innerHTML = '😢';
    face.className = 'petal text-2xl';

    if (isShatter) {
        face.style.left = '50vw';
        face.style.top = '50vh';
        gsap.to(face, {
            x: (Math.random() - 0.5) * window.innerWidth * 1.5,
            y: (Math.random() - 0.5) * window.innerHeight * 1.5,
            rotation: Math.random() * 720,
            opacity: 0,
            duration: 2,
            ease: "power2.out",
            onComplete: () => face.remove()
        });
    } else {
        face.style.left = Math.random() * 100 + 'vw';
        face.style.top = '-5vh';
        face.style.opacity = Math.random();
        gsap.to(face, {
            y: '110vh',
            x: (Math.random() - 0.5) * 200,
            rotation: Math.random() * 360,
            duration: Math.random() * 3 + 2,
            ease: "power1.out",
            onComplete: () => face.remove()
        });
    }
    document.body.appendChild(face);
}

// Expose to window for inline onclick handlers
window.accept = accept;
window.decline = decline;
window.openAR = openAR;
window.closeAR = closeAR;
