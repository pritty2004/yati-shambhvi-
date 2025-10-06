// DOM Content Loaded
document.addEventListener('DOMContentLoaded', function() {
    initializeWebsite();
    initializeDonationModal();
});

// Donation Modal functionality
function initializeDonationModal() {
    // Fix: Exclude the submit button inside the form from opening modal
    const donateNowButtons = Array.from(document.querySelectorAll('.donate-btn, .nav-menu .donate-btn')).filter(btn => !btn.closest('form'));
    const donationModal = document.getElementById('donationModal');
    const modalClose = donationModal ? donationModal.querySelector('.modal-close') : null;
    const amountButtons = donationModal ? donationModal.querySelectorAll('.amount-btn') : [];
    const customAmountBtn = donationModal ? donationModal.querySelector('#customAmount') : null;
    const donationAmountInput = donationModal ? donationModal.querySelector('#donationAmount') : null;
    const donationForm = donationModal ? donationModal.querySelector('#donationForm') : null;
    const paymentStatus = donationModal ? donationModal.querySelector('#paymentStatus') : null;

    if (!donationModal || !donationForm) return;

    // Open modal on clicking donate buttons
    donateNowButtons.forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            donationModal.classList.add('active');
            document.body.style.overflow = 'hidden';
        });
    });

    // Debug: Log donation form submit event
    if (donationForm) {
        donationForm.addEventListener('submit', (e) => {
            console.log('Donation form submit event triggered');
        });
    }

    // Close modal
    if (modalClose) {
        modalClose.addEventListener('click', () => {
            closeDonationModal();
        });
    }
    donationModal.addEventListener('click', (e) => {
        if (e.target === donationModal) {
            closeDonationModal();
        }
    });

    function closeDonationModal() {
        donationModal.classList.remove('active');
        document.body.style.overflow = 'auto';
        paymentStatus.textContent = '';
        donationForm.reset();
    }

    // Amount buttons click handling
    amountButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            amountButtons.forEach(b => b.classList.remove('selected'));
            btn.classList.add('selected');
            if (btn === customAmountBtn) {
                donationAmountInput.value = '';
                donationAmountInput.focus();
            } else {
                donationAmountInput.value = btn.getAttribute('data-amount');
            }
        });
    });

    // Sync input with buttons
    donationAmountInput.addEventListener('input', () => {
        amountButtons.forEach(b => b.classList.remove('selected'));
        if (donationAmountInput.value === '') {
            customAmountBtn.classList.add('selected');
        }
    });

    // Razorpay integration with Paytm support
    donationForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        paymentStatus.textContent = '';

        const name = donationForm.name.value.trim();
        const email = donationForm.email.value.trim();
        const phone = donationForm.phone.value.trim();
        const amount = parseInt(donationForm.amount.value);
        const purpose = donationForm.purpose.value;
        const anonymous = donationForm.anonymous.checked;

        if (!name || !email || !amount || amount < 1) {
            paymentStatus.textContent = 'Please fill in all required fields with valid values.';
            paymentStatus.style.color = 'red';
            return;
        }

        // Razorpay options with Paytm integration
        const RAZORPAY_KEY = 'rzp_test_RIEAT7cFpTxnXS'; // Replace with your Razorpay test or live key here

        const options = {
            key: RAZORPAY_KEY, // Razorpay key from config
            amount: amount * 100, // Amount in paisa (multiply by 100)
            currency: 'INR',
            name: 'Yati Sambhavi Foundation',
            description: 'Donation for ' + (purpose || 'General Fund'),
            image: 'images/yati_logo.png', // Your logo

            prefill: {
                name: name,
                email: email,
                contact: phone
            },

            notes: {
                purpose: purpose || 'General Fund',
                anonymous: anonymous ? 'Yes' : 'No'
            },

            theme: {
                color: '#16216d' // Your brand color
            },

            // Enable Paytm and other Indian payment methods
            config: {
                display: {
                    blocks: {
                        paytm: {
                            name: 'Pay using Paytm',
                            instruments: [
                                {
                                    method: 'paytm'
                                }
                            ]
                        },
                        cards: {
                            name: 'Pay using Card',
                            instruments: [
                                {
                                    method: 'card'
                                }
                            ]
                        },
                        upi: {
                            name: 'Pay using UPI',
                            instruments: [
                                {
                                    method: 'upi'
                                }
                            ]
                        },
                        netbanking: {
                            name: 'Pay using Net Banking',
                            instruments: [
                                {
                                    method: 'netbanking'
                                }
                            ]
                        },
                        wallet: {
                            name: 'Pay using Wallet',
                            instruments: [
                                {
                                    method: 'wallet'
                                }
                            ]
                        }
                    },
                    sequence: ['block.paytm', 'block.upi', 'block.cards', 'block.netbanking', 'block.wallet'],
                    preferences: {
                        show_default_blocks: true
                    }
                }
            },

            handler: function (response) {
                // Payment successful
                paymentStatus.textContent = 'Thank you for your donation! Payment ID: ' + response.razorpay_payment_id;
                paymentStatus.style.color = 'green';

                // Here you would typically send the payment details to your server
                console.log('Payment successful:', response);

                donationForm.reset();
                setTimeout(() => {
                    closeDonationModal();
                }, 3000);
            },

            modal: {
                ondismiss: function() {
                    paymentStatus.textContent = 'Payment cancelled by user.';
                    paymentStatus.style.color = 'orange';
                }
            }
        };

        try {
            const rzp = new Razorpay(options);
            console.log('Opening Razorpay checkout');
            rzp.open();
        } catch (err) {
            paymentStatus.textContent = `Payment initialization error: ${err.message}`;
            paymentStatus.style.color = 'red';
        }
    });
}

