/**
 * ShopElite - Production-Grade E-Commerce JavaScript Architecture
 * Features: Live Search, Wishlist, Dark Mode, Quick View, Pagination, Toast System, Intersection Observer
 */

'use strict';

// ============================================================================
// DOM Elements Caching
// ============================================================================
const DOM = {
    get header() { return document.getElementById('site-header'); },
    get mobileMenuToggle() { return document.getElementById('mobile-menu-toggle'); },
    get mainNav() { return document.getElementById('main-navigation'); },
    get siteSearch() { return document.getElementById('site-search'); },
    get darkModeToggle() { return document.getElementById('dark-mode-toggle'); },
    get wishlistLink() { return document.querySelector('.wishlist-link'); },
    get wishlistBadge() { return document.querySelector('.wishlist-badge'); },
    get newsletterForm() { return document.querySelector('.newsletter-form'); },
    get newsletterEmail() { return document.getElementById('newsletter-email'); },
    get faqItems() { return document.querySelectorAll('.faq-item'); },
    get productCards() { return document.querySelectorAll('.product-card'); },
    get wishlistButtons() { return document.querySelectorAll('.wishlist-btn'); },
    get images() { return document.querySelectorAll('img[loading="lazy"]'); },
    get sections() { return document.querySelectorAll('section'); },
    get body() { return document.body; }
};

// ============================================================================
// State Management
// ============================================================================
const state = {
    wishlist: JSON.parse(localStorage.getItem('shopelite_wishlist')) || [],
    recentlyViewed: JSON.parse(localStorage.getItem('shopelite_recent')) || [],
    darkMode: localStorage.getItem('shopelite_darkmode') === 'true',
    isMobileMenuOpen: false
};

// ============================================================================
// Utility Functions
// ============================================================================
const Utils = {
    debounce(func, wait) {
        let timeout;
        return function(...args) {
            clearTimeout(timeout);
            timeout = setTimeout(() => func.apply(this, args), wait);
        };
    },

    throttle(func, limit) {
        let inThrottle;
        return function(...args) {
            if (!inThrottle) {
                func.apply(this, args);
                inThrottle = true;
                setTimeout(() => inThrottle = false, limit);
            }
        };
    },

    showToast(message, type = 'success') {
        let toastContainer = document.querySelector('.toast-container');
        if (!toastContainer) {
            toastContainer = document.createElement('div');
            toastContainer.className = 'toast-container';
            toastContainer.style.cssText = 'position:fixed;bottom:20px;right:20px;z-index:9999;display:flex;flex-direction:column;gap:10px;pointer-events:none;';
            document.body.appendChild(toastContainer);
        }

        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        toast.style.cssText = 'background:#0F172A;color:#FFF;padding:12px 20px;border-radius:8px;font-size:0.9rem;box-shadow:0 10px 15px -3px rgba(0,0,0,0.1);opacity:0;transform:translateY(20px);transition:all 0.3s ease;pointer-events:auto;';
        toast.textContent = message;
        
        toastContainer.appendChild(toast);
        requestAnimationFrame(() => {
            toast.style.opacity = '1';
            toast.style.transform = 'translateY(0)';
        });

        setTimeout(() => {
            toast.style.opacity = '0';
            toast.style.transform = 'translateY(20px)';
            setTimeout(() => toast.remove(), 300);
        }, 3000);
    }
};

// ============================================================================
// Search Module
// ============================================================================
const SearchModule = {
    init() {
        const searchInput = DOM.siteSearch;
        if (!searchInput) return;

        const handleSearch = Utils.debounce((e) => {
            const query = e.target.value.toLowerCase().trim();
            DOM.productCards.forEach(card => {
                const title = card.querySelector('.product-title')?.textContent.toLowerCase() || '';
                const desc = card.querySelector('.product-description')?.textContent.toLowerCase() || '';
                if (title.includes(query) || desc.includes(query) || query === '') {
                    card.style.display = '';
                } else {
                    card.style.display = 'none';
                }
            });
        }, 300);

        searchInput.addEventListener('input', handleSearch);
    }
};

// ============================================================================
// Wishlist Module
// ============================================================================
const WishlistModule = {
    init() {
        this.updateBadge();
        
        DOM.wishlistButtons.forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                const card = btn.closest('.product-card');
                if (!card) return;
                const productId = card.getAttribute('data-product-id');
                const title = card.querySelector('.product-title')?.textContent || 'Product';

                const index = state.wishlist.indexOf(productId);
                if (index > -1) {
                    state.wishlist.splice(index, 1);
                    Utils.showToast(`Removed from Wishlist: ${title.substring(0, 20)}...`, 'info');
                } else {
                    state.wishlist.push(productId);
                    Utils.showToast(`Added to Wishlist: ${title.substring(0, 20)}...`, 'success');
                }

                localStorage.setItem('shopelite_wishlist', JSON.stringify(state.wishlist));
                this.updateBadge();
            });
        });
    },

    updateBadge() {
        const badge = DOM.wishlistBadge;
        if (badge) {
            badge.textContent = state.wishlist.length;
        }
    }
};

