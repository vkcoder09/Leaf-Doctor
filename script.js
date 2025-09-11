document.addEventListener('DOMContentLoaded', () => {
    // --- DOM Elements ---
    const pages = document.querySelectorAll('.page');
    const historyBtn = document.getElementById('history-btn');
    const backToMainBtn = document.getElementById('back-to-main-btn');
    const scanAnotherBtn = document.getElementById('scan-another-btn');
    const leafUploadInput = document.getElementById('leaf-upload');
    const uploadBtnText = document.getElementById('upload-btn-text');
    const imagePreviewContainer = document.getElementById('image-preview-container');
    const imagePreview = document.getElementById('image-preview');
    const scanningOverlay = document.getElementById('scanning-overlay');
    const scanningImage = document.getElementById('scanning-image');
    
    // Result page elements
    const resultImage = document.getElementById('result-image');
    const diseaseName = document.getElementById('disease-name');
    const diseaseConfidence = document.getElementById('disease-confidence');
    const adviceContent = document.getElementById('advice-content');
    const diagnosisCard = document.getElementById('diagnosis-card');
    const saveHistoryBtn = document.getElementById('save-history-btn');

    // History page elements
    const historyGrid = document.getElementById('history-grid');
    const noHistory = document.getElementById('no-history');
    const clearHistoryBtn = document.getElementById('clear-history-btn');

    // Modal elements
    const confirmModal = document.getElementById('confirm-modal');
    const modalTitle = document.getElementById('modal-title');
    const modalBody = document.getElementById('modal-body');
    const modalConfirmBtn = document.getElementById('modal-confirm-btn');
    const modalCancelBtn = document.getElementById('modal-cancel-btn');

    const cameraBtn = document.getElementById('camera-btn');
    const cameraModal = document.getElementById('camera-modal');
    const closeCameraBtn = document.getElementById('close-camera-btn');
    const cameraFeed = document.getElementById('camera-feed');
    const cameraCanvas = document.getElementById('camera-canvas');
    const captureBtn = document.getElementById('capture-btn');

    const languageSwitcher = document.getElementById('language-switcher');

    let currentResult = null;
    let confirmAction = null;
    let stream = null;

     // --- Translation Data ---
    const translations = {
        en: {
            "app-title": "Leaf Doctor", "history-btn": "History", "main-heading": "Is your plant feeling sick?", "main-subheading": "Upload a clear photo of an affected leaf, and our AI will analyze it for diseases and provide expert advice instantly.", "upload-btn": "Upload Leaf Image", "camera-btn": "Use Camera", "best-results-note": "For best results, use a clear, well-lit photo.", "history-title": "Scan History", "back-to-scanner-btn": "Back to Scanner", "no-history-title": "No History Found", "no-history-subtitle": "Your past scans will appear here.", "clear-history-btn": "Clear History", "result-title": "Analysis Result", "submitted-image-label": "Submitted Image", "diagnosis-label": "Diagnosis", "actions-label": "Recommended Actions", "save-btn": "Save to History", "scan-another-btn": "Scan Another", "analyzing-text": "Analyzing Leaf...", "modal-title-default": "Are you sure?", "modal-body-default": "This action cannot be undone.", "cancel-btn": "Cancel", "confirm-btn": "Confirm", "camera-modal-title": "Position Leaf in Frame", "capture-btn": "Capture Photo", "upload-btn-change": "Change Image", "save-btn-saved": "Saved!", "modal-title-clear": "Clear All History?", "modal-body-clear": "This will permanently delete all your saved scans. This action cannot be undone."
        },
        es: {
            "app-title": "Doctor de Hojas", "history-btn": "Historial", "main-heading": "¿Tu planta se siente enferma?", "main-subheading": "Sube una foto clara de una hoja afectada y nuestra IA la analizará en busca de enfermedades y te dará consejos expertos al instante.", "upload-btn": "Subir Imagen de Hoja", "camera-btn": "Usar Cámara", "best-results-note": "Para mejores resultados, usa una foto clara y bien iluminada.", "history-title": "Historial de Escaneos", "back-to-scanner-btn": "Volver al Escáner", "no-history-title": "No se encontró historial", "no-history-subtitle": "Tus escaneos anteriores aparecerán aquí.", "clear-history-btn": "Borrar Historial", "result-title": "Resultado del Análisis", "submitted-image-label": "Imagen Enviada", "diagnosis-label": "Diagnóstico", "actions-label": "Acciones Recomendadas", "save-btn": "Guardar en Historial", "scan-another-btn": "Escanear Otra", "analyzing-text": "Analizando hoja...", "modal-title-default": "¿Estás seguro?", "modal-body-default": "Esta acción no se puede deshacer.", "cancel-btn": "Cancelar", "confirm-btn": "Confirmar", "camera-modal-title": "Posiciona la Hoja en el Marco", "capture-btn": "Tomar Foto", "upload-btn-change": "Cambiar Imagen", "save-btn-saved": "¡Guardado!", "modal-title-clear": "¿Borrar todo el historial?", "modal-body-clear": "Esto eliminará permanentemente todos tus escaneos guardados. Esta acción no se puede deshacer."
        },
        hi: {
            "app-title": "लीफ डॉक्टर", "history-btn": "इतिहास", "main-heading": "क्या आपका पौधा बीमार महसूस कर रहा है?", "main-subheading": "एक प्रभावित पत्ती की स्पष्ट तस्वीर अपलोड करें, और हमारा AI बीमारियों के लिए इसका विश्लेषण करेगा और तुरंत विशेषज्ञ सलाह प्रदान करेगा।", "upload-btn": "पत्ती की छवि अपलोड करें", "camera-btn": "कैमरे का उपयोग करें", "best-results-note": "सर्वोत्तम परिणामों के लिए, एक स्पष्ट, अच्छी रोशनी वाली तस्वीर का उपयोग करें।", "history-title": "स्कैन इतिहास", "back-to-scanner-btn": "स्कैनर पर वापस जाएं", "no-history-title": "कोई इतिहास नहीं मिला", "no-history-subtitle": "आपके पिछले स्कैन यहां दिखाई देंगे।", "clear-history-btn": "इतिहास साफ़ करें", "result-title": "विश्लेषण परिणाम", "submitted-image-label": "प्रस्तुत छवि", "diagnosis-label": "निदान", "actions-label": "अनुशंसित कार्रवाइयां", "save-btn": "इतिहास में सहेजें", "scan-another-btn": "दूसरा स्कैन करें", "analyzing-text": "पत्ती का विश्लेषण हो रहा है...", "modal-title-default": "क्या आप निश्चित हैं?", "modal-body-default": "यह कार्रवाई पूर्ववत नहीं की जा सकती।", "cancel-btn": "रद्द करें", "confirm-btn": "पुष्टि करें", "camera-modal-title": "पत्ती को फ्रेम में रखें", "capture-btn": "तस्वीर खींचें", "upload-btn-change": "छवि बदलें", "save-btn-saved": "सहेजा गया!", "modal-title-clear": "पूरा इतिहास साफ़ करें?", "modal-body-clear": "यह आपके सभी सहेजे गए स्कैन को स्थायी रूप से हटा देगा। यह कार्रवाई पूर्ववत नहीं की जा सकती।"
        }
    };


    // --- Mock Data ---
    const diseases = [
        { name: 'Healthy', confidence: 98, advice: '<ul><li>Keep up the great work!</li><li>Ensure consistent watering and adequate sunlight.</li><li>Check for pests periodically.</li></ul>', color: 'bg-green-100', textColor: 'text-green-800' },
        { name: 'Powdery Mildew', confidence: 92, advice: '<ul><li>Improve air circulation around the plant.</li><li>Remove and destroy affected leaves.</li><li>Apply a fungicide, such as neem oil or potassium bicarbonate solution.</li></ul>', color: 'bg-yellow-100', textColor: 'text-yellow-800' },
        { name: 'Rust', confidence: 85, advice: '<ul><li>Avoid getting leaves wet when watering.</li><li>Water early in the day so leaves can dry.</li><li>Treat with a copper-based or sulfur-based fungicide.</li></ul>', color: 'bg-orange-100', textColor: 'text-orange-800' },
        { name: 'Bacterial Spot', confidence: 88, advice: '<ul><li>Remove infected plant parts immediately.</li><li>Ensure good sanitation and avoid working with plants when they are wet.</li><li>Apply copper-based bactericides as a preventive measure.</li></ul>', color: 'bg-red-100', textColor: 'text-red-800' }
    ];

    // --- Page Navigation ---
    function showPage(pageId) {
        pages.forEach(page => {
            page.classList.remove('active');
        });
        document.getElementById(pageId).classList.add('active');
    }

    historyBtn.addEventListener('click', () => {
        renderHistory();
        showPage('history-page');
    });

    backToMainBtn.addEventListener('click', () => showPage('main-page'));
    
    scanAnotherBtn.addEventListener('click', () => {
        imagePreviewContainer.classList.add('hidden');
        leafUploadInput.value = ''; // Reset file input
        uploadBtnText.textContent = getTranslation("upload-btn");
        showPage('main-page');
    });

    // --- Image Upload and Scanning ---
    leafUploadInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = function(event) {
                const imageUrl = event.target.result;
                processImage(imageUrl);
            }
            reader.readAsDataURL(file);
        }
    });

    function processImage(imageUrl) {
         // Show preview on main page
        imagePreview.src = imageUrl;
        imagePreviewContainer.classList.remove('hidden');
        uploadBtnText.textContent = getTranslation("upload-btn-change");

        // Start scanning process
        scanningImage.src = imageUrl;
        scanningOverlay.style.display = 'flex';
        
        // Simulate analysis
        setTimeout(() => {
            scanningOverlay.style.display = 'none';
            displayResult(imageUrl);
        }, 3500);
    }

    // --- Result Display ---
    function displayResult(imageUrl) {
        const result = diseases[Math.floor(Math.random() * diseases.length)];
        currentResult = { ...result, imageUrl, date: new Date().toLocaleString() };

        resultImage.src = imageUrl;
        diseaseName.textContent = result.name;
        diseaseConfidence.textContent = `Confidence: ${result.confidence}%`;
        adviceContent.innerHTML = result.advice;
        
        diagnosisCard.className = `p-4 rounded-lg mb-6 ${result.color} ${result.textColor}`;
        const saveBtnSpan = saveHistoryBtn.querySelector('span');
        saveBtnSpan.textContent = getTranslation('save-btn');
        saveHistoryBtn.disabled = false;


        showPage('result-page');
    }

    // --- History Management ---
    saveHistoryBtn.addEventListener('click', () => {
        let history = JSON.parse(localStorage.getItem('leafHistory')) || [];
        history.unshift(currentResult); // Add to beginning of array
        localStorage.setItem('leafHistory', JSON.stringify(history));
        
        const saveBtnSpan = saveHistoryBtn.querySelector('span');
        saveHistoryBtn.querySelector('i').className = 'fa-solid fa-check mr-2';
        saveBtnSpan.textContent = getTranslation('save-btn-saved');
        saveHistoryBtn.disabled = true;

        setTimeout(() => {
            saveHistoryBtn.querySelector('i').className = 'fa-solid fa-floppy-disk mr-2';
            saveBtnSpan.textContent = getTranslation('save-btn');
            saveHistoryBtn.disabled = false;
        }, 2000);
    });

    function renderHistory() {
        let history = JSON.parse(localStorage.getItem('leafHistory')) || [];
        historyGrid.innerHTML = '';
        if (history.length === 0) {
            noHistory.classList.remove('hidden');
            clearHistoryBtn.classList.add('hidden');
        } else {
            noHistory.classList.add('hidden');
            clearHistoryBtn.classList.remove('hidden');
            history.forEach((item, index) => {
                const card = document.createElement('div');
                card.className = 'bg-white rounded-lg shadow-md overflow-hidden border border-gray-200';
                card.innerHTML = `
                    <img src="${item.imageUrl}" alt="Leaf Image" class="w-full h-40 object-cover">
                    <div class="p-4">
                        <h3 class="font-bold text-lg ${item.textColor.replace('bg-', 'text-')}">${item.name}</h3>
                        <p class="text-sm text-gray-500">${item.date}</p>
                    </div>
                `;
                historyGrid.appendChild(card);
            });
        }
    }
    
    clearHistoryBtn.addEventListener('click', () => {
        showConfirmationModal(
            getTranslation('modal-title-clear'),
            getTranslation('modal-body-clear'),
            () => {
                localStorage.removeItem('leafHistory');
                renderHistory();
            }
        );
    });

    // --- Modal Logic ---
    function showConfirmationModal(title, body, onConfirm) {
        modalTitle.textContent = title;
        modalBody.textContent = body;
        confirmAction = onConfirm;
        confirmModal.style.display = 'block';
    }

    function hideConfirmationModal() {
        confirmModal.style.display = 'none';
        confirmAction = null;
    }

    modalConfirmBtn.addEventListener('click', () => {
        if (confirmAction) {
            confirmAction();
        }
        hideConfirmationModal();
    });

    modalCancelBtn.addEventListener('click', hideConfirmationModal);

    window.addEventListener('click', (event) => {
        if (event.target == confirmModal) {
            hideConfirmationModal();
        }
    });

    // --- Camera Logic ---
    cameraBtn.addEventListener('click', async () => {
        cameraModal.style.display = 'block';
        try {
            stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
            cameraFeed.srcObject = stream;
        } catch (err) {
            console.error("Error accessing camera: ", err);
            // Use custom modal instead of alert
            showConfirmationModal("Camera Error", "Could not access the camera. Please ensure you have a camera and have given permission.", () => {});
            cameraModal.style.display = 'none';
        }
    });

    function closeCamera() {
        if (stream) {
            stream.getTracks().forEach(track => track.stop());
        }
        cameraModal.style.display = 'none';
    }

    closeCameraBtn.addEventListener('click', closeCamera);

    captureBtn.addEventListener('click', () => {
        cameraCanvas.width = cameraFeed.videoWidth;
        cameraCanvas.height = cameraFeed.videoHeight;
        const context = cameraCanvas.getContext('2d');
        context.drawImage(cameraFeed, 0, 0, cameraCanvas.width, cameraCanvas.height);
        const imageUrl = cameraCanvas.toDataURL('image/jpeg');
        
        closeCamera();
        processImage(imageUrl);
    });

    // --- Translation Logic ---
    function getTranslation(key) {
        const lang = localStorage.getItem('language') || 'en';
        return translations[lang][key] || key;
    }

    function translatePage() {
        document.querySelectorAll('[data-translate-key]').forEach(element => {
            const key = element.getAttribute('data-translate-key');
            element.textContent = getTranslation(key);
        });
    }

    languageSwitcher.addEventListener('change', (e) => {
        localStorage.setItem('language', e.target.value);
        translatePage();
    });

    function loadLanguage() {
        const savedLang = localStorage.getItem('language') || 'en';
        languageSwitcher.value = savedLang;
        translatePage();
    }

    loadLanguage(); // Initial load

});

// --- Preloader Logic ---
window.addEventListener('load', () => {
    const preloader = document.getElementById('preloader');
    // Make sure the loader text is also translated initially
    const loaderText = preloader.querySelector('.loader-text');
    const lang = localStorage.getItem('language') || 'en';
    // Simple translation for preloader text, add more to translations object if needed.
    const preloaderTranslations = { en: "Leaf Doctor", es: "Doctor de Hojas", hi: "लीफ डॉक्टर"};
    loaderText.textContent = preloaderTranslations[lang];

    // Wait for animations to play, then hide
    setTimeout(() => {
        preloader.classList.add('hidden');
    }, 2500); // Adjust time to let animations finish
});