// Initialize all website functionality
function initializeWebsite() {
    initializeNavigation();
    initializeHeroSlider();
    initializeCounters();
    initializeVideoCarousel();
    initializeCampaignCarousel();
    initializeAccreditationCarousel();
    initializeProgramCards();
    initializePopups();
    initializeForms();
    initializeSmoothScrolling();
    initializeAnimationsOnScroll();
    showNewsletterPopup();
}

// Navigation functionality
function initializeNavigation() {
    const hamburger = document.querySelector('.hamburger');
    const navMenu = document.querySelector('.nav-menu');
    
    if (hamburger && navMenu) {
        hamburger.addEventListener('click', function() {
            hamburger.classList.toggle('active');
            navMenu.classList.toggle('active');
        });
    }
    
    // Close mobile menu when clicking on links
    document.querySelectorAll('.nav-link, .dropdown-link').forEach(link => {
        link.addEventListener('click', function() {
            if (navMenu) {
                navMenu.classList.remove('active');
            }
            if (hamburger) {
                hamburger.classList.remove('active');
            }
        });
    });
    
    // Handle dropdown menus on mobile and desktop
    document.querySelectorAll('.dropdown').forEach(dropdown => {
        const link = dropdown.querySelector('.nav-link');
        const menu = dropdown.querySelector('.dropdown-menu');
        
        if (link && menu) {
            // Mobile click behavior
            link.addEventListener('click', function(e) {
                if (window.innerWidth <= 768) {
                    e.preventDefault();
                    menu.style.display = menu.style.display === 'block' ? 'none' : 'block';
                }
            });
            
            // Desktop hover behavior
            if (window.innerWidth > 768) {
                dropdown.addEventListener('mouseenter', function() {
                    menu.style.display = 'block';
                });
                
                dropdown.addEventListener('mouseleave', function() {
                    menu.style.display = 'none';
                });
            }
        }
    });
}

