if (typeof mapboxgl !== "undefined" && typeof mapToken !== "undefined" && mapToken) {
    mapboxgl.accessToken = mapToken;
    const coords =
        typeof coordinates !== "undefined" &&
        Array.isArray(coordinates) &&
        coordinates.length === 2
            ? coordinates
            : [77.209, 28.6139];

    const map = new mapboxgl.Map({
        container: "map",
        style: "mapbox://styles/mapbox/streets-v12",
        center: coords,
        zoom: 9,
    });

    map.addControl(new mapboxgl.NavigationControl());
    map.scrollZoom.setWheelZoomRate(1 / 150);
    map.scrollZoom.setZoomRate(1 / 50);

    const popupContent = document.createElement("div");
    const heading = document.createElement("h6");
    heading.textContent = typeof listingTitle !== "undefined" ? listingTitle : "Listing Location";
    const note = document.createElement("p");
    note.className = "mb-0";
    note.textContent = "Exact location will be provided after booking";
    popupContent.append(heading, note);

    new mapboxgl.Marker({ color: "red" })
        .setLngLat(coords)
        .setPopup(new mapboxgl.Popup({ offset: 25 }).setDOMContent(popupContent))
        .addTo(map);
}
