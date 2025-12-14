// Carrusel para 15 imágenes
const carouselTrack = document.getElementById('carouselTrack');
const carouselDots = document.getElementById('carouselDots');
const prevBtn = document.getElementById('prevBtn');
const nextBtn = document.getElementById('nextBtn');
const audioPlayer = document.getElementById('audioPlayer');
const currentImageSpan = document.getElementById('currentImage');
const totalImagesSpan = document.getElementById('totalImages');

// Array de 15 imágenes - CAMBIA ESTOS NOMBRES POR TUS 15 FOTOS
const images = [
    '1.jpg', '2.jpg', '3.jpg', '4.jpg', '5.jpg',
    '6.jpg', '7.jpg', '8.jpg', '9.jpg', '10.jpg',
    '11.jpg', '12.jpg', '13.jpg', '14.jpg', '15.jpeg'
];

let currentIndex = 0;
const totalImages = images.length;

// Mostrar total de imágenes
totalImagesSpan.textContent = totalImages;

// Crear carrusel
function createCarousel() {
    // Limpiar carrusel
    carouselTrack.innerHTML = '';
    carouselDots.innerHTML = '';
    
    // Crear slides
    images.forEach((image, index) => {
        // Slide
        const slide = document.createElement('div');
        slide.className = 'carousel-slide';
        
        // Imagen
        const img = document.createElement('img');
        img.src = image;
        img.alt = `Nuestro momento ${index + 1}`;
        img.loading = 'lazy';
        
        // Manejo de error
        img.onerror = function() {
            this.src = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300"><rect width="300" height="300" fill="%23f5e1e1"/><text x="50%" y="50%" font-family="Arial" font-size="24" fill="%238b5a5a" text-anchor="middle" dy=".3em">Foto ' + (index + 1) + '</text></svg>';
        };
        
        slide.appendChild(img);
        carouselTrack.appendChild(slide);
        
        // Puntos indicadores
        const dot = document.createElement('button');
        dot.className = 'carousel-dot';
        dot.setAttribute('aria-label', `Ver foto ${index + 1}`);
        dot.setAttribute('title', `Foto ${index + 1}`);
        if (index === 0) dot.classList.add('active');
        dot.addEventListener('click', () => goToSlide(index));
        carouselDots.appendChild(dot);
    });
    
    updateCarousel();
}

// Actualizar carrusel
function updateCarousel() {
    // Mover track
    carouselTrack.style.transform = `translateX(-${currentIndex * 100}%)`;
    
    // Actualizar puntos
    document.querySelectorAll('.carousel-dot').forEach((dot, index) => {
        dot.classList.toggle('active', index === currentIndex);
    });
    
    // Actualizar contador
    currentImageSpan.textContent = currentIndex + 1;
    
    // Centrar punto activo si es posible
    centerActiveDot();
}

// Centrar punto activo en la vista
function centerActiveDot() {
    const dotsContainer = document.querySelector('.carousel-dots-container');
    const activeDot = document.querySelector('.carousel-dot.active');
    
    if (activeDot && dotsContainer) {
        const containerWidth = dotsContainer.clientWidth;
        const dotLeft = activeDot.offsetLeft;
        const dotWidth = activeDot.offsetWidth;
        
        // Calcular scroll para centrar
        const scrollTo = dotLeft - (containerWidth / 2) + (dotWidth / 2);
        dotsContainer.scrollTo({
            left: scrollTo,
            behavior: 'smooth'
        });
    }
}

// Ir a slide específico
function goToSlide(index) {
    currentIndex = index;
    updateCarousel();
    stopAutoRotation();
    setTimeout(startAutoRotation, 5000);
}

// Slide siguiente
function nextSlide() {
    currentIndex = (currentIndex + 1) % totalImages;
    updateCarousel();
}

// Slide anterior
function prevSlide() {
    currentIndex = (currentIndex - 1 + totalImages) % totalImages;
    updateCarousel();
}

// Auto-rotación del carrusel
let carouselInterval;

