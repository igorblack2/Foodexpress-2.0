/* ==========================================
   FOOD EXPRESS - JAVASCRIPT
   ========================================== */

document.addEventListener('DOMContentLoaded', function () {

    // ===== LOADER =====
    const loader = document.getElementById('loader');
    window.addEventListener('load', function () {
        setTimeout(function () {
            loader.classList.add('hidden');
        }, 800);
    });

    // Fallback: esconder loader após 3s
    setTimeout(function () {
        loader.classList.add('hidden');
    }, 3000);

    // ===== NAVBAR SCROLL =====
    const header = document.getElementById('header');
    let lastScroll = 0;

    window.addEventListener('scroll', function () {
        const currentScroll = window.pageYOffset;

        if (currentScroll > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }

        lastScroll = currentScroll;
    });

    // ===== MOBILE MENU =====
    const menuToggle = document.getElementById('menuToggle');
    const navbarMenu = document.getElementById('navbarMenu');

    menuToggle.addEventListener('click', function () {
        this.classList.toggle('active');
        navbarMenu.classList.toggle('active');
    });

    // Fechar menu ao clicar em link
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(function (link) {
        link.addEventListener('click', function () {
            menuToggle.classList.remove('active');
            navbarMenu.classList.remove('active');
        });
    });

    // ===== ACTIVE NAV LINK =====
    const sections = document.querySelectorAll('section[id]');

    window.addEventListener('scroll', function () {
        let current = '';
        sections.forEach(function (section) {
            const sectionTop = section.offsetTop - 120;
            if (window.pageYOffset >= sectionTop) {
                current = section.getAttribute('id');
            }
        });

        navLinks.forEach(function (link) {
            link.classList.remove('active');
            if (link.getAttribute('data-section') === current) {
                link.classList.add('active');
            }
        });
    });

    // ===== COUNTER ANIMATION =====
    const statNumbers = document.querySelectorAll('.stat-number[data-count]');

    function animateCounters() {
        statNumbers.forEach(function (stat) {
            const target = parseInt(stat.getAttribute('data-count'));
            const duration = 2000;
            const step = target / (duration / 16);
            let current = 0;

            const timer = setInterval(function () {
                current += step;
                if (current >= target) {
                    current = target;
                    clearInterval(timer);
                }
                stat.textContent = Math.floor(current).toLocaleString('pt-BR');
            }, 16);
        });
    }

    // Observer para counter
    const heroSection = document.getElementById('home');
    const heroObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
            if (entry.isIntersecting) {
                animateCounters();
                heroObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.3 });

    heroObserver.observe(heroSection);

    // ===== MENU FILTERS =====
    const filterBtns = document.querySelectorAll('.filter-btn');
    const menuCards = document.querySelectorAll('.menu-card');

    filterBtns.forEach(function (btn) {
        btn.addEventListener('click', function () {
            // Remover active de todos
            filterBtns.forEach(function (b) { b.classList.remove('active'); });
            this.classList.add('active');

            const filter = this.getAttribute('data-filter');

            menuCards.forEach(function (card) {
                if (filter === 'todos' || card.getAttribute('data-category') === filter) {
                    card.classList.remove('hidden');
                    card.style.display = '';
                } else {
                    card.classList.add('hidden');
                    card.style.display = 'none';
                }
            });
        });
    });

    // ===== SEARCH =====
    const searchInput = document.getElementById('searchInput');

    searchInput.addEventListener('input', function () {
        const query = this.value.toLowerCase().trim();

        menuCards.forEach(function (card) {
            const name = card.getAttribute('data-name').toLowerCase();
            const category = card.getAttribute('data-category').toLowerCase();

            if (name.includes(query) || category.includes(query)) {
                card.classList.remove('hidden');
                card.style.display = '';
            } else {
                card.classList.add('hidden');
                card.style.display = 'none';
            }
        });

        // Reset filter buttons
        if (query === '') {
            filterBtns.forEach(function (b) { b.classList.remove('active'); });
            filterBtns[0].classList.add('active');
        }
    });

    // ===== FILTER BY CATEGORY (from category cards) =====
    window.filterByCategory = function (category) {
        // Ativar filtro
        filterBtns.forEach(function (btn) {
            btn.classList.remove('active');
            if (btn.getAttribute('data-filter') === category) {
                btn.classList.add('active');
            }
        });

        // Filtrar cards
        menuCards.forEach(function (card) {
            if (card.getAttribute('data-category') === category) {
                card.classList.remove('hidden');
                card.style.display = '';
            } else {
                card.classList.add('hidden');
                card.style.display = 'none';
            }
        });
    };

    // ===== CART SYSTEM =====
    let cart = [];
    const DELIVERY_FEE = 5.00;
    const FREE_DELIVERY_THRESHOLD = 50.00;

    // Cart Elements
    const cartBtn = document.getElementById('cartBtn');
    const cartSidebar = document.getElementById('cartSidebar');
    const cartOverlay = document.getElementById('cartOverlay');
    const cartClose = document.getElementById('cartClose');
    const cartItems = document.getElementById('cartItems');
    const cartEmpty = document.getElementById('cartEmpty');
    const cartFooter = document.getElementById('cartFooter');
    const cartCount = document.getElementById('cartCount');
    const cartSubtotal = document.getElementById('cartSubtotal');
    const cartDeliveryFee = document.getElementById('cartDeliveryFee');
    const cartTotal = document.getElementById('cartTotal');

    // Toggle cart
    cartBtn.addEventListener('click', function () {
        cartSidebar.classList.add('active');
        cartOverlay.classList.add('active');
        document.body.style.overflow = 'hidden';
    });

    function closeCart() {
        cartSidebar.classList.remove('active');
        cartOverlay.classList.remove('active');
        document.body.style.overflow = '';
    }

    cartClose.addEventListener('click', closeCart);
    cartOverlay.addEventListener('click', closeCart);

    // ===== QUANTITY CONTROLS =====
    window.changeQty = function (btn, change) {
        const control = btn.parentElement;
        const qtySpan = control.querySelector('.qty-value');
        let qty = parseInt(qtySpan.textContent);
        qty += change;
        if (qty < 1) qty = 1;
        if (qty > 99) qty = 99;
        qtySpan.textContent = qty;
    };

    // ===== ADD TO CART =====
    window.addToCart = function (name, price, category, btn) {
        // Pegar quantidade do controle
        const card = btn.closest('.menu-card');
        const qtyControl = card.querySelector('.quantity-control');
        const qtyValue = parseInt(qtyControl.querySelector('.qty-value').textContent);

        // Verificar se item já existe
        const existingItem = cart.find(function (item) { return item.name === name; });

        if (existingItem) {
            existingItem.qty += qtyValue;
        } else {
            // Pegar imagem do card
            const imgEl = card.querySelector('.card-image img');
            const imgSrc = imgEl ? imgEl.src : '';

            cart.push({
                name: name,
                price: price,
                category: category,
                qty: qtyValue,
                image: imgSrc
            });
        }

        // Reset quantity
        qtyControl.querySelector('.qty-value').textContent = '1';

        updateCart();
        showToast(name + ' adicionado ao carrinho!');
    };

    // ===== UPDATE CART =====
    function updateCart() {
        // Atualizar contador
        const totalItems = cart.reduce(function (sum, item) { return sum + item.qty; }, 0);
        cartCount.textContent = totalItems;

        // Atualizar items
        if (cart.length === 0) {
            cartEmpty.style.display = 'block';
            cartFooter.style.display = 'none';

            // Remover itens existentes
            const existingItems = cartItems.querySelectorAll('.cart-item');
            existingItems.forEach(function (item) { item.remove(); });
        } else {
            cartEmpty.style.display = 'none';
            cartFooter.style.display = 'block';

            // Limpar items
            const existingItems = cartItems.querySelectorAll('.cart-item');
            existingItems.forEach(function (item) { item.remove(); });

            // Renderizar items
            cart.forEach(function (item, index) {
                const itemEl = document.createElement('div');
                itemEl.className = 'cart-item';
                itemEl.innerHTML =
                    '<div class="cart-item-image">' +
                        '<img src="' + item.image + '" alt="' + item.name + '">' +
                    '</div>' +
                    '<div class="cart-item-info">' +
                        '<div class="cart-item-name">' + item.name + '</div>' +
                        '<div class="cart-item-price">R$ ' + (item.price * item.qty).toFixed(2).replace('.', ',') + '</div>' +
                    '</div>' +
                    '<div class="cart-item-qty">' +
                        '<button class="qty-btn qty-minus" onclick="updateCartQty(' + index + ', -1)">-</button>' +
                        '<span class="qty-value">' + item.qty + '</span>' +
                        '<button class="qty-btn qty-plus" onclick="updateCartQty(' + index + ', 1)">+</button>' +
                    '</div>' +
                    '<button class="cart-item-remove" onclick="removeFromCart(' + index + ')" aria-label="Remover">' +
                        '<i class="fas fa-trash-alt"></i>' +
                    '</button>';

                cartItems.insertBefore(itemEl, cartEmpty);
            });

            // Atualizar totais
            const subtotal = cart.reduce(function (sum, item) { return sum + (item.price * item.qty); }, 0);
            const deliveryFee = subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : DELIVERY_FEE;
            const total = subtotal + deliveryFee;

            cartSubtotal.textContent = 'R$ ' + subtotal.toFixed(2).replace('.', ',');
            cartDeliveryFee.textContent = deliveryFee === 0 ? 'Grátis' : 'R$ ' + deliveryFee.toFixed(2).replace('.', ',');
            cartTotal.textContent = 'R$ ' + total.toFixed(2).replace('.', ',');
        }
    }

    // ===== UPDATE CART QTY =====
    window.updateCartQty = function (index, change) {
        cart[index].qty += change;
        if (cart[index].qty <= 0) {
            cart.splice(index, 1);
        }
        updateCart();
    };

    // ===== REMOVE FROM CART =====
    window.removeFromCart = function (index) {
        const itemName = cart[index].name;
        cart.splice(index, 1);
        updateCart();
        showToast(itemName + ' removido do carrinho');
    };

    // ===== CLEAR CART =====
    window.clearCart = function () {
        if (confirm('Deseja limpar todo o carrinho?')) {
            cart = [];
            updateCart();
            showToast('Carrinho limpo!');
        }
    };

    // ===== CHECKOUT WHATSAPP =====
    window.checkoutWhatsApp = function () {
        if (cart.length === 0) {
            showToast('Adicione itens ao carrinho primeiro!');
            return;
        }

        const subtotal = cart.reduce(function (sum, item) { return sum + (item.price * item.qty); }, 0);
        const deliveryFee = subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : DELIVERY_FEE;
        const total = subtotal + deliveryFee;

        let message = '🛒 *NOVO PEDIDO - FoodExpress*\n\n';
        message += '📋 *Itens do Pedido:*\n';

        cart.forEach(function (item, i) {
            message += (i + 1) + '. ' + item.qty + 'x ' + item.name + ' - R$ ' +
                (item.price * item.qty).toFixed(2).replace('.', ',') + '\n';
        });

        message += '\n💰 *Subtotal:* R$ ' + subtotal.toFixed(2).replace('.', ',') + '\n';
        message += '🚚 *Taxa de Entrega:* ' + (deliveryFee === 0 ? 'Grátis' : 'R$ ' + deliveryFee.toFixed(2).replace('.', ',')) + '\n';
        message += '🔥 *TOTAL:* R$ ' + total.toFixed(2).replace('.', ',') + '\n';
        message += '\n📍 *Endereço de Entrega:* (informar)\n';
        message += '💳 *Forma de Pagamento:* (informar)\n';
        message += '📝 *Observações:* (informar)\n';

        const encodedMessage = encodeURIComponent(message);
        const whatsappURL = 'https://wa.me/5561994479651?text=' + encodedMessage;

        window.open(whatsappURL, '_blank');
    };

    // ===== PRODUCT MODAL =====
    const modalOverlay = document.getElementById('productModalOverlay');
    const modalClose = document.getElementById('modalClose');
    const modalImage = document.getElementById('modalImage');
    const modalCategory = document.getElementById('modalCategory');
    const modalTitle = document.getElementById('modalTitle');
    const modalRating = document.getElementById('modalRating');
    const modalDescription = document.getElementById('modalDescription');
    const modalPrice = document.getElementById('modalPrice');
    const modalQty = document.getElementById('modalQty');

    let currentModalProduct = {};

    window.openProductModal = function (name, price, category) {
        const card = document.querySelector('.menu-card[data-name="' + name + '"]');
        if (!card) return;

        const imgEl = card.querySelector('.card-image img');
        const descEl = card.querySelector('.card-description');
        const ratingEl = card.querySelector('.card-rating span');

        modalImage.src = imgEl ? imgEl.src : '';
        modalImage.alt = name;
        modalCategory.textContent = category;
        modalTitle.textContent = name;
        modalRating.textContent = ratingEl ? ratingEl.textContent : '4.5';
        modalDescription.textContent = descEl ? descEl.textContent : '';
        modalPrice.textContent = 'R$ ' + price.toFixed(2).replace('.', ',');
        modalQty.textContent = '1';

        currentModalProduct = { name: name, price: price, category: category, image: imgEl ? imgEl.src : '' };

        modalOverlay.classList.add('active');
        document.body.style.overflow = 'hidden';
    };

    modalClose.addEventListener('click', function () {
        modalOverlay.classList.remove('active');
        document.body.style.overflow = '';
    });

    modalOverlay.addEventListener('click', function (e) {
        if (e.target === modalOverlay) {
            modalOverlay.classList.remove('active');
            document.body.style.overflow = '';
        }
    });

    window.changeModalQty = function (change) {
        let qty = parseInt(modalQty.textContent);
        qty += change;
        if (qty < 1) qty = 1;
        if (qty > 99) qty = 99;
        modalQty.textContent = qty;
    };

    window.addModalToCart = function () {
        const qty = parseInt(modalQty.textContent);
        const existingItem = cart.find(function (item) { return item.name === currentModalProduct.name; });

        if (existingItem) {
            existingItem.qty += qty;
        } else {
            cart.push({
                name: currentModalProduct.name,
                price: currentModalProduct.price,
                category: currentModalProduct.category,
                qty: qty,
                image: currentModalProduct.image
            });
        }

        updateCart();
        showToast(currentModalProduct.name + ' adicionado ao carrinho!');

        modalOverlay.classList.remove('active');
        document.body.style.overflow = '';
    };

    // ===== DELIVERY CEP CHECK =====
    const deliveryForm = document.getElementById('deliveryForm');
    const cepInput = document.getElementById('cepInput');
    const cepError = document.getElementById('cepError');
    const deliveryResult = document.getElementById('deliveryResult');

    // Formatar CEP
    cepInput.addEventListener('input', function () {
        let value = this.value.replace(/\D/g, '');
        if (value.length > 5) {
            value = value.substring(0, 5) + '-' + value.substring(5, 8);
        }
        this.value = value;
    });

    deliveryForm.addEventListener('submit', function (e) {
        e.preventDefault();

        const cep = cepInput.value.replace(/\D/g, '');
        cepError.textContent = '';
        deliveryResult.style.display = 'none';

        if (cep.length !== 8) {
            cepError.textContent = 'CEP inválido. Digite 8 dígitos.';
            return;
        }

        // Simular verificação de CEP
        deliveryResult.style.display = 'block';
        deliveryResult.className = 'delivery-result';

        // Simular loading
        deliveryResult.innerHTML = '<p><i class="fas fa-spinner fa-spin"></i> Consultando...</p>';

        setTimeout(function () {
            // Simulação: CEPs que começam com 01, 02, 03, 04, 05 estão na área
            const ddd = cep.substring(0, 2);
            const isValidCEP = ['01', '02', '03', '04', '05', '06', '07', '08', '09'].includes(ddd);

            if (isValidCEP) {
                deliveryResult.classList.add('success');
                deliveryResult.innerHTML =
                    '<div class="result-icon"><i class="fas fa-check-circle" style="color: var(--color-success); font-size: 2rem;"></i></div>' +
                    '<h4 style="color: var(--color-success); margin: 10px 0;">Entrega disponível! 🎉</h4>' +
                    '<p style="color: var(--text-secondary);">Seu endereço está dentro da nossa área de cobertura.</p>' +
                    '<p style="margin-top: 8px;"><strong>Taxa de entrega:</strong> R$ ' + DELIVERY_FEE.toFixed(2).replace('.', ',') + '</p>' +
                    '<p><strong>Tempo estimado:</strong> 30-45 minutos</p>' +
                    '<p style="margin-top: 8px; font-size: 0.85rem; color: var(--text-light);">*Frete grátis para pedidos acima de R$ ' + FREE_DELIVERY_THRESHOLD.toFixed(2).replace('.', ',') + '</p>';
            } else {
                deliveryResult.classList.add('error');
                deliveryResult.innerHTML =
                    '<div class="result-icon"><i class="fas fa-times-circle" style="color: var(--color-danger); font-size: 2rem;"></i></div>' +
                    '<h4 style="color: var(--color-danger); margin: 10px 0;">Entrega indisponível 😔</h4>' +
                    '<p style="color: var(--text-secondary);">Infelizmente seu endereço está fora da nossa área de cobertura.</p>' +
                    '<p style="margin-top: 8px; font-size: 0.85rem;">Entre em contato pelo WhatsApp para verificar disponibilidade especial.</p>';
            }
        }, 1500);
    });

    // ===== CONTACT FORM =====
    const contactForm = document.getElementById('contactForm');

    contactForm.addEventListener('submit', function (e) {
        e.preventDefault();

        const name = document.getElementById('contactName').value;
        const phone = document.getElementById('contactPhone').value;
        const email = document.getElementById('contactEmail').value;
        const subject = document.getElementById('contactSubject').value;
        const message = document.getElementById('contactMessage').value;

        // Simular envio
        showToast('Mensagem enviada com sucesso! Responderemos em breve.');
        contactForm.reset();
    });

    // ===== NEWSLETTER =====
    const newsletterForm = document.getElementById('newsletterForm');

    newsletterForm.addEventListener('submit', function (e) {
        e.preventDefault();
        showToast('Inscrição realizada com sucesso! 📧');
        this.reset();
    });

    // ===== BACK TO TOP =====
    const backToTop = document.getElementById('backToTop');

    window.addEventListener('scroll', function () {
        if (window.pageYOffset > 400) {
            backToTop.classList.add('visible');
        } else {
            backToTop.classList.remove('visible');
        }
    });

    backToTop.addEventListener('click', function () {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    // ===== TOAST NOTIFICATION =====
    window.showToast = function (message) {
        const container = document.getElementById('toastContainer');

        const toast = document.createElement('div');
        toast.className = 'toast';
        toast.innerHTML =
            '<i class="fas fa-check-circle"></i>' +
            '<span class="toast-message">' + message + '</span>';

        container.appendChild(toast);

        setTimeout(function () {
            if (toast.parentNode) {
                toast.parentNode.removeChild(toast);
            }
        }, 3000);
    };

    // ===== SCROLL ANIMATIONS =====
    const fadeElements = document.querySelectorAll('.category-card, .menu-card, .testimonial-card, .detail-item, .contact-item');

    const fadeObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
                fadeObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.1 });

    fadeElements.forEach(function (el) {
        el.style.opacity = '0';
        el.style.transform = 'translateY(20px)';
        el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        fadeObserver.observe(el);
    });

    // ===== SMOOTH SCROLL FOR ANCHOR LINKS =====
    document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
        anchor.addEventListener('click', function (e) {
            const targetId = this.getAttribute('href');
            if (targetId === '#') return;

            const targetEl = document.querySelector(targetId);
            if (targetEl) {
                e.preventDefault();
                const headerHeight = document.getElementById('header').offsetHeight;
                const targetPosition = targetEl.offsetTop - headerHeight;

                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth'
                });
            }
        });
    });

    // ===== KEYBOARD ACCESSIBILITY =====
    document.addEventListener('keydown', function (e) {
        // ESC para fechar modais
        if (e.key === 'Escape') {
            closeCart();
            modalOverlay.classList.remove('active');
            document.body.style.overflow = '';
        }
    });

    console.log('🍔 FoodExpress - Delivery Online carregado com sucesso!');

});