// Localization Logic
import locales from './locales.json';

const getLang = () => document.documentElement.lang || 'sl';

const getTranslation = (key) => {
    const lang = getLang();
    const translations = locales[lang];
    return translations?.[key] || locales['sl']?.[key] || key;
};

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

// Popup Injection Logic
const injectExitPopup = () => {
    if (document.getElementById('exit-popup')) return;

    const popupHTML = `
    <div class="exit-popup-overlay" id="exit-popup" aria-hidden="true">
        <div class="exit-popup glass-card" role="dialog" aria-labelledby="exit-popup-title">
            <button class="exit-popup-close" id="exit-popup-close" aria-label="Zapri">&times;</button>
            <div class="exit-popup-content">
                <div class="exit-popup-emoji">🎁</div>
                <h2 id="exit-popup-title" data-i18n="exit_title">Preden odideš...</h2>
                <p class="exit-popup-offer">
                    <span data-i18n="exit_offer_part1">Pridobite </span>
                    <span data-i18n="exit_offer_span">brezplačno analizo</span>
                    <span data-i18n="exit_offer_part2"> vaše trenutne spletne prisotnosti v vrednosti 97€!</span>
                </p>
                <p class="exit-popup-subtext" data-i18n="exit_subtext">Odkrijte, kaj vas stane stranke in kako to popraviti.</p>
                <form class="exit-popup-form" id="exit-popup-form">
                    <input type="email" id="exit-email" placeholder="Vaš e-naslov" required autocomplete="email" data-i18n="form_email">
                    <button type="submit" class="btn-primary" data-i18n="exit_btn">Želim brezplačno analizo →</button>
                </form>
                <p class="exit-popup-privacy" data-i18n="exit_privacy">🔒 Vaša zasebnost je varna. Brez spama.</p>
            </div>
        </div>
    </div>`;
    document.body.insertAdjacentHTML('beforeend', popupHTML);
};

// Initialize translation
document.addEventListener('DOMContentLoaded', () => {
    injectExitPopup();
    translatePage();
    initExitPopupHandlers();
});

// Header scroll effect & Floating CTA visibility
const header = document.getElementById('header');
const floatingCta = document.getElementById('floating-cta');
const contactSection = document.getElementById('kontakt');

window.addEventListener('scroll', () => {
    // Header scroll effect
    if (header && window.scrollY > 50) {
        header.classList.add('scrolled');
    } else if (header) {
        header.classList.remove('scrolled');
    }

    // Show floating CTA after scrolling past hero (300px)
    // Hide when near contact section
    if (floatingCta) {
        const contactRect = contactSection?.getBoundingClientRect();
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
// SECURITY NOTE: This webhook URL is publicly visible in client-side code.
// Consider implementing rate limiting on the server side to prevent abuse.
// For production, consider using environment variables and a backend proxy.
const contactForm = document.getElementById('contact-form');
if (contactForm) {
    contactForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const btn = contactForm.querySelector('button');
        const originalText = btn.innerText;

        // Get form data
        const formData = {
            name: contactForm.querySelector('#name')?.value,
            email: contactForm.querySelector('#email')?.value,
            message: contactForm.querySelector('#message')?.value
        };

        btn.innerText = getTranslation('form_sending');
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
                btn.innerText = getTranslation('form_success');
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
            btn.innerText = getTranslation('form_error');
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

if (mobileToggle && header) {
    mobileToggle.addEventListener('click', () => {
        header.classList.toggle('nav-active');
        const isOpen = header.classList.contains('nav-active');
        mobileToggle.setAttribute('aria-expanded', isOpen);

        // Prevent scroll when menu is open
        document.body.style.overflow = isOpen ? 'hidden' : '';
    });
}

// Mobile Menu Close Button
if (mobileClose && header && mobileToggle) {
    mobileClose.addEventListener('click', () => {
        header.classList.remove('nav-active');
        mobileToggle.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
    });
}

// Close menu when clicking links
if (navLinks && header && mobileToggle) {
    const mobileLinks = navLinks.querySelectorAll('a');
    mobileLinks.forEach(link => {
        link.addEventListener('click', () => {
            header.classList.remove('nav-active');
            mobileToggle.setAttribute('aria-expanded', 'false');
            document.body.style.overflow = '';
        });
    });
}

// Handle exit popup form submission
function initExitPopupHandlers() {
    const exitPopup = document.getElementById('exit-popup');
    const exitPopupClose = document.getElementById('exit-popup-close');
    const exitPopupForm = document.getElementById('exit-popup-form');

    if (exitPopupForm) {
        exitPopupForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const btn = exitPopupForm.querySelector('button');
            const input = exitPopupForm.querySelector('input');
            const originalText = btn?.innerText;

            const formData = {
                email: input?.value,
                source: 'exit_intent_popup',
                page: window.location.pathname
            };

            if (btn) {
                btn.innerText = getTranslation('form_sending');
                btn.disabled = true;
            }

            try {
                const response = await fetch('https://n8n-self-host-dejan.onrender.com/webhook/fc3d2754-98b3-4244-8a2b-f14bb4131e0d', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify(formData)
                });

                if (response.ok) {
                    if (btn) {
                        btn.innerText = getTranslation('form_success');
                        btn.style.background = '#00c853';
                    }

                    setTimeout(() => {
                        hideExitPopup();
                        if (btn && originalText) {
                            btn.innerText = originalText;
                            btn.style.background = '';
                            btn.disabled = false;
                        }
                        if (input) {
                            input.value = '';
                        }
                    }, 2000);
                } else {
                    throw new Error('Webhook error');
                }
            } catch (error) {
                console.error('Error:', error);
                if (btn) {
                    btn.innerText = getTranslation('form_error');
                    btn.style.background = '#f44336';
                }
                setTimeout(() => {
                    if (btn && originalText) {
                        btn.innerText = originalText;
                        btn.style.background = '';
                        btn.disabled = false;
                    }
                }, 3000);
            }
        });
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

    initExitIntentDetection();
}

let exitPopupShown = false;
const popupDismissed = sessionStorage.getItem('exitPopupDismissed');

function initExitIntentDetection() {
    // Exit intent detection (mouse leaves viewport at top)
    document.addEventListener('mouseleave', (e) => {
        if (e.clientY < 10 && !exitPopupShown && !popupDismissed) {
            showExitPopup();
        }
    });

    // Also show after 30 seconds if user hasn't interacted much
    setTimeout(() => {
        if (!exitPopupShown && !popupDismissed && window.scrollY < 500) {
            showExitPopup();
        }
    }, 30000);
}

function showExitPopup() {
    const exitPopup = document.getElementById('exit-popup');
    if (exitPopup && !exitPopupShown) {
        exitPopup.classList.add('active');
        exitPopup.setAttribute('aria-hidden', 'false');
        exitPopupShown = true;
        document.body.style.overflow = 'hidden';
    }
}

function hideExitPopup() {
    const exitPopup = document.getElementById('exit-popup');
    if (exitPopup) {
        exitPopup.classList.remove('active');
        exitPopup.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
        sessionStorage.setItem('exitPopupDismissed', 'true');
    }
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
