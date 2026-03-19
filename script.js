let preguntas = [];
let indiceActual = 0;

// Cargar el archivo JSON
fetch('preguntas.json')
    .then(respuesta => respuesta.json())
    .then(datos => {
        preguntas = datos.preguntas;
        mostrarPregunta();
    });

function mostrarPregunta() {
    const preguntaActual = preguntas[indiceActual];
    
    // Rellenar textos
    document.getElementById('bloque-tema').innerText = preguntaActual.bloque;
    document.getElementById('enunciado').innerText = preguntaActual.enunciado;
    
    const divOpciones = document.getElementById('opciones');
    divOpciones.innerHTML = ''; // Limpiar opciones anteriores
    document.getElementById('feedback').className = 'oculto';
    document.getElementById('btn-siguiente').classList.add('oculto');

    // Crear los botones de las opciones (a, b, c)
    for (const [letra, texto] of Object.entries(preguntaActual.opciones)) {
        const boton = document.createElement('button');
        boton.className = 'opcion';
        boton.innerText = `${letra.toUpperCase()}) ${texto}`;
        boton.onclick = () => verificarRespuesta(letra, boton);
        divOpciones.appendChild(boton);
    }
}

function verificarRespuesta(letraElegida, botonPresionado) {
    const preguntaActual = preguntas[indiceActual];
    const feedbackDiv = document.getElementById('feedback');
    const botones = document.querySelectorAll('.opcion');

    // Desactivar todos los botones para que no se pueda pulsar otra vez
    botones.forEach(b => b.disabled = true);

    if (letraElegida === preguntaActual.respuesta_correcta) {
        botonPresionado.classList.add('correcta');
        feedbackDiv.innerText = "✅ ¡Correcto! " + preguntaActual.justificacion_general;
        feedbackDiv.className = 'exito';
    } else {
        botonPresionado.classList.add('incorrecta');
        feedbackDiv.innerText = "❌ " + preguntaActual.feedback_incorrectas[letraElegida];
        feedbackDiv.className = 'error';
        
        // Resaltar también cuál era la correcta
        botones.forEach(b => {
            if(b.innerText.toLowerCase().startsWith(preguntaActual.respuesta_correcta)) {
                b.classList.add('correcta');
            }
        });
    }

    // Mostrar botón de siguiente
    document.getElementById('btn-siguiente').classList.remove('oculto');
}

// Botón siguiente
document.getElementById('btn-siguiente').onclick = () => {
    indiceActual++;
    if (indiceActual < preguntas.length) {
        mostrarPregunta();
    } else {
        document.getElementById('enunciado').innerText = "¡Has terminado el test!";
        document.getElementById('opciones').innerHTML = "";
        document.getElementById('btn-siguiente').classList.add('oculto');
        document.getElementById('bloque-tema').innerText = "";
    }
};
