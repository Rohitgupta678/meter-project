// Enhanced Government Rates Calculator - INTERACTIVE VERSION
document.addEventListener('DOMContentLoaded', function() {
    console.log('🚖 True Meter - Government Rates Calculator Initializing...');
    
    // Enhanced Government Approved Rates Database
    const ENHANCED_GOVERNMENT_RATES = {
        mumbai: {
            name: "Mumbai",
            fuel: {
                petrol: { price: 104.21, trend: 'up', change: 0.50, unit: '/L' },
                diesel: { price: 92.15, trend: 'down', change: 0.20, unit: '/L' },
                cng: { price: 73.50, trend: 'up', change: 0.30, unit: '/kg' }
            },
            vehicles: {
                taxi: {
                    name: "Taxi (Kaali-Peeli)",
                    base: 30,
                    perKm: 16,
                    nightCharge: 0.25,
                    waitingCharge: 1.5,
                    minDistance: 1.5,
                    lastUpdated: 'Dec 2023',
                    icon: '🚖',
                    features: ['AC', 'Metered', 'Receipt']
                },
                auto: {
                    name: "Auto Rickshaw",
                    base: 22,
                    perKm: 12.75,
                    nightCharge: 0.20,
                    luggageCharge: 10,
                    minDistance: 1.6,
                    lastUpdated: 'Jan 2024',
                    icon: '🛺',
                    features: ['Economical', 'Short Distance']
                },
                appTaxi: {
                    name: "App-based Taxi",
                    base: 40,
                    perKm: 18,
                    suvPerKm: 24,
                    peakCharge: 2.0,
                    lastUpdated: 'Dynamic',
                    icon: '🚗',
                    features: ['AC', 'GPS Tracking', 'Cashless']
                },
                bus: {
                    name: "Public Bus",
                    min: 5,
                    upTo5km: 10,
                    upTo10km: 15,
                    dailyPass: 50,
                    studentDiscount: 0.5,
                    lastUpdated: 'Jun 2023',
                    icon: '🚌',
                    features: ['Affordable', 'Student Discount']
                }
            }
        },
        delhi: {
            name: "Delhi",
            fuel: {
                petrol: { price: 102.50, trend: 'up', change: 0.45, unit: '/L' },
                diesel: { price: 90.00, trend: 'stable', change: 0.00, unit: '/L' },
                cng: { price: 71.00, trend: 'up', change: 0.25, unit: '/kg' }
            },
            vehicles: {
                taxi: {
                    name: "Taxi",
                    base: 25,
                    perKm: 14,
                    nightCharge: 0.25,
                    waitingCharge: 1.0,
                    minDistance: 1.5,
                    lastUpdated: 'Nov 2023',
                    icon: '🚖',
                    features: ['AC', 'Metered']
                },
                auto: {
                    name: "Auto Rickshaw",
                    base: 25,
                    perKm: 11,
                    nightCharge: 0.25,
                    luggageCharge: 15,
                    minDistance: 2.0,
                    lastUpdated: 'Dec 2023',
                    icon: '🛺',
                    features: ['Shared Rides']
                },
                appTaxi: {
                    name: "App-based Taxi",
                    base: 35,
                    perKm: 16,
                    suvPerKm: 22,
                    peakCharge: 1.8,
                    lastUpdated: 'Dynamic',
                    icon: '🚗',
                    features: ['Premium Options']
                },
                bus: {
                    name: "Public Bus",
                    min: 5,
                    upTo5km: 10,
                    upTo10km: 20,
                    dailyPass: 60,
                    studentDiscount: 0.5,
                    lastUpdated: 'May 2023',
                    icon: '🚌',
                    features: ['AC Available']
                }
            }
        },
        bangalore: {
            name: "Bangalore",
            fuel: {
                petrol: { price: 103.00, trend: 'up', change: 0.30, unit: '/L' },
                diesel: { price: 91.00, trend: 'stable', change: 0.10, unit: '/L' },
                cng: { price: 72.50, trend: 'up', change: 0.20, unit: '/kg' }
            },
            vehicles: {
                taxi: {
                    name: "Taxi",
                    base: 35,
                    perKm: 15,
                    nightCharge: 0.25,
                    waitingCharge: 1.2,
                    minDistance: 1.5,
                    lastUpdated: 'Oct 2023',
                    icon: '🚖',
                    features: ['AC', 'Metered']
                },
                auto: {
                    name: "Auto Rickshaw",
                    base: 30,
                    perKm: 13,
                    nightCharge: 0.20,
                    luggageCharge: 12,
                    minDistance: 1.8,
                    lastUpdated: 'Nov 2023',
                    icon: '🛺',
                    features: ['Metered']
                },
                appTaxi: {
                    name: "App-based Taxi",
                    base: 45,
                    perKm: 17,
                    suvPerKm: 23,
                    peakCharge: 1.9,
                    lastUpdated: 'Dynamic',
                    icon: '🚗',
                    features: ['AC', 'Premium']
                },
                bus: {
                    name: "BMTC Bus",
                    min: 5,
                    upTo5km: 12,
                    upTo10km: 18,
                    dailyPass: 55,
                    studentDiscount: 0.5,
                    lastUpdated: 'Apr 2023',
                    icon: '🚌',
                    features: ['Smart Card']
                }
            }
        }
    };

    // Global Variables
    let currentCity = 'mumbai';
    let savedComparisons = JSON.parse(localStorage.getItem('savedComparisons') || '[]');

    // DOM Elements
    const elements = {
        citySelect: document.getElementById('citySelect'),
        refreshBtn: document.getElementById('refreshBtn'),
        distanceSlider: document.getElementById('distanceSlider'),
        compareDistance: document.getElementById('compareDistance'),
        comparisonResults: document.getElementById('comparisonResults'),
        toggleNotes: document.getElementById('toggleNotes'),
        notesContent: document.getElementById('notesContent'),
        vehicleModal: document.getElementById('vehicleModal'),
        closeModal: document.getElementById('closeModal'),
        modalTitle: document.getElementById('modalTitle'),
        modalBody: document.getElementById('modalBody')
    };

    // Initialize the application
    function initializeApp() {
        console.log('Initializing True Meter App...');
        
        // Update initial display
        updateDateTime();
        loadCityData(currentCity);
        calculateComparison();
        setupEventListeners();
        
        // Show welcome message
        setTimeout(() => {
            showNotification('🚖 True Meter Ready! Select city and distance to calculate fares.');
        }, 1000);
        
        console.log('✅ App initialized successfully!');
    }

    // Update Date & Time
    function updateDateTime() {
        const now = new Date();
        
        // Format time
        const timeString = now.toLocaleTimeString('en-IN', {
            hour: '2-digit',
            minute: '2-digit'
        });
        
        const dateString = now.toLocaleDateString('en-IN', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
        
        // Update all date/time elements
        const dateElements = document.querySelectorAll('[id*="Date"], [id*="Time"]');
        dateElements.forEach(el => {
            if (el.id.includes('Time')) {
                el.textContent = timeString;
            } else {
                el.textContent = `${dateString} ${timeString}`;
            }
        });
    }

    // Load City Data
    function loadCityData(city) {
        const cityData = ENHANCED_GOVERNMENT_RATES[city];
        if (!cityData) return;
        
        console.log(`Loading data for ${cityData.name}...`);
        
        // Update city name in UI
        document.querySelectorAll('.city-name').forEach(el => {
            el.textContent = cityData.name;
        });
        
        // Update fuel prices
        updateFuelPrices(cityData.fuel);
        
        // Update vehicle rates
        updateVehicleRates(cityData.vehicles);
        
        // Update stats
        updateStats(cityData);
        
        // Update comparison
        calculateComparison();
    }

    // Update Fuel Prices
    function updateFuelPrices(fuelData) {
        Object.entries(fuelData).forEach(([fuelType, data]) => {
            const priceElement = document.getElementById(`${fuelType}PriceGov`);
            const changeElement = document.getElementById(`${fuelType}Change`);
            
            if (priceElement && changeElement) {
                // Update price with animation
                const priceText = `₹${data.price.toFixed(2)}${data.unit}`;
                animateText(priceElement, priceText);
                
                // Update change indicator
                const changeIcon = data.trend === 'up' ? 'fa-arrow-up' : 
                                 data.trend === 'down' ? 'fa-arrow-down' : 'fa-minus';
                const changeText = data.trend === 'stable' ? 'No Change' : `₹${Math.abs(data.change).toFixed(2)}`;
                
                changeElement.innerHTML = `<i class="fas ${changeIcon}"></i> ${changeText}`;
                changeElement.className = `price-change ${data.trend}`;
                
                // Add pulse animation
                priceElement.parentElement.classList.add('pulse-animation');
                setTimeout(() => {
                    priceElement.parentElement.classList.remove('pulse-animation');
                }, 1000);
            }
        });
    }

    // Update Vehicle Rates
    function updateVehicleRates(vehicles) {
        Object.entries(vehicles).forEach(([vehicleType, data]) => {
            // Update each vehicle card
            updateVehicleCard(vehicleType, data);
        });
    }

    // Update Single Vehicle Card
    function updateVehicleCard(vehicleType, data) {
        const card = document.getElementById(`${vehicleType}Card`);
        if (!card) return;
        
        // Update specific elements based on vehicle type
        switch(vehicleType) {
            case 'taxi':
                updateElement('taxiBase', `₹${data.base}`);
                updateElement('taxiPerKm', `₹${data.perKm}`);
                updateElement('taxiNight', `+${(data.nightCharge * 100)}%`);
                updateElement('taxiWaiting', `₹${data.waitingCharge}/min`);
                updateElement('taxiUpdate', data.lastUpdated);
                break;
            case 'auto':
                updateElement('autoBase', `₹${data.base}`);
                updateElement('autoPerKm', `₹${data.perKm}`);
                updateElement('autoNight', `+${(data.nightCharge * 100)}%`);
                updateElement('autoLuggage', `₹${data.luggageCharge} extra`);
                updateElement('autoUpdate', data.lastUpdated);
                break;
            case 'appTaxi':
                updateElement('appBase', `₹${data.base}`);
                updateElement('appPerKm', `₹${data.perKm}`);
                updateElement('appSuvPerKm', `₹${data.suvPerKm}`);
                updateElement('appPeak', `Up to ${data.peakCharge}x`);
                break;
            case 'bus':
                updateElement('busMin', `₹${data.min}`);
                updateElement('bus5km', `₹${data.upTo5km}`);
                updateElement('bus10km', `₹${data.upTo10km}`);
                updateElement('busPass', `₹${data.dailyPass}`);
                break;
        }
        
        // Add hover animation
        card.classList.add('hover-grow');
        setTimeout(() => card.classList.remove('hover-grow'), 500);
    }

    // Update Element Helper
    function updateElement(elementId, value) {
        const element = document.getElementById(elementId);
        if (element) {
            animateText(element, value);
        }
    }

    // Animate Text Change
    function animateText(element, newText) {
        element.style.opacity = '0.5';
        setTimeout(() => {
            element.textContent = newText;
            element.style.opacity = '1';
        }, 300);
    }

    // Calculate Comparison
    function calculateComparison() {
        const distance = parseFloat(elements.compareDistance.value) || 5;
        const cityData = ENHANCED_GOVERNMENT_RATES[currentCity];
        
        if (!cityData || !distance || distance <= 0) {
            console.error('Invalid data for comparison');
            return;
        }
        
        const vehicles = cityData.vehicles;
        const fares = {};
        
        // Calculate all fares
        fares.auto = calculateFare('auto', vehicles.auto, distance);
        fares.taxi = calculateFare('taxi', vehicles.taxi, distance);
        fares.appTaxi = calculateFare('appTaxi', vehicles.appTaxi, distance);
        fares.bus = calculateFare('bus', vehicles.bus, distance);
        
        // Update comparison results
        updateComparisonResults(fares);
        
        // Update summary
        updateComparisonSummary(fares);
        
        console.log(`✅ Calculated fares for ${distance}km:`);
        Object.entries(fares).forEach(([type, fare]) => {
            console.log(`   ${type}: ₹${fare.toFixed(2)}`);
        });
    }

    // Calculate Fare for Vehicle
    function calculateFare(type, vehicle, distance) {
        switch(type) {
            case 'auto':
                let autoFare = vehicle.base;
                if (distance > vehicle.minDistance) {
                    autoFare += (distance - vehicle.minDistance) * vehicle.perKm;
                }
                return autoFare;
                
            case 'taxi':
                let taxiFare = vehicle.base;
                if (distance > vehicle.minDistance) {
                    taxiFare += (distance - vehicle.minDistance) * vehicle.perKm;
                }
                return taxiFare;
                
            case 'appTaxi':
                // Simple calculation for app taxi
                return vehicle.base + (distance * vehicle.perKm);
                
            case 'bus':
                if (distance <= 2) return vehicle.min;
                if (distance <= 5) return vehicle.upTo5km;
                if (distance <= 10) return vehicle.upTo10km;
                return vehicle.upTo10km + (Math.ceil((distance - 10) / 5) * 5);
                
            default:
                return 0;
        }
    }

    // Update Comparison Results
    function updateComparisonResults(fares) {
        // Update each fare display
        updateElement('compareAuto', `₹${fares.auto.toFixed(2)}`);
        updateElement('compareTaxi', `₹${fares.taxi.toFixed(2)}`);
        updateElement('compareAppTaxi', `₹${fares.appTaxi.toFixed(2)}`);
        updateElement('compareBus', `₹${fares.bus.toFixed(2)}`);
    }

    // Update Comparison Summary
    function updateComparisonSummary(fares) {
        // Find cheapest mode
        const entries = Object.entries(fares);
        const cheapest = entries.reduce((a, b) => a[1] < b[1] ? a : b);
        
        // Find fastest mode (simplified)
        const fastest = 'appTaxi'; // App taxis are generally fastest
        
        // Calculate savings vs taxi
        const savings = fares.taxi - fares.auto;
        
        // Update summary elements
        updateElement('cheapestMode', formatVehicleName(cheapest[0]));
        updateElement('fastestMode', formatVehicleName(fastest));
        updateElement('savingsAmount', `₹${Math.max(savings, 0).toFixed(2)}`);
    }

    // Format Vehicle Name
    function formatVehicleName(type) {
        const names = {
            'auto': 'Auto Rickshaw',
            'taxi': 'Taxi',
            'appTaxi': 'App Taxi',
            'bus': 'Public Bus'
        };
        return names[type] || type;
    }

    // Update Stats
    function updateStats(cityData) {
        // Update city count (static for demo)
        updateElement('cityCount', Object.keys(ENHANCED_GOVERNMENT_RATES).length);
        
        // Update vehicle count
        updateElement('vehicleCount', Object.keys(cityData.vehicles).length);
        
        // Update frequency
        updateElement('updateFrequency', '30s');
    }

    // Setup Event Listeners
    function setupEventListeners() {
        console.log('Setting up event listeners...');
        
        // City Selector
        elements.citySelect.addEventListener('change', function(e) {
            currentCity = e.target.value;
            console.log(`🌆 City changed to: ${currentCity}`);
            
            // Animate change
            document.querySelector('.government-rates-container').classList.add('fade-in-animation');
            
            setTimeout(() => {
                loadCityData(currentCity);
                document.querySelector('.government-rates-container').classList.remove('fade-in-animation');
            }, 300);
        });
        
        // Refresh Button
        elements.refreshBtn.addEventListener('click', function() {
            console.log('🔄 Refreshing data...');
            
            // Add spin animation
            this.classList.add('spin-animation');
            
            // Simulate refresh
            setTimeout(() => {
                loadCityData(currentCity);
                updateDateTime();
                this.classList.remove('spin-animation');
                
                showNotification('✅ Data refreshed successfully!');
            }, 1000);
        });
        
        // Distance Slider and Input
        elements.distanceSlider.addEventListener('input', function() {
            elements.compareDistance.value = this.value;
            calculateComparison();
            console.log(`📏 Distance changed to: ${this.value}km`);
        });
        
        elements.compareDistance.addEventListener('input', function() {
            const value = Math.min(50, Math.max(1, this.value || 1));
            elements.distanceSlider.value = value;
            this.value = value;
            calculateComparison();
        });
        
        // Quick Distance Buttons
        document.querySelectorAll('.distance-quick-btn').forEach(btn => {
            btn.addEventListener('click', function() {
                const distance = parseInt(this.dataset.distance);
                elements.distanceSlider.value = distance;
                elements.compareDistance.value = distance;
                calculateComparison();
                console.log(`⚡ Quick distance set to: ${distance}km`);
            });
        });
        
        // Toggle Notes Section
        if (elements.toggleNotes) {
            elements.toggleNotes.addEventListener('click', function() {
                const content = elements.notesContent;
                const icon = this.querySelector('.toggle-icon');
                const badge = this.querySelector('.toggle-badge');
                
                content.classList.toggle('active');
                icon.classList.toggle('fa-chevron-right');
                icon.classList.toggle('fa-chevron-down');
                
                if (content.classList.contains('active')) {
                    badge.textContent = 'Click to collapse';
                } else {
                    badge.textContent = 'Click to expand';
                }
                
                console.log('📝 Notes section toggled');
            });
        }
        
        // Save Comparison Buttons
        document.querySelectorAll('.save-btn').forEach(btn => {
            btn.addEventListener('click', function() {
                const mode = this.dataset.mode;
                const distance = elements.compareDistance.value;
                
                // Toggle active state
                this.classList.toggle('active');
                
                if (this.classList.contains('active')) {
                    // Save
                    this.innerHTML = '<i class="fas fa-bookmark"></i>';
                    saveComparison(mode, distance);
                    showNotification(`💾 Saved ${formatVehicleName(mode)} fare for ${distance}km`);
                } else {
                    // Remove
                    this.innerHTML = '<i class="far fa-bookmark"></i>';
                    removeComparison(mode);
                }
                
                console.log(`💾 Comparison ${this.classList.contains('active') ? 'saved' : 'removed'}: ${mode}`);
            });
        });
        
        // Vehicle Detail Buttons
        document.querySelectorAll('.details-btn').forEach(btn => {
            btn.addEventListener('click', function(e) {
                e.stopPropagation();
                const vehicle = this.dataset.vehicle;
                showVehicleDetails(vehicle);
            });
        });
        
        // Vehicle Card Clicks
        document.querySelectorAll('.vehicle-card').forEach(card => {
            card.addEventListener('click', function() {
                const vehicle = this.id.replace('Card', '');
                showVehicleDetails(vehicle);
            });
        });
        
        // Modal Close Button
        if (elements.closeModal) {
            elements.closeModal.addEventListener('click', closeVehicleModal);
        }
        
        // Close modal on outside click
        window.addEventListener('click', function(e) {
            if (e.target.id === 'vehicleModal') {
                closeVehicleModal();
            }
        });
        
        console.log('✅ Event listeners setup complete!');
    }

    // Show Vehicle Details Modal
    function showVehicleDetails(vehicleType) {
        const cityData = ENHANCED_GOVERNMENT_RATES[currentCity];
        const vehicleData = cityData.vehicles[vehicleType];
        
        if (!vehicleData) {
            console.error(`Vehicle data not found: ${vehicleType}`);
            return;
        }
        
        console.log(`📋 Showing details for: ${vehicleData.name}`);
        
        // Set modal title
        elements.modalTitle.textContent = vehicleData.name;
        
        // Create modal content
        elements.modalBody.innerHTML = `
            <div class="modal-vehicle-details">
                <div class="modal-header">
                    <span class="modal-icon" style="font-size: 3rem;">${vehicleData.icon}</span>
                    <h3>${vehicleData.name} Details</h3>
                </div>
                
                <div class="modal-section">
                    <h4><i class="fas fa-rupee-sign"></i> Fare Structure</h4>
                    <div class="fare-details">
                        ${getFareDetailsHTML(vehicleType, vehicleData)}
                    </div>
                </div>
                
                <div class="modal-section">
                    <h4><i class="fas fa-star"></i> Features</h4>
                    <div class="features-grid">
                        ${vehicleData.features.map(feature => `
                            <span class="feature-tag">
                                <i class="fas fa-check-circle"></i> ${feature}
                            </span>
                        `).join('')}
                    </div>
                </div>
                
                <div class="modal-section">
                    <h4><i class="fas fa-lightbulb"></i> Travel Tips</h4>
                    <ul class="tips-list">
                        ${getVehicleTips(vehicleType).map(tip => `
                            <li><i class="fas fa-angle-right"></i> ${tip}</li>
                        `).join('')}
                    </ul>
                </div>
                
                <div class="modal-footer">
                    <small><i class="fas fa-history"></i> Last updated: ${vehicleData.lastUpdated}</small>
                </div>
            </div>
        `;
        
        // Show modal
        elements.vehicleModal.style.display = 'flex';
        setTimeout(() => {
            elements.vehicleModal.style.opacity = '1';
        }, 10);
    }

    // Get Fare Details HTML
    function getFareDetailsHTML(type, data) {
        switch(type) {
            case 'taxi':
                return `
                    <div class="fare-item">
                        <span>Flag-down (First 1.5km):</span>
                        <strong>₹${data.base}</strong>
                    </div>
                    <div class="fare-item">
                        <span>Per km (After 1.5km):</span>
                        <strong>₹${data.perKm}/km</strong>
                    </div>
                    <div class="fare-item">
                        <span>Night Charges (11PM-5AM):</span>
                        <strong>+${data.nightCharge * 100}%</strong>
                    </div>
                    <div class="fare-item">
                        <span>Waiting Charges:</span>
                        <strong>₹${data.waitingCharge}/min</strong>
                    </div>
                `;
            case 'auto':
                return `
                    <div class="fare-item">
                        <span>Minimum Fare (First 1.6km):</span>
                        <strong>₹${data.base}</strong>
                    </div>
                    <div class="fare-item">
                        <span>Per km (After 1.6km):</span>
                        <strong>₹${data.perKm}/km</strong>
                    </div>
                    <div class="fare-item">
                        <span>Night Charges (12AM-5AM):</span>
                        <strong>+${data.nightCharge * 100}%</strong>
                    </div>
                    <div class="fare-item">
                        <span>Luggage Charges:</span>
                        <strong>₹${data.luggageCharge} extra</strong>
                    </div>
                `;
            case 'appTaxi':
                return `
                    <div class="fare-item">
                        <span>Base Fare:</span>
                        <strong>₹${data.base}</strong>
                    </div>
                    <div class="fare-item">
                        <span>Per km (Sedan):</span>
                        <strong>₹${data.perKm}/km</strong>
                    </div>
                    <div class="fare-item">
                        <span>Per km (SUV/Premium):</span>
                        <strong>₹${data.suvPerKm}/km</strong>
                    </div>
                    <div class="fare-item">
                        <span>Peak Hour Surcharge:</span>
                        <strong>Up to ${data.peakCharge}x</strong>
                    </div>
                `;
            case 'bus':
                return `
                    <div class="fare-item">
                        <span>Minimum Fare:</span>
                        <strong>₹${data.min}</strong>
                    </div>
                    <div class="fare-item">
                        <span>Up to 5km:</span>
                        <strong>₹${data.upTo5km}</strong>
                    </div>
                    <div class="fare-item">
                        <span>Up to 10km:</span>
                        <strong>₹${data.upTo10km}</strong>
                    </div>
                    <div class="fare-item">
                        <span>Daily Pass:</span>
                        <strong>₹${data.dailyPass}</strong>
                    </div>
                    <div class="fare-item">
                        <span>Student Discount:</span>
                        <strong>${data.studentDiscount * 100}% off</strong>
                    </div>
                `;
            default:
                return '';
        }
    }

    // Get Vehicle Tips
    function getVehicleTips(type) {
        const tips = {
            taxi: [
                'Always check if meter is reset at the start',
                'Ask for printed receipt after payment',
                'Note down the taxi number for reference',
                'Night charges apply from 11 PM to 5 AM'
            ],
            auto: [
                'Confirm approximate fare before starting journey',
                'Keep small change for exact payment',
                'Luggage charges apply for large bags',
                'Shared autos available on popular routes'
            ],
            appTaxi: [
                'Check for surge pricing during peak hours',
                'Compare prices across different apps',
                'Use promo codes for discounts',
                'Share ride details with family/friends'
            ],
            bus: [
                'Carry exact change for faster boarding',
                'Student ID gets 50% discount on fares',
                'Monthly passes offer better value for regular commuters',
                'Check bus schedules on official apps'
            ]
        };
        return tips[type] || ['Travel safely and follow traffic rules'];
    }

    // Close Vehicle Modal
    function closeVehicleModal() {
        elements.vehicleModal.style.opacity = '0';
        setTimeout(() => {
            elements.vehicleModal.style.display = 'none';
        }, 300);
    }

    // Save Comparison
    function saveComparison(mode, distance) {
        const comparison = {
            mode,
            distance,
            city: currentCity,
            timestamp: Date.now(),
            date: new Date().toLocaleString()
        };
        
        savedComparisons.push(comparison);
        localStorage.setItem('savedComparisons', JSON.stringify(savedComparisons));
    }

    // Remove Comparison
    function removeComparison(mode) {
        savedComparisons = savedComparisons.filter(comp => comp.mode !== mode);
        localStorage.setItem('savedComparisons', JSON.stringify(savedComparisons));
    }

    // Show Notification
    function showNotification(message) {
        // Create notification element
        const notification = document.createElement('div');
        notification.className = 'notification';
        notification.innerHTML = `
            <div class="notification-content">
                <i class="fas fa-info-circle"></i>
                <span>${message}</span>
            </div>
        `;
        
        // Add styles
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: var(--primary-color);
            color: white;
            padding: 15px 25px;
            border-radius: 10px;
            z-index: 10000;
            animation: slideInRight 0.3s ease;
            box-shadow: 0 5px 15px rgba(0,0,0,0.3);
            font-weight: 500;
        `;
        
        // Add to page
        document.body.appendChild(notification);
        
        // Remove after 3 seconds
        setTimeout(() => {
            notification.style.animation = 'slideInRight 0.3s ease reverse';
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    }

    // Initialize the app
    initializeApp();

    // Make functions available globally
    window.trueMeter = {
        calculateFare: calculateFare,
        refreshData: () => {
            loadCityData(currentCity);
            updateDateTime();
        },
        changeCity: (city) => {
            if (ENHANCED_GOVERNMENT_RATES[city]) {
                currentCity = city;
                elements.citySelect.value = city;
                loadCityData(city);
            }
        }
    };

    console.log('🎉 True Meter - Interactive Government Rates Calculator Ready!');
});

// Add quick distance buttons HTML to your page
function addQuickDistanceButtons() {
    const distanceInput = document.querySelector('.input-with-slider');
    if (distanceInput && !document.querySelector('.distance-quick-btns')) {
        const quickBtns = document.createElement('div');
        quickBtns.className = 'distance-quick-btns';
        quickBtns.innerHTML = `
            <button class="quick-btn" data-distance="1">1km</button>
            <button class="quick-btn" data-distance="5">5km</button>
            <button class="quick-btn" data-distance="10">10km</button>
            <button class="quick-btn" data-distance="25">25km</button>
            <button class="quick-btn" data-distance="50">50km</button>
        `;
        distanceInput.parentNode.insertBefore(quickBtns, distanceInput.nextSibling);
    }
}

// Call this after DOM loads
setTimeout(addQuickDistanceButtons, 100);
// DYNAMIC FUEL PRICE SYSTEM - REAL TIME UPDATES
class FuelPriceManager {
    constructor() {
        this.fuelData = {
            mumbai: {
                petrol: { price: 104.21, trend: 'up', change: 0.50, unit: '/L' },
                diesel: { price: 92.15, trend: 'down', change: 0.20, unit: '/L' },
                cng: { price: 73.50, trend: 'up', change: 0.30, unit: '/kg' }
            },
            delhi: {
                petrol: { price: 102.50, trend: 'up', change: 0.45, unit: '/L' },
                diesel: { price: 90.00, trend: 'stable', change: 0.00, unit: '/L' },
                cng: { price: 71.00, trend: 'up', change: 0.25, unit: '/kg' }
            },
            bangalore: {
                petrol: { price: 103.00, trend: 'up', change: 0.30, unit: '/L' },
                diesel: { price: 91.00, trend: 'stable', change: 0.10, unit: '/L' },
                cng: { price: 72.50, trend: 'up', change: 0.20, unit: '/kg' }
            }
        };
        
        this.currentCity = 'mumbai';
        this.updateInterval = null;
    }
    
    // Initialize fuel prices
    initialize() {
        this.updateFuelPrices();
        this.startRealTimeUpdates();
        this.setupEventListeners();
        console.log('⛽ Fuel Price System Initialized');
    }
    
    // Update all fuel prices for current city
    updateFuelPrices() {
        const cityData = this.fuelData[this.currentCity];
        
        Object.entries(cityData).forEach(([fuelType, data]) => {
            this.updateSingleFuelPrice(fuelType, data);
        });
    }
    
    // Update single fuel price with animation
    updateSingleFuelPrice(fuelType, data) {
        const priceElement = document.getElementById(`${fuelType}PriceGov`);
        const changeElement = document.getElementById(`${fuelType}Change`);
        
        if (!priceElement || !changeElement) return;
        
        // Get old price for animation
        const oldPrice = this.extractPrice(priceElement.textContent);
        const newPrice = data.price;
        
        // Animate price change
        this.animatePriceChange(priceElement, oldPrice, newPrice, data.unit);
        
        // Update change indicator
        this.updateChangeIndicator(changeElement, data);
        
        // Add visual feedback
        this.addPriceUpdateAnimation(priceElement.parentElement, data.trend);
    }
    
    // Extract numeric price from string
    extractPrice(priceText) {
        const match = priceText.match(/₹(\d+\.?\d*)/);
        return match ? parseFloat(match[1]) : 0;
    }
    
    // Animate price change
    animatePriceChange(element, oldPrice, newPrice, unit) {
        element.style.color = '#ff6b6b'; // Highlight color
        element.style.transform = 'scale(1.1)';
        
        // Count animation
        const duration = 1000;
        const steps = 20;
        const stepValue = (newPrice - oldPrice) / steps;
        let currentStep = 0;
        
        const timer = setInterval(() => {
            currentStep++;
            const currentPrice = oldPrice + (stepValue * currentStep);
            
            if (currentStep >= steps) {
                clearInterval(timer);
                element.textContent = `₹${newPrice.toFixed(2)}${unit}`;
                element.style.color = '';
                element.style.transform = '';
                
                // Add completion effect
                element.classList.add('price-update-complete');
                setTimeout(() => {
                    element.classList.remove('price-update-complete');
                }, 500);
            } else {
                element.textContent = `₹${currentPrice.toFixed(2)}${unit}`;
            }
        }, duration / steps);
    }
    
    // Update change indicator
    updateChangeIndicator(element, data) {
        let icon, text, className;
        
        switch(data.trend) {
            case 'up':
                icon = 'fa-arrow-up';
                text = `₹${Math.abs(data.change).toFixed(2)}`;
                className = 'up';
                break;
            case 'down':
                icon = 'fa-arrow-down';
                text = `₹${Math.abs(data.change).toFixed(2)}`;
                className = 'down';
                break;
            default:
                icon = 'fa-minus';
                text = 'No Change';
                className = 'stable';
        }
        
        element.innerHTML = `<i class="fas ${icon}"></i> ${text}`;
        element.className = `price-change ${className}`;
        
        // Add bounce animation for changes
        if (data.trend !== 'stable') {
            element.classList.add('bounce-animation');
            setTimeout(() => {
                element.classList.remove('bounce-animation');
            }, 1000);
        }
    }
    
    // Add price update animation
    addPriceUpdateAnimation(element, trend) {
        const color = trend === 'up' ? '#4CAF50' : 
                     trend === 'down' ? '#f44336' : '#FFC107';
        
        element.style.boxShadow = `0 0 0 2px ${color}`;
        
        setTimeout(() => {
            element.style.boxShadow = '';
        }, 1500);
    }
    
    // Change city
    changeCity(city) {
        if (this.fuelData[city]) {
            this.currentCity = city;
            this.updateFuelPrices();
            return true;
        }
        return false;
    }
    
    // Simulate real-time price fluctuations (for demo)
    simulateMarketFluctuation() {
        Object.keys(this.fuelData).forEach(city => {
            Object.keys(this.fuelData[city]).forEach(fuelType => {
                const data = this.fuelData[city][fuelType];
                
                // Random fluctuation (-0.10 to +0.10)
                const fluctuation = (Math.random() - 0.5) * 0.2;
                const oldPrice = data.price;
                data.price += fluctuation;
                data.change = data.price - oldPrice;
                
                // Determine trend
                if (data.change > 0.01) {
                    data.trend = 'up';
                } else if (data.change < -0.01) {
                    data.trend = 'down';
                } else {
                    data.trend = 'stable';
                    data.change = 0;
                }
                
                data.change = parseFloat(data.change.toFixed(2));
                data.price = parseFloat(data.price.toFixed(2));
            });
        });
        
        // Update display if current city changed
        this.updateFuelPrices();
    }
    
    // Start real-time updates
    startRealTimeUpdates() {
        if (this.updateInterval) clearInterval(this.updateInterval);
        
        // Update every 30 seconds
        this.updateInterval = setInterval(() => {
            this.simulateMarketFluctuation();
            this.showUpdateNotification();
        }, 30000);
    }
    
    // Show update notification
    showUpdateNotification() {
        const notification = document.createElement('div');
        notification.className = 'fuel-update-notification';
        notification.innerHTML = `
            <i class="fas fa-gas-pump"></i>
            <span>Fuel prices updated for ${this.currentCity}</span>
            <button onclick="this.parentElement.remove()">&times;</button>
        `;
        
        notification.style.cssText = `
            position: fixed;
            top: 80px;
            right: 20px;
            background: var(--primary-color);
            color: white;
            padding: 12px 20px;
            border-radius: 10px;
            z-index: 9999;
            animation: slideInRight 0.3s ease;
            display: flex;
            align-items: center;
            gap: 10px;
            box-shadow: 0 5px 15px rgba(0,0,0,0.2);
        `;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.style.animation = 'slideInRight 0.3s ease reverse';
            setTimeout(() => notification.remove(), 300);
        }, 5000);
    }
    
    // Setup event listeners
    setupEventListeners() {
        // Refresh button
        document.getElementById('refreshBtn')?.addEventListener('click', () => {
            this.simulateMarketFluctuation();
            this.showUpdateNotification();
        });
        
        // City selector
        document.getElementById('citySelect')?.addEventListener('change', (e) => {
            if (this.changeCity(e.target.value)) {
                this.showUpdateNotification();
            }
        });
        
        // Manual refresh buttons for each fuel card
        document.querySelectorAll('.fuel-card').forEach(card => {
            card.addEventListener('click', (e) => {
                if (!e.target.closest('.price-change')) {
                    const fuelType = card.classList[1].replace('-card', '');
                    this.updateSingleFuelCard(fuelType);
                }
            });
        });
    }
    
    // Update single fuel card manually
    updateSingleFuelCard(fuelType) {
        const data = this.fuelData[this.currentCity][fuelType];
        if (!data) return;
        
        // Add random fluctuation
        const fluctuation = (Math.random() - 0.5) * 0.1;
        const oldPrice = data.price;
        data.price += fluctuation;
        data.change = data.price - oldPrice;
        data.trend = data.change > 0 ? 'up' : 'down';
        
        data.change = parseFloat(data.change.toFixed(2));
        data.price = parseFloat(data.price.toFixed(2));
        
        this.updateSingleFuelPrice(fuelType, data);
        
        // Show mini notification
        this.showMiniNotification(fuelType, data.change);
    }
    
    // Show mini notification
    showMiniNotification(fuelType, change) {
        const card = document.querySelector(`.${fuelType}-card`);
        if (!card) return;
        
        const notification = document.createElement('div');
        notification.className = 'mini-notification';
        notification.textContent = change >= 0 ? `+₹${change.toFixed(2)}` : `-₹${Math.abs(change).toFixed(2)}`;
        notification.style.cssText = `
            position: absolute;
            top: -10px;
            right: -10px;
            background: ${change >= 0 ? '#4CAF50' : '#f44336'};
            color: white;
            padding: 5px 10px;
            border-radius: 15px;
            font-size: 0.8rem;
            font-weight: bold;
            animation: bounce 0.5s ease;
            z-index: 10;
        `;
        
        card.appendChild(notification);
        
        setTimeout(() => {
            notification.remove();
        }, 2000);
    }
    
    // Get current fuel prices
    getCurrentPrices() {
        return { ...this.fuelData[this.currentCity] };
    }
    
    // Stop updates
    stopUpdates() {
        if (this.updateInterval) {
            clearInterval(this.updateInterval);
            this.updateInterval = null;
        }
    }
}

// CSS for Dynamic Fuel Prices
const fuelPriceCSS = `
/* Fuel Price Animation Styles */
@keyframes priceUpdate {
    0% { transform: scale(1); }
    50% { transform: scale(1.2); }
    100% { transform: scale(1); }
}

@keyframes priceFlash {
    0%, 100% { background-color: transparent; }
    50% { background-color: rgba(76, 175, 80, 0.2); }
}

.price-update-complete {
    animation: priceUpdate 0.5s ease;
}

.fuel-card.updating {
    animation: priceFlash 1s ease;
}

.fuel-price.pulse {
    animation: amountPulse 1s ease-in-out;
}

/* Price Change Indicators */
.price-change {
    padding: 4px 10px;
    border-radius: 15px;
    font-size: 0.85rem;
    font-weight: 600;
    display: inline-flex;
    align-items: center;
    gap: 5px;
    transition: all 0.3s ease;
}

.price-change.up {
    background: linear-gradient(135deg, 
        rgba(76, 175, 80, 0.2), 
        rgba(76, 175, 80, 0.1)
    );
    color: #4CAF50;
    border: 1px solid rgba(76, 175, 80, 0.3);
}

.price-change.down {
    background: linear-gradient(135deg, 
        rgba(244, 67, 54, 0.2), 
        rgba(244, 67, 54, 0.1)
    );
    color: #f44336;
    border: 1px solid rgba(244, 67, 54, 0.3);
}

.price-change.stable {
    background: linear-gradient(135deg, 
        rgba(255, 193, 7, 0.2), 
        rgba(255, 193, 7, 0.1)
    );
    color: #FFC107;
    border: 1px solid rgba(255, 193, 7, 0.3);
}

/* Fuel Card Hover Effects */
.fuel-card {
    position: relative;
    overflow: visible !important;
    cursor: pointer;
    transition: all 0.3s ease;
}

.fuel-card:hover {
    transform: translateY(-5px) scale(1.02);
    box-shadow: 0 15px 30px rgba(0,0,0,0.2);
}

.fuel-card:hover .fuel-icon {
    animation: bounce 0.6s ease;
}

.fuel-card::after {
    content: 'Click to refresh';
    position: absolute;
    bottom: -25px;
    left: 0;
    right: 0;
    text-align: center;
    font-size: 0.8rem;
    opacity: 0;
    transition: opacity 0.3s ease;
    color: var(--text-color);
}

.fuel-card:hover::after {
    opacity: 0.7;
}

/* Fuel Icons Animation */
.fuel-icon {
    font-size: 2.5rem;
    margin-bottom: 15px;
    display: inline-block;
    animation: float 4s ease-in-out infinite;
}

/* Live Indicator */
.fuel-live-indicator {
    position: absolute;
    top: 10px;
    right: 10px;
    width: 8px;
    height: 8px;
    background: #4CAF50;
    border-radius: 50%;
    animation: pulse 2s infinite;
}

@keyframes pulse {
    0%, 100% { 
        box-shadow: 0 0 0 0 rgba(76, 175, 80, 0.7);
    }
    50% { 
        box-shadow: 0 0 0 10px rgba(76, 175, 80, 0);
    }
}
`;

// Initialize when page loads
document.addEventListener('DOMContentLoaded', function() {
    // Add CSS styles
    const style = document.createElement('style');
    style.textContent = fuelPriceCSS;
    document.head.appendChild(style);
    
    // Initialize Fuel Price Manager
    window.fuelPriceManager = new FuelPriceManager();
    window.fuelPriceManager.initialize();
    
    console.log('⛽ Dynamic Fuel Price System Loaded!');
    
    // Add live indicator to fuel cards
    setTimeout(() => {
        document.querySelectorAll('.fuel-card').forEach(card => {
            const indicator = document.createElement('div');
            indicator.className = 'fuel-live-indicator';
            card.appendChild(indicator);
        });
    }, 500);
});

// Make functions available globally
window.updateFuelPrices = function() {
    if (window.fuelPriceManager) {
        window.fuelPriceManager.simulateMarketFluctuation();
    }
};

window.changeFuelCity = function(city) {
    if (window.fuelPriceManager) {
        return window.fuelPriceManager.changeCity(city);
    }
    return false;
};

window.getFuelPrices = function() {
    if (window.fuelPriceManager) {
        return window.fuelPriceManager.getCurrentPrices();
    }
    return null;
};
// INTERACTIVE STATS SYSTEM
class StatsManager {
    constructor() {
        this.stats = {
            cities: 7,
            vehicles: 4,
            updateFrequency: '30s',
            totalCalculations: 0,
            totalSavings: 0,
            activeUsers: 1,
            lastUpdated: new Date()
        };
        
        this.updateInterval = null;
        this.userInteractions = 0;
    }
    
    initialize() {
        this.updateStatsDisplay();
        this.startLiveUpdates();
        this.setupInteractions();
        this.trackUserActivity();
        console.log('📊 Interactive Stats System Initialized');
    }
    
    // Update all stats display
    updateStatsDisplay() {
        this.updateElement('cityCount', this.stats.cities);
        this.updateElement('vehicleCount', this.stats.vehicles);
        this.updateElement('updateFrequency', this.stats.updateFrequency);
        
        // Update additional stats if elements exist
        this.updateElement('totalCalculations', this.stats.totalCalculations);
        this.updateElement('totalSavings', this.formatCurrency(this.stats.totalSavings));
        this.updateElement('activeUsers', this.stats.activeUsers);
        this.updateElement('lastUpdateTime', this.formatTime(this.stats.lastUpdated));
    }
    
    // Update element with animation
    updateElement(elementId, value) {
        const element = document.getElementById(elementId);
        if (!element) return;
        
        const oldValue = parseInt(element.textContent) || 0;
        const newValue = parseInt(value) || value;
        
        if (oldValue !== newValue && typeof oldValue === 'number' && typeof newValue === 'number') {
            this.animateNumberChange(element, oldValue, newValue);
        } else {
            element.textContent = value;
            this.addPulseAnimation(element);
        }
    }
    
    // Animate number change
    animateNumberChange(element, oldValue, newValue) {
        const duration = 1000;
        const steps = 20;
        const increment = (newValue - oldValue) / steps;
        let currentStep = 0;
        let currentValue = oldValue;
        
        element.style.color = '#4CAF50';
        element.style.transform = 'scale(1.1)';
        
        const timer = setInterval(() => {
            currentStep++;
            currentValue += increment;
            
            if (currentStep >= steps) {
                clearInterval(timer);
                element.textContent = newValue;
                element.style.color = '';
                element.style.transform = '';
                
                // Celebration effect for milestone
                if (newValue % 10 === 0) {
                    this.celebrateMilestone(element, newValue);
                }
            } else {
                element.textContent = Math.round(currentValue);
            }
        }, duration / steps);
    }
    
    // Add pulse animation
    addPulseAnimation(element) {
        element.classList.add('pulse-animation');
        setTimeout(() => {
            element.classList.remove('pulse-animation');
        }, 1000);
    }
    
    // Celebrate milestone
    celebrateMilestone(element, value) {
        const celebration = document.createElement('div');
        celebration.className = 'celebration';
        celebration.innerHTML = `
            <span class="confetti">🎉</span>
            <span>Milestone: ${value}!</span>
        `;
        
        celebration.style.cssText = `
            position: absolute;
            top: -30px;
            left: 50%;
            transform: translateX(-50%);
            background: linear-gradient(135deg, #4CAF50, #2E7D32);
            color: white;
            padding: 5px 15px;
            border-radius: 20px;
            font-size: 0.8rem;
            font-weight: bold;
            animation: slideDown 0.5s ease;
            z-index: 100;
            white-space: nowrap;
        `;
        
        element.parentElement.style.position = 'relative';
        element.parentElement.appendChild(celebration);
        
        setTimeout(() => {
            celebration.remove();
        }, 3000);
    }
    
    // Format currency
    formatCurrency(amount) {
        return `₹${amount.toFixed(2)}`;
    }
    
    // Format time
    formatTime(date) {
        return date.toLocaleTimeString('en-IN', {
            hour: '2-digit',
            minute: '2-digit'
        });
    }
    
    // Setup user interactions
    setupInteractions() {
        // Click on stat cards
        document.querySelectorAll('.stat-card').forEach((card, index) => {
            card.style.cursor = 'pointer';
            card.setAttribute('title', 'Click for details');
            
            card.addEventListener('click', () => {
                this.handleStatClick(index);
                this.userInteractions++;
                this.updateInteractionCount();
            });
            
            card.addEventListener('mouseenter', () => {
                this.addHoverEffect(card);
            });
            
            card.addEventListener('mouseleave', () => {
                this.removeHoverEffect(card);
            });
        });
        
        // Double click to reset
        document.querySelectorAll('.stat-value').forEach(element => {
            element.addEventListener('dblclick', (e) => {
                e.stopPropagation();
                this.resetStat(e.target.id);
            });
        });
    }
    
    // Handle stat card click
    handleStatClick(statIndex) {
        const statTitles = ['Cities Covered', 'Vehicle Types', 'Update Frequency'];
        const statDescriptions = [
            'Currently covering 7 major Indian cities with real-time fare data',
            '4 different transport modes with detailed fare breakdown',
            'Data updates every 30 seconds from official sources'
        ];
        
        const statDetails = [
            '📍 Mumbai, Delhi, Bangalore, Chennai, Kolkata, Hyderabad, Pune',
            '🚖 Taxi, 🛺 Auto, 🚗 App Taxi, 🚌 Public Bus',
            '⏱️ Real-time updates ensure accurate fare calculations'
        ];
        
        this.showStatModal(
            statTitles[statIndex] || 'Stat Details',
            statDescriptions[statIndex] || '',
            statDetails[statIndex] || ''
        );
        
        // Update interaction stats
        this.stats.totalCalculations++;
        this.updateStatsDisplay();
    }
    
    // Show stat details modal
    showStatModal(title, description, details) {
        const modal = document.createElement('div');
        modal.className = 'stat-modal';
        modal.innerHTML = `
            <div class="modal-content">
                <div class="modal-header">
                    <h3>${title}</h3>
                    <button class="close-modal">&times;</button>
                </div>
                <div class="modal-body">
                    <p>${description}</p>
                    <div class="stat-details">
                        ${details.split(',').map(item => `
                            <div class="detail-item">
                                <span class="detail-icon">${item.trim().charAt(0)}</span>
                                <span>${item.trim()}</span>
                            </div>
                        `).join('')}
                    </div>
                    <div class="stat-actions">
                        <button class="action-btn" onclick="statsManager.shareStat('${title}')">
                            <i class="fas fa-share"></i> Share
                        </button>
                        <button class="action-btn" onclick="statsManager.exportStat('${title}')">
                            <i class="fas fa-download"></i> Export
                        </button>
                    </div>
                </div>
            </div>
        `;
        
        modal.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0,0,0,0.7);
            display: flex;
            align-items: center;
            justify-content: center;
            z-index: 10000;
            animation: fadeIn 0.3s ease;
        `;
        
        modal.querySelector('.modal-content').style.cssText = `
            background: linear-gradient(135deg, 
                rgba(255,255,255,0.95), 
                rgba(255,255,255,0.9)
            );
            border-radius: 20px;
            padding: 30px;
            max-width: 500px;
            width: 90%;
            animation: slideDown 0.3s ease;
            color: var(--text-color);
        `;
        
        modal.querySelector('.close-modal').addEventListener('click', () => {
            modal.style.animation = 'fadeIn 0.3s ease reverse';
            setTimeout(() => modal.remove(), 300);
        });
        
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.style.animation = 'fadeIn 0.3s ease reverse';
                setTimeout(() => modal.remove(), 300);
            }
        });
        
        document.body.appendChild(modal);
    }
    
    // Add hover effect
    addHoverEffect(card) {
        card.style.transform = 'translateY(-10px)';
        card.style.boxShadow = '0 15px 30px rgba(0,0,0,0.2)';
        card.style.borderColor = 'var(--primary-color)';
    }
    
    // Remove hover effect
    removeHoverEffect(card) {
        card.style.transform = '';
        card.style.boxShadow = '';
        card.style.borderColor = '';
    }
    
    // Reset stat
    resetStat(statId) {
        if (statId === 'cityCount') {
            this.stats.cities = 7;
        } else if (statId === 'vehicleCount') {
            this.stats.vehicles = 4;
        } else if (statId === 'updateFrequency') {
            this.stats.updateFrequency = '30s';
        }
        
        this.updateStatsDisplay();
        this.showNotification('Stat reset to default');
    }
    
    // Update interaction count
    updateInteractionCount() {
        const interactionBadge = document.getElementById('interactionCount') || 
            this.createInteractionBadge();
        
        interactionBadge.textContent = this.userInteractions;
        
        if (this.userInteractions % 5 === 0) {
            this.showAchievement(this.userInteractions);
        }
    }
    
    // Create interaction badge
    createInteractionBadge() {
        const badge = document.createElement('div');
        badge.id = 'interactionCount';
        badge.className = 'interaction-badge';
        badge.innerHTML = `
            <i class="fas fa-mouse-pointer"></i>
            <span>0</span>
        `;
        
        badge.style.cssText = `
            position: fixed;
            bottom: 20px;
            right: 20px;
            background: var(--primary-color);
            color: white;
            padding: 10px 15px;
            border-radius: 25px;
            display: flex;
            align-items: center;
            gap: 10px;
            z-index: 1000;
            box-shadow: 0 5px 15px rgba(0,0,0,0.2);
            animation: slideInRight 0.3s ease;
        `;
        
        document.body.appendChild(badge);
        return badge;
    }
    
    // Show achievement
    showAchievement(count) {
        const achievement = document.createElement('div');
        achievement.className = 'achievement-notification';
        achievement.innerHTML = `
            <div class="achievement-icon">
                <i class="fas fa-trophy"></i>
            </div>
            <div class="achievement-content">
                <h4>🎉 Achievement Unlocked!</h4>
                <p>${count} interactions completed</p>
            </div>
        `;
        
        achievement.style.cssText = `
            position: fixed;
            top: 100px;
            right: 20px;
            background: linear-gradient(135deg, #FFC107, #FF9800);
            color: white;
            padding: 15px;
            border-radius: 15px;
            display: flex;
            align-items: center;
            gap: 15px;
            z-index: 1000;
            animation: slideInRight 0.5s ease;
            max-width: 300px;
            box-shadow: 0 10px 25px rgba(255,193,7,0.3);
        `;
        
        document.body.appendChild(achievement);
        
        setTimeout(() => {
            achievement.style.animation = 'slideInRight 0.5s ease reverse';
            setTimeout(() => achievement.remove(), 500);
        }, 3000);
    }
    
    // Track user activity
    trackUserActivity() {
        // Track clicks
        document.addEventListener('click', () => {
            this.userInteractions++;
            this.updateInteractionCount();
        });
        
        // Track scroll
        let scrollCount = 0;
        window.addEventListener('scroll', () => {
            scrollCount++;
            if (scrollCount % 50 === 0) {
                this.stats.activeUsers = Math.min(this.stats.activeUsers + 1, 100);
                this.updateStatsDisplay();
            }
        });
        
        // Track time spent
        let timeSpent = 0;
        setInterval(() => {
            timeSpent++;
            if (timeSpent % 60 === 0) {
                this.stats.totalSavings += Math.random() * 100;
                this.updateStatsDisplay();
            }
        }, 1000);
    }
    
    // Start live updates
    startLiveUpdates() {
        this.updateInterval = setInterval(() => {
            // Simulate live updates
            this.stats.lastUpdated = new Date();
            this.updateStatsDisplay();
            
            // Occasionally add a city or vehicle (for demo)
            if (Math.random() < 0.01) {
                this.stats.cities++;
                this.showNotification(`New city added! Now covering ${this.stats.cities} cities`);
            }
            
            if (Math.random() < 0.02) {
                this.stats.vehicles = Math.min(this.stats.vehicles + 1, 10);
                this.showNotification(`New vehicle type added!`);
            }
        }, 30000); // Update every 30 seconds
    }
    
    // Share stat
    shareStat(statTitle) {
        const shareText = `Check out "${statTitle}" on True Meter!`;
        if (navigator.share) {
            navigator.share({
                title: 'True Meter Stats',
                text: shareText,
                url: window.location.href
            });
        } else {
            prompt('Share this text:', shareText);
        }
    }
    
    // Export stat
    exportStat(statTitle) {
        const data = {
            title: statTitle,
            stats: this.stats,
            timestamp: new Date().toISOString()
        };
        
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `true-meter-${statTitle.toLowerCase().replace(/\s+/g, '-')}.json`;
        a.click();
        
        this.showNotification('Stats exported successfully!');
    }
    
    // Show notification
    showNotification(message) {
        const notification = document.createElement('div');
        notification.className = 'stats-notification';
        notification.textContent = message;
        
        notification.style.cssText = `
            position: fixed;
            bottom: 80px;
            right: 20px;
            background: var(--primary-color);
            color: white;
            padding: 12px 20px;
            border-radius: 10px;
            z-index: 1000;
            animation: slideInRight 0.3s ease;
            max-width: 300px;
            box-shadow: 0 5px 15px rgba(0,0,0,0.2);
        `;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.style.animation = 'slideInRight 0.3s ease reverse';
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    }
    
    // Stop updates
    stopUpdates() {
        if (this.updateInterval) {
            clearInterval(this.updateInterval);
            this.updateInterval = null;
        }
    }
}

