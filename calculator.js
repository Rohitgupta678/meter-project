/*
 Enhanced Travel Assistant with:
 - Live location tracking
 - Search bar for places with autocomplete
 - Multiple waypoint routing
 - Animated moving vehicle on route
 - Distance + time calculation
 - Save routes in localStorage (simulated database)
 - Responsive mobile UI
*/

// Transport configuration (rates, speeds, fuel economy)
const TRANSPORTS_CONF = {
    bike:   { label:'Bike', icon:'🏍️', avgSpeed:40, kmpl:40, fuelType:'petrol', basePerKm: 8, baseFee: 10 },
    car:    { label:'Car', icon:'🚗', avgSpeed:35, kmpl:15, fuelType:'petrol', basePerKm: 14, baseFee: 40 },
    ola:    { label:'Ola', icon:'🚕', avgSpeed:35, kmpl:15, fuelType:'petrol', basePerKm: 18, baseFee: 35 },
    uber:   { label:'Uber', icon:'🚙', avgSpeed:35, kmpl:15, fuelType:'petrol', basePerKm: 19, baseFee: 35 },
    rapido: { label:'Rapido', icon:'🛵', avgSpeed:42, kmpl:45, fuelType:'petrol', basePerKm: 7, baseFee: 15 },
    auto:   { label:'Auto', icon:'🛺', avgSpeed:28, kmpl:30, fuelType:'cng', basePerKm: 15, baseFee: 25 },
    bus:    { label:'BEST Bus', icon:'🚌', avgSpeed:25, kmpl:4, fuelType:'diesel', basePerKm: 2, baseFee: 10 }
};

// Helpers
function $(id){ return document.getElementById(id) }
function toFixed(x, n=1){ return Number(x).toFixed(n) }

// Haversine distance (km)
function haversineKm(lat1, lon1, lat2, lon2){
    const R=6371;
    const toRad = v=>v*Math.PI/180;
    const dLat = toRad(lat2-lat1);
    const dLon = toRad(lon2-lon1);
    const a = Math.sin(dLat/2)**2 + Math.cos(toRad(lat1))*Math.cos(toRad(lat2))*Math.sin(dLon/2)**2;
    const c = 2*Math.atan2(Math.sqrt(a),Math.sqrt(1-a));
    return R*c;
}

// Map and animation variables
let map, routeLayer, vehicleMarker, animationInterval;
let waypoints = [];
let savedRoutes = JSON.parse(localStorage.getItem('savedRoutes') || '[]');

// Initialize map
function initMap() {
    map = L.map('map').setView([19.0760, 72.8777], 12); // Default to Mumbai
    
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors'
    }).addTo(map);
}

// UI elements
const transportsList = $('transportsList');
const summaryGrid = $('summaryGrid');
const bestName = $('bestName'), bestFare = $('bestFare'), bestETA = $('bestETA');
const metaBox = $('metaBox');

let appState = {
    currentCoords: null,
    currentAddress: '',
    destinationCoords: null,
    destinationAddress: '',
    distanceKm: null,
    selectedTransport: null,
    trafficSeverity: 30,
    petrolPrice: parseFloat($('petrolPrice').value),
    cngPrice: parseFloat($('cngPrice').value)
};

// Build transport cards
function buildTransportCards(){
    transportsList.innerHTML = '';
    for(const key of Object.keys(TRANSPORTS_CONF)){
        const conf = TRANSPORTS_CONF[key];
        const card = document.createElement('div');
        card.className = 'transport-card';
        card.dataset.key = key;
        card.innerHTML = `<div style="font-size:28px">${conf.icon}</div>
            <div style="font-weight:700; margin-top:6px">${conf.label}</div>
            <div class="tk" id="${key}-fare">--</div>
            <div class="muted" style="font-size:12px; margin-top:6px" id="${key}-eta">ETA: --</div>`;
        card.addEventListener('click', ()=> {
            document.querySelectorAll('.transport-card').forEach(c=>c.classList.remove('selected'));
            card.classList.add('selected');
            appState.selectedTransport = key;
            updateSelectedHighlight();
            renderSummary();
        });
        transportsList.appendChild(card);
    }
}

