// App Logic

let currentProperties = [];
let currentPropertyId = null;

// Helper to safely get value from input
function getValue(id) {
    const el = document.getElementById(id);
    return el ? el.value : '';
}

function getChecked(id) {
    const el = document.getElementById(id);
    return el ? el.checked : false;
}

async function fetchProperties() {
    // Collect filters safely
    const state = getValue('filter-state');
    const city = getValue('filter-city');
    const locality = getValue('filter-locality');
    const type = getValue('filter-type');
    const maxPrice = getValue('filter-max-price');
    const bhk = getValue('filter-bhk');
    const rera = getChecked('filter-rera');

    const params = new URLSearchParams();
    if (state) params.append('state', state);
    if (city) params.append('city', city);
    if (locality) params.append('locality', locality);
    if (type) params.append('property_type', type);
    if (maxPrice) params.append('max_price', maxPrice);
    if (bhk) params.append('bhk', bhk);
    if (rera) params.append('rera', 'true');

    const grid = document.getElementById('property-grid');
    const resultCount = document.getElementById('result-count');

    // Reset state
    grid.innerHTML = '<div class="col-span-full text-center py-20 text-gray-400 animate-pulse">Searching properties...</div>';
    resultCount.innerText = '';

    try {
        const response = await fetch(`/api/properties?${params.toString()}`);
        if (!response.ok) throw new Error('Failed to fetch');

        let data = await response.json();

        currentProperties = data;
        resultCount.innerText = `${data.length} Properties found`;
        renderProperties(data);
    } catch (error) {
        console.error(error);
        grid.innerHTML = '<div class="col-span-full text-center py-20 text-red-500">Error loading properties. Check your connection.</div>';
    }
}

