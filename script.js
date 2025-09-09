document.addEventListener('DOMContentLoaded', () => {
    // --- DOM Elements ---
    const pages = document.querySelectorAll('.page');
    const historyBtn = document.getElementById('history-btn');
    const backToMainBtn = document.getElementById('back-to-main-btn');
    const leafUploadInput = document.getElementById('leaf-upload');
    const imagePreviewContainer = document.getElementById('image-preview-container');
    const imagePreview = document.getElementById('image-preview');
    const uploadBtnText = document.getElementById('upload-btn-text');
    const scanningOverlay = document.getElementById('scanning-overlay');
    const scanningImage = document.getElementById('scanning-image');
    const resultImage = document.getElementById('result-image');
    const diseaseName = document.getElementById('disease-name');
    const diseaseConfidence = document.getElementById('disease-confidence');
    const diagnosisCard = document.getElementById('diagnosis-card');
    const adviceContent = document.getElementById('advice-content');
    const saveHistoryBtn = document.getElementById('save-history-btn');
    const scanAnotherBtn = document.getElementById('scan-another-btn');
    const historyGrid = document.getElementById('history-grid');
    const noHistory = document.getElementById('no-history');
    const clearHistoryBtn = document.getElementById('clear-history-btn');
    
    const confirmModal = document.getElementById('confirm-modal');
    const modalTitle = document.getElementById('modal-title');
    const modalBody = document.getElementById('modal-body');
    const modalConfirmBtn = document.getElementById('modal-confirm-btn');
    const modalCancelBtn = document.getElementById('modal-cancel-btn');

    let currentResult = null;
    let confirmAction = null;

    // --- Mock Data ---
    const diseases = [
        {
            name: "Bacterial Leaf Spot",
            confidence: 95.2,
            advice: `<ul>
                        <li><strong>Prune Affected Leaves:</strong> Remove and destroy infected leaves to prevent spread.</li>
                        <li><strong>Improve Air Circulation:</strong> Space plants properly to allow for good airflow.</li>
                        <li><strong>Use Copper Fungicides:</strong> Apply as a preventive measure, especially during wet seasons.</li>
                        <li><strong>Avoid Overhead Watering:</strong> Water at the base of the plant to keep foliage dry.</li>
                     </ul>`,
            color: "bg-red-100",
            textColor: "text-red-800"
        },
        {
            name: "Powdery Mildew",
            confidence: 92.8,
            advice: `<ul>
                        <li><strong>Increase Light Exposure:</strong> This fungus thrives in shade. Move plant to a sunnier spot if possible.</li>
                        <li><strong>Neem Oil Solution:</strong> Spray a mixture of neem oil, mild soap, and water on the leaves.</li>
                        <li><strong>Potassium Bicarbonate Spray:</strong> An effective, non-toxic fungicide.</li>
                        <li><strong>Ensure Good Airflow:</strong> Prune dense foliage to reduce humidity around the leaves.</li>
                     </ul>`,
            color: "bg-yellow-100",
            textColor: "text-yellow-800"
        },
        {
            name: "Healthy",
            confidence: 98.5,
            advice: `<p>Your plant appears to be healthy! Keep up the great work.</p>
                     <ul>
                        <li><strong>Consistent Watering:</strong> Continue your regular watering schedule.</li>
                        <li><strong>Appropriate Sunlight:</strong> Ensure it receives the right amount of light for its species.</li>
                        <li><strong>Occasional Fertilizing:</strong> Feed your plant during its growing season.</li>
                     </ul>`,
            color: "bg-green-100",
            textColor: "text-green-800"
        }
    ];

    // --- Page Navigation ---
    function showPage(pageId) {
        pages.forEach(page => {
            page.classList.remove('active');
        });
        const activePage = document.getElementById(pageId);
        if(activePage) {
            activePage.classList.add('active');
        }
    }

    // --- App Navigation ---
    historyBtn.addEventListener('click', () => {
        renderHistory();
        showPage('history-page');
    });

    backToMainBtn.addEventListener('click', () => {
        showPage('main-page');
    });
    
    scanAnotherBtn.addEventListener('click', () => {
        imagePreviewContainer.classList.add('hidden');
        leafUploadInput.value = ''; // Reset file input
        uploadBtnText.textContent = "Upload Leaf Image";
        showPage('main-page');
    });

    // --- Image Upload and Scanning ---
    leafUploadInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = function(event) {
                const imageUrl = event.target.result;
                
                // Show preview on main page
                imagePreview.src = imageUrl;
                imagePreviewContainer.classList.remove('hidden');
                uploadBtnText.textContent = "Change Image";

                // Start scanning process
                scanningImage.src = imageUrl;
                scanningOverlay.style.display = 'flex';
                
                // Simulate analysis
                setTimeout(() => {
                    scanningOverlay.style.display = 'none';
                    displayResult(imageUrl);
                }, 3500);
            }
            reader.readAsDataURL(file);
        }
    });

    // --- Result Display ---
    function displayResult(imageUrl) {
        const result = diseases[Math.floor(Math.random() * diseases.length)];
        currentResult = { ...result, imageUrl, date: new Date().toLocaleString() };

        resultImage.src = imageUrl;
        diseaseName.textContent = result.name;
        diseaseConfidence.textContent = `Confidence: ${result.confidence}%`;
        adviceContent.innerHTML = result.advice;
        
        diagnosisCard.className = `p-4 rounded-lg mb-6 ${result.color} ${result.textColor}`;
        saveHistoryBtn.style.display = 'flex'; // Show save button

        showPage('result-page');
    }

    // --- History Management ---
    saveHistoryBtn.addEventListener('click', () => {
        let history = JSON.parse(localStorage.getItem('leafHistory')) || [];
        history.unshift(currentResult); // Add to beginning of array
        localStorage.setItem('leafHistory', JSON.stringify(history));
        
        saveHistoryBtn.innerHTML = '<i class="fa-solid fa-check mr-2"></i> Saved!';
        saveHistoryBtn.disabled = true;
        setTimeout(() => {
            saveHistoryBtn.innerHTML = '<i class="fa-solid fa-floppy-disk mr-2"></i> Save to History';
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
            history.forEach(item => {
                const card = document.createElement('div');
                card.className = 'history-card bg-white rounded-lg shadow-md overflow-hidden border';
                card.innerHTML = `
                    <img src="${item.imageUrl}" alt="${item.name}" class="w-full h-40 object-cover">
                    <div class="p-4">
                        <h3 class="font-bold text-lg ${item.textColor.replace('text-', 'text-gray-')}">${item.name}</h3>
                        <p class="text-sm text-gray-500">${item.date}</p>
                    </div>
                `;
                historyGrid.appendChild(card);
            });
        }
    }

    clearHistoryBtn.addEventListener('click', () => {
        showConfirmationModal(
            'Clear All History?',
            'This will permanently delete all your saved scans. This action cannot be undone.',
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
    
    // Close modal if clicking outside of it
    window.addEventListener('click', (event) => {
        if (event.target == confirmModal) {
            hideConfirmationModal();
        }
    });

});