// Wire up controls
function setupEventListeners() {
    $('btnDetect').addEventListener('click', detectLocation);
    $('btnCalculate').addEventListener('click', onCalculate);
    $('btnClear').addEventListener('click', onClear);
    $('btnAddWaypoint').addEventListener('click', addWaypoint);
    $('btnStartAnimation').addEventListener('click', startAnimation);
    $('btnStopAnimation').addEventListener('click', stopAnimation);
    $('btnSaveRoute').addEventListener('click', saveRoute);

    $('trafficSlider').addEventListener('input', ()=> {
        appState.trafficSeverity = parseInt($('trafficSlider').value,10);
        renderSummary();
    });
    
    $('petrolPrice').addEventListener('change', ()=> { 
        appState.petrolPrice = parseFloat($('petrolPrice').value); 
        renderSummary(); 
    });
    
    $('cngPrice').addEventListener('change', ()=> { 
        appState.cngPrice = parseFloat($('cngPrice').value); 
        renderSummary(); 
    });
    
    $('destinationInput').addEventListener('keypress', (e)=>{ 
        if(e.key==='Enter') onCalculate(); 
    });
    
    $('currentLocationInput').addEventListener('keypress', (e)=>{ 
        if(e.key==='Enter') onCalculate(); 
    });

    // Search functionality
    $('destinationInput').addEventListener('input', debounce(handleSearch, 300));
}

function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

async function handleSearch() {
    const query = $('destinationInput').value.trim();
    if (query.length < 3) {
        $('searchResults').style.display = 'none';
        return;
    }
    
    try {
        const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=5`;
        const res = await fetch(url, {headers:{'Accept':'application/json'}});
        const results = await res.json();
        
        displaySearchResults(results);
    } catch (error) {
        console.error('Search error:', error);
    }
}

function displaySearchResults(results) {
    const container = $('searchResults');
    container.innerHTML = '';
    
    if (results.length === 0) {
        container.style.display = 'none';
        return;
    }
    
    results.forEach(result => {
        const item = document.createElement('div');
        item.className = 'search-result-item';
        item.textContent = result.display_name;
        item.addEventListener('click', () => {
            $('destinationInput').value = result.display_name;
            appState.destinationCoords = { lat: parseFloat(result.lat), lon: parseFloat(result.lon) };
            appState.destinationAddress = result.display_name;
            container.style.display = 'none';
            
            // Update map
            if (appState.currentCoords) {
                drawRoute();
            }
        });
        container.appendChild(item);
    });
    
    container.style.display = 'block';
}

// Detect location using browser geolocation and reverse-geocode via Nominatim (optional)
async function detectLocation(){
    if(!navigator.geolocation){ alert('Geolocation not supported'); return; }
    $('btnDetect').disabled = true;
    $('btnDetect').textContent = '⏳ Detecting...';
    navigator.geolocation.getCurrentPosition(async (pos) => {
        const lat = pos.coords.latitude, lon = pos.coords.longitude;
        appState.currentCoords = {lat, lon};
        // reverse geocode
        try{
            const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lon}`;
            const res = await fetch(url, {headers:{'Accept':'application/json'}});
            const data = await res.json();
            appState.currentAddress = data.display_name || `Lat ${lat.toFixed(4)}, Lon ${lon.toFixed(4)}`;
            $('currentLocationInput').value = appState.currentAddress;
            metaBox.textContent = `Detected current location: ${appState.currentAddress}`;
            
            // Update map
            map.setView([lat, lon], 14);
            if (vehicleMarker) {
                map.removeLayer(vehicleMarker);
            }
            vehicleMarker = L.marker([lat, lon]).addTo(map)
                .bindPopup('Your current location')
                .openPopup();
                
        }catch(err){
            $('currentLocationInput').value = `Lat ${lat.toFixed(4)}, Lon ${lon.toFixed(4)}`;
            metaBox.textContent = `Detected coords (reverse geocode failed).`;
        } finally {
            $('btnDetect').disabled=false;
            $('btnDetect').textContent = '📍 Detect';
        }
    }, (err) => {
        $('btnDetect').disabled=false;
        $('btnDetect').textContent = '📍 Detect';
        alert('Unable to get location: ' + err.message + '. You can enter current location manually or use distance override.');
    }, { enableHighAccuracy:true, timeout:9000 });
}