// Hero Slider functionality
function initializeHeroSlider() {
    const slides = document.querySelectorAll('.slide');
    if (slides.length === 0) return;
    
    let currentSlide = 0;
    
    function showSlide(index) {
        slides.forEach(slide => slide.classList.remove('active'));
        slides[index].classList.add('active');
    }
    
    function nextSlide() {
        currentSlide = (currentSlide + 1) % slides.length;
        showSlide(currentSlide);
    }
    
    // Auto-advance slides every 5 seconds
    setInterval(nextSlide, 5000);
}

// Counter animation
function initializeCounters() {
    const counters = document.querySelectorAll('.counter-number');
    const observerOptions = {
        threshold: 0.5,
        rootMargin: '0px 0px -100px 0px'
    };
    
    const counterObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                animateCounter(entry.target);
                counterObserver.unobserve(entry.target);
            }
        });
    }, observerOptions);
    
    counters.forEach(counter => {
        counterObserver.observe(counter);
    });
}

function animateCounter(counter) {
    const target = parseInt(counter.getAttribute('data-target'));
    const duration = 2000;
    const increment = target / (duration / 16);
    let current = 0;
    
    const timer = setInterval(() => {
        current += increment;
        if (current >= target) {
            counter.textContent = target.toLocaleString();
            clearInterval(timer);
        } else {
            counter.textContent = Math.floor(current).toLocaleString();
        }
    }, 16);
}

// Video carousel functionality
function initializeVideoCarousel() {
    const videoItems = document.querySelectorAll('.video-item');
    const carouselPrev = document.querySelector('.carousel-prev');
    const carouselNext = document.querySelector('.carousel-next');
    
    if (!videoItems.length) return;
    
    let currentVideo = 0;
    
    function showVideo(index) {
        videoItems.forEach(item => item.classList.remove('active'));
        if (videoItems[index]) {
            videoItems[index].classList.add('active');
        }
    }
    
    if (carouselPrev) {
        carouselPrev.addEventListener('click', () => {
            currentVideo = currentVideo > 0 ? currentVideo - 1 : videoItems.length - 1;
            showVideo(currentVideo);
        });
    }
    
    if (carouselNext) {
        carouselNext.addEventListener('click', () => {
            currentVideo = (currentVideo + 1) % videoItems.length;
            showVideo(currentVideo);
        });
    }
    
    // Video modal functionality
    const videoModal = document.getElementById('videoModal');
    const modalVideo = document.getElementById('modalVideo');
    const modalClose = document.querySelector('.modal-close');
    
    videoItems.forEach(item => {
        item.addEventListener('click', function() {
            const videoUrl = this.getAttribute('data-video');
            if (videoUrl && videoModal && modalVideo) {
                modalVideo.src = videoUrl + '?autoplay=1';
                videoModal.classList.add('active');
                document.body.style.overflow = 'hidden';
            }
        });
    });
    
    if (modalClose && videoModal && modalVideo) {
        modalClose.addEventListener('click', function() {
            videoModal.classList.remove('active');
            modalVideo.src = '';
            document.body.style.overflow = 'auto';
        });
        
        videoModal.addEventListener('click', function(e) {
            if (e.target === videoModal) {
                videoModal.classList.remove('active');
                modalVideo.src = '';
                document.body.style.overflow = 'auto';
            }
        });
    }
}

// Campaign carousel functionality
function initializeCampaignCarousel() {
    const campaignSlides = document.querySelectorAll('.campaign-slide');
    if (campaignSlides.length === 0) return;
    
    let currentCampaign = 0;
    
    function showCampaign(index) {
        campaignSlides.forEach(slide => slide.classList.remove('active'));
        campaignSlides[index].classList.add('active');
    }
    
    function nextCampaign() {
        currentCampaign = (currentCampaign + 1) % campaignSlides.length;
        showCampaign(currentCampaign);
    }
    
    // Auto-advance campaigns every 4 seconds
    setInterval(nextCampaign, 4000);
}