function renderProperties(properties) {
    const grid = document.getElementById('property-grid');
    grid.innerHTML = '';

    if (properties.length === 0) {
        showAiLocationFallback(grid);
        if (typeof lucide !== 'undefined') lucide.createIcons();
        return;
    }

    properties.forEach((prop, index) => {
        const card = document.createElement('div');
        card.className = "group bg-white rounded-3xl shadow-[0_10px_30px_-15px_rgba(0,0,0,0.1)] hover:shadow-[0_20px_50px_-20px_rgba(0,0,0,0.15)] transition-all duration-500 border border-brand-100/10 overflow-hidden cursor-pointer h-full flex flex-col transform hover:-translate-y-2";
        card.style.animation = `fadeInUp 0.6s cubic-bezier(0.16, 1, 0.3, 1) forwards ${index * 80}ms`;
        card.style.opacity = '0';
        card.onclick = () => openModal(prop);

        // Format Price
        const priceFormatted = prop.price >= 10000000
            ? `₹${(prop.price / 10000000).toFixed(2)} Cr`
            : `₹${(prop.price / 100000).toFixed(2)} L`;

        const localityShort = (prop.locality || "").length > 30 ? (prop.locality || "").substring(0, 30) + "..." : (prop.locality || "");

        card.innerHTML = `
            <div class="relative h-64 overflow-hidden bg-brand-50">
                <img src="${prop.image_url}" class="w-full h-full object-cover group-hover:scale-110 transition duration-700" alt="Listing ${prop.id}" onerror="this.src='https://images.unsplash.com/photo-1512917774080-9991f1c4c750?q=80&w=600&auto=format&fit=crop'">
                <div class="absolute inset-0 bg-gradient-to-t from-brand-900/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                
                <div class="absolute top-4 left-4 flex gap-2">
                    <div class="bg-white/95 backdrop-blur-sm px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest text-brand-900 shadow-xl border border-white/20">
                        ${prop.property_type || 'Exquisite'}
                    </div>
                </div>
                
                ${prop.is_rera_registered ? `
                <div class="absolute top-4 right-4 bg-gold-500/90 backdrop-blur-sm px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest text-white shadow-xl flex items-center gap-1.5 ring-1 ring-white/30">
                    <i data-lucide="shield-check" class="w-3.5 h-3.5"></i> RERA
                </div>` : ''}

                <div class="absolute bottom-4 left-4 translate-y-4 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-500">
                    <button class="bg-white text-brand-900 text-[10px] font-black uppercase tracking-widest px-4 py-2 rounded-full shadow-2xl">View Portfolio</button>
                </div>
            </div>
            
            <div class="p-8 flex-grow flex flex-col">
                <div class="flex justify-between items-start mb-4">
                    <h3 class="font-serif font-bold text-xl text-brand-900 leading-tight group-hover:text-gold-600 transition-colors" title="${prop.locality}, ${prop.city}">
                         ${prop.bhk} BHK at ${prop.city}
                    </h3>
                </div>
                
                <p class="text-gold-600 font-black text-2xl mb-2 tracking-tight">${priceFormatted}</p>
                <div class="flex items-center text-brand-400 text-sm mb-8 font-medium italic" title="${prop.locality}">
                    <i data-lucide="map-pin" class="w-4 h-4 mr-2 text-gold-500/50"></i>
                    ${localityShort}
                </div>
                
                <div class="mt-auto grid grid-cols-3 gap-2 border-t border-brand-50 pt-6">
                    <div class="flex flex-col items-center justify-center p-3 rounded-2xl bg-brand-50/50 group-hover:bg-gold-50 transition-colors duration-500">
                        <i data-lucide="bed" class="w-4 h-4 text-brand-300 mb-1 group-hover:text-gold-500"></i>
                        <span class="text-[9px] font-black uppercase text-brand-400 tracking-tighter">${prop.bhk} BHK</span>
                    </div>
                    <div class="flex flex-col items-center justify-center p-3 rounded-2xl bg-brand-50/50 group-hover:bg-gold-50 transition-colors duration-500">
                        <i data-lucide="bath" class="w-4 h-4 text-brand-300 mb-1 group-hover:text-gold-500"></i>
                        <span class="text-[9px] font-black uppercase text-brand-400 tracking-tighter">${prop.bathrooms} Bath</span>
                    </div>
                    <div class="flex flex-col items-center justify-center p-3 rounded-2xl bg-brand-50/50 group-hover:bg-gold-50 transition-colors duration-500">
                        <i data-lucide="maximize" class="w-4 h-4 text-brand-300 mb-1 group-hover:text-gold-500"></i>
                        <span class="text-[9px] font-black uppercase text-brand-400 tracking-tighter">${prop.carpet_area} FT²</span>
                    </div>
                </div>
            </div>
        `;

        grid.appendChild(card);
    });

    if (typeof lucide !== 'undefined') lucide.createIcons();
}

function showAiLocationFallback(grid) {
    const template = document.getElementById('ai-location-suggestion');
    if (template) {
        grid.innerHTML = '';
        const clone = template.content.cloneNode(true);
        grid.appendChild(clone);
    } else {
        grid.innerHTML = `<div class="col-span-full text-center py-20 text-gray-400">No properties found.</div>`;
    }
}

async function getAiLocationInsights() {
    const city = getValue('filter-city');
    const locality = getValue('filter-locality') || "this area";
    const btn = document.getElementById('ai-suggestion-btn');
    const loading = document.getElementById('ai-suggestion-loading');
    const content = document.getElementById('ai-suggestion-content');

    if (!city && !locality) {
        alert("Please enter a city or locality to get insights.");
        return;
    }

    btn.classList.add('hidden');
    loading.classList.remove('hidden');

    try {
        const response = await fetch('/api/ai/analyze-location', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ location: `${locality}, ${city}` })
        });

        const data = await response.json();

        document.getElementById('ai-suggestion-title').innerText = `Insights for ${locality}, ${city}`;
        document.getElementById('ai-suggestion-body').innerText = data.analysis;

        loading.classList.add('hidden');
        content.classList.remove('hidden');
    } catch (e) {
        console.error(e);
        loading.innerHTML = "<span class='text-red-500'>Failed to reach AI. Try again.</span>";
    }
}

