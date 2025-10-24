// Script RÁPIDO con BUCLE que incluye RESPUESTAS
(async function autoHeartCommentsLoop() {
    console.log('❤️ Iniciando proceso COMPLETO (comentarios + respuestas)...\n');
    console.log('⚠️ Para DETENER: recarga la página (F5)\n');
    
    let totalHearted = 0;
    let totalSkipped = 0;
    let ronda = 0;
    const comentariosProcesados = new Set();
    
    const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));
    const randomDelay = (min = 100, max = 300) => delay(Math.random() * (max - min) + min);
    
    const scrollToBottom = async () => {
        const previousHeight = document.documentElement.scrollHeight;
        window.scrollTo(0, document.documentElement.scrollHeight);
        await delay(1500);
        const newHeight = document.documentElement.scrollHeight;
        return newHeight > previousHeight;
    };
    
    const getCommentId = (comentario) => {
        const texto = comentario.querySelector('.comment-text, ytcp-comment-text-content');
        return texto ? texto.innerText.substring(0, 50) + '_' + comentario.offsetTop : Math.random().toString();
    };
    
    // Función para expandir respuestas si existen
    const expandirRespuestas = async (thread) => {
        const showRepliesButton = thread.querySelector('ytcp-button#more-replies button, button[aria-label*="respuestas"], button[aria-label*="replies"], #more-replies button');
        
        if (showRepliesButton && !showRepliesButton.disabled) {
            try {
                showRepliesButton.click();
                await delay(500); // Esperar a que se carguen las respuestas
                return true;
            } catch (e) {
                return false;
            }
        }
        return false;
    };
    
    // Función para procesar un comentario o respuesta
    const procesarComentario = async (comentario, tipo = 'comentario', index = 0) => {
        const commentId = getCommentId(comentario);
        
        if (comentariosProcesados.has(commentId)) return 0;
        comentariosProcesados.add(commentId);
        
        try {
            const heartContainer = comentario.querySelector('ytcp-comment-creator-heart');
            if (!heartContainer) {
                totalSkipped++;
                return 0;
            }
            
            const heartButton = heartContainer.querySelector('ytcp-icon-button[aria-label="Corazón"], ytcp-icon-button');
            if (!heartButton) {
                totalSkipped++;
                return 0;
            }
            
            const heartedThumbnail = heartContainer.querySelector('#hearted-thumbnail');
            const heartedIcon = heartContainer.querySelector('#hearted');
            const isHearted = (heartedThumbnail && getComputedStyle(heartedThumbnail).display !== 'none') ||
                             (heartedIcon && getComputedStyle(heartedIcon).display !== 'none');
            
            if (isHearted) {
                totalSkipped++;
                return 0;
            }
            
            comentario.scrollIntoView({ behavior: 'auto', block: 'center' });
            await randomDelay(50, 150);
            
            heartButton.click();
            totalHearted++;
            
            const emoji = tipo === 'respuesta' ? '💬' : '💭';
            console.log(`${emoji}❤️ ${tipo} #${totalHearted}`);
            
            await randomDelay(200, 400);
            return 1;
            
        } catch (error) {
            console.error(`❌ Error en ${tipo}:`, error.message);
            await delay(100);
            return 0;
        }
    };
    
    // Bucle infinito
    while (true) {
        ronda++;
        console.log(`\n${'='.repeat(50)}`);
        console.log(`🔄 RONDA ${ronda}`);
        console.log('='.repeat(50));
        
        const threads = document.querySelectorAll('ytcp-comment-thread');
        console.log(`📊 Threads encontrados: ${threads.length}`);
        
        let nuevosCorazonesEnRonda = 0;
        
        for (let i = 0; i < threads.length; i++) {
            const thread = threads[i];
            
            // 1. Procesar comentario principal
            const comentarioPrincipal = thread.querySelector('ytcp-comment-row');
            if (comentarioPrincipal) {
                nuevosCorazonesEnRonda += await procesarComentario(comentarioPrincipal, 'comentario', i + 1);
            }
            
            // 2. Expandir respuestas si existen
            const expandido = await expandirRespuestas(thread);
            if (expandido) {
                console.log(`   📂 Respuestas expandidas en comentario ${i + 1}`);
            }
            
            // 3. Procesar todas las respuestas
            const respuestas = thread.querySelectorAll('ytcp-comment-row:not(:first-child), .comment-replies ytcp-comment-row, ytcp-comment-thread ytcp-comment-row ~ ytcp-comment-row');
            
            if (respuestas.length > 0) {
                console.log(`   💬 Procesando ${respuestas.length} respuestas...`);
                for (const respuesta of respuestas) {
                    nuevosCorazonesEnRonda += await procesarComentario(respuesta, 'respuesta');
                }
            }
        }
        
        console.log(`\n✅ Ronda ${ronda}: +${nuevosCorazonesEnRonda} corazones | Total: ${totalHearted}`);
        
        const hayCambios = await scrollToBottom();
        
        if (!hayCambios && nuevosCorazonesEnRonda === 0) {
            console.log('⏸️ Sin nuevos comentarios, esperando 5 seg...');
            await delay(5000);
        } else {
            await delay(500);
        }
    }
    
})();