// Accreditation carousel functionality
function initializeAccreditationCarousel() {
    const accreditationSlides = document.querySelectorAll('.accreditation-slide');
    const indicators = document.querySelectorAll('.indicator');
    
    if (accreditationSlides.length === 0) return;
    
    let currentAccreditation = 0;
    
    function showAccreditation(index) {
        accreditationSlides.forEach(slide => slide.classList.remove('active'));
        indicators.forEach(indicator => indicator.classList.remove('active'));
        
        accreditationSlides[index].classList.add('active');
        indicators[index].classList.add('active');
    }
    
    indicators.forEach((indicator, index) => {
        indicator.addEventListener('click', () => {
            currentAccreditation = index;
            showAccreditation(currentAccreditation);
        });
    });
    
    function nextAccreditation() {
        currentAccreditation = (currentAccreditation + 1) % accreditationSlides.length;
        showAccreditation(currentAccreditation);
    }
    
    // Auto-advance accreditations every 6 seconds
    setInterval(nextAccreditation, 6000);
}

// Program card navigation
function initializeProgramCards() {
    const programCards = document.querySelectorAll('.program-card');
    
    programCards.forEach(card => {
        card.addEventListener('click', function() {
            const link = this.getAttribute('data-link');
            if (link) {
                window.location.href = link;
            }
        });
    });
}

// Popup functionality
function initializePopups() {
    // Newsletter popup
    const newsletterPopup = document.getElementById('newsletterPopup');
    const popupCloses = document.querySelectorAll('.popup-close');
    
    popupCloses.forEach(close => {
        close.addEventListener('click', function() {
            const popup = this.closest('.newsletter-popup, .govt-popup');
            if (popup) {
                popup.classList.remove('active');
                document.body.style.overflow = 'auto';
            }
        });
    });
    
    // Close popups when clicking outside
    document.querySelectorAll('.newsletter-popup, .govt-popup').forEach(popup => {
        popup.addEventListener('click', function(e) {
            if (e.target === popup) {
                popup.classList.remove('active');
                document.body.style.overflow = 'auto';
            }
        });
    });
    
    // Government initiatives popup trigger
    const govtLinks = document.querySelectorAll('a[href="#link-popup"]');
    const govtPopup = document.getElementById('govtPopup');
    
    govtLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            if (govtPopup) {
                govtPopup.classList.add('active');
                document.body.style.overflow = 'hidden';
            }
        });
    });
    
    // Privacy policy popup trigger
    const privacyLinks = document.querySelectorAll('.privacy-link');
    privacyLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            alert('Privacy Policy\n\nSmile Foundation is committed to protecting your privacy. We collect information only when necessary and use it solely for program delivery and communication. Your data is never shared with third parties without consent.');
        });
    });
}

function initializeForms() {
    // Initialize EmailJS with your public key
    emailjs.init('wds4CJwvAR92bKC-l'); // Updated with your EmailJS public key

    // Newsletter forms
    const newsletterForms = document.querySelectorAll('#newsletterForm, #popupNewsletterForm');

    newsletterForms.forEach(form => {
        form.addEventListener('submit', function(e) {
            e.preventDefault();
            handleNewsletterSubmission(this);
        });
    });

    // Contact form
    const contactForm = document.getElementById('contactForm');
    if (contactForm) {
        contactForm.addEventListener('submit', function(e) {
            e.preventDefault();
            handleContactSubmission(this);
        });
    }

    // Generate captcha for popup form
    generateCaptcha();
}