async function loadCities() {
    try {
        const response = await fetch('/api/distinct/city');
        const cities = await response.json();
        const select = document.getElementById('filter-city');
        if (select) {
            select.innerHTML = '<option value="">Any City</option>';
            cities.forEach(city => {
                if (city) {
                    const opt = document.createElement('option');
                    opt.value = city;
                    opt.innerText = city;
                    select.appendChild(opt);
                }
            });
        }
    } catch (e) { console.log(e); }
}


function openModal(prop) {
    currentPropertyId = prop.id;

    document.getElementById('modal-title').innerText = `${prop.bhk} BHK ${prop.property_type || 'Home'} in ${prop.city}`;
    document.getElementById('modal-location').innerText = `${prop.locality}, ${prop.city}`;
    document.getElementById('modal-type').innerText = prop.property_type;
    document.getElementById('modal-bhk').innerText = prop.bhk;
    document.getElementById('modal-area').innerText = prop.carpet_area || prop.built_up_area || '-';
    document.getElementById('modal-age').innerText = prop.age_years || 'New';

    const isRera = prop.is_rera_registered;
    const reraBadge = document.getElementById('modal-rera');
    reraBadge.innerText = isRera ? "YES" : "NO";
    reraBadge.className = isRera ? "font-bold text-green-600 text-xs mt-1 block" : "font-bold text-red-500 text-xs mt-1 block";

    document.getElementById('modal-furnishing').innerText = prop.furnishing || 'Unspecified';
    document.getElementById('modal-facing').innerText = prop.facing || 'Unspecified';
    document.getElementById('modal-amenities').innerText = prop.amenities_count || '0';
    document.getElementById('modal-id').innerText = prop.listing_id || prop.id;


    const priceFormatted = prop.price >= 10000000
        ? `${(prop.price / 10000000).toFixed(2)} Cr`
        : `${(prop.price / 100000).toFixed(2)} L`;
    document.getElementById('modal-price').innerText = priceFormatted;

    document.getElementById('modal-image').src = prop.image_url;

    // Reset AI section
    document.getElementById('ai-loading').style.display = 'none';
    document.getElementById('ai-content').classList.add('hidden');
    document.getElementById('user-pref-input').value = '';

    document.getElementById('property-modal').classList.remove('hidden');

    if (typeof lucide !== 'undefined') lucide.createIcons();
}

function closeModal() {
    const modal = document.getElementById('property-modal');
    if (modal) modal.classList.add('hidden');
}

async function askAI() {
    let userPref = document.getElementById('user-pref-input').value;
    if (!userPref) {
        userPref = "General advice";
    }

    const aiLoading = document.getElementById('ai-loading');
    const aiContent = document.getElementById('ai-content');

    aiContent.classList.add('hidden');
    aiLoading.classList.remove('hidden');

    try {
        const response = await fetch('/api/ai/analyze', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                propertyId: currentPropertyId,
                userPreferences: userPref
            })
        });

        const data = await response.json();

        document.getElementById('ai-match-score').innerText = `Match Score: ${data.match_score || 0}/100`;
        document.getElementById('ai-reasoning').innerText = data.reasoning || "Analysis complete.";

        const prosList = document.getElementById('ai-pros');
        prosList.innerHTML = (data.pros || []).map(p => `<li>${p}</li>`).join('');

        const consList = document.getElementById('ai-cons');
        consList.innerHTML = (data.cons || []).map(c => `<li>${c}</li>`).join('');

        aiLoading.classList.add('hidden');
        aiContent.classList.remove('hidden');

        if (typeof lucide !== 'undefined') lucide.createIcons();

    } catch (error) {
        console.error(error);
        alert('Failed to get AI analysis. Please try again.');
        aiLoading.classList.add('hidden');
    }
}

document.addEventListener('DOMContentLoaded', () => {
    loadCities();
    fetchProperties(); // Load defaults
});