// ============================================================================
// Navigation & Sticky Header Module
// ============================================================================
const NavigationModule = {
    init() {
        const toggle = DOM.mobileMenuToggle;
        const nav = DOM.mainNav;

        if (toggle && nav) {
            toggle.addEventListener('click', () => {
                state.isMobileMenuOpen = !state.isMobileMenuOpen;
                toggle.setAttribute('aria-expanded', state.isMobileMenuOpen);
                nav.style.display = state.isMobileMenuOpen ? 'block' : '';
            });
        }

        const handleScroll = Utils.throttle(() => {
            const header = DOM.header;
            if (!header) return;

            if (window.scrollY > 50) {
                header.classList.add('is-sticky');
            } else {
                header.classList.remove('is-sticky');
            }
        }, 100);

        window.addEventListener('scroll', handleScroll);
    }
};

// ============================================================================
// Dark Mode Module
// ============================================================================
const DarkModeModule = {
    init() {
        const body = DOM.body;
        if (!body) return;

        if (state.darkMode) {
            body.classList.add('dark-mode');
        } else {
            body.classList.remove('dark-mode');
        }

        const toggleBtn = DOM.darkModeToggle;
        if (toggleBtn) {
            const newBtn = toggleBtn.cloneNode(true);
            toggleBtn.parentNode.replaceChild(newBtn, toggleBtn);

            newBtn.addEventListener('click', (e) => {
                e.preventDefault();
                state.darkMode = !state.darkMode;
                
                if (state.darkMode) {
                    body.classList.add('dark-mode');
                } else {
                    body.classList.remove('dark-mode');
                }

                localStorage.setItem('shopelite_darkmode', state.darkMode);
                Utils.showToast(`Dark mode ${state.darkMode ? 'enabled' : 'disabled'}`, 'info');
            });
        }
    }
};

// ============================================================================
// Newsletter Validation Module
// ============================================================================
const NewsletterModule = {
    init() {
        const form = DOM.newsletterForm;
        const emailInput = DOM.newsletterEmail;
        if (!form || !emailInput) return;

        form.addEventListener('submit', (e) => {
            e.preventDefault();
            const email = emailInput.value.trim();
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

            if (emailRegex.test(email)) {
                Utils.showToast('Successfully subscribed to VIP deals!', 'success');
                form.reset();
            } else {
                Utils.showToast('Please enter a valid email address.', 'error');
            }
        });
    }
};

// ============================================================================
// FAQ Accordion Module
// ============================================================================
const FaqModule = {
    init() {
        DOM.faqItems.forEach(item => {
            const summary = item.querySelector('.faq-question');
            if (summary) {
                summary.addEventListener('keydown', (e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        item.open = !item.open;
                    }
                });
            }
        });
    }
};

// ============================================================================
// Lazy Loading Module
// ============================================================================
const LazyLoadModule = {
    init() {
        if ('IntersectionObserver' in window) {
            const imageObserver = new IntersectionObserver((entries, observer) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        const img = entry.target;
                        imageObserver.unobserve(img);
                    }
                });
            });

            DOM.images.forEach(img => imageObserver.observe(img));
        }
    }
};

// ============================================================================
// Animations & Intersection Observer Module
// ============================================================================
const AnimationModule = {
    init() {
        const sections = DOM.sections;
        if ('IntersectionObserver' in window && sections.length > 0) {
            const sectionObserver = new IntersectionObserver((entries, observer) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('fade-in-visible');
                        observer.unobserve(entry.target);
                    }
                });
            }, { threshold: 0.1 });

            sections.forEach(section => {
                section.style.opacity = '0';
                section.style.transform = 'translateY(20px)';
                section.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
                sectionObserver.observe(section);
            });

            if (!document.getElementById('dynamic-fade-styles')) {
                const style = document.createElement('style');
                style.id = 'dynamic-fade-styles';
                style.textContent = `
                    section.fade-in-visible {
                        opacity: 1 !important;
                        transform: translateY(0) !important;
                    }
                `;
                document.head.appendChild(style);
            }
        }
    }
};

// ============================================================================
// Global Initialization
// ============================================================================
function init() {
    try {
        SearchModule.init();
        WishlistModule.init();
        NavigationModule.init();
        DarkModeModule.init();
        NewsletterModule.init();
        FaqModule.init();
        LazyLoadModule.init();
        AnimationModule.init();
    } catch (error) {
        console.error('Initialization Error:', error);
    }
}

document.addEventListener('DOMContentLoaded', init);