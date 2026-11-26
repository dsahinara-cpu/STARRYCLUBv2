/**
 * STARRY CLUB ✦ JAVASCRIPT FULL STACK ENGINE
 * Eslogan: "Donde las estrellas encuentran su lugar"
 * Manejo de Membresía Starry Pass, Pasarela de Pago (Mercado Pago / Tarjeta),
 * Sincronización de Precios en Vivo, Calculadora Contable y Empleo
 * Persistencia Total con LocalStorage
 */

document.addEventListener('DOMContentLoaded', () => {

  // ==========================================================================
  // 0. CONFIGURACIÓN & CLAVE DE ACCESO ADMINISTRATIVO
  // ==========================================================================
  const ADMIN_PASSWORD_SECURE = "StarryAdmin2026!";
  let isAdminAuthenticated = false;

  console.log("✦ Starry Club Engine cargado.");
  console.log("✦ Eslogan Oficial: 'Donde las estrellas encuentran su lugar'");
  console.log("✦ Clave de Administrador:", ADMIN_PASSWORD_SECURE);

  // ==========================================================================
  // 1. UTILIDAD DE NOTIFICACIÓN FLOTANTE (TOAST)
  // ==========================================================================
  const floatingToast = document.getElementById('floatingToast');
  const toastAlertHeading = document.getElementById('toastAlertHeading');
  const toastAlertBody = document.getElementById('toastAlertBody');
  let toastTimer = null;

  function showToast(title, message, duration = 4000) {
    if (!floatingToast) return;
    if (toastTimer) clearTimeout(toastTimer);

    toastAlertHeading.textContent = title;
    toastAlertBody.textContent = message;

    floatingToast.classList.add('show');
    toastTimer = setTimeout(() => {
      floatingToast.classList.remove('show');
    }, duration);
  }

  // ==========================================================================
  // 2. SINCRONIZACIÓN EN VIVO DEL PRECIO DE MEMBRESÍA (LOCALSTORAGE)
  // ==========================================================================
  const DEFAULT_MEMBERSHIP_PRICE = 14950.00;

  function formatCurrency(amount) {
    return new Intl.NumberFormat('es-AR', {
      style: 'currency',
      currency: 'ARS',
      minimumFractionDigits: 2
    }).format(amount);
  }

  function getStoredMembershipPrice() {
    const saved = localStorage.getItem('starry_membership_price');
    if (saved) {
      const val = parseFloat(saved);
      if (!isNaN(val) && val > 0) return val;
    }
    return DEFAULT_MEMBERSHIP_PRICE;
  }

  /**
   * Actualiza el precio público en todos los componentes:
   * - Card de precio en Starry Pass
   * - Credencial digital en vivo
   * - Bloque de Mercado Pago
   * - Bloque de Tarjeta
   * - Botón de Pagar y Enviar
   */
  function updatePublicMembershipPrice(price) {
    const formatted = formatCurrency(price);
    const shortFormatted = Math.round(price).toLocaleString('es-AR');

    // Elementos en la interfaz pública
    const priceDisplay = document.getElementById('publicMembershipPriceDisplay');
    const credPriceBadge = document.getElementById('credPriceBadge');
    const mpAmountDisplay = document.getElementById('mpAmountDisplay');
    const cardAmountDisplay = document.getElementById('cardAmountDisplay');
    const submitButtonText = document.getElementById('submitButtonText');

    if (priceDisplay) {
      // Remover símbolo de moneda si está formateado aparte
      priceDisplay.textContent = price.toLocaleString('es-AR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    }
    if (credPriceBadge) credPriceBadge.textContent = `$${shortFormatted}`;
    if (mpAmountDisplay) mpAmountDisplay.textContent = `${formatted} ARS`;
    if (cardAmountDisplay) cardAmountDisplay.textContent = `${formatted} ARS`;
    if (submitButtonText) submitButtonText.textContent = `Pagar ${formatted} y Enviar mi Starry Pass ✦`;

    // Persistir en LocalStorage
    localStorage.setItem('starry_membership_price', price.toString());
  }

  // Inicializar precio actual
  let currentActivePrice = getStoredMembershipPrice();
  updatePublicMembershipPrice(currentActivePrice);

  // ==========================================================================
  // 3. NAVEGACIÓN MÓVIL & SCROLL SUAVE
  // ==========================================================================
  const menuToggleBtn = document.getElementById('menuToggleBtn');
  const navLinksMenu = document.getElementById('navLinksMenu');
  const navPillLinks = document.querySelectorAll('.nav-pill-link');

  if (menuToggleBtn && navLinksMenu) {
    menuToggleBtn.addEventListener('click', () => {
      const isOpen = navLinksMenu.classList.toggle('open');
      menuToggleBtn.setAttribute('aria-expanded', isOpen);
    });

    navPillLinks.forEach(link => {
      link.addEventListener('click', () => {
        navLinksMenu.classList.remove('open');
        menuToggleBtn.setAttribute('aria-expanded', 'false');
      });
    });

    document.addEventListener('click', (e) => {
      if (!navLinksMenu.contains(e.target) && !menuToggleBtn.contains(e.target) && navLinksMenu.classList.contains('open')) {
        navLinksMenu.classList.remove('open');
        menuToggleBtn.setAttribute('aria-expanded', 'false');
      }
    });
  }

  // ==========================================================================
  // 4. HORARIOS, TALLERES & DETECCIÓN DE DÍA ACTUAL
  // ==========================================================================
  const dayKeyMap = ['domingo', 'lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado'];
  const dayLabelMap = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];

  const now = new Date();
  const currentDayNum = now.getDay();
  const currentDayKey = dayKeyMap[currentDayNum];
  const currentDayLabel = dayLabelMap[currentDayNum];

  const liveDayText = document.getElementById('liveDayText');
  const btnScrollToToday = document.getElementById('btnScrollToToday');
  const filterTabPills = document.querySelectorAll('.filter-tab-pill');
  const dayScheduleCards = document.querySelectorAll('.day-schedule-card');

  if (liveDayText) {
    if (currentDayNum === 0) {
      liveDayText.textContent = `Hoy es Domingo ✦ Cerrado por Mantenimiento y Descanso`;
    } else {
      liveDayText.textContent = `Hoy es ${currentDayLabel} ✦ Talleres & Bebidas Sencillas Activas`;
    }
  }

  dayScheduleCards.forEach(card => {
    const cardDay = card.getAttribute('data-day-name');
    if (cardDay === currentDayKey) {
      card.classList.add('is-today-active');
    }
  });

  filterTabPills.forEach(pill => {
    if (pill.getAttribute('data-day') === currentDayKey) {
      pill.classList.add('today-bullet');
    }
  });

  function filterScheduleCards(selectedDay) {
    filterTabPills.forEach(btn => {
      if (btn.getAttribute('data-day') === selectedDay) {
        btn.classList.add('active');
        btn.setAttribute('aria-selected', 'true');
      } else {
        btn.classList.remove('active');
        btn.setAttribute('aria-selected', 'false');
      }
    });

    dayScheduleCards.forEach(card => {
      const cardDay = card.getAttribute('data-day-name');
      if (selectedDay === 'all' || cardDay === selectedDay) {
        card.style.display = 'flex';
        card.style.opacity = '0';
        card.style.transform = 'translateY(10px)';
        requestAnimationFrame(() => {
          card.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
          card.style.opacity = '1';
          card.style.transform = 'translateY(0)';
        });
      } else {
        card.style.display = 'none';
      }
    });
  }

  filterTabPills.forEach(pill => {
    pill.addEventListener('click', () => {
      const day = pill.getAttribute('data-day');
      filterScheduleCards(day);
    });
  });

  if (btnScrollToToday) {
    btnScrollToToday.addEventListener('click', () => {
      filterScheduleCards(currentDayKey);
      const target = document.querySelector(`.day-schedule-card[data-day-name="${currentDayKey}"]`);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    });
  }

  document.addEventListener('click', (e) => {
    const rsvpBtn = e.target.closest('.btn-rsvp-action');
    if (rsvpBtn) {
      const act = rsvpBtn.getAttribute('data-activity') || 'Actividad Starry Club';
      showToast(
        '✦ ¡Lugar Guardado!',
        `Te esperamos en: ${act}. Recordá que incluye agua saborizada, jugo o café de máquina.`
      );
    }
  });

  // ==========================================================================
  // 5. SELECTOR DE PAGO (MERCADO PAGO VS TARJETA)
  // ==========================================================================
  const labelPayMP = document.getElementById('labelPayMP');
  const labelPayCard = document.getElementById('labelPayCard');
  const panelMercadoPago = document.getElementById('panelMercadoPago');
  const panelTarjeta = document.getElementById('panelTarjeta');
  const cardNumberInput = document.getElementById('cardNumber');
  const cardExpiryInput = document.getElementById('cardExpiry');
  const cardCvvInput = document.getElementById('cardCvv');
  const cardHolderNameInput = document.getElementById('cardHolderName');

  let selectedPaymentMethod = 'mercadopago';
  const WHATSAPP_PHONE = "5493757451302";

  function switchPaymentMethod(method) {
    selectedPaymentMethod = method;
    if (method === 'mercadopago') {
      labelPayMP.classList.add('active');
      labelPayCard.classList.remove('active');
      panelMercadoPago.classList.add('active');
      panelTarjeta.classList.remove('active');
      document.querySelector('input[name="paymentOption"][value="mercadopago"]').checked = true;
    } else {
      labelPayCard.classList.add('active');
      labelPayMP.classList.remove('active');
      panelTarjeta.classList.add('active');
      panelMercadoPago.classList.remove('active');
      document.querySelector('input[name="paymentOption"][value="tarjeta"]').checked = true;
    }
    updateWhatsAppLinks();
  }

  if (labelPayMP) {
    labelPayMP.addEventListener('click', () => switchPaymentMethod('mercadopago'));
  }
  if (labelPayCard) {
    labelPayCard.addEventListener('click', () => switchPaymentMethod('tarjeta'));
  }

  // ==========================================================================
  // 5.1 SIMULADOR & FLUJO INTERACTIVO DE MERCADO PAGO (+5493757451302)
  // ==========================================================================
  const btnSimulateMPPayment = document.getElementById('btnSimulateMPPayment');
  const mpStatusDot = document.getElementById('mpStatusDot');
  const mpStatusText = document.getElementById('mpStatusText');
  const mpBtnActionText = document.getElementById('mpBtnActionText');
  const btnSendMPProofWhatsApp = document.getElementById('btnSendMPProofWhatsApp');
  let isMPPaymentSimulatedApproved = false;
  let mpOperationCode = null;

  if (btnSimulateMPPayment) {
    btnSimulateMPPayment.addEventListener('click', () => {
      if (mpBtnActionText) mpBtnActionText.textContent = 'Procesando en Mercado Pago...';
      if (mpStatusText) mpStatusText.textContent = 'Conectando con la pasarela de Mercado Pago...';
      if (mpStatusDot) {
        mpStatusDot.className = 'mp-status-indicator pulse-blue';
      }

      setTimeout(() => {
        isMPPaymentSimulatedApproved = true;
        const opDigits = Math.floor(100000 + Math.random() * 900000);
        mpOperationCode = `#MP-OP-${opDigits}`;

        if (mpStatusDot) {
          mpStatusDot.className = 'mp-status-indicator';
          mpStatusDot.style.backgroundColor = 'var(--green-emerald)';
        }
        if (mpStatusText) {
          mpStatusText.innerHTML = `<strong style="color:var(--green-emerald)">✓ Pago Acreditado en Mercado Pago</strong> (Operación: ${mpOperationCode})`;
        }
        if (mpBtnActionText) {
          mpBtnActionText.textContent = `✓ Pago Acreditado (${mpOperationCode})`;
        }

        updateWhatsAppLinks();

        showToast(
          '✦ Mercado Pago Aprobado',
          `Operación ${mpOperationCode} acreditada. Podés notificar por WhatsApp al +5493757451302 o enviar tu pase.`
        );
      }, 600);
    });
  }

  // Formateo automático de Tarjeta (Espacios cada 4 dígitos: XXXX XXXX XXXX XXXX)
  if (cardNumberInput) {
    cardNumberInput.addEventListener('input', (e) => {
      let val = e.target.value.replace(/\D/g, '');
      val = val.substring(0, 16);
      const parts = [];
      for (let i = 0; i < val.length; i += 4) {
        parts.push(val.substring(i, i + 4));
      }
      e.target.value = parts.join(' ');
    });
  }

  // Formateo automático de Vencimiento (MM/AA)
  if (cardExpiryInput) {
    cardExpiryInput.addEventListener('input', (e) => {
      let val = e.target.value.replace(/\D/g, '');
      val = val.substring(0, 4);
      if (val.length >= 2) {
        e.target.value = val.substring(0, 2) + '/' + val.substring(2);
      } else {
        e.target.value = val;
      }
    });
  }

  // Formateo de CVV (solo números hasta 4 dígitos)
  if (cardCvvInput) {
    cardCvvInput.addEventListener('input', (e) => {
      e.target.value = e.target.value.replace(/\D/g, '').substring(0, 4);
    });
  }

  // ==========================================================================
  // 6. GENERADOR "STARRY PASS" & SELECTOR DE COLOR POR TALLER
  // Amarillo = Arte / Verde = Música / Rojo = Teatro
  // ==========================================================================
  const passUserName = document.getElementById('passUserName');
  const passSocioCode = document.getElementById('passSocioCode');
  const passPhotoInput = document.getElementById('passPhotoInput');
  const passUserEmail = document.getElementById('passUserEmail');
  const btnRefreshSocioCode = document.getElementById('btnRefreshSocioCode');
  const uploadFilenameDisplay = document.getElementById('uploadFilenameDisplay');
  const photoValidationNotice = document.getElementById('photoValidationNotice');
  const starryPassForm = document.getElementById('starryPassForm');

  // Elementos del Selector de Taller y Color
  const workshopRadioOptions = document.querySelectorAll('input[name="passWorkshopColor"]');
  const choiceArt = document.getElementById('choiceArt');
  const choiceMusic = document.getElementById('choiceMusic');
  const choiceTheater = document.getElementById('choiceTheater');

  // Elementos de la Credencial en Vivo
  const aestheticCredentialCard = document.getElementById('aestheticCredentialCard');
  const credWorkshopBanner = document.getElementById('credWorkshopBanner');
  const credWorkshopIcon = document.getElementById('credWorkshopIcon');
  const credWorkshopName = document.getElementById('credWorkshopName');
  const credWorkshopCondition = document.getElementById('credWorkshopCondition');
  const credHoloChip = document.getElementById('credHoloChip');
  const credUserName = document.getElementById('credUserName');
  const credSocioId = document.getElementById('credSocioId');
  const credAvatarImg = document.getElementById('credAvatarImg');
  const credStatusBadge = document.getElementById('credStatusBadge');
  const passSentAlert = document.getElementById('passSentAlert');
  const receiptSocioId = document.getElementById('receiptSocioId');
  const receiptWorkshop = document.getElementById('receiptWorkshop');
  const receiptMethod = document.getElementById('receiptMethod');
  const receiptAmount = document.getElementById('receiptAmount');
  const btnWhatsAppDirectSend = document.getElementById('btnWhatsAppDirectSend');

  let selectedWorkshopKey = 'arte';
  const WORKSHOP_CONFIG = {
    arte: {
      name: 'Artes Plásticas',
      color: 'Amarillo',
      themeClass: 'cred-theme-yellow',
      icon: '🎨',
      bannerTitle: 'TALLER DE ARTE // AMARILLO',
      condition: 'Materiales 100% Incluidos',
      chip: '✦ ARTE 2026'
    },
    musica: {
      name: 'Música & Ensayos',
      color: 'Verde',
      themeClass: 'cred-theme-green',
      icon: '🎸',
      bannerTitle: 'TALLER DE MÚSICA // VERDE',
      condition: 'Traer Instrumento Propio',
      chip: '✦ MÚSICA 2026'
    },
    teatro: {
      name: 'Teatro',
      color: 'Rojo',
      themeClass: 'cred-theme-red',
      icon: '🎭',
      bannerTitle: 'TALLER DE TEATRO // ROJO',
      condition: 'Expresión Corporal & Actuación',
      chip: '✦ TEATRO 2026'
    }
  };

  function applyWorkshopSelection(key) {
    selectedWorkshopKey = key;
    const config = WORKSHOP_CONFIG[key] || WORKSHOP_CONFIG.arte;

    // Actualizar radio buttons visuales
    [choiceArt, choiceMusic, choiceTheater].forEach(el => {
      if (el) el.classList.remove('active');
    });
    if (key === 'arte' && choiceArt) choiceArt.classList.add('active');
    if (key === 'musica' && choiceMusic) choiceMusic.classList.add('active');
    if (key === 'teatro' && choiceTheater) choiceTheater.classList.add('active');

    // Cambiar dinámicamente estilo y color de la credencial
    if (aestheticCredentialCard) {
      aestheticCredentialCard.classList.remove('cred-theme-yellow', 'cred-theme-green', 'cred-theme-red');
      aestheticCredentialCard.classList.add(config.themeClass);
    }

    if (credWorkshopIcon) credWorkshopIcon.textContent = config.icon;
    if (credWorkshopName) credWorkshopName.textContent = config.bannerTitle;
    if (credWorkshopCondition) credWorkshopCondition.textContent = config.condition;
    if (credHoloChip) credHoloChip.textContent = config.chip;

    updateWhatsAppLinks();
  }

  workshopRadioOptions.forEach(radio => {
    radio.addEventListener('change', (e) => {
      applyWorkshopSelection(e.target.value);
    });
  });

  if (choiceArt) choiceArt.addEventListener('click', () => applyWorkshopSelection('arte'));
  if (choiceMusic) choiceMusic.addEventListener('click', () => applyWorkshopSelection('musica'));
  if (choiceTheater) choiceTheater.addEventListener('click', () => applyWorkshopSelection('teatro'));

  // Generador de Código de Socio
  function createSocioNumber() {
    const randomDigits = Math.floor(1000 + Math.random() * 9000);
    return `#SC-2026-${randomDigits}`;
  }

  const generatedInitialCode = createSocioNumber();
  if (passSocioCode) passSocioCode.value = generatedInitialCode;
  if (credSocioId) credSocioId.textContent = generatedInitialCode;

  if (btnRefreshSocioCode) {
    btnRefreshSocioCode.addEventListener('click', () => {
      const newCode = createSocioNumber();
      passSocioCode.value = newCode;
      credSocioId.textContent = newCode;
      updateWhatsAppLinks();
      showToast('✦ Nuevo Código', `Número asignado: ${newCode}`);
    });
  }

  if (passUserName) {
    passUserName.addEventListener('input', (e) => {
      const val = e.target.value.trim();
      credUserName.textContent = val ? val : 'Tu Nombre Aquí';
      updateWhatsAppLinks();
    });
  }

  // Generador dinámico de Enlaces de WhatsApp con +5493757451302
  function updateWhatsAppLinks() {
    const name = passUserName ? (passUserName.value.trim() || 'Socio Starry Club') : 'Socio';
    const code = passSocioCode ? passSocioCode.value : '#SC-2026-0000';
    const cfg = WORKSHOP_CONFIG[selectedWorkshopKey] || WORKSHOP_CONFIG.arte;
    const currentPriceFormatted = formatCurrency(getStoredMembershipPrice());

    // 1. Enlace para comprobante Mercado Pago
    if (btnSendMPProofWhatsApp) {
      const opMsg = mpOperationCode ? ` (Código de Operación: ${mpOperationCode})` : '';
      const textMP = `¡Hola Starry Club! Les adjunto el comprobante de pago de mi Starry Pass por Mercado Pago${opMsg}.
✦ Número de Socio: ${code}
✦ Nombre y Apellido: ${name}
✦ Taller Elegido: ${cfg.name} (Credencial Color: ${cfg.color})
✦ Monto: ${currentPriceFormatted}
¡Muchas gracias!`;
      btnSendMPProofWhatsApp.href = `https://wa.me/${WHATSAPP_PHONE}?text=${encodeURIComponent(textMP)}`;
    }

    // 2. Enlace para confirmación de envío final
    if (btnWhatsAppDirectSend) {
      const textFinal = `¡Hola Starry Club! Acabo de tramitar y abonar mi Starry Pass Digital:
✦ Número de Socio: ${code}
✦ Titular: ${name}
✦ Taller Seleccionado: ${cfg.name} (Credencial: ${cfg.color})
✦ Monto Abonado: ${currentPriceFormatted}
✦ Método de Pago: ${selectedPaymentMethod === 'mercadopago' ? 'Mercado Pago' : 'Tarjeta de Crédito / Débito'}
${mpOperationCode ? `✦ Operación MP: ${mpOperationCode}` : ''}
¡Quedo a la espera de coordinar mi primera asistencia en el clubhouse!`;
      btnWhatsAppDirectSend.href = `https://wa.me/${WHATSAPP_PHONE}?text=${encodeURIComponent(textFinal)}`;
    }
  }

  // Validación estricta de archivo PNG
  let userAvatarPngUrl = null;

  if (passPhotoInput) {
    passPhotoInput.addEventListener('change', (e) => {
      const file = e.target.files[0];
      photoValidationNotice.style.display = 'none';

      if (!file) return;

      const isPngMime = file.type === 'image/png';
      const isPngExt = file.name.toLowerCase().endsWith('.png');

      if (!isPngMime && !isPngExt) {
        photoValidationNotice.textContent = '❌ Formato inválido. Solo se admiten archivos en formato .PNG para la credencial digital.';
        photoValidationNotice.style.display = 'block';
        passPhotoInput.value = '';
        uploadFilenameDisplay.textContent = '📁 Seleccionar imagen en formato PNG';
        userAvatarPngUrl = null;
        return;
      }

      uploadFilenameDisplay.textContent = `✓ ${file.name}`;

      const reader = new FileReader();
      reader.onload = function(evt) {
        userAvatarPngUrl = evt.target.result;
        if (credAvatarImg) {
          credAvatarImg.src = userAvatarPngUrl;
        }
      };
      reader.readAsDataURL(file);
    });
  }

  // Envío del Formulario Starry Pass + Proceso de Pago
  if (starryPassForm) {
    starryPassForm.addEventListener('submit', (e) => {
      e.preventDefault();

      const name = passUserName.value.trim();
      const code = passSocioCode.value.trim();
      const email = passUserEmail.value.trim();

      if (!name || !email) {
        showToast('Atención', 'Por favor completá tu nombre y correo.');
        return;
      }

      if (!userAvatarPngUrl) {
        photoValidationNotice.textContent = '❌ Por favor adjuntá una foto en formato .PNG para tu credencial.';
        photoValidationNotice.style.display = 'block';
        passPhotoInput.focus();
        return;
      }

      // Validar datos de tarjeta si eligió tarjeta
      if (selectedPaymentMethod === 'tarjeta') {
        const holder = cardHolderNameInput ? cardHolderNameInput.value.trim() : '';
        const number = cardNumberInput ? cardNumberInput.value.replace(/\s/g, '') : '';
        const expiry = cardExpiryInput ? cardExpiryInput.value.trim() : '';
        const cvv = cardCvvInput ? cardCvvInput.value.trim() : '';

        if (!holder) {
          showToast('Datos de Tarjeta', 'Por favor ingresá el nombre del titular de la tarjeta.');
          if (cardHolderNameInput) cardHolderNameInput.focus();
          return;
        }
        if (number.length < 15) {
          showToast('Datos de Tarjeta', 'Por favor ingresá un número de tarjeta válido.');
          if (cardNumberInput) cardNumberInput.focus();
          return;
        }
        if (!/^\d{2}\/\d{2}$/.test(expiry)) {
          showToast('Datos de Tarjeta', 'Ingresá el vencimiento en formato MM/AA.');
          if (cardExpiryInput) cardExpiryInput.focus();
          return;
        }
        if (cvv.length < 3) {
          showToast('Datos de Tarjeta', 'Ingresá el código de seguridad (CVV).');
          if (cardCvvInput) cardCvvInput.focus();
          return;
        }
      }

      // Procesamiento exitoso del pago
      const paidPrice = getStoredMembershipPrice();
      const formattedPrice = formatCurrency(paidPrice);
      const methodName = selectedPaymentMethod === 'mercadopago' ? 'Mercado Pago' : 'Tarjeta de Crédito / Débito';
      const cfg = WORKSHOP_CONFIG[selectedWorkshopKey] || WORKSHOP_CONFIG.arte;

      if (!mpOperationCode && selectedPaymentMethod === 'mercadopago') {
        const opDigits = Math.floor(100000 + Math.random() * 900000);
        mpOperationCode = `#MP-OP-${opDigits}`;
      }

      // Guardar en LocalStorage
      const newMemberRecord = {
        id: code,
        name: name,
        email: email,
        workshop: cfg.name,
        workshopColor: cfg.color,
        date: new Date().toLocaleDateString('es-AR', { day: '2-digit', month: '2-digit', year: 'numeric' }),
        photo: userAvatarPngUrl,
        paymentMethod: methodName,
        amountPaid: formattedPrice,
        operationCode: mpOperationCode || 'CARD-AUTH-OK',
        status: 'Aprobado ✦ Pagado'
      };

      const existingMembers = JSON.parse(localStorage.getItem('starry_members') || '[]');
      existingMembers.unshift(newMemberRecord);
      localStorage.setItem('starry_members', JSON.stringify(existingMembers));

      // Actualizar tarjeta credencial
      if (credStatusBadge) credStatusBadge.textContent = 'PAGADO ✦ ACTIVO';

      // Mostrar alerta con comprobante de pago y botón directo a WhatsApp
      if (passSentAlert) {
        if (receiptSocioId) receiptSocioId.textContent = `Socio: ${code}`;
        if (receiptWorkshop) receiptWorkshop.textContent = `Taller: ${cfg.name} (${cfg.color})`;
        if (receiptMethod) receiptMethod.textContent = `Pago: ${methodName}`;
        if (receiptAmount) receiptAmount.textContent = `Total: ${formattedPrice}`;
        passSentAlert.style.display = 'flex';
        passSentAlert.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }

      updateWhatsAppLinks();

      showToast(
        `¡Pago Aprobado & Pase Emitido! ✦`,
        `¡Bienvenido a Starry Club, ${name}! Tu Starry Pass (${cfg.name} - ${cfg.color}) por ${formattedPrice} fue emitido.`
      );

      renderMembersTable();
    });
  }

  // ==========================================================================
  // 7. GESTIÓN PÚBLICA DE VACANTES / TRABAJÁ CON NOSOTROS
  // ==========================================================================
  const publicJobsGrid = document.getElementById('publicJobsGrid');
  const publicJobsCountText = document.getElementById('publicJobsCountText');
  const adminActiveJobsCount = document.getElementById('adminActiveJobsCount');
  const adminJobsListContainer = document.getElementById('adminJobsListContainer');

  const DEFAULT_VACANCY = {
    id: 'job-default-1',
    title: 'Se busca personal de servicio',
    profile: 'Secundario completo o por finalizar, proactividad, buena presencia.',
    duties: 'Limpieza y servicio al cliente (atención en barra de bebidas sencillas y orden de talleres).'
  };

  function getSavedJobs() {
    const raw = localStorage.getItem('starry_jobs');
    if (!raw) {
      const initial = [DEFAULT_VACANCY];
      localStorage.setItem('starry_jobs', JSON.stringify(initial));
      return initial;
    }
    try {
      return JSON.parse(raw);
    } catch {
      return [DEFAULT_VACANCY];
    }
  }

  function saveJobsList(list) {
    localStorage.setItem('starry_jobs', JSON.stringify(list));
  }

  function renderJobsInterface() {
    const jobs = getSavedJobs();
    const count = jobs.length;

    if (publicJobsCountText) {
      publicJobsCountText.textContent = `${count} ${count === 1 ? 'búsqueda activa' : 'búsquedas activas'}`;
    }
    if (adminActiveJobsCount) {
      adminActiveJobsCount.textContent = count;
    }

    if (publicJobsGrid) {
      if (jobs.length === 0) {
        publicJobsGrid.innerHTML = `
          <div style="grid-column: 1 / -1; text-align: center; padding: 3rem; background: var(--bg-card); border-radius: 14px; border: 1px dashed var(--border-subtle);">
            <p style="color: var(--text-dim); font-size: 1rem;">No hay búsquedas laborales abiertas en este momento. ¡Volvé a consultar pronto!</p>
          </div>
        `;
      } else {
        publicJobsGrid.innerHTML = jobs.map(j => `
          <article class="public-job-box">
            <div class="job-box-top">
              <span class="job-pill-tag">STARRY CLUBHOUSE</span>
              <span class="pulse-emerald" title="Búsqueda abierta"></span>
            </div>
            <h3 class="job-headline">${escapeHtml(j.title)}</h3>
            
            <div class="job-field-row">
              <span class="job-field-label">Perfil Requerido:</span>
              <p class="job-field-content">${escapeHtml(j.profile)}</p>
            </div>

            <div class="job-field-row">
              <span class="job-field-label">Cargo / Tareas:</span>
              <p class="job-field-content">${escapeHtml(j.duties)}</p>
            </div>

            <div class="job-card-bottom">
              <span class="job-time-note">✦ Turnos de tarde</span>
              <div style="display:flex; gap:0.5rem; align-items:center; flex-wrap:wrap;">
                <button class="btn-pill btn-xs btn-glow-primary btn-trigger-apply" data-job-id="${j.id}" data-job-title="${escapeHtml(j.title)}">
                  Postularme Ahora ✦
                </button>
                <a href="https://wa.me/5493757451302?text=${encodeURIComponent(`¡Hola Starry Club! Me gustaría postularme a la búsqueda laboral: ${j.title}.`)}" target="_blank" rel="noopener noreferrer" class="btn-whatsapp-job-link" title="Contactar por WhatsApp">
                  <span>WhatsApp 💬</span>
                </a>
              </div>
            </div>
          </article>
        `).join('');
      }
    }

    if (adminJobsListContainer) {
      if (jobs.length === 0) {
        adminJobsListContainer.innerHTML = `
          <div style="text-align:center; padding: 2rem; background: var(--bg-midnight); border-radius: 10px; border: 1px dashed var(--border-subtle);">
            <p style="color: var(--text-muted); font-size: 0.88rem;">No hay vacantes activas. Creá una nueva a la izquierda.</p>
          </div>
        `;
      } else {
        adminJobsListContainer.innerHTML = jobs.map(j => `
          <div class="admin-single-job">
            <div class="single-job-head">
              <h5 class="single-job-title">${escapeHtml(j.title)}</h5>
              <button class="btn-remove-job" data-delete-id="${j.id}" title="Eliminar vacante">Eliminar ✕</button>
            </div>
            <p style="font-size:0.84rem; color:var(--text-dim);"><strong>Perfil:</strong> ${escapeHtml(j.profile)}</p>
            <p style="font-size:0.84rem; color:var(--text-dim);"><strong>Tareas:</strong> ${escapeHtml(j.duties)}</p>
          </div>
        `).join('');
      }
    }
  }

  function escapeHtml(str) {
    if (!str) return '';
    return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  renderJobsInterface();

  // ==========================================================================
  // 8. MODAL DE POSTULACIÓN LABORAL RÁPIDA (PÚBLICO)
  // ==========================================================================
  const applicantModal = document.getElementById('applicantModal');
  const closeApplicantModalBtn = document.getElementById('closeApplicantModalBtn');
  const applicantModalJobTitle = document.getElementById('applicantModalJobTitle');
  const applicantForm = document.getElementById('applicantForm');

  document.addEventListener('click', (e) => {
    const applyBtn = e.target.closest('.btn-trigger-apply');
    if (applyBtn) {
      const jobTitle = applyBtn.getAttribute('data-job-title') || 'Puesto Starry Club';
      applicantModalJobTitle.textContent = `Postulación: ${jobTitle}`;
      applicantModal.classList.add('open');
      applicantModal.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
    }
  });

  if (closeApplicantModalBtn) {
    closeApplicantModalBtn.addEventListener('click', () => {
      applicantModal.classList.remove('open');
      applicantModal.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
    });
  }

  if (applicantForm) {
    applicantForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('applicantName').value.trim();
      const phone = document.getElementById('applicantPhone').value.trim();

      applicantModal.classList.remove('open');
      applicantModal.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
      applicantForm.reset();

      showToast(
        `¡Postulación Recibida, ${name}! ✦`,
        `Guardamos tus datos (${phone}). Te contactaremos a la brevedad para coordinar una entrevista.`
      );
    });
  }

  // ==========================================================================
  // 9. PANEL DE ADMINISTRADOR: LOGIN CON CONTRASEÑA AUTOMÁTICA
  // ==========================================================================
  const btnTriggerAdmin = document.getElementById('btnTriggerAdmin');
  const adminLoginModal = document.getElementById('adminLoginModal');
  const closeAdminLoginBtn = document.getElementById('closeAdminLoginBtn');
  const adminLoginForm = document.getElementById('adminLoginForm');
  const adminPasswordInput = document.getElementById('adminPasswordInput');
  const loginErrorMessage = document.getElementById('loginErrorMessage');

  const adminDashboardModal = document.getElementById('adminDashboardModal');
  const closeAdminDashboardBtn = document.getElementById('closeAdminDashboardBtn');
  const btnLogoutAdmin = document.getElementById('btnLogoutAdmin');

  if (btnTriggerAdmin) {
    btnTriggerAdmin.addEventListener('click', () => {
      if (isAdminAuthenticated) {
        openAdminPanel();
      } else {
        adminLoginModal.classList.add('open');
        adminLoginModal.setAttribute('aria-hidden', 'false');
        loginErrorMessage.style.display = 'none';
        adminPasswordInput.value = '';
        setTimeout(() => adminPasswordInput.focus(), 100);
      }
    });
  }

  if (closeAdminLoginBtn) {
    closeAdminLoginBtn.addEventListener('click', () => {
      adminLoginModal.classList.remove('open');
      adminLoginModal.setAttribute('aria-hidden', 'true');
    });
  }

  if (adminLoginForm) {
    adminLoginForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const entered = adminPasswordInput.value;

      if (entered === ADMIN_PASSWORD_SECURE) {
        isAdminAuthenticated = true;
        loginErrorMessage.style.display = 'none';
        adminLoginModal.classList.remove('open');
        adminLoginModal.setAttribute('aria-hidden', 'true');

        showToast('✦ Acceso Concedido', 'Sesión de Administrador iniciada correctamente.');
        openAdminPanel();
      } else {
        loginErrorMessage.textContent = '❌ Contraseña incorrecta. Verificá la clave e intentá nuevamente.';
        loginErrorMessage.style.display = 'block';
        adminPasswordInput.select();
      }
    });
  }

  function openAdminPanel() {
    adminDashboardModal.classList.add('open');
    adminDashboardModal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    renderFixedCostItems();
    executeAccountingCalc();
    renderJobsInterface();
    renderMembersTable();
    renderCalcHistory();
  }

  function closeAdminPanel() {
    adminDashboardModal.classList.remove('open');
    adminDashboardModal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  if (closeAdminDashboardBtn) {
    closeAdminDashboardBtn.addEventListener('click', closeAdminPanel);
  }

  if (btnLogoutAdmin) {
    btnLogoutAdmin.addEventListener('click', () => {
      isAdminAuthenticated = false;
      closeAdminPanel();
      showToast('Sesión Cerrada', 'Has salido del panel de administración.');
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (adminLoginModal.classList.contains('open')) adminLoginModal.classList.remove('open');
      if (adminDashboardModal.classList.contains('open')) closeAdminPanel();
      if (applicantModal.classList.contains('open')) applicantModal.classList.remove('open');
    }
  });

  // Pestañas del Panel Admin
  const adminTabPills = document.querySelectorAll('.admin-tab-pill');
  const adminTabPanels = document.querySelectorAll('.admin-tab-panel');

  adminTabPills.forEach(btn => {
    btn.addEventListener('click', () => {
      const targetId = btn.getAttribute('data-tab');

      adminTabPills.forEach(b => {
        b.classList.remove('active');
        b.setAttribute('aria-selected', 'false');
      });
      adminTabPanels.forEach(c => c.classList.remove('active'));

      btn.classList.add('active');
      btn.setAttribute('aria-selected', 'true');
      const targetPanel = document.getElementById(targetId);
      if (targetPanel) targetPanel.classList.add('active');
    });
  });

  // ==========================================================================
  // 10. PANEL ADMIN PESTAÑA 1: CALCULADORA DE COSTOS & MEMBRESÍAS
  // ==========================================================================
  const calcFixedCosts = document.getElementById('calcFixedCosts');
  const calcVariableCostPerUnit = document.getElementById('calcVariableCostPerUnit');
  const calcEstimatedMembers = document.getElementById('calcEstimatedMembers');
  const calcProfitMargin = document.getElementById('calcProfitMargin');

  const displaySubtotalFijos = document.getElementById('displaySubtotalFijos');
  const displaySubtotalVariables = document.getElementById('displaySubtotalVariables');
  const displayCostoTotal = document.getElementById('displayCostoTotal');
  const displayCostoUnitarioEquilibrio = document.getElementById('displayCostoUnitarioEquilibrio');
  const displayPrecioSugerido = document.getElementById('displayPrecioSugerido');
  const displayMargenDetail = document.getElementById('displayMargenDetail');

  const btnRunCalc = document.getElementById('btnRunCalc');
  const btnSaveCalcHistory = document.getElementById('btnSaveCalcHistory');
  const btnClearCalcFields = document.getElementById('btnClearCalcFields');
  const calcHistoryListBox = document.getElementById('calcHistoryListBox');
  const btnDeleteHistory = document.getElementById('btnDeleteHistory');

  // Desglose de Múltiples Ítems de Costos Fijos
  const fixedCostItemsContainer = document.getElementById('fixedCostItemsContainer');
  const btnAddFixedCostRow = document.getElementById('btnAddFixedCostRow');

  let fixedCostsItems = [
    { name: 'Alquiler del Espacio', amount: 220000 },
    { name: 'Servicios Básicos (Luz, gas, agua)', amount: 45000 },
    { name: 'Internet & Conectividad', amount: 15000 },
    { name: 'Sueldos fijos y Coordinación', amount: 70000 }
  ];

  function renderFixedCostItems() {
    if (!fixedCostItemsContainer) return;
    fixedCostItemsContainer.innerHTML = fixedCostsItems.map((item, index) => `
      <div class="fixed-cost-row-item" data-index="${index}">
        <input type="text" class="fixed-cost-item-name" value="${escapeHtml(item.name)}" placeholder="Concepto (ej. Alquiler)">
        <input type="number" class="fixed-cost-item-val" value="${item.amount}" placeholder="$" min="0" step="500">
        <button type="button" class="btn-del-cost-row" data-del-index="${index}" title="Eliminar ítem">✕</button>
      </div>
    `).join('');
  }

  function recalculateFixedCostsFromItems() {
    const total = fixedCostsItems.reduce((acc, curr) => acc + (parseFloat(curr.amount) || 0), 0);
    if (calcFixedCosts) {
      calcFixedCosts.value = total;
      executeAccountingCalc();
    }
  }

  if (fixedCostItemsContainer) {
    fixedCostItemsContainer.addEventListener('input', (e) => {
      const row = e.target.closest('.fixed-cost-row-item');
      if (!row) return;
      const idx = parseInt(row.getAttribute('data-index'), 10);
      if (isNaN(idx) || !fixedCostsItems[idx]) return;

      if (e.target.classList.contains('fixed-cost-item-name')) {
        fixedCostsItems[idx].name = e.target.value;
      } else if (e.target.classList.contains('fixed-cost-item-val')) {
        fixedCostsItems[idx].amount = parseFloat(e.target.value) || 0;
        recalculateFixedCostsFromItems();
      }
    });

    fixedCostItemsContainer.addEventListener('click', (e) => {
      const delBtn = e.target.closest('.btn-del-cost-row');
      if (!delBtn) return;
      const idx = parseInt(delBtn.getAttribute('data-del-index'), 10);
      if (isNaN(idx)) return;
      fixedCostsItems.splice(idx, 1);
      renderFixedCostItems();
      recalculateFixedCostsFromItems();
    });
  }

  if (btnAddFixedCostRow) {
    btnAddFixedCostRow.addEventListener('click', () => {
      fixedCostsItems.push({ name: 'Nuevo Costo Fijo', amount: 10000 });
      renderFixedCostItems();
      recalculateFixedCostsFromItems();
    });
  }

  /**
   * Fórmulas financieras exactas:
   * 1. Costo Variable Total = Costo Variable por unidad * Cantidad
   * 2. Costo Total = Costos Fijos + Costo Variable Total
   * 3. Costo Unitario de Equilibrio = Costo Total / Cantidad
   * 4. Precio Estimado Membresía Starry Pass = Costo Unitario de Equilibrio * (1 + Margen / 100)
   */
  function executeAccountingCalc() {
    const fijos = parseFloat(calcFixedCosts.value) || 0;
    const variableUnit = parseFloat(calcVariableCostPerUnit.value) || 0;
    const cantidad = parseFloat(calcEstimatedMembers.value) || 1;
    const margen = parseFloat(calcProfitMargin.value) || 0;

    const costoVariableTotal = variableUnit * cantidad;
    const costoTotal = fijos + costoVariableTotal;
    const costoUnitarioEquilibrio = cantidad > 0 ? (costoTotal / cantidad) : 0;
    const precioSugerido = costoUnitarioEquilibrio * (1 + (margen / 100));

    if (displaySubtotalFijos) displaySubtotalFijos.textContent = formatCurrency(fijos);
    if (displaySubtotalVariables) displaySubtotalVariables.textContent = formatCurrency(costoVariableTotal);
    if (displayCostoTotal) displayCostoTotal.textContent = formatCurrency(costoTotal);
    if (displayCostoUnitarioEquilibrio) displayCostoUnitarioEquilibrio.textContent = formatCurrency(costoUnitarioEquilibrio);
    if (displayPrecioSugerido) displayPrecioSugerido.textContent = formatCurrency(precioSugerido);
    if (displayMargenDetail) displayMargenDetail.textContent = `Sincronizado al instante con la sección pública. Margen: ${margen}%.`;

    // SINCRONIZAR AUTOMÁTICAMENTE EN TIEMPO REAL CON LA SECCIÓN PÚBLICA
    updatePublicMembershipPrice(precioSugerido);

    return {
      fijos,
      variableUnit,
      cantidad,
      margen,
      costoVariableTotal,
      costoTotal,
      costoUnitarioEquilibrio,
      precioSugerido
    };
  }

  [calcFixedCosts, calcVariableCostPerUnit, calcEstimatedMembers, calcProfitMargin].forEach(input => {
    if (input) {
      input.addEventListener('input', executeAccountingCalc);
    }
  });

  if (btnRunCalc) {
    btnRunCalc.addEventListener('click', () => {
      const data = executeAccountingCalc();
      showToast('✦ Precio Sincronizado', `La cuota mensual de Starry Pass se actualizó a ${formatCurrency(data.precioSugerido)}`);
    });
  }

  if (btnClearCalcFields) {
    btnClearCalcFields.addEventListener('click', () => {
      calcFixedCosts.value = '';
      calcVariableCostPerUnit.value = '';
      calcEstimatedMembers.value = '';
      calcProfitMargin.value = '';
      executeAccountingCalc();
      showToast('Calculadora', 'Campos numéricos reiniciados.');
    });
  }

  function renderCalcHistory() {
    if (!calcHistoryListBox) return;
    const raw = localStorage.getItem('starry_calc_history');
    const list = raw ? JSON.parse(raw) : [];

    if (list.length === 0) {
      calcHistoryListBox.innerHTML = `<span style="color:var(--text-muted);font-size:0.75rem;">No hay cálculos guardados aún.</span>`;
      return;
    }

    calcHistoryListBox.innerHTML = list.map(item => `
      <div class="history-row-item">
        <div>
          <span>${item.date} // ${item.cantidad} socios (${item.margen}% margen)</span>
          <br>
          <small style="color:var(--text-muted);">Costo Total: ${formatCurrency(item.costoTotal)}</small>
        </div>
        <strong>${formatCurrency(item.precioSugerido)}</strong>
      </div>
    `).join('');
  }

  if (btnSaveCalcHistory) {
    btnSaveCalcHistory.addEventListener('click', () => {
      const data = executeAccountingCalc();
      const record = {
        date: new Date().toLocaleDateString('es-AR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }),
        cantidad: data.cantidad,
        margen: data.margen,
        costoTotal: data.costoTotal,
        precioSugerido: data.precioSugerido
      };

      const history = JSON.parse(localStorage.getItem('starry_calc_history') || '[]');
      history.unshift(record);
      if (history.length > 8) history.pop();
      localStorage.setItem('starry_calc_history', JSON.stringify(history));

      renderCalcHistory();
      showToast('✦ Historial Guardado', `Cuota Mensual: ${formatCurrency(data.precioSugerido)}`);
    });
  }

  if (btnDeleteHistory) {
    btnDeleteHistory.addEventListener('click', () => {
      localStorage.removeItem('starry_calc_history');
      renderCalcHistory();
      showToast('Historial Borrado', 'Se eliminaron los cálculos previos.');
    });
  }

  // ==========================================================================
  // 11. PANEL ADMIN PESTAÑA 2: GESTIÓN DE VACANTES LABORALES
  // ==========================================================================
  const newJobAdminForm = document.getElementById('newJobAdminForm');
  const newJobTitle = document.getElementById('newJobTitle');
  const newJobProfile = document.getElementById('newJobProfile');
  const newJobDuties = document.getElementById('newJobDuties');
  const btnRestoreDefaultJob = document.getElementById('btnRestoreDefaultJob');

  if (newJobAdminForm) {
    newJobAdminForm.addEventListener('submit', (e) => {
      e.preventDefault();

      const title = newJobTitle.value.trim();
      const profile = newJobProfile.value.trim();
      const duties = newJobDuties.value.trim();

      if (!title || !profile || !duties) return;

      const newVac = {
        id: 'job-' + Date.now(),
        title: title,
        profile: profile,
        duties: duties
      };

      const list = getSavedJobs();
      list.unshift(newVac);
      saveJobsList(list);

      newJobAdminForm.reset();
      renderJobsInterface();

      showToast(
        '✦ Vacante Publicada',
        `La búsqueda "${title}" ya está visible para los visitantes en la web.`
      );
    });
  }

  document.addEventListener('click', (e) => {
    const removeBtn = e.target.closest('.btn-remove-job');
    if (removeBtn) {
      const jobId = removeBtn.getAttribute('data-delete-id');
      let list = getSavedJobs();
      list = list.filter(j => j.id !== jobId);
      saveJobsList(list);
      renderJobsInterface();
      showToast('Vacante Eliminada', 'El puesto fue retirado de la web.');
    }
  });

  if (btnRestoreDefaultJob) {
    btnRestoreDefaultJob.addEventListener('click', () => {
      const list = getSavedJobs();
      const exists = list.some(j => j.id === DEFAULT_VACANCY.id);
      if (!exists) {
        list.push(DEFAULT_VACANCY);
        saveJobsList(list);
        renderJobsInterface();
        showToast('Restaurado', 'Se agregó nuevamente la búsqueda inicial.');
      } else {
        showToast('Aviso', 'La búsqueda inicial ya está presente.');
      }
    });
  }

  // ==========================================================================
  // 12. PANEL ADMIN PESTAÑA 3: REGISTRO DE SOCIOS & PAGOS STARRY PASS
  // ==========================================================================
  const adminMembersTableBody = document.getElementById('adminMembersTableBody');
  const adminMembersTotal = document.getElementById('adminMembersTotal');
  const btnResetMembersRegistry = document.getElementById('btnResetMembersRegistry');

  function renderMembersTable() {
    if (!adminMembersTableBody) return;
    const members = JSON.parse(localStorage.getItem('starry_members') || '[]');

    if (adminMembersTotal) {
      adminMembersTotal.textContent = members.length;
    }

    if (members.length === 0) {
      adminMembersTableBody.innerHTML = `
        <tr>
          <td colspan="7" style="text-align:center; color:var(--text-muted); padding:2rem;">
            Aún no se han registrado socios en la plataforma. Los registros y pagos procesados aparecerán aquí automáticamente.
          </td>
        </tr>
      `;
      return;
    }

    adminMembersTableBody.innerHTML = members.map(m => `
      <tr>
        <td style="font-family:var(--font-mono); color:var(--blue-pastel); font-weight:700;">${escapeHtml(m.id)}</td>
        <td style="font-weight:600;">
          ${escapeHtml(m.name)}
          <br>
          <small style="color:${m.workshopColor === 'Amarillo' ? '#FACC15' : (m.workshopColor === 'Verde' ? '#22C55E' : '#EF4444')}; font-size:0.75rem; font-weight:700;">
            ✦ ${escapeHtml(m.workshop || 'Arte')} (${escapeHtml(m.workshopColor || 'Amarillo')})
          </small>
        </td>
        <td style="font-family:var(--font-mono); color:var(--text-dim);">${escapeHtml(m.email)}</td>
        <td>
          <span style="font-size:0.75rem; font-family:var(--font-mono); color:${m.paymentMethod && m.paymentMethod.includes('Mercado') ? 'var(--mp-blue)' : 'var(--blue-ice)'};">
            ${escapeHtml(m.paymentMethod || 'Mercado Pago')}
          </span>
          ${m.operationCode ? `<br><small style="font-size:0.68rem; color:var(--text-muted); font-family:var(--font-mono);">${escapeHtml(m.operationCode)}</small>` : ''}
        </td>
        <td style="font-family:var(--font-mono); font-weight:700; color:var(--text-pure);">${escapeHtml(m.amountPaid || '$14.950,00')}</td>
        <td style="font-family:var(--font-mono); font-size:0.8rem;">${escapeHtml(m.date)}</td>
        <td><span style="color:var(--green-emerald); font-size:0.75rem; font-family:var(--font-mono); font-weight:700;">${escapeHtml(m.status || 'Aprobado ✦')}</span></td>
      </tr>
    `).join('');
  }

  if (btnResetMembersRegistry) {
    btnResetMembersRegistry.addEventListener('click', () => {
      if (confirm('¿Estás seguro de que deseas vaciar el registro de socios y pagos?')) {
        localStorage.removeItem('starry_members');
        renderMembersTable();
        showToast('Registro Vaciado', 'Se eliminaron todos los socios registrados.');
      }
    });
  }

  // ==========================================================================
  // 13. EFECTO 3D TILT SUAVE EN POLAROIDS
  // ==========================================================================
  const tiltItems = document.querySelectorAll('[data-tilt]');

  tiltItems.forEach(elem => {
    elem.addEventListener('mousemove', (e) => {
      const rect = elem.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      const centerX = rect.width / 2;
      const centerY = rect.height / 2;

      const deltaX = (x - centerX) / centerX;
      const deltaY = (y - centerY) / centerY;

      const rotX = deltaY * -5;
      const rotY = deltaX * 5;

      elem.style.transform = `perspective(900px) rotateX(${rotX}deg) rotateY(${rotY}deg) scale(1.02)`;
    });

    elem.addEventListener('mouseleave', () => {
      elem.style.transform = '';
    });
  });

  // Ejecución inicial de cálculos, tema por taller y renderizado
  applyWorkshopSelection('arte');
  renderFixedCostItems();
  executeAccountingCalc();
  renderCalcHistory();
  renderMembersTable();
});
