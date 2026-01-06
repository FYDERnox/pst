document.addEventListener('DOMContentLoaded', () => {

    // --- FONCTIONS UTILITAIRES ---
    const STORAGE_KEY = 'passionSableOeuvres';
    // !!! IMPORTANT : Changez ce mot de passe pour quelque chose de plus sûr !!!
    const ADMIN_PASSWORD = 'PassionSable/638val'; 

    function saveOeuvres(oeuvres) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(oeuvres));
    }

    function getOeuvres() {
        const data = localStorage.getItem(STORAGE_KEY);
        return data ? JSON.parse(data) : [];
    }

    // --- GESTION DE LA GALERIE (coté visiteur) ---
    function afficherGalerie() {
        const galerieGrid = document.querySelector('.galerie-grid');
        if (!galerieGrid) return;

        const oeuvres = getOeuvres();
        galerieGrid.innerHTML = ''; 

        oeuvres.forEach(oeuvre => {
            const card = document.createElement('div');
            card.className = 'oeuvre-card';
            card.innerHTML = `
                <img src="${oeuvre.image}" alt="${oeuvre.nom}">
                <div class="oeuvre-card-content">
                    <h3>${oeuvre.nom}</h3>
                    <p>${oeuvre.taille}</p>
                </div>
            `;
            card.addEventListener('click', () => {
                window.location.href = `contact.html?oeuvre=${encodeURIComponent(oeuvre.nom)}`;
            });
            galerieGrid.appendChild(card);
        });
    }

    // --- FONCTION POUR L'APERÇU SUR L'ACCUEIL ---
    function afficherApercuGalerie() {
        const apercuGrid = document.querySelector('#aperçu-galerie .galerie-grid');
        if (!apercuGrid) return;

        const oeuvres = getOeuvres();
        apercuGrid.innerHTML = '';

        const troisPremieresOeuvres = oeuvres.slice(0, 3);

        troisPremieresOeuvres.forEach(oeuvre => {
            const card = document.createElement('div');
            card.className = 'oeuvre-card';
            card.innerHTML = `
                <img src="${oeuvre.image}" alt="${oeuvre.nom}">
                <div class="oeuvre-card-content">
                    <h3>${oeuvre.nom}</h3>
                    <p>${oeuvre.taille}</p>
                </div>
            `;
            card.addEventListener('click', () => {
                window.location.href = `contact.html?oeuvre=${encodeURIComponent(oeuvre.nom)}`;
            });
            apercuGrid.appendChild(card);
        });
    }

    // --- ESPACE ADMIN ---
    function isAdminLoggedIn() {
        return localStorage.getItem('adminLoggedIn') === 'true';
    }

    function login(event) {
        event.preventDefault();
        const passwordInput = document.getElementById('admin-password');
        if (passwordInput.value === ADMIN_PASSWORD) {
            localStorage.setItem('adminLoggedIn', 'true');
            window.location.href = 'dashboard.html';
        } else {
            alert('Mot de passe incorrect.');
        }
    }

    function logout() {
        localStorage.setItem('adminLoggedIn', 'false');
        window.location.href = 'admin.html';
    }

    function afficherDashboard() {
        const welcomeMsg = document.getElementById('welcome-message');
        if (welcomeMsg) {
            welcomeMsg.textContent = 'Bienvenue dans votre espace, Passion Sable';
        }
    }

    function afficherListeOeuvresAdmin() {
        const tableBody = document.querySelector('#table-oeuvres-admin tbody');
        if (!tableBody) return;

        const oeuvres = getOeuvres();
        tableBody.innerHTML = '';

        if (oeuvres.length === 0) {
            tableBody.innerHTML = '<tr><td colspan="5">Aucune œuvre ajoutée pour le moment.</td></tr>';
            return;
        }

        oeuvres.forEach((oeuvre, index) => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td><img src="${oeuvre.image}" alt="${oeuvre.nom}"></td>
                <td>${oeuvre.nom}</td>
                <td>${oeuvre.taille}</td>
                <td>${oeuvre.statut}</td>
                <td class="table-actions">
                    <button class="btn btn-secondary" onclick="modifierOeuvre(${index})">Modifier</button>
                    <button class="btn" onclick="supprimerOeuvre(${index})">Supprimer</button>
                </td>
            `;
            tableBody.appendChild(row);
        });
    }

    // --- FONCTION DE SAUVEGARDE (MISE À JOUR POUR L'UPLOAD D'IMAGE) ---
    function sauvegarderOeuvre(event) {
        event.preventDefault();
        const form = event.target;
        const formData = new FormData(form);
        
        const oeuvres = getOeuvres();
        let imageUrl = '';

        const imageFileInput = document.getElementById('image-oeuvre');
        const imagePreview = document.getElementById('image-preview');

        if (form.dataset.editIndex !== undefined) {
            // MODE MODIFICATION
            if (imageFileInput.files.length > 0) {
                imageUrl = imagePreview.src; // L'aperçu contient déjà la Data URL
            } else {
                imageUrl = oeuvres[form.dataset.editIndex].image;
            }
        } else {
            // MODE AJOUT
            if (imageFileInput.files.length === 0) {
                alert("Veuillez sélectionner une image.");
                return;
            }
            imageUrl = imagePreview.src;
        }

        const nouvelleOeuvre = {
            nom: formData.get('nom'),
            description: formData.get('description'),
            taille: formData.get('taille'),
            technique: formData.get('technique'),
            statut: formData.get('statut'),
            image: imageUrl // On sauvegarde la Data URL
        };

        if (form.dataset.editIndex !== undefined) {
            oeuvres[form.dataset.editIndex] = nouvelleOeuvre;
            alert('Œuvre modifiée avec succès !');
        } else {
            oeuvres.push(nouvelleOeuvre);
            alert('Œuvre ajoutée avec succès !');
        }

        saveOeuvres(oeuvres);
        window.location.href = 'dashboard.html';
    }

    function modifierOeuvre(index) {
        window.location.href = `ajouter-oeuvre.html?edit=${index}`;
    }

    function supprimerOeuvre(index) {
        if (confirm('Êtes-vous sûr de vouloir supprimer cette œuvre ?')) {
            const oeuvres = getOeuvres();
            oeuvres.splice(index, 1);
            saveOeuvres(oeuvres);
            afficherListeOeuvresAdmin();
            alert('Œuvre supprimée.');
        }
    }

    // --- GESTION DES ÉVÉNEMENTS (ROUTAGE SIMPLE) ---
    const currentPage = window.location.pathname.split('/').pop();

    if (currentPage === 'admin.html') {
        if (isAdminLoggedIn()) window.location.href = 'dashboard.html';
        const loginForm = document.getElementById('login-form');
        if (loginForm) loginForm.addEventListener('submit', login);
    }

    if (currentPage === 'dashboard.html') {
        if (!isAdminLoggedIn()) window.location.href = 'admin.html';
        afficherDashboard();
        afficherListeOeuvresAdmin();
        const logoutBtn = document.getElementById('logout-btn');
        if (logoutBtn) logoutBtn.addEventListener('click', logout);
    }
    
    if (currentPage === 'ajouter-oeuvre.html') {
        if (!isAdminLoggedIn()) window.location.href = 'admin.html';
        const form = document.getElementById('form-oeuvre');
        if (form) {
            const urlParams = new URLSearchParams(window.location.search);
            const editIndex = urlParams.get('edit');
            if (editIndex !== null) {
                const oeuvres = getOeuvres();
                const oeuvre = oeuvres[editIndex];
                document.getElementById('nom-oeuvre').value = oeuvre.nom;
                document.getElementById('description-oeuvre').value = oeuvre.description;
                document.getElementById('taille-oeuvre').value = oeuvre.taille;
                document.getElementById('technique-oeuvre').value = oeuvre.technique;
                document.getElementById('statut-oeuvre').value = oeuvre.statut;
                form.dataset.editIndex = editIndex;
                document.querySelector('h2').textContent = 'Modifier une œuvre';

                // Afficher l'image existante dans l'aperçu
                const imagePreview = document.getElementById('image-preview');
                const imagePreviewContainer = document.getElementById('image-preview-container');
                const dropZone = document.getElementById('drop-zone');
                if (imagePreview && oeuvre.image) {
                    imagePreview.src = oeuvre.image;
                    imagePreviewContainer.style.display = 'block';
                    dropZone.style.display = 'none';
                }
            }
            form.addEventListener('submit', sauvegarderOeuvre);
        }
    }

    // --- APPEL DES FONCTIONS D'AFFICHAGE ---
    if (currentPage === 'index.html' || currentPage === '') {
        afficherApercuGalerie();
    }

    if (currentPage === 'galerie.html') {
        afficherGalerie();
    }

    if (currentPage === 'contact.html') {
        const urlParams = new URLSearchParams(window.location.search);
        const oeuvreNom = urlParams.get('oeuvre');
        if (oeuvreNom) {
            const sujetField = document.getElementById('sujet');
            const messageField = document.getElementById('message');
            if (sujetField) sujetField.value = 'Intéressé(e) par une œuvre';
            if (messageField) messageField.value = `Bonjour,\n\nJe vous contacte car je suis intéressé(e) par votre œuvre : "${decodeURIComponent(oeuvreNom)}".\n\nPourriez-vous me donner plus d'informations ?\n\nMerci.`;
        }
    }

    // Rendre les fonctions accessibles globalement pour les onclick inline
    window.modifierOeuvre = modifierOeuvre;
    window.supprimerOeuvre = supprimerOeuvre;
});