// Geocode destination/address using Nominatim
async function geocodeAddress(address){
    // Returns {lat, lon, display_name} or null
    try{
        const url = `https://nominatim.openstreetmap.org/search?format=jsonv2&q=${encodeURIComponent(address)}&limit=1`;
        const res = await fetch(url, {headers:{'Accept':'application/json'}});
        const arr = await res.json();
        if(arr && arr.length>0){
            return { lat: parseFloat(arr[0].lat), lon: parseFloat(arr[0].lon), display_name: arr[0].display_name };
        }
        return null;
    }catch(e){
        console.warn('Geocode failed', e);
        return null;
    }
}

// Add waypoint
function addWaypoint() {
    const waypointText = $('waypointInput').value.trim();
    if (!waypointText) return;
    
    // In a real app, we would geocode this waypoint
    // For demo, we'll just add it to the list
    waypoints.push({
        name: waypointText,
        // In a real implementation, we would store coordinates here
    });
    
    updateWaypointList();
    $('waypointInput').value = '';
    
    // If we have both start and destination, redraw the route
    if (appState.currentCoords && appState.destinationCoords) {
        drawRoute();
    }
}

function updateWaypointList() {
    const container = $('waypointList');
    container.innerHTML = '';
    
    waypoints.forEach((waypoint, index) => {
        const item = document.createElement('div');
        item.className = 'waypoint-item';
        item.innerHTML = `
            <span>${waypoint.name}</span>
            <button class="waypoint-remove" data-index="${index}">Remove</button>
        `;
        container.appendChild(item);
    });
    
    // Add event listeners to remove buttons
    container.querySelectorAll('.waypoint-remove').forEach(button => {
        button.addEventListener('click', (e) => {
            const index = parseInt(e.target.dataset.index);
            waypoints.splice(index, 1);
            updateWaypointList();
            
            // Redraw route if we have both start and destination
            if (appState.currentCoords && appState.destinationCoords) {
                drawRoute();
            }
        });
    });
}

// Draw route on map
function drawRoute() {
    if (!appState.currentCoords || !appState.destinationCoords) return;
    
    // Clear previous route
    if (routeLayer) {
        map.removeLayer(routeLayer);
    }
    
    // In a real implementation, we would use a routing service
    // For demo, we'll draw a straight line and simulate a route
    const routePoints = [
        [appState.currentCoords.lat, appState.currentCoords.lon],
        [appState.destinationCoords.lat, appState.destinationCoords.lon]
    ];
    
    routeLayer = L.polyline(routePoints, {color: '#ff6b6b', weight: 5}).addTo(map);
    
    // Fit map to show the entire route
    map.fitBounds(routeLayer.getBounds());
}

// Start vehicle animation
function startAnimation() {
    if (!routeLayer) {
        alert('Please calculate a route first');
        return;
    }
    
    stopAnimation(); // Clear any existing animation
    
    const routePoints = routeLayer.getLatLngs();
    let currentPointIndex = 0;
    
    animationInterval = setInterval(() => {
        if (currentPointIndex >= routePoints.length) {
            currentPointIndex = 0; // Loop animation
        }
        
        const point = routePoints[currentPointIndex];
        
        // Update vehicle position
        if (vehicleMarker) {
            map.removeLayer(vehicleMarker);
        }
        
        vehicleMarker = L.marker([point.lat, point.lng], {
            icon: L.divIcon({
                className: 'vehicle-marker',
                iconSize: [30, 30],
                html: '<div class="vehicle-marker"></div>'
            })
        }).addTo(map);
        
        currentPointIndex++;
    }, 200); // Move every 200ms
}

