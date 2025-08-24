// Esta función es llamada por la API de Google Maps una vez que ha cargado.
function initMap() {
    // Coordenadas de la ubicación (¡reemplázalas con las de tu iglesia!)
    const location = { lat: -31.5375, lng: -68.5364 }; // Ejemplo: Plaza 25 de Mayo, San Juan

    // Crear el mapa, centrado en la ubicación
    const map = new google.maps.Map(document.getElementById("map"), {
        zoom: 15,
        center: location,
        disableDefaultUI: true, // Opcional: oculta los controles por defecto
        zoomControl: true,
    });

    // Crear un marcador en la ubicación
    const marker = new google.maps.Marker({
        position: location,
        map: map,
        title: "Iglesia Monte Sión"
    });
}