function handleNewsletterSubmission(form) {
    const formData = new FormData(form);
    const name = formData.get('name');
    const email = formData.get('email');

    // Validate captcha if present
    const captchaInput = form.querySelector('#captcha');
    if (captchaInput) {
        const userAnswer = parseInt(captchaInput.value);
        const correctAnswer = parseInt(captchaInput.dataset.sum);

        if (userAnswer !== correctAnswer) {
            showMessage(form, 'Incorrect answer. Please try again.', 'error');
            generateCaptcha();
            return;
        }
    }

    if (!name || !email) {
        showMessage(form, 'Please fill in all required fields.', 'error');
        return;
    }

    // Prepare template parameters for EmailJS
    const templateParams = {
        from_name: name,
        from_email: email,c
        to_email: 'info@yatisambhavi.org' // Replace with your email
    };

    // Send email using EmailJS
    emailjs.send('service_i9upimk', 'bbq7ka6', templateParams) // Updated with your Service ID and Template ID
        .then(function(response) {
            console.log('SUCCESS!', response.status, response.text);
            showMessage(form, 'Thank you for subscribing! You will receive updates about our work.', 'success');
            form.reset();

            // Close popup if it's the popup form
            const popup = form.closest('.newsletter-popup');
            if (popup) {
                setTimeout(() => {
                    popup.classList.remove('active');
                    document.body.style.overflow = 'auto';
                }, 2000);
            }
        }, function(error) {
            console.log('FAILED...', error);
            showMessage(form, 'Sorry, there was an error subscribing. Please try again later.', 'error');
        });
}

function handleContactSubmission(form) {
    const formData = new FormData(form);
    const requiredFields = ['firstName', 'lastName', 'email', 'subject', 'message'];

    let isValid = true;
    requiredFields.forEach(field => {
        if (!formData.get(field)) {
            isValid = false;
        }
    });

    if (!isValid) {
        showMessage(form, 'Please fill in all required fields.', 'error');
        return;
    }

    // Prepare template parameters for EmailJS
    const templateParams = {
        from_name: `${formData.get('firstName')} ${formData.get('lastName')}`,
        from_email: formData.get('email'),
        phone: formData.get('phone') || 'Not provided',
        subject: formData.get('subject'),
        message: formData.get('message'),
        to_email: 'preetisharma01719@gmail.com' // Temporary email for enquiry form
    };

    // Send email using EmailJS
    emailjs.send('service_i9upimk', 'template_tsjrbqg', templateParams) // Updated with your Service ID and Template ID
        .then(function(response) {
            console.log('SUCCESS!', response.status, response.text);
            showMessage(form, 'Thank you for your message! We will get back to you soon.', 'success');
            form.reset();
        }, function(error) {
            console.log('FAILED...', error);
            showMessage(form, 'Sorry, there was an error sending your message. Please try again later.', 'error');
        });
}

function showMessage(form, message, type) {
    // Remove any existing messages
    const existingMessage = form.querySelector('.form-message');
    if (existingMessage) {
        existingMessage.remove();
    }
    
    // Create new message
    const messageDiv = document.createElement('div');
    messageDiv.className = `form-message ${type}-message`;
    messageDiv.textContent = message;
    
    form.appendChild(messageDiv);
    
    // Remove message after 5 seconds
    setTimeout(() => {
        if (messageDiv.parentNode) {
            messageDiv.remove();
        }
    }, 5000);
}

function generateCaptcha() {
    const num1 = Math.floor(Math.random() * 10);
    const num2 = Math.floor(Math.random() * 10);
    const sum = num1 + num2;
    
    const captchaLabel = document.getElementById('captcha-label');
    const captchaInput = document.getElementById('captcha');
    
    if (captchaLabel && captchaInput) {
        captchaLabel.textContent = `What is ${num1} + ${num2}?`;
        captchaInput.dataset.sum = sum;
    }
}

// Smooth scrolling for anchor links
function initializeSmoothScrolling() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            const targetId = this.getAttribute('href').substring(1);
            const targetElement = document.getElementById(targetId);
            
            if (targetElement) {
                e.preventDefault();
                
                const headerOffset = 70;
                const elementPosition = targetElement.offsetTop;
                const offsetPosition = elementPosition - headerOffset;
                
                window.scrollTo({
                    top: offsetPosition,
                    behavior: 'smooth'
                });
            }
        });
    });
}

