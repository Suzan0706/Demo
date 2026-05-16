document.addEventListener('DOMContentLoaded', () => {
    
    // --- 1. Dashboard Analytics (Chart.js) ---
    let myChart;
    const canvasElement = document.getElementById('analyticsChart');

    function renderChart(labels, dataValues) {
        if (!canvasElement) return; 
        
        const ctx = canvasElement.getContext('2d');
        
        if (myChart) {
            myChart.destroy();
        }

        myChart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: labels,
                datasets: [{
                    label: 'IoT Node Traffic (Packets/s)',
                    data: dataValues,
                    borderColor: '#0d6efd',
                    backgroundColor: 'rgba(13, 110, 253, 0.1)',
                    fill: true,
                    tension: 0.4
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { display: true } }
            }
        });
    }

    if (canvasElement) {
        renderChart(['00:00', '04:00', '08:00', '12:00', '16:00', '20:00'], [12, 19, 3, 5, 2, 3]);
    }

    // --- 2. Professional Drag and Drop Logic ---
    const dropZone = document.getElementById('drop-zone');
    const fileInput = document.getElementById('file-input');
    const fileNameDisplay = document.getElementById('file-name');
    const uploadForm = document.getElementById('upload-form');
    const browseLink = document.getElementById('browse-link');

    if (browseLink && fileInput) {
        browseLink.onclick = (e) => {
            e.preventDefault();
            fileInput.click();
        };
    }

    if (dropZone && fileInput) {
        dropZone.addEventListener('dragover', (e) => {
            e.preventDefault();
            dropZone.classList.add('border-primary', 'bg-light');
        });

        dropZone.addEventListener('dragleave', () => {
            dropZone.classList.remove('border-primary', 'bg-light');
        });

        dropZone.addEventListener('drop', (e) => {
            e.preventDefault();
            dropZone.classList.remove('border-primary', 'bg-light');
            const files = e.dataTransfer.files;
            if (files.length > 0) {
                fileInput.files = files;
                fileNameDisplay.innerText = "Selected: " + files[0].name;
            }
        });
    }

    if (fileInput && fileNameDisplay) {
        fileInput.onchange = () => {
            if(fileInput.files[0]) fileNameDisplay.innerText = "Selected: " + fileInput.files[0].name;
        };
    }

    // --- 3. Async Form Submission ---
    if (uploadForm) {
        uploadForm.onsubmit = async (e) => {
            e.preventDefault();
            
            if (!fileInput.files[0]) {
                alert("Tafadhali chagua faili kwanza.");
                return;
            }

            const formData = new FormData();
            formData.append('title', document.getElementById('title').value);
            formData.append('category', document.getElementById('category').value);
            formData.append('file', fileInput.files[0]);

            try {
                const response = await fetch('/api/upload', { method: 'POST', body: formData });
                const result = await response.json();

                if(response.ok) {
                    alert(result.message);
                    window.location.reload(); 
                } else {
                    alert(result.error);
                }
            } catch (error) {
                console.error("Error during upload:", error);
                alert("Kuna tatizo la kiufundi limetokea.");
            }
        };
    }

    // --- 4. Settings Configuration Logic ---
    const saveConfigBtn = document.getElementById('save-config');
    if (saveConfigBtn) {
        saveConfigBtn.addEventListener('click', (e) => {
            e.preventDefault();
            
            const notifySwitch = document.getElementById('notifySwitch');
            const publicSwitch = document.getElementById('publicSwitch');
            
            const settings = {
                notifications: notifySwitch ? notifySwitch.checked : false,
                public_data: publicSwitch ? publicSwitch.checked : false
            };

            alert("Mipangilio yako imehifadhiwa kikamilifu!");
            console.log("Settings Saved:", settings);
        });
    }

    // --- 5. Discovery Catalog Search Logic (MABORESHO) ---
    const catalogSearchInput = document.getElementById('catalogSearch');
    const datasetTable = document.getElementById('datasetTable');

    if (catalogSearchInput && datasetTable) {
        catalogSearchInput.addEventListener('keyup', function() {
            const searchTerm = this.value.toLowerCase();
            const rows = datasetTable.querySelectorAll('tbody tr');

            rows.forEach(row => {
                // Tunahakikisha hatufichi mstari wa "No data available" ikiwa upo
                if (row.cells.length > 1) { 
                    const rowText = row.textContent.toLowerCase();
                    row.style.display = rowText.includes(searchTerm) ? "" : "none";
                }
            });
        });
    }

});