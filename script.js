let preguntasTotales = [];
let preguntasFiltradas = [];
let indiceActual = 0;

// 1. Cargar el archivo JSON al abrir la web
fetch('preguntas.json')
    .then(respuesta => respuesta.json())
    .then(datos => {
        preguntasTotales = datos.preguntas;
    });

// 2. Lógica del botón Empezar
document.getElementById('btn-empezar').onclick = () => {
    const bloqueSeleccionado = document.getElementById('selector-bloque').value;
    
    // Filtrar las preguntas
    if (bloqueSeleccionado === 'todos') {
        preguntasFiltradas = [...preguntasTotales];
    } else {
        preguntasFiltradas = preguntasTotales.filter(p => p.bloque === bloqueSeleccionado);
    }

    // Comprobar si hay preguntas en esa categoría
    if (preguntasFiltradas.length === 0) {
        alert("Aún no has añadido preguntas para este bloque en el archivo JSON.");
        return;
    }

    // Empezar el test
    indiceActual = 0;
    document.getElementById('pantalla-inicio').classList.add('oculto');
    document.getElementById('contenedor-test').classList.remove('oculto');
    document.getElementById('btn-volver').classList.add('oculto');
    
    mostrarPregunta();
};

// 3. Mostrar la pregunta en pantalla
function mostrarPregunta() {
    const preguntaActual = preguntasFiltradas[indiceActual];
    
    document.getElementById('bloque-tema').innerText = preguntaActual.bloque;
    document.getElementById('enunciado').innerText = `${indiceActual + 1}. ${preguntaActual.enunciado}`;
    
    const divOpciones = document.getElementById('opciones');
    divOpciones.innerHTML = ''; 
    document.getElementById('feedback').className = 'oculto';
    document.getElementById('btn-siguiente').classList.add('oculto');

    for (const [letra, texto] of Object.entries(preguntaActual.opciones)) {
        const boton = document.createElement('button');
        boton.className = 'opcion';
        boton.innerText = `${letra.toUpperCase()}) ${texto}`;
        boton.onclick = () => verificarRespuesta(letra, boton);
        divOpciones.appendChild(boton);
    }
}

// 4. Verificar si es correcta o no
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

// 5. Botón Siguiente
document.getElementById('btn-siguiente').onclick = () => {
    indiceActual++;
    if (indiceActual < preguntasFiltradas.length) {
        mostrarPregunta();
    } else {
        // Pantalla final arreglada
        document.getElementById('enunciado').innerText = `¡Test finalizado! Has completado ${preguntasFiltradas.length} preguntas.`;
        document.getElementById('opciones').innerHTML = "";
        document.getElementById('btn-siguiente').classList.add('oculto');
        document.getElementById('bloque-tema').innerText = "";
        document.getElementById('feedback').className = 'oculto'; // <- Esto arregla el bug de tu captura
        document.getElementById('btn-volver').classList.remove('oculto');
    }
};

// 6. Botón Volver al menú
document.getElementById('btn-volver').onclick = () => {
    document.getElementById('contenedor-test').classList.add('oculto');
    document.getElementById('pantalla-inicio').classList.remove('oculto');
};