// Animation on scroll
function initializeAnimationsOnScroll() {
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
            }
        });
    }, observerOptions);
    
    // Observe elements for fade-in animation
    document.querySelectorAll('.program-card, .counter-item, .leader-card, .story-card, .award-item, .report-card, .blog-post').forEach(element => {
        element.classList.add('fade-in');
        observer.observe(element);
    });
}

// Newsletter popup timing
function showNewsletterPopup() {
    const popup = document.getElementById('newsletterPopup');
    if (!popup) return;
    
    // Show popup after 5 seconds of page load
    setTimeout(() => {
        // Check if user hasn't already seen it in this session
        if (!sessionStorage.getItem('newsletterPopupShown')) {
            popup.classList.add('active');
            document.body.style.overflow = 'hidden';
            sessionStorage.setItem('newsletterPopupShown', 'true');
        }
    }, 5000);
    
    // Show popup on inactivity after 15 seconds
    let inactivityTimer;
    
    function resetInactivityTimer() {
        clearTimeout(inactivityTimer);
        inactivityTimer = setTimeout(() => {
            if (!sessionStorage.getItem('newsletterPopupShown')) {
                popup.classList.add('active');
                document.body.style.overflow = 'hidden';
                sessionStorage.setItem('newsletterPopupShown', 'true');
            }
        }, 15000);
    }
    
    // Reset timer on user activity
    document.addEventListener('mousemove', resetInactivityTimer);
    document.addEventListener('keypress', resetInactivityTimer);
    document.addEventListener('scroll', resetInactivityTimer);
    
    resetInactivityTimer();
}



// Contact form with enhanced validation
function initializeContactForm() {
    const contactForm = document.getElementById('contactForm');
    if (!contactForm) return;
    
    const inputs = contactForm.querySelectorAll('input, select, textarea');
    
    inputs.forEach(input => {
        // Real-time validation
        input.addEventListener('blur', function() {
            validateField(this);
        });
        
        input.addEventListener('input', function() {
            clearFieldError(this);
        });
    });
}

function validateField(field) {
    const value = field.value.trim();
    const fieldName = field.name;
    let isValid = true;
    let errorMessage = '';
    
    // Required field validation
    if (field.hasAttribute('required') && !value) {
        isValid = false;
        errorMessage = 'This field is required.';
    }
    
    // Email validation
    if (fieldName === 'email' && value) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(value)) {
            isValid = false;
            errorMessage = 'Please enter a valid email address.';
        }
    }
    
    // Phone validation
    if (fieldName === 'phone' && value) {
        const phoneRegex = /^[\+]?[1-9][\d]{0,15}$/;
        if (!phoneRegex.test(value)) {
            isValid = false;
            errorMessage = 'Please enter a valid phone number.';
        }
    }
    
    if (!isValid) {
        showFieldError(field, errorMessage);
    } else {
        clearFieldError(field);
    }
    
    return isValid;
}

function showFieldError(field, message) {
    clearFieldError(field);
    
    const errorDiv = document.createElement('div');
    errorDiv.className = 'field-error';
    errorDiv.textContent = message;
    errorDiv.style.color = '#cd2653';
    errorDiv.style.fontSize = '0.8rem';
    errorDiv.style.marginTop = '0.25rem';
    
    field.parentNode.appendChild(errorDiv);
    field.style.borderColor = '#cd2653';
}

function clearFieldError(field) {
    const errorDiv = field.parentNode.querySelector('.field-error');
    if (errorDiv) {
        errorDiv.remove();
    }
    field.style.borderColor = '#e0e0e0';
}

// Utility functions
function debounce(func, wait, immediate) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            timeout = null;
            if (!immediate) func(...args);
        };
        const callNow = immediate && !timeout;
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
        if (callNow) func(...args);
    };
}

// Search functionality
function initializeSearch() {
    const searchToggle = document.querySelector('.search-toggle');
    const searchForm = document.querySelector('.search-form');
    
    if (searchToggle && searchForm) {
        searchToggle.addEventListener('click', function() {
            searchForm.classList.toggle('active');
            const searchInput = searchForm.querySelector('input');
            if (searchInput && searchForm.classList.contains('active')) {
                searchInput.focus();
            }
        });
    }
}