// Stop vehicle animation
function stopAnimation() {
    if (animationInterval) {
        clearInterval(animationInterval);
        animationInterval = null;
    }
}

// Save route to localStorage
function saveRoute() {
    if (!appState.currentCoords || !appState.destinationCoords) {
        alert('Please calculate a route first');
        return;
    }
    
    const route = {
        id: Date.now(),
        start: appState.currentAddress,
        destination: appState.destinationAddress,
        waypoints: waypoints.map(w => w.name),
        distance: appState.distanceKm,
        timestamp: new Date().toISOString()
    };
    
    savedRoutes.push(route);
    localStorage.setItem('savedRoutes', JSON.stringify(savedRoutes));
    
    alert(`Route saved! You have ${savedRoutes.length} saved routes.`);
}

// On calculate: geocode destination, compute distance, simulate route factor
async function onCalculate(){
    const destText = $('destinationInput').value.trim();
    const currText = $('currentLocationInput').value.trim();
    if(!destText){ alert('Please enter destination'); return; }

    // set meta
    metaBox.textContent = 'Geocoding destination...';

    // geocode dest
    const destGeo = await geocodeAddress(destText);
    if(destGeo){
        appState.destinationCoords = { lat: destGeo.lat, lon: destGeo.lon };
        appState.destinationAddress = destGeo.display_name;
        metaBox.textContent = `Destination geocoded: ${destGeo.display_name}`;
    }else{
        metaBox.textContent = 'Destination geocode failed. If you know distance (km), enter it in Distance override and click Calculate again.';
    }

    // If current coords missing but user typed current address, try to geocode it
    if(!appState.currentCoords && currText){
        const cgeo = await geocodeAddress(currText);
        if(cgeo){
            appState.currentCoords = { lat: cgeo.lat, lon: cgeo.lon };
            appState.currentAddress = cgeo.display_name;
            metaBox.textContent = `Current location geocoded: ${cgeo.display_name}`;
        }else{
            metaBox.textContent += ' (current location geocode failed)';
        }
    }

    // determine distance: override > geocoded > fail
    const override = parseFloat($('distanceOverride').value);
    if(!isNaN(override) && override>0){
        appState.distanceKm = override;
        metaBox.textContent += ` | Using override distance: ${override} km`;
    } else if (appState.currentCoords && appState.destinationCoords){
        const d = haversineKm(appState.currentCoords.lat, appState.currentCoords.lon, appState.destinationCoords.lat, appState.destinationCoords.lon);
        // routeFactor converts straight-line to road distance (depends on urban network)
        const routeFactor = Math.min(1.6, Math.max(1.12, 1 + Math.random() * 0.35));
        appState.distanceKm = Number((d * routeFactor).toFixed(2));
        metaBox.textContent += ` | Straight-line ${d.toFixed(2)} km → estimated road ${appState.distanceKm} km`;
        
        // Draw route on map
        drawRoute();
    } else {
        alert('Unable to determine distance. Please provide Distance override in km.');
        return;
    }

    // update state for prices
    appState.petrolPrice = parseFloat($('petrolPrice').value) || appState.petrolPrice;
    appState.cngPrice = parseFloat($('cngPrice').value) || appState.cngPrice;
    appState.trafficSeverity = parseInt($('trafficSlider').value,10) || appState.trafficSeverity;

    // compute route data and render
    computeRouteDataAndRender();
}

