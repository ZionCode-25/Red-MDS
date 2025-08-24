document.addEventListener('DOMContentLoaded', () => {
    const articleContainer = document.getElementById('article-detail-container');

    // 1. Obtener el ID del artículo desde la URL
    const params = new URLSearchParams(window.location.search);
    const articleId = parseInt(params.get('id'));

    // 2. Obtener los artículos desde localStorage
    const articles = JSON.parse(localStorage.getItem('monteSionArticles')) || [];

    // 3. Encontrar el artículo específico
    const article = articles.find(a => a.id === articleId);

    // 4. Renderizar el artículo o mostrar un error
    if (article && articleContainer) {
        // Cambiar el título de la página
        document.title = `${article.title} - Comunidad Monte Sión`;

        // Preparar URLs para compartir
        const shareUrl = window.location.href;
        const encodedUrl = encodeURIComponent(shareUrl);
        const encodedTitle = encodeURIComponent(article.title);

        articleContainer.innerHTML = `
            <article class="article-detail">
                <header class="article-detail-header">
                    <h1 class="article-detail-title">${article.title}</h1>
                    <p class="article-detail-meta">Publicado por ${article.author} el ${article.date}</p>
                </header>
                <img src="${article.image}" alt="${article.title}" class="article-detail-image">
                <div class="article-detail-body">
                    <p>${article.fullContent.replace(/\n/g, '</p><p>')}</p>
                </div>
                <!-- Sección de Botones para Compartir -->
                <div class="article-share">
                    <h3 class="share-title">Compartir este artículo</h3>
                    <div class="share-buttons-list">
                        <a href="https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}" target="_blank" rel="noopener noreferrer" class="share-btn facebook">
                            <i class="fab fa-facebook-f"></i> Facebook
                        </a>
                        <a href="https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodedTitle}" target="_blank" rel="noopener noreferrer" class="share-btn twitter">
                            <i class="fab fa-twitter"></i> Twitter
                        </a>
                        <a href="https://api.whatsapp.com/send?text=${encodedTitle}%20${encodedUrl}" target="_blank" rel="noopener noreferrer" class="share-btn whatsapp">
                            <i class="fab fa-whatsapp"></i> WhatsApp
                        </a>
                    </div>
                </div>
            </article>
        `;
    } else {
        articleContainer.innerHTML = `
            <div class="error-message">
                <h1 class="page-title">Artículo no encontrado</h1>
                <p>Lo sentimos, no pudimos encontrar el artículo que estás buscando.</p>
                <a href="noticias.html" class="publish-btn">Volver a Noticias</a>
            </div>
        `;
    }
});