// Lazy loading for images
function initializeLazyLoading() {
    const images = document.querySelectorAll('img[data-src]');
    
    const imageObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const img = entry.target;
                img.src = img.dataset.src;
                img.classList.remove('lazy');
                imageObserver.unobserve(img);
            }
        });
    });
    
    images.forEach(img => imageObserver.observe(img));
}

// Back to top functionality
function initializeBackToTop() {
    const backToTop = document.createElement('button');
    backToTop.className = 'back-to-top';
    backToTop.innerHTML = '<i class="fas fa-chevron-up"></i>';
    backToTop.setAttribute('aria-label', 'Back to top');
    document.body.appendChild(backToTop);
    
    backToTop.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
    
    window.addEventListener('scroll', debounce(() => {
        if (window.pageYOffset > 300) {
            backToTop.classList.add('visible');
        } else {
            backToTop.classList.remove('visible');
        }
    }, 100));
}

// Initialize back to top
document.addEventListener('DOMContentLoaded', initializeBackToTop);

// Error handling for missing elements
window.addEventListener('error', function(e) {
    console.warn('Non-critical error:', e.error);
    // Continue execution for non-critical errors
});

// Handle browser resize
window.addEventListener('resize', debounce(() => {
    // Close mobile menu on resize to larger screen
    if (window.innerWidth > 768) {
        const navMenu = document.querySelector('.nav-menu');
        const hamburger = document.querySelector('.hamburger');
        
        if (navMenu) navMenu.classList.remove('active');
        if (hamburger) hamburger.classList.remove('active');
    }
}, 250));

// Accessibility improvements
document.addEventListener('keydown', function(e) {
    // Close modals with Escape key
    if (e.key === 'Escape') {
        const activeModal = document.querySelector('.video-modal.active, .newsletter-popup.active, .govt-popup.active');
        if (activeModal) {
            activeModal.classList.remove('active');
            document.body.style.overflow = 'auto';
            
            // Clear video source if it's the video modal
            const modalVideo = activeModal.querySelector('#modalVideo');
            if (modalVideo) {
                modalVideo.src = '';
            }
        }
    }
});

// Performance optimization
const performanceOptimizations = {
    prefetchLinks: function() {
        const links = document.querySelectorAll('a[href^="/"], a[href^="./"], a[href^="../"]');
        links.forEach(link => {
            link.addEventListener('mouseenter', function() {
                const href = this.href;
                if (href && !this.dataset.prefetched) {
                    const linkElement = document.createElement('link');
                    linkElement.rel = 'prefetch';
                    linkElement.href = href;
                    document.head.appendChild(linkElement);
                    this.dataset.prefetched = 'true';
                }
            }, { once: true });
        });
    },
    
    optimizeImages: function() {
        const images = document.querySelectorAll('img');
        images.forEach(img => {
            if (!img.loading) {
                img.loading = 'lazy';
            }
        });
    }
};

// Initialize performance optimizations
document.addEventListener('DOMContentLoaded', () => {
    setTimeout(() => {
        performanceOptimizations.prefetchLinks();
        performanceOptimizations.optimizeImages();
    }, 2000);
});

// Analytics and tracking (placeholder)
function trackEvent(action, category = 'General', label = '') {
    // This would integrate with your analytics platform
    console.log(`Event tracked: ${action} | ${category} | ${label}`);
}

// Track form submissions
document.addEventListener('submit', function(e) {
    const form = e.target;
    if (form.id) {
        trackEvent('Form Submit', 'Engagement', form.id);
    }
});

// Track external link clicks
document.querySelectorAll('a[href^="http"]').forEach(link => {
    link.addEventListener('click', function() {
        trackEvent('External Link Click', 'Navigation', this.href);
    });
});