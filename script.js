// =========================================
// LÓGICA INTERACTIVA (script.js)
// =========================================

// 1. Frases Aleatorias (Solo en el Inicio)
const elementoFrase = document.getElementById('texto-frase');
if (elementoFrase) {
    const frases = [
        "Ninguna tormenta dura para siempre. Tu única tarea hoy es respirar.",
        "Tus pensamientos no son hechos reales. Déjalos pasar.",
        "Has sobrevivido al 100% de tus días malos.",
        "Está bien no estar bien todo el tiempo. Date permiso para descansar."
    ];
    elementoFrase.innerText = frases[Math.floor(Math.random() * frases.length)];
}

// 2. Globo de Preocupaciones (Solo en Ejercicios)
const btnSoltar = document.getElementById('btn-soltar');
if (btnSoltar) {
    btnSoltar.addEventListener('click', () => {
        const inputPreocupacion = document.getElementById('input-preocupacion');
        const zonaVuelo = document.getElementById('zona-vuelo');
        if (inputPreocupacion.value.trim() !== "") {
            const parrafo = document.createElement('div');
            parrafo.className = 'texto-flotante';
            parrafo.innerText = inputPreocupacion.value;
            zonaVuelo.appendChild(parrafo);
            inputPreocupacion.value = "";
            setTimeout(() => parrafo.remove(), 4000);
        }
    });
}

// 3. Mini-juego Burbujas (Solo en Ejercicios)
const btnJuego = document.getElementById('btn-juego');
if (btnJuego) {
    const zonaBurbujas = document.getElementById('zona-burbujas');
    let intervaloJuego;
    let juegoActivo = false;

    btnJuego.addEventListener('click', () => {
        if (!juegoActivo) {
            juegoActivo = true;
            btnJuego.innerText = "Detener Burbujas";
            zonaBurbujas.innerHTML = "";

            intervaloJuego = setInterval(() => {
                const burbuja = document.createElement('div');
                burbuja.className = 'burbuja';
                const tamaño = Math.random() * 40 + 30;
                burbuja.style.width = tamaño + 'px';
                burbuja.style.height = tamaño + 'px';
                burbuja.style.left = (Math.random() * (zonaBurbujas.offsetWidth - tamaño)) + 'px';
                burbuja.style.animationDuration = (Math.random() * 4 + 4) + 's';

                burbuja.addEventListener('click', () => {
                    burbuja.classList.add('explotada');
                    setTimeout(() => burbuja.remove(), 200);
                });

                zonaBurbujas.appendChild(burbuja);
                setTimeout(() => { if (document.body.contains(burbuja)) burbuja.remove(); }, 8000);
            }, 800);
        } else {
            juegoActivo = false;
            btnJuego.innerText = "Iniciar Burbujas";
            clearInterval(intervaloJuego);
            zonaBurbujas.innerHTML = "";
        }
    });
}

// 4. Respiración 4-4-4-4 (Solo en Ejercicios)
const btnResp = document.getElementById('btn-respiracion');
if (btnResp) {
    const txtInstr = document.getElementById('texto-instruccion');
    const circulo = document.getElementById('circulo');
    let resp = false;
    let tempR;
    let f = 0;
    const fases = [
        { t: "Inhala", e: "scale(1.8)", c: "#7dd3fc" },
        { t: "Retén", e: "scale(1.8)", c: "#38bdf8" },
        { t: "Exhala", e: "scale(1)", c: "#bae6fd" },
        { t: "Pausa", e: "scale(1)", c: "#e0f2fe" }
    ];

    function hacerFase() {
        txtInstr.innerText = fases[f].t;
        circulo.style.transform = fases[f].e;
        circulo.style.backgroundColor = fases[f].c;
        f = (f + 1) % 4;
    }

    btnResp.addEventListener('click', () => {
        if (resp) {
            clearInterval(tempR);
            resp = false;
            btnResp.innerText = "Comenzar a respirar";
            txtInstr.innerText = "Empezar";
            circulo.style.transform = "scale(1)";
            circulo.style.backgroundColor = "#e0f2fe";
            f = 0;
        } else {
            resp = true;
            btnResp.innerText = "Detener";
            hacerFase();
            tempR = setInterval(hacerFase, 4000);
        }
    });
}

// =========================================
// NUEVAS FUNCIONES AVANZADAS
// =========================================

// 1. MODO OSCURO
const btnTema = document.getElementById('btn-tema');
if (btnTema) {
    // Al cargar la página, checamos si el usuario ya había elegido el modo oscuro antes
    if (localStorage.getItem('tema') === 'dark') document.body.setAttribute('data-theme', 'dark');

    // Al hacer clic en la luna/sol
    btnTema.addEventListener('click', () => {
        if (document.body.getAttribute('data-theme') === 'dark') {
            document.body.removeAttribute('data-theme');
            localStorage.setItem('tema', 'light');
        } else {
            document.body.setAttribute('data-theme', 'dark');
            localStorage.setItem('tema', 'dark');
        }
    });
}

// 2. SALIDA RÁPIDA (Seguridad)
const btnSalida = document.getElementById('btn-salida-rapida');
function salirRapido() {
    window.location.replace("https://www.google.com");
}
if (btnSalida) {
    btnSalida.addEventListener('click', salirRapido);
}
// Si el usuario presiona la tecla "Escape" en su teclado, la página se cierra
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') salirRapido();
});

// 3. DIARIO DE EMOCIONES (LocalStorage)
const btnGuardarDiario = document.getElementById('btn-guardar-diario');
if (btnGuardarDiario) {
    const inputDiario = document.getElementById('input-diario');
    const historialDiario = document.getElementById('historial-diario');

    // Función para mostrar las notas guardadas
    let notas = JSON.parse(localStorage.getItem('notasDiario')) || [];
    function renderNotas() {
        historialDiario.innerHTML = '';
        // Mostramos primero la más reciente
        notas.slice().reverse().forEach(nota => {
            const p = document.createElement('p');
            p.className = 'nota-guardada';
            p.innerText = `${nota.fecha}: ${nota.texto}`;
            historialDiario.appendChild(p);
        });
    }
    renderNotas(); // Mostrar al cargar la página

    // Al hacer clic en Guardar
    btnGuardarDiario.addEventListener('click', () => {
        if (inputDiario.value.trim() !== '') {
            const hoy = new Date().toLocaleDateString('es-ES');
            notas.push({ fecha: hoy, texto: inputDiario.value });
            localStorage.setItem('notasDiario', JSON.stringify(notas)); // Guardar en el navegador
            inputDiario.value = ''; // Limpiar caja
            renderNotas(); // Actualizar lista
        }
    });
}

