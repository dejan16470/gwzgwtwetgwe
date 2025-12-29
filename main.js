// Localization Logic
import locales from './locales.json';

const getLang = () => document.documentElement.lang || 'sl';

const translatePage = () => {
    const lang = getLang();
    const translations = locales[lang];
    if (!translations) return;

    document.querySelectorAll('[data-i18n]').forEach(el => {
        const key = el.getAttribute('data-i18n');
        if (translations[key]) {
            if (el.hasAttribute('placeholder')) {
                el.placeholder = translations[key];
            } else if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') {
                el.value = translations[key];
            } else {
                el.innerHTML = translations[key];
            }
        }
    });

    // Handle language-specific links
    document.querySelectorAll('a[href]').forEach(link => {
        if (link.closest('.lang-switcher')) return; // Skip language switcher

        const href = link.getAttribute('href');
        if (href && href.startsWith('/') && !href.startsWith('/en/') && lang === 'en') {
            if (href === '/') {
                link.setAttribute('href', '/en/');
            } else if (!href.includes('.') && !href.startsWith('/img/') && !href.startsWith('#')) {
                link.setAttribute('href', '/en' + href);
            }
        }
    });
};

// Initialize translation
document.addEventListener('DOMContentLoaded', translatePage);

// Header scroll effect & Floating CTA visibility
const header = document.getElementById('header');

const floatingCta = document.getElementById('floating-cta');
const contactSection = document.getElementById('kontakt');

window.addEventListener('scroll', () => {
    // Header scroll effect
    if (window.scrollY > 50) {
        header.classList.add('scrolled');
    } else {
        header.classList.remove('scrolled');
    }

    // Show floating CTA after scrolling past hero (300px)
    // Hide when near contact section
    if (floatingCta) {
        const contactRect = contactSection ? contactSection.getBoundingClientRect() : null;
        const nearContact = contactRect && contactRect.top < window.innerHeight && contactRect.bottom > 0;

        if (window.scrollY > 300 && !nearContact) {
            floatingCta.classList.add('visible');
        } else {
            floatingCta.classList.remove('visible');
        }
    }
});

// Scroll reveal animation
const revealElements = document.querySelectorAll('.reveal');
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('active');
            revealObserver.unobserve(entry.target);
        }
    });
}, observerOptions);

revealElements.forEach(el => revealObserver.observe(el));

// Form handling with n8n webhook
const contactForm = document.getElementById('contact-form');
if (contactForm) {
    contactForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const btn = contactForm.querySelector('button');
        const originalText = btn.innerText;

        // Get form data
        const formData = {
            name: contactForm.querySelector('#name').value,
            email: contactForm.querySelector('#email').value,
            message: contactForm.querySelector('#message').value
        };

        btn.innerText = 'Pošiljanje...';
        btn.disabled = true;

        try {
            // Send to n8n webhook
            const response = await fetch('https://n8n-self-host-dejan.onrender.com/webhook/14052371-fe45-4590-b193-e374c07c849d', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(formData)
            });

            if (response.ok) {
                // Success
                btn.innerText = '✓ Sporočilo uspešno poslano!';
                btn.style.background = '#00c853';
                contactForm.reset();

                setTimeout(() => {
                    btn.innerText = originalText;
                    btn.style.background = '';
                    btn.disabled = false;
                }, 3000);
            } else {
                throw new Error('Network response was not ok');
            }
        } catch (error) {
            // Error handling
            console.error('Error:', error);
            btn.innerText = '✗ Napaka pri pošiljanju';
            btn.style.background = '#f44336';

            setTimeout(() => {
                btn.innerText = originalText;
                btn.style.background = '';
                btn.disabled = false;
            }, 3000);
        }
    });
}

// Mobile Menu Toggle (Simplified)
const mobileToggle = document.getElementById('mobile-toggle');
const mobileClose = document.getElementById('mobile-close');
const navLinks = document.querySelector('.nav-links');

if (mobileToggle) {
    mobileToggle.addEventListener('click', () => {
        header.classList.toggle('nav-active');
        const isOpen = header.classList.contains('nav-active');
        mobileToggle.setAttribute('aria-expanded', isOpen);

        // Prevent scroll when menu is open
        document.body.style.overflow = isOpen ? 'hidden' : '';
    });
}

// Mobile Menu Close Button
if (mobileClose) {
    mobileClose.addEventListener('click', () => {
        header.classList.remove('nav-active');
        mobileToggle.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
    });
}

// Close menu when clicking links
const mobileLinks = navLinks.querySelectorAll('a');
mobileLinks.forEach(link => {
    link.addEventListener('click', () => {
        header.classList.remove('nav-active');
        mobileToggle.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
    });
});

// Exit Intent Popup
const exitPopup = document.getElementById('exit-popup');
const exitPopupClose = document.getElementById('exit-popup-close');
const exitPopupForm = document.getElementById('exit-popup-form');
let exitPopupShown = false;

// Check if popup was already shown in this session
const popupDismissed = sessionStorage.getItem('exitPopupDismissed');

// Exit intent detection (mouse leaves viewport at top)
document.addEventListener('mouseleave', (e) => {
    // Only trigger when mouse leaves from the top of the page
    if (e.clientY < 10 && !exitPopupShown && !popupDismissed) {
        showExitPopup();
    }
});

// Also show after 30 seconds if user hasn't interacted much
let exitTimeout = setTimeout(() => {
    if (!exitPopupShown && !popupDismissed && window.scrollY < 500) {
        showExitPopup();
    }
}, 30000);

function showExitPopup() {
    if (exitPopup && !exitPopupShown) {
        exitPopup.classList.add('active');
        exitPopup.setAttribute('aria-hidden', 'false');
        exitPopupShown = true;
        document.body.style.overflow = 'hidden';
    }
}

function hideExitPopup() {
    if (exitPopup) {
        exitPopup.classList.remove('active');
        exitPopup.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
        sessionStorage.setItem('exitPopupDismissed', 'true');
    }
}

// Close popup handlers
if (exitPopupClose) {
    exitPopupClose.addEventListener('click', hideExitPopup);
}

// Close on overlay click (not on popup content)
if (exitPopup) {
    exitPopup.addEventListener('click', (e) => {
        if (e.target === exitPopup) {
            hideExitPopup();
        }
    });
}

// Close on Escape key
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && exitPopup?.classList.contains('active')) {
        hideExitPopup();
    }
});

// Handle exit popup form submission
if (exitPopupForm) {
    exitPopupForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const btn = exitPopupForm.querySelector('button');
        const input = exitPopupForm.querySelector('input');
        const originalText = btn.innerText;

        btn.innerText = 'Pošiljanje...';
        btn.disabled = true;

        // Simulate submission
        setTimeout(() => {
            btn.innerText = '✓ Uspešno poslano!';
            btn.style.background = '#00c853';

            setTimeout(() => {
                hideExitPopup();
                btn.innerText = originalText;
                btn.style.background = '';
                btn.disabled = false;
                input.value = '';
            }, 2000);
        }, 1000);
    });
}

// Scroll to Top Button
const scrollToTopBtn = document.getElementById('scroll-to-top');

if (scrollToTopBtn) {
    // Show/hide button based on scroll position
    window.addEventListener('scroll', () => {
        if (window.scrollY > 300) {
            scrollToTopBtn.classList.add('visible');
        } else {
            scrollToTopBtn.classList.remove('visible');
        }
    });

    // Scroll to top when clicked
    scrollToTopBtn.addEventListener('click', () => {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    });
}
