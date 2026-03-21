let preguntaActualIA = null;

// ¡AQUÍ ESTÁ TU BASE DE DATOS! 
// Puedes pegar aquí todo el contenido del archivo .csv que descargaste.
const DATOS_EXCEL = `
id,bloque,enunciado,opcion_a,opcion_b,opcion_c,respuesta_correcta,justificacion_general
1,Seguridad Ciudadana,¿Qué acta debe redactar un agente tras incautar una navaja automática de 10 cm a un sujeto que intentó huir?,Acta de información verbal,Acta de aprehensión (Art. 19 LOPSC),No requiere acta si la entrega voluntariamente,B,Es obligatorio levantar acta de aprehensión de objetos intervenidos.
2,Tráfico,Un conductor ofrece 100€ a los agentes para que olviden una multa.,Infracción administrativa,Delito de cohecho activo,Delito de desobediencia,B,Ofrecer dinero para evitar multa es cohecho activo (Art. 424 CP).
`;

document.getElementById('btn-empezar').onclick = pedirPreguntaA_Gemini;
document.getElementById('btn-siguiente').onclick = pedirPreguntaA_Gemini;

async function pedirPreguntaA_Gemini() {
    const apiKey = document.getElementById('api-key').value;
    const bloque = document.getElementById('selector-bloque').value;

    if (!apiKey) {
        alert("¡No olvides pegar tu API Key arriba para encender la IA!");
        return;
    }

    // Cambiamos la pantalla a modo "Pensando..."
    document.getElementById('pantalla-inicio').classList.add('oculto');
    document.getElementById('contenedor-test').classList.add('oculto');
    document.getElementById('cargando').classList.remove('oculto');
    document.getElementById('bloque-tema').innerText = bloque;

    // Le damos las instrucciones estrictas a la IA
    const prompt = `
    Actúa como examinador de oposiciones de policía en España.
    Aquí tienes mi base de datos de preguntas de referencia en formato CSV:
    
    ${DATOS_EXCEL}

    Busca una pregunta sobre la materia: "${bloque}" en esos datos. 
    Si no hay más preguntas de esa materia en los datos, INVENTA TÚ UNA NUEVA de nivel oposición policial sobre ese tema.
    
    Devuelve TU RESPUESTA OBLIGATORIAMENTE Y SOLO EN ESTE FORMATO JSON EXACTO (sin texto adicional ni comillas de formato markdown):
    {
      "enunciado": "Escribe aquí la pregunta",
      "A": "Texto de la primera opción",
      "B": "Texto de la segunda opción",
      "C": "Texto de la tercera opción",
      "correcta": "A", 
      "explicacion": "Explicación detallada de por qué es la correcta y por qué las demás fallan"
    }
    `;

    try {
        // Llamada directa al cerebro de Gemini 1.5 Flash
        const respuesta = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                contents: [{ parts: [{ text: prompt }] }]
            })
        });

        const datos = await respuesta.json();
        
        // Limpiamos el texto por si la IA añade códigos extra
        let textoLimpio = datos.candidates[0].content.parts[0].text;
        textoLimpio = textoLimpio.replace(/```json/g, '').replace(/```/g, '').trim();
        
        preguntaActualIA = JSON.parse(textoLimpio);
        mostrarPreguntaEnPantalla();

    } catch (error) {
        alert("Hubo un error de conexión o la API Key es incorrecta.");
        console.error(error);
        document.getElementById('cargando').classList.add('oculto');
        document.getElementById('pantalla-inicio').classList.remove('oculto');
    }
}

function mostrarPreguntaEnPantalla() {
    document.getElementById('cargando').classList.add('oculto');
    document.getElementById('contenedor-test').classList.remove('oculto');
    
    document.getElementById('enunciado').innerText = preguntaActualIA.enunciado;
    
    const divOpciones = document.getElementById('opciones');
    divOpciones.innerHTML = ''; // Limpiar botones anteriores
    document.getElementById('feedback').className = 'oculto';
    document.getElementById('btn-siguiente').classList.add('oculto');

    // Generar los 3 botones interactivos
    ['A', 'B', 'C'].forEach(letra => {
        const boton = document.createElement('button');
        boton.className = 'opcion';
        boton.innerText = `${letra}) ${preguntaActualIA[letra]}`;
        boton.onclick = () => verificarRespuesta(letra, boton);
        divOpciones.appendChild(boton);
    });
}

function verificarRespuesta(letraElegida, botonPresionado) {
    // Bloquear botones
    const botones = document.querySelectorAll('.opcion');
    botones.forEach(b => b.disabled = true);
    
    const feedback = document.getElementById('feedback');
    feedback.classList.remove('oculto');

    if (letraElegida === preguntaActualIA.correcta.toUpperCase()) {
        botonPresionado.classList.add('correcta');
        feedback.innerHTML = `✅ <b>¡Correcto!</b><br><br>${preguntaActualIA.explicacion}`;
        feedback.className = 'exito';
    } else {
        botonPresionado.classList.add('incorrecta');
        feedback.innerHTML = `❌ <b>Incorrecto.</b> La respuesta era la ${preguntaActualIA.correcta.toUpperCase()}.<br><br>${preguntaActualIA.explicacion}`;
        feedback.className = 'error';
        
        // Marcar la que era correcta en verde
        botones.forEach(b => {
            if(b.innerText.startsWith(preguntaActualIA.correcta.toUpperCase())) {
                b.classList.add('correcta');
            }
        });
    }
    
    document.getElementById('btn-siguiente').classList.remove('oculto');
}
