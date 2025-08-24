document.addEventListener('DOMContentLoaded', () => {

    const newsContainer = document.getElementById('news-container');

    // Base de datos simulada para las noticias
    const articles = [
        {
            id: 1,
            title: 'Gran Jornada de Evangelización este Sábado',
            image: 'https://images.unsplash.com/photo-1593829974334-71759d3a334a?q=80&w=1740&auto=format&fit=crop',
            excerpt: 'Únete a nosotros este sábado a las 10:00 AM para compartir el mensaje de esperanza en nuestra comunidad. ¡Tu presencia es importante!',
            fullContent: 'Este sábado tendremos nuestra jornada trimestral de evangelización. Nos reuniremos en la iglesia a las 9:30 AM para un tiempo de oración y luego saldremos a las calles a compartir folletos y conversar con nuestros vecinos. Es una oportunidad maravillosa para ser luz en nuestra comunidad. ¡No te quedes en casa!',
            author: 'Ministerio de Evangelismo',
            date: '15 de Marzo, 2024',
        },
        {
            id: 2,
            title: 'Nuevos Grupos de Estudio Bíblico para Jóvenes',
            image: 'https://images.unsplash.com/photo-1524178232363-1fb2b075b655?q=80&w=1740&auto=format&fit=crop',
            excerpt: 'Estamos emocionados de anunciar la apertura de nuevos grupos de estudio bíblico para jóvenes de 15 a 25 años. ¡Inscríbete hoy!',
            fullContent: 'A partir de la próxima semana, daremos inicio a tres nuevos grupos de estudio bíblico enfocados en los desafíos y preguntas de la juventud actual. Los grupos se reunirán los martes, miércoles y viernes. Para más información sobre horarios y líderes de grupo, por favor acércate a la mesa de información este domingo.',
            author: 'Líderes de Jóvenes',
            date: '12 de Marzo, 2024',
        },
        {
            id: 3,
            title: 'Concierto de Adoración: "Cielos Abiertos"',
            image: 'https://images.unsplash.com/photo-1524368535928-5b5e00ddc76b?q=80&w=1740&auto=format&fit=crop',
            excerpt: 'No te pierdas una noche especial de adoración y alabanza con la banda invitada "Cielos Abiertos". La entrada es gratuita.',
            fullContent: 'Prepara tu corazón para una noche inolvidable de adoración. La banda "Cielos Abiertos" nos guiará en un tiempo de alabanza y ministración. El evento se realizará en el salón principal de la iglesia el viernes 29 de Marzo a las 7:30 PM. Invita a tus amigos y familiares. ¡La entrada es libre y gratuita!',
            author: 'Ministerio de Alabanza',
            date: '10 de Marzo, 2024',
        }
    ];

    // Guardamos los artículos en localStorage para que otras páginas puedan acceder a ellos
    localStorage.setItem('monteSionArticles', JSON.stringify(articles));

    const renderNews = () => {
        if (!newsContainer) return;
        newsContainer.innerHTML = '';

        articles.forEach(article => {
            const articleElement = document.createElement('article');
            articleElement.classList.add('news-card');
            articleElement.innerHTML = `
                <img src="${article.image}" alt="${article.title}" class="news-card-image">
                <div class="news-card-content">
                    <h2 class="news-card-title">${article.title}</h2>
                    <p class="news-card-excerpt">${article.excerpt}</p>
                    <div class="news-card-footer">
                        <span class="news-card-meta">Por ${article.author} - ${article.date}</span>
                        <a href="articulo.html?id=${article.id}" class="read-more-btn">Leer Más</a>
                    </div>
                </div>
            `;
            newsContainer.appendChild(articleElement);
        });
    };

    renderNews();

});