function startAutoRotation() {
    stopAutoRotation();
    carouselInterval = setInterval(nextSlide, 3000); // 3 segundos entre fotos
}

function stopAutoRotation() {
    if (carouselInterval) {
        clearInterval(carouselInterval);
    }
}

// Inicializar audio
function initAudio() {
    // Configurar audio para loop
    audioPlayer.loop = true;
    
    // Intentar reproducir automáticamente
    const playPromise = audioPlayer.play();
    
    if (playPromise !== undefined) {
        playPromise.catch(error => {
            console.log("Música lista. Se reproducirá al tocar la pantalla.");
            // Añadir evento para iniciar al tocar cualquier parte
            document.addEventListener('click', function startAudioOnClick() {
                audioPlayer.play();
                document.removeEventListener('click', startAudioOnClick);
            }, { once: true });
        });
    }
}

// Event listeners para botones
prevBtn.addEventListener('click', () => {
    prevSlide();
    stopAutoRotation();
    setTimeout(startAutoRotation, 5000);
});

nextBtn.addEventListener('click', () => {
    nextSlide();
    stopAutoRotation();
    setTimeout(startAutoRotation, 5000);
});

// Navegación táctil mejorada
let touchStartX = 0;
let touchEndX = 0;
let isDragging = false;

carouselTrack.addEventListener('touchstart', (e) => {
    touchStartX = e.touches[0].clientX;
    isDragging = true;
    stopAutoRotation();
});

carouselTrack.addEventListener('touchmove', (e) => {
    if (!isDragging) return;
    touchEndX = e.touches[0].clientX;
    
    // Prevenir scroll vertical
    if (Math.abs(touchStartX - touchEndX) > 10) {
        e.preventDefault();
    }
});

carouselTrack.addEventListener('touchend', () => {
    if (!isDragging) return;
    
    const swipeThreshold = 50;
    const diff = touchStartX - touchEndX;
    
    if (Math.abs(diff) > swipeThreshold) {
        if (diff > 0) {
            nextSlide(); // Deslizó hacia izquierda
        } else {
            prevSlide(); // Deslizó hacia derecha
        }
    }
    
    isDragging = false;
    setTimeout(startAutoRotation, 3000);
});

// Navegación con teclado (opcional para algunos dispositivos)
document.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') {
        prevSlide();
        stopAutoRotation();
        setTimeout(startAutoRotation, 5000);
    } else if (e.key === 'ArrowRight') {
        nextSlide();
        stopAutoRotation();
        setTimeout(startAutoRotation, 5000);
    }
});

// Inicializar cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', function() {
    createCarousel();
    startAutoRotation();
    initAudio();
    
    // Ajustar para diferentes tamaños de pantalla
    window.addEventListener('resize', centerActiveDot);
    
    // Añadir indicador de carga
    const loadingIndicator = document.createElement('div');
    loadingIndicator.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: linear-gradient(135deg, #fdf6f0, #fff9f5);
        display: flex;
        justify-content: center;
        align-items: center;
        z-index: 1000;
        transition: opacity 0.5s ease;
    `;
    loadingIndicator.innerHTML = `
        <div style="text-align: center;">
            <i class="fas fa-heart" style="color: #e8b4b4; font-size: 2rem; animation: pulse 1.5s infinite;"></i>
            <p style="margin-top: 20px; color: #8b5a5a; font-family: 'Dancing Script', cursive; font-size: 1.5rem;">
                Cargando nuestro detalle especial...
            </p>
        </div>
    `;
    
    document.body.appendChild(loadingIndicator);
    
    // Ocultar indicador de carga después de cargar todo
    setTimeout(() => {
        loadingIndicator.style.opacity = '0';
        setTimeout(() => {
            document.body.removeChild(loadingIndicator);
        }, 500);
    }, 1500);
});

// Asegurar que el audio se detenga al salir
window.addEventListener('beforeunload', function() {
    audioPlayer.pause();
    audioPlayer.currentTime = 0;
});