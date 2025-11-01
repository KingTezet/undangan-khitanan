/*
================================================================
PANDUAN KUSTOMISASI (script.js) - Versi Google Sheets
================================================================
1.  PASTE URL WEB APP ANDA:
    Ganti 'PASTE_URL_ANDA_DI_SINI' dengan URL yang Anda dapat 
    dari Google Apps Script.

2.  Nomor WhatsApp:
    Cari `const adminWhatsAppNumber = '6281234567890';`
================================================================
*/

// ! GANTI URL INI DENGAN URL WEB APP ANDA
const GOOGLE_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbyC4o6c9xFCjpu253smnLxg50kdtb95TQ-kpkFMOjG5aenabDPP4BWjfFCA0bWSDL7X/exec';


document.addEventListener('DOMContentLoaded', () => {

    // === 1. Sticky Navigation ===
    const navbar = document.getElementById('navbar');
    const hero = document.getElementById('hero');
    
    const stickyNavObserver = new IntersectionObserver(
        ([entry]) => {
            navbar.classList.toggle('sticky', !entry.isIntersecting);
        },
        { rootMargin: '0px', threshold: 0 } 
    );

    if (hero) {
        stickyNavObserver.observe(hero);
    }

    // === 2. Scroll Animations (Intersection Observer) ===
    const animatedElements = document.querySelectorAll('.animate');

    const animationObserver = new IntersectionObserver(
        (entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('is-visible');
                    observer.unobserve(entry.target);
                }
            });
        },
        { threshold: 0.1 }
    );

    animatedElements.forEach(el => {
        animationObserver.observe(el);
    });

    // === 3. Gallery Lightbox ===
    const galleryGrid = document.getElementById('gallery-grid');
    const lightbox = document.getElementById('gallery-lightbox');
    const lightboxImage = document.getElementById('lightbox-image');
    const lightboxClose = document.getElementById('lightbox-close');
    const lightboxPrev = document.getElementById('lightbox-prev');
    const lightboxNext = document.getElementById('lightbox-next');
    
    let galleryImages = [];
    let currentImageIndex = 0;

    if (galleryGrid) {
        galleryImages = Array.from(galleryGrid.querySelectorAll('.gallery-item'));
        galleryGrid.addEventListener('click', (e) => {
            if (e.target.tagName === 'IMG') {
                const index = parseInt(e.target.dataset.index, 10);
                if (!isNaN(index)) {
                    currentImageIndex = index;
                    updateLightboxImage();
                    showLightbox();
                }
            }
        });
    }

    function updateLightboxImage() {
        if (galleryImages.length > 0) {
            const imgSrc = galleryImages[currentImageIndex].src;
            const imgAlt = galleryImages[currentImageIndex].alt;
            lightboxImage.src = imgSrc;
            lightboxImage.alt = imgAlt;
        }
    }

    function showLightbox() {
        if (lightbox) {
            lightbox.setAttribute('aria-hidden', 'false');
            document.body.style.overflow = 'hidden';
            if (lightboxClose) lightboxClose.focus();
        }
    }

    function hideLightbox() {
        if (lightbox) {
            lightbox.setAttribute('aria-hidden', 'true');
            document.body.style.overflow = '';
            if (galleryImages[currentImageIndex]) {
                galleryImages[currentImageIndex].focus();
            }
        }
    }

    function showPrevImage() {
        currentImageIndex = (currentImageIndex - 1 + galleryImages.length) % galleryImages.length;
        updateLightboxImage();
    }

    function showNextImage() {
        currentImageIndex = (currentImageIndex + 1) % galleryImages.length;
        updateLightboxImage();
    }

    if (lightbox) {
        if (lightboxClose) lightboxClose.addEventListener('click', hideLightbox);
        if (lightboxPrev) lightboxPrev.addEventListener('click', showPrevImage);
        if (lightboxNext) lightboxNext.addEventListener('click', showNextImage);
        
        lightbox.addEventListener('click', (e) => {
            if (e.target === lightbox) hideLightbox();
        });
        document.addEventListener('keydown', (e) => {
            if (lightbox.getAttribute('aria-hidden') === 'false') {
                if (e.key === 'Escape') hideLightbox();
                if (e.key === 'ArrowLeft') showPrevImage();
                if (e.key === 'ArrowRight') showNextImage();
            }
        });
    }

    // === 4. RSVP Form Handling (VERSI GOOGLE SHEETS) ===
    const rsvpForm = document.getElementById('rsvp-form'); 
    const rsvpModal = document.getElementById('rsvp-modal');
    const modalClose = document.getElementById('modal-close');
    const waButton = document.getElementById('whatsapp-confirm');
    
    let formInputs = [];
    if (rsvpForm) {
        formInputs = rsvpForm.querySelectorAll('input[required], select[required]');
        
        formInputs.forEach(input => {
            input.addEventListener('blur', (e) => {
                e.target.classList.add('touched');
            });
        });

        rsvpForm.addEventListener('submit', (e) => {
            e.preventDefault();
            
            if (GOOGLE_SCRIPT_URL === 'PASTE_URL_ANDA_DI_SINI') {
                alert('Error: URL Google Script belum dimasukkan di file script.js');
                return;
            }

            let isFormValid = rsvpForm.checkValidity();
            if (!isFormValid) {
                formInputs.forEach(input => input.classList.add('touched'));
                return;
            }
            
            const submitButton = rsvpForm.querySelector('button[type="submit"]');
            submitButton.disabled = true;
            submitButton.textContent = 'Mengirim...';

            const formData = new FormData(rsvpForm);
            
            const data = {
                id: Date.now(),
                timestamp: new Date().toISOString(),
                name: formData.get('nama'),
                alamat: formData.get('alamat') || '',
                wa: formData.get('wa'),
                count: formData.get('jumlah'),
                wish: formData.get('ucapan') || "Semoga menjadi anak yang sholeh.",
            };

            // ================== BLOK FETCH DIPERBARUI ==================
            // KITA KEMBALIKAN 'mode: no-cors' UNTUK MENGHINDARI ERROR CORS
            fetch(GOOGLE_SCRIPT_URL, {
                method: 'POST',
                mode: 'no-cors', // <-- INI DIA PERBAIKANNYA
                cache: 'no-cache',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(data)
            })
            .then(response => {
                // Karena 'no-cors', kita tidak bisa baca respons.
                // Kita anggap saja sukses dan lanjut.
                showRsvpModal();
                rsvpForm.reset();
                formInputs.forEach(input => input.classList.remove('touched'));
                
                // Beri jeda 2 detik agar GSheet sempat update
                // sebelum kita tarik datanya lagi
                setTimeout(loadWishes, 2000); 
            })
            .catch(error => {
                // Error di sini biasanya fatal (misal server down)
                console.error('Fetch Error:', error);
                alert('Gagal mengirim data. Cek koneksi internet Anda.');
            })
            .finally(() => {
                submitButton.disabled = false;
                submitButton.textContent = 'Kirim Konfirmasi';
            });
            // ================== AKHIR BLOK FETCH ==================
        });
    }

    function showRsvpModal() {
        if(rsvpModal) {
            rsvpModal.setAttribute('aria-hidden', 'false');
            document.body.style.overflow = 'hidden';
            if(modalClose) modalClose.focus();
        }
    }

    function hideRsvpModal() {
        if(rsvpModal) {
            rsvpModal.setAttribute('aria-hidden', 'true');
            document.body.style.overflow = '';
        }
    }

    if (modalClose) {
        modalClose.addEventListener('click', hideRsvpModal);
        if(rsvpModal) {
            rsvpModal.addEventListener('click', (e) => {
                if (e.target === rsvpModal) hideRsvpModal();
            });
        }
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && rsvpModal && rsvpModal.getAttribute('aria-hidden') === 'false') {
                hideRsvpModal();
            }
        });
    }

    // === 5. Tombol Konfirmasi WhatsApp ===
    if (waButton) {
        const adminWhatsAppNumber = '6281234567890'; // GANTI DENGAN NOMOR ANDA

        waButton.addEventListener('click', () => {
            const nama = document.getElementById('nama').value;
            const alamat = document.getElementById('alamat').value; 
            const jumlah = document.getElementById('jumlah').value;
            
            if (!nama || !jumlah) {
                alert('Mohon isi Nama dan Jumlah Kehadiran terlebih dahulu.');
                formInputs.forEach(input => input.classList.add('touched'));
                return;
            }

            let waMessage = `Halo, saya ${nama}.%0A`;
            if (alamat) {
                 waMessage += `Domisili: ${alamat}.%0A%0A`;
            }
            waMessage += `Saya ingin mengonfirmasi kehadiran saya di acara khitanan Wendy.%0A`;
            waMessage += `Jumlah Kehadiran: ${jumlah} orang.%0A`;
            
            const waURL = `https://wa.me/${adminWhatsAppNumber}?text=${waMessage}`;
            window.open(waURL, '_blank');
        });
    }


    // === 6. Muat Ucapan (VERSI GOOGLE SHEETS) ===
    const wishesContainer = document.getElementById('wishes-container');
    const noWishesEl = document.getElementById('no-wishes');

    function loadWishes() {
        if (!wishesContainer || !noWishesEl) return;
        
        if (GOOGLE_SCRIPT_URL === 'PASTE_URL_ANDA_DI_SINI') {
            noWishesEl.textContent = 'Fitur ucapan belum diaktifkan.';
            return;
        }
        
        wishesContainer.innerHTML = '';
        noWishesEl.classList.remove('hidden');
        noWishesEl.textContent = 'Sedang memuat ucapan...'; 

        fetch(GOOGLE_SCRIPT_URL) // Memanggil doGet
            .then(res => res.json())
            .then(response => {
                
                if (response.status === 'success' && response.data && response.data.length > 0) {
                    noWishesEl.classList.add('hidden');
                    
                    const wishes = response.data;
                    wishes.sort((a, b) => b.ID - a.ID);

                    wishes.forEach(wish => {
                        const wishCard = document.createElement('div');
                        wishCard.className = 'wish-card animate fade-up';
                        
                        let timestamp = 'Baru saja';
                        try {
                           timestamp = new Date(wish.Timestamp).toLocaleString('id-ID', { day: '2-digit', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' });
                        } catch(e) {
                           timestamp = wish.Timestamp; 
                        }

                        const alamatHTML = wish.Alamat ? `<p class="wish-card-address">Alamat: ${escapeHTML(wish.Alamat)}</p>` : '';

                        wishCard.innerHTML = `
                            <h5 class="wish-card-name">${escapeHTML(wish.Nama)}</h5>
                            <p class="wish-card-meta">Hadir (${escapeHTML(wish['Jumlah Kehadiran'].toString())} orang) - ${escapeHTML(timestamp)}</p>
                            ${alamatHTML}
                            <p class="wish-card-message">"${escapeHTML(wish['Doa & Ucapan'])}"</p>
                        `;
                        
                        wishesContainer.appendChild(wishCard);
                    });
                    
                    wishesContainer.querySelectorAll('.animate').forEach(el => {
                        animationObserver.observe(el);
                        setTimeout(() => el.classList.add('is-visible'), 100);
                    });

                } else if (response.status === 'error') {
                    console.error("Error dari Google Script:", response.message);
                    noWishesEl.textContent = 'Gagal memuat ucapan: ' + response.message;
                } else {
                     noWishesEl.textContent = 'Belum ada ucapan. Jadilah yang pertama mengirim!';
                }
            })
            .catch(error => {
                console.error("Error loading wishes:", error);
                noWishesEl.textContent = 'Gagal memuat ucapan. Cek koneksi atau error CORS.';
            });
    }

    function escapeHTML(str) {
        if (typeof str !== 'string') return '';
        return str.replace(/[&<>"']/g, function(m) {
            return {
                '&': '&',
                '<': '<',
                '>': '>',
                '"': '"',
                "'": '\'' 
            }[m];
        });
    }

    loadWishes();
    
    // === 7. Kontrol Musik ===
    const musicToggle = document.getElementById('music-toggle');
    const audio = document.getElementById('background-music');

    if (musicToggle && audio) {
        audio.play().catch(e => {
            console.log("Autoplay musik diblokir oleh browser.");
        });

        function updateMusicIcon() {
            if (audio.paused) {
                musicToggle.classList.remove('playing');
                musicToggle.setAttribute('aria-label', 'Putar Musik');
            } else {
                musicToggle.classList.add('playing');
                musicToggle.setAttribute('aria-label', 'Jeda Musik');
            }
        }

        musicToggle.addEventListener('click', () => {
            if (audio.paused) {
                audio.play();
            } else {
                audio.pause();
            }
        });

        audio.onplay = updateMusicIcon;
        audio.onpause = updateMusicIcon;
        updateMusicIcon();
    }
});