// Compute route data (times & fares) and update UI
function computeRouteDataAndRender()
{
    const d = appState.distanceKm;
    if(!d){ alert('Distance missing'); return; }

    // Traffic multiplier: base on slider + random jitter
    const slider = appState.trafficSeverity/100; // 0..1
    const randomJitter = (Math.random()*0.25 - 0.08); // -0.08..0.17
    const trafficFactor = 1 + slider*1.4 + randomJitter; // 1..~2.5
    const trafficFactorClamped = Math.max(1, Math.min(3.0, trafficFactor));

    const results = {};

    for(const key of Object.keys(TRANSPORTS_CONF)){
        const cfg = TRANSPORTS_CONF[key];

        // No-traffic time (min)
        const timeNoTraffic = Math.max(1, Math.round((d / cfg.avgSpeed) * 60));

        // With-traffic time
        // Some vehicles handle traffic better: bikes & rapido reduced impact
        let vehicleTrafficImpact = trafficFactorClamped;
        if(key==='bike' || key==='rapido') vehicleTrafficImpact *= 0.85;
        if(key==='bus') vehicleTrafficImpact *= 1.05;
        const timeWithTraffic = Math.max(1, Math.round(timeNoTraffic * vehicleTrafficImpact));

        // Fuel-based base fare (government fuel prices)
        // For simplicity:
        //  - If fuelType is petrol: use petrolPrice
        //  - If cng: use cngPrice
        //  - Diesel we'll treat as petrolPrice * 0.9 (approx)
        let fuelPricePerUnit = appState.petrolPrice;
        if(cfg.fuelType==='cng') fuelPricePerUnit = appState.cngPrice;
        if(cfg.fuelType==='diesel') fuelPricePerUnit = appState.petrolPrice * 0.9;

        const kmPerUnit = cfg.kmpl || 15; // fallback
        const fuelCost = (d / kmPerUnit) * fuelPricePerUnit; // rupees
        const fuelCostRounded = Number(fuelCost.toFixed(2));

        // Dynamic fare (service rates vary): basePerKm * d + baseFee
        // Apply dynamic surge factor derived from traffic slider and small randomness
        const surge = 1 + (appState.trafficSeverity / 100) * 0.6 + (Math.random()*0.2 - 0.1);
        const dynamicFare = Math.max(5, (cfg.basePerKm * d + cfg.baseFee) * surge);
        const dynamicFareRounded = Math.round(dynamicFare);

        // For buses, fare model: cheapest per km but maybe flat bands; we simplify
        let busFareRounded = dynamicFareRounded;
        if(key === 'bus'){
            // typical bus fares are often banded; simulate banding
            if(d < 3) busFareRounded = 8;
            else if(d < 8) busFareRounded = 12;
            else if(d < 16) busFareRounded = 20;
            else busFareRounded = 30 + Math.round((d-16)*0.6);
        }

        results[key] = {
            timeNoTraffic, timeWithTraffic,
            fuelCostRounded,
            dynamicFareRounded: key==='bus' ? busFareRounded : dynamicFareRounded,
            score: ( (key==='bus'?busFareRounded:dynamicFareRounded)/2 + timeWithTraffic ) // simple score used to pick
            // ... continuing from previous code
    }

    // Save results & render
    appState.results = results;
    renderSummary();
}
}
// Render summary grid & best suggestion
function renderSummary(){
    summaryGrid.innerHTML = '';
    if(!appState.results) { summaryGrid.innerHTML = '<div class="muted">No calculations yet</div>'; return; }

    let bestKey = null;
    let bestScore = Infinity;

    for(const key of Object.keys(appState.results)){
        const r = appState.results[key];
        const cfg = TRANSPORTS_CONF[key];
        const fuelLabel = (cfg.fuelType==='cng') ? `Fuel (CNG): ₹${r.fuelCostRounded}` : `Fuel est: ₹${r.fuelCostRounded}`;

        // Create result row
        const row = document.createElement('div');
        row.className = 'result';
        row.innerHTML = `<div>
            <div style="font-weight:700">${cfg.icon} ${cfg.label}</div>
            <div class="muted" style="font-size:13px">${fuelLabel}</div>
            </div>
            <div class="right">
            <div style="font-weight:800; font-size:18px">₹${r.dynamicFareRounded}</div>
            <div class="muted">No traffic: ${r.timeNoTraffic}m  •  With traffic: ${r.timeWithTraffic}m</div>
            </div>`;
        summaryGrid.appendChild(row);

        // update transport card fare & eta
        const fareElem = $(key+'-fare');
        const etaElem = $(key+'-eta');
        if(fareElem) fareElem.textContent = `₹${r.dynamicFareRounded}`;
        if(etaElem) etaElem.textContent = `ETA: ${r.timeWithTraffic}m`;

        // choose best score
        if(r.score < bestScore){ bestScore = r.score; bestKey = key; }
    }

    // highlight selected transport if any
    updateSelectedHighlight();

    // Best option display
    if(bestKey){
        const best = appState.results[bestKey];
        bestName.textContent = `${TRANSPORTS_CONF[bestKey].icon} ${TRANSPORTS_CONF[bestKey].label}`;
        bestFare.textContent = `₹${best.dynamicFareRounded}`;
        bestETA.textContent = `${best.timeWithTraffic} min`;
    }

    // meta
    metaBox.textContent = `Distance: ${appState.distanceKm} km | Traffic severity: ${appState.trafficSeverity}%`;
}