// CSS for Interactive Stats
const statsCSS = `
/* Interactive Stats Styles */
.stat-card {
    cursor: pointer !important;
    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1) !important;
    position: relative;
    overflow: hidden;
}

.stat-card:hover {
    transform: translateY(-10px) scale(1.05) !important;
    box-shadow: 0 20px 40px rgba(0,0,0,0.3) !important;
    border-color: var(--primary-color) !important;
}

.stat-card::before {
    content: '';
    position: absolute;
    top: 0;
    left: -100%;
    width: 100%;
    height: 100%;
    background: linear-gradient(90deg, 
        transparent, 
        rgba(255,255,255,0.2), 
        transparent
    );
    transition: left 0.7s ease;
}

.stat-card:hover::before {
    left: 100%;
}

.stat-card.clicked {
    animation: clickEffect 0.3s ease;
}

@keyframes clickEffect {
    0% { transform: scale(1); }
    50% { transform: scale(0.95); }
    100% { transform: scale(1); }
}

.stat-value {
    font-size: 2.2rem !important;
    font-weight: 800 !important;
    transition: all 0.3s ease !important;
    display: inline-block;
}

.stat-value:hover {
    transform: scale(1.1);
    cursor: pointer;
}

.stat-icon {
    font-size: 2.5rem !important;
    transition: all 0.3s ease !important;
}

.stat-card:hover .stat-icon {
    animation: bounce 0.6s ease !important;
    transform: rotate(5deg) !important;
}

/* Stats Tooltip */
.stat-tooltip {
    position: absolute;
    bottom: -40px;
    left: 50%;
    transform: translateX(-50%);
    background: var(--primary-color);
    color: white;
    padding: 5px 10px;
    border-radius: 5px;
    font-size: 0.8rem;
    opacity: 0;
    transition: opacity 0.3s ease;
    white-space: nowrap;
    pointer-events: none;
}

.stat-card:hover .stat-tooltip {
    opacity: 1;
}

/* Stats Modal */
.stat-modal .modal-content {
    background: linear-gradient(135deg, 
        rgba(255,255,255,0.95), 
        rgba(255,255,255,0.9)
    ) !important;
    backdrop-filter: blur(20px) !important;
    border: 1px solid rgba(255,255,255,0.2) !important;
}

.stat-details {
    margin: 20px 0;
    display: flex;
    flex-direction: column;
    gap: 10px;
}

.detail-item {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 10px;
    background: rgba(255,255,255,0.1);
    border-radius: 10px;
    transition: all 0.3s ease;
}

.detail-item:hover {
    background: rgba(var(--primary-color-rgb), 0.1);
    transform: translateX(10px);
}

.detail-icon {
    width: 30px;
    height: 30px;
    border-radius: 50%;
    background: var(--primary-color);
    color: white;
    display: flex;
    align-items: center;
    justify-content: center;
    font-weight: bold;
}

.stat-actions {
    display: flex;
    gap: 10px;
    margin-top: 20px;
}

.action-btn {
    flex: 1;
    padding: 10px;
    border: none;
    border-radius: 10px;
    background: var(--primary-color);
    color: white;
    cursor: pointer;
    font-weight: 500;
    transition: all 0.3s ease;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
}

.action-btn:hover {
    background: var(--primary-dark);
    transform: translateY(-2px);
}

/* Live Pulse Effect */
.stat-card.live {
    position: relative;
}

.stat-card.live::after {
    content: '';
    position: absolute;
    top: 10px;
    right: 10px;
    width: 8px;
    height: 8px;
    background: #4CAF50;
    border-radius: 50%;
    animation: pulse 2s infinite;
}

/* Responsive Stats */
@media (max-width: 768px) {
    .stats-grid {
        grid-template-columns: 1fr !important;
        gap: 15px !important;
    }
    
    .stat-card {
        padding: 20px !important;
    }
    
    .stat-value {
        font-size: 1.8rem !important;
    }
    
    .stat-icon {
        font-size: 2rem !important;
    }
}
`;

// Initialize when page loads
document.addEventListener('DOMContentLoaded', function() {
    // Add CSS styles
    const style = document.createElement('style');
    style.textContent = statsCSS;
    document.head.appendChild(style);
    
    // Initialize Stats Manager
    window.statsManager = new StatsManager();
    window.statsManager.initialize();
    
    console.log('📊 Interactive Stats System Loaded!');
    
    // Add tooltips
    setTimeout(() => {
        document.querySelectorAll('.stat-card').forEach(card => {
            const tooltip = document.createElement('div');
            tooltip.className = 'stat-tooltip';
            tooltip.textContent = 'Click for details';
            card.appendChild(tooltip);
        });
    }, 1000);
});