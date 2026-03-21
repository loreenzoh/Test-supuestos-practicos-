# Test-supuestos-practicos-
Página para hacer supuestos policiales tipo test.
let preguntasTotales = [];
let preguntasFiltradas = [];
let indiceActual = 0;
let preguntasBorradas = JSON.parse(localStorage.getItem('preguntasBorradas')) || [];

// 1. Pega tu enlace aquí dentro de las comillas
let URL_GOOGLE_SHEET = 'https://docs.google.com/spreadsheets/d/1a8e6e8Pn5tjQHaUMihRiDDI1d7B7XJhXP1z6kO0WJD8/edit?usp=drivesdk';

// 2. El código convierte tu enlace normal en un enlace de descarga CSV automático
if (URL_GOOGLE_SHEET.includes('/edit')) {
    URL_GOOGLE_SHEET = URL_GOOGLE_SHEET.split('/edit')[0] + '/export?format=csv';
}

// 3. Leer el Google Sheet
Papa.parse(URL_GOOGLE_SHEET, {
    download: true,
    header: true,
    complete: function(resultados) {
        const datosExcel = resultados.data;
        
        preguntasTotales = datosExcel
            .filter(fila => fila.id && fila.enunciado) // Ignorar filas vacías
            .map(fila => ({
                id: fila.id.trim(),
                bloque: fila.bloque.trim(),
                enunciado: fila.enunciado.trim(),
                opciones: {
                    a: fila.opcion_a ? fila.opcion_a.trim() : "",
                    b: fila.opcion_b ? fila.opcion_b.trim() : "",
                    c: fila.opcion_c ? fila.opcion_c.trim() : ""
                },
                respuesta_correcta: fila.respuesta_correcta ? fila.respuesta_correcta.trim().toLowerCase() : "",
                justificacion_general: fila.justificacion_general ? fila.justificacion_general.trim() : "",
                feedback_incorrectas: {
                    a: fila.feedback_a ? fila.feedback_a.trim() : "Opción incorrecta.",
                    b: fila.feedback_b ? fila.feedback_b.trim() : "Opción incorrecta.",
                    c: fila.feedback_c ? fila.feedback_c.trim() : "Opción incorrecta."
                }
            }))
            .filter(p => !preguntasBorradas.includes(p.id)); 
    },
    error: function(error) {
        alert("Hubo un error cargando el Excel. Revisa el enlace.");
    }
});

document.getElementById('btn-empezar').onclick = () => {
    const bloqueSeleccionado = document.getElementById('selector-bloque').value;
    
    if (bloqueSeleccionado === 'todos') {
        preguntasFiltradas = [...preguntasTotales];
    } else {
        preguntasFiltradas = preguntasTotales.filter(p => p.bloque === bloqueSeleccionado);
    }

    if (preguntasFiltradas.length === 0) {
        alert("Todavía no has añadido preguntas para este bloque en tu Excel.");
        return;
    }

    indiceActual = 0;
    document.getElementById('pantalla-inicio').classList.add('oculto');
    document.getElementById('contenedor-test').classList.remove('oculto');
    document.getElementById('btn-volver').classList.add('oculto');
    
    mostrarPregunta();
};

function mostrarPregunta() {
    const preguntaActual = preguntasFiltradas[indiceActual];
    
    document.getElementById('bloque-tema').innerText = preguntaActual.bloque;
    document.getElementById('enunciado').innerText = `ID ${preguntaActual.id} | ${preguntaActual.enunciado}`;
    
    const divOpciones = document.getElementById('opciones');
    divOpciones.innerHTML = ''; 
    document.getElementById('feedback').className = 'oculto';
    document.getElementById('btn-siguiente').classList.add('oculto');
    document.getElementById('btn-borrar').classList.remove('oculto');

    for (const [letra, texto] of Object.entries(preguntaActual.opciones)) {
        if (!texto) continue; 
        const boton = document.createElement('button');
        boton.className = 'opcion';
        boton.innerText = `${letra.toUpperCase()}) ${texto}`;
        boton.onclick = () => verificarRespuesta(letra, boton);
        divOpciones.appendChild(boton);
    }
}

function verificarRespuesta(letraElegida, botonPresionado) {
    const preguntaActual = preguntasFiltradas[indiceActual];
    const feedbackDiv = document.getElementById('feedback');
    const botones = document.querySelectorAll('.opcion');

    botones.forEach(b => b.disabled = true);

    if (letraElegida === preguntaActual.respuesta_correcta) {
        botonPresionado.classList.add('correcta');
        feedbackDiv.innerText = "✅ ¡Correcto! " + preguntaActual.justificacion_general;
        feedbackDiv.className = 'exito';
    } else {
        botonPresionado.classList.add('incorrecta');
        feedbackDiv.innerText = "❌ " + preguntaActual.feedback_incorrectas[letraElegida];
        feedbackDiv.className = 'error';
        
        botones.forEach(b => {
            if(b.innerText.toLowerCase().startsWith(preguntaActual.respuesta_correcta)) {
                b.classList.add('correcta');
            }
        });
    }

    document.getElementById('btn-siguiente').classList.remove('oculto');
}

document.getElementById('btn-borrar').onclick = () => {
    const preguntaActual = preguntasFiltradas[indiceActual];
    const confirmar = confirm(`¿Seguro que quieres borrar esta pregunta (ID: ${preguntaActual.id})?\n\nDesaparecerá de tu dispositivo. Para borrarla para todos, debes borrar la fila correspondiente en tu Google Sheets.`);
    
    if (confirmar) {
        preguntasBorradas.push(preguntaActual.id);
        localStorage.setItem('preguntasBorradas', JSON.stringify(preguntasBorradas));
        preguntasFiltradas.splice(indiceActual, 1);
        
        if (indiceActual < preguntasFiltradas.length) {
            mostrarPregunta();
        } else {
            finalizarTest();
        }
    }
};

document.getElementById('btn-siguiente').onclick = () => {
    indiceActual++;
    if (indiceActual < preguntasFiltradas.length) {
        mostrarPregunta();
    } else {
        finalizarTest();
    }
};

function finalizarTest() {
    document.getElementById('enunciado').innerText = `¡Test finalizado!`;
    document.getElementById('opciones').innerHTML = "";
    document.getElementById('btn-siguiente').classList.add('oculto');
    document.getElementById('btn-borrar').classList.add('oculto');
    document.getElementById('bloque-tema').innerText = "";
    document.getElementById('feedback').className = 'oculto'; 
    document.getElementById('btn-volver').classList.remove('oculto');
}

document.getElementById('btn-volver').onclick = () => {
    document.getElementById('contenedor-test').classList.add('oculto');
    document.getElementById('pantalla-inicio').classList.remove('oculto');
};
