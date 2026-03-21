let preguntasTotales = [];
let preguntasFiltradas = [];
let indiceActual = 0;
let preguntasBorradas = JSON.parse(localStorage.getItem('preguntasBorradas')) || [];

// Tu enlace actual de Google Sheets
const URL_GOOGLE_SHEET = 'https://docs.google.com/spreadsheets/d/1a8e6e8Pn5tjQHaUMihRiDDI1d7B7XJhXP1z6kO0WJD8/export?format=csv';

Papa.parse(URL_GOOGLE_SHEET, {
    download: true,
    header: true,
    complete: function(results) {
        preguntasTotales = results.data
            .filter(f => f.id && f.enunciado)
            .map(f => ({
                id: f.id.trim(),
                // .trim() limpia los espacios invisibles que hay en tu Excel
                bloque: f.bloque ? f.bloque.trim() : "", 
                enunciado: f.enunciado ? f.enunciado.trim() : "",
                opciones: {
                    a: f.opcion_a ? f.opcion_a.trim() : "",
                    b: f.opcion_b ? f.opcion_b.trim() : "",
                    c: f.opcion_c ? f.opcion_c.trim() : ""
                },
                respuesta_correcta: f.respuesta_correcta ? f.respuesta_correcta.trim().toLowerCase() : "",
                justificacion_general: f.justificacion_general ? f.justificacion_general.trim() : "",
                feedback_incorrectas: {
                    a: f.feedback_a && f.feedback_a !== "-" ? f.feedback_a.trim() : "Opción incorrecta.",
                    b: f.feedback_b && f.feedback_b !== "-" ? f.feedback_b.trim() : "Opción incorrecta.",
                    c: f.feedback_c && f.feedback_c !== "-" ? f.feedback_c.trim() : "Opción incorrecta."
                }
            }))
            .filter(p => !preguntasBorradas.includes(p.id));
        
        console.log("Carga completada. Total preguntas: " + preguntasTotales.length);
    }
});

document.getElementById('btn-empezar').onclick = () => {
    const seleccion = document.getElementById('selector-bloque').value;
    
    if (seleccion === 'todos') {
        preguntasFiltradas = [...preguntasTotales];
    } else {
        // Esta línea ahora es mucho más flexible con los nombres
        preguntasFiltradas = preguntasTotales.filter(p => p.bloque === seleccion);
    }

    if (preguntasFiltradas.length === 0) {
        alert("No se encuentran preguntas para: " + seleccion + ". Revisa que en el Excel la columna 'bloque' coincida exactamente con este nombre.");
        return;
    }

    indiceActual = 0;
    document.getElementById('pantalla-inicio').classList.add('oculto');
    document.getElementById('contenedor-test').classList.remove('oculto');
    mostrarPregunta();
};

function mostrarPregunta() {
    const p = preguntasFiltradas[indiceActual];
    document.getElementById('bloque-tema').innerText = p.bloque;
    document.getElementById('enunciado').innerText = `ID ${p.id} | ${p.enunciado}`;
    
    const divOpc = document.getElementById('opciones');
    divOpc.innerHTML = '';
    document.getElementById('feedback').className = 'oculto';
    document.getElementById('btn-siguiente').classList.add('oculto');
    document.getElementById('btn-borrar').classList.remove('oculto');

    Object.entries(p.opciones).forEach(([letra, texto]) => {
        if (!texto || texto === "-") return;
        const btn = document.createElement('button');
        btn.className = 'opcion';
        btn.innerText = `${letra.toUpperCase()}) ${texto}`;
        btn.onclick = () => validar(letra, btn);
        divOpc.appendChild(btn);
    });
}

function validar(letra, btn) {
    const p = preguntasFiltradas[indiceActual];
    const fb = document.getElementById('feedback');
    const btns = document.querySelectorAll('.opcion');
    btns.forEach(b => b.disabled = true);

    if (letra === p.respuesta_correcta) {
        btn.classList.add('correcta');
        fb.innerText = "✅ " + p.justificacion_general;
        fb.className = 'exito';
    } else {
        btn.classList.add('incorrecta');
        fb.innerText = "❌ " + p.feedback_incorrectas[letra];
        fb.className = 'error';
        btns.forEach(b => {
            if(b.innerText.toLowerCase().startsWith(p.respuesta_correcta)) b.classList.add('correcta');
        });
    }
    document.getElementById('btn-siguiente').classList.remove('oculto');
}

document.getElementById('btn-siguiente').onclick = () => {
    indiceActual++;
    if (indiceActual < preguntasFiltradas.length) mostrarPregunta();
    else finalizar();
};

document.getElementById('btn-borrar').onclick = () => {
    const p = preguntasFiltradas[indiceActual];
    if (confirm(`¿Borrar pregunta ID ${p.id}?`)) {
        preguntasBorradas.push(p.id);
        localStorage.setItem('preguntasBorradas', JSON.stringify(preguntasBorradas));
        preguntasFiltradas.splice(indiceActual, 1);
        if (indiceActual < preguntasFiltradas.length) mostrarPregunta();
        else finalizar();
    }
};

function finalizar() {
    document.getElementById('enunciado').innerText = "Test Completado";
    document.getElementById('opciones').innerHTML = "";
    document.getElementById('btn-siguiente').classList.add('oculto');
    document.getElementById('btn-borrar').classList.add('oculto');
    document.getElementById('btn-volver').classList.remove('oculto');
}

document.getElementById('btn-volver').onclick = () => location.reload();