// Highlight selected transport in the result area / show details
function updateSelectedHighlight(){
    document.querySelectorAll('.transport-card').forEach(card=>{
        card.classList.toggle('selected', card.dataset.key === appState.selectedTransport);
    });
    // if selected, show its details in bestBox area too
    if(appState.selectedTransport && appState.results && appState.results[appState.selectedTransport]){
        const r = appState.results[appState.selectedTransport];
        bestName.textContent = `${TRANSPORTS_CONF[appState.selectedTransport].icon} ${TRANSPORTS_CONF[appState.selectedTransport].label} (Selected)`;
        bestFare.textContent = `₹${r.dynamicFareRounded}`;
        bestETA.textContent = `${r.timeWithTraffic} min`;
    }
}

// Clear
function onClear(){
    $('destinationInput').value=''; 
    $('distanceOverride').value=''; 
    $('currentLocationInput').value='';
    $('waypointInput').value='';
    waypoints = [];
    updateWaypointList();
    appState = { 
        currentCoords:null, 
        currentAddress:'', 
        destinationCoords:null, 
        destinationAddress:'', 
        distanceKm:null, 
        selectedTransport:null, 
        trafficSeverity:30, 
        petrolPrice:parseFloat($('petrolPrice').value), 
        cngPrice:parseFloat($('cngPrice').value) 
    };
    summaryGrid.innerHTML = ''; 
    bestName.textContent='--'; 
    bestFare.textContent='--'; 
    bestETA.textContent='--'; 
    metaBox.textContent='Cleared';
    document.querySelectorAll('.transport-card').forEach(c=>c.classList.remove('selected'));
    
    // Clear map
    if (routeLayer) {
        map.removeLayer(routeLayer);
        routeLayer = null;
    }
    if (vehicleMarker) {
        map.removeLayer(vehicleMarker);
        vehicleMarker = null;
    }
    stopAnimation();
}

// Initialize the application
function initApplication() {
    initMap();
    buildTransportCards();
    setupEventListeners();
    
    // Close search results when clicking outside
    document.addEventListener('click', function(e) {
        if (!e.target.closest('.search-container')) {
            $('searchResults').style.display = 'none';
        }
    });
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', initApplication);
// ... rest of your fare-calculator.js code ...

// Initialize the fare calculator when the calcFare section is active
function initFareCalculator() {
    // Only initialize if we're on the fare calculator section
    if (document.getElementById('calcFare').classList.contains('active')) {
        initApplication();
    }
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    // Check if we're already on the fare calculator section
    if (window.location.hash === '#calcFare') {
        initApplication();
    }
    
    // Listen for hash changes (when user clicks on navigation)
    window.addEventListener('hashchange', function() {
        if (window.location.hash === '#calcFare') {
            // Small delay to ensure DOM is ready
            setTimeout(initApplication, 100);
        }
    });
});
