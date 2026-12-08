// Ano dinâmico no rodapé
document.getElementById("currentYear").textContent = new Date().getFullYear();

// Estado do menu fixo ao rolar
const siteHeader = document.getElementById("siteHeader");
const onScroll = () => {
  siteHeader.classList.toggle("is-scrolled", window.scrollY > 24);
};
window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

// Menu Mobile
const menuToggle = document.getElementById("menuToggle");
const menuClose = document.getElementById("menuClose");
const mobileDrawer = document.getElementById("mobileDrawer");
const mobileLinks = document.querySelectorAll(".mobile-link");

function setMobileMenu(open) {
  mobileDrawer.classList.toggle("is-open", open);
  mobileDrawer.setAttribute("aria-hidden", String(!open));
  menuToggle.setAttribute("aria-expanded", String(open));
  document.body.style.overflow = open ? "hidden" : "";
}

menuToggle.addEventListener("click", () => setMobileMenu(true));
menuClose.addEventListener("click", () => setMobileMenu(false));
mobileDrawer.addEventListener("click", (e) => {
  if (e.target === mobileDrawer) setMobileMenu(false);
});
mobileLinks.forEach((link) =>
  link.addEventListener("click", () => setMobileMenu(false)),
);

// Animações discretas ao rolar
const revealEls = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 },
  );
  revealEls.forEach((el) => observer.observe(el));
} else {
  revealEls.forEach((el) => el.classList.add("is-visible"));
}

// Galeria com Lightbox (ampliar, navegar e fechar com teclado)
const galleryButtons = Array.from(document.querySelectorAll(".gallery-item"));
const lightbox = document.getElementById("lightbox");
const lightboxImg = document.getElementById("lightboxImg");
const lightboxCaption = document.getElementById("lightboxCaption");
const lightboxClose = document.getElementById("lightboxClose");
const lightboxPrev = document.getElementById("lightboxPrev");
const lightboxNext = document.getElementById("lightboxNext");
let activeIndex = 0;

function renderLightbox(index) {
  activeIndex = (index + galleryButtons.length) % galleryButtons.length;
  const item = galleryButtons[activeIndex];
  const thumb = item.querySelector("img");
  lightboxImg.src = item.dataset.src;
  lightboxImg.alt = thumb ? thumb.alt : "";
  lightboxCaption.textContent = item.dataset.caption || "";
}

function openLightbox(index) {
  renderLightbox(index);
  lightbox.classList.add("is-open");
  lightbox.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
  lightboxClose.focus();
}

function closeLightbox() {
  lightbox.classList.remove("is-open");
  lightbox.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
}

galleryButtons.forEach((btn, idx) => {
  btn.addEventListener("click", () => openLightbox(idx));
});

lightboxClose.addEventListener("click", closeLightbox);
lightboxPrev.addEventListener("click", () => renderLightbox(activeIndex - 1));
lightboxNext.addEventListener("click", () => renderLightbox(activeIndex + 1));
lightbox.addEventListener("click", (e) => {
  if (e.target === lightbox) closeLightbox();
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    if (lightbox.classList.contains("is-open")) closeLightbox();
    if (mobileDrawer.classList.contains("is-open")) setMobileMenu(false);
  }
  if (!lightbox.classList.contains("is-open")) return;
  if (e.key === "ArrowLeft") renderLightbox(activeIndex - 1);
  if (e.key === "ArrowRight") renderLightbox(activeIndex + 1);
});

// Formulário integrado ao WhatsApp
const bookingForm = document.getElementById("bookingForm");
const formFeedback = document.getElementById("formFeedback");

bookingForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const nome = document.getElementById("tutorName").value.trim();
  const telefone = document.getElementById("tutorPhone").value.trim();
  const pet = document.getElementById("petName").value.trim();
  const periodo = document.getElementById("stayPeriod").value.trim();

  const mensagem =
    `Olá, Hotel Pet Miuky! Gostaria de consultar disponibilidade para hospedagem.\n\n` +
    `• Tutor(a): ${nome}\n` +
    `• Telefone: ${telefone}\n` +
    `• Nome do pet: ${pet}\n` +
    `• Período desejado: ${periodo}`;

  const url = `https://wa.me/5527981110156?text=${encodeURIComponent(mensagem)}`;
  formFeedback.classList.add("is-visible");
  window.open(url, "_blank", "noopener,noreferrer");
  bookingForm.reset();
});

// ===== Depoimentos com Supabase =====
const SUPABASE_URL = "https://fsccmajdilagwsidbkum.supabase.co";
const SUPABASE_KEY = "sb_publishable_zXrz17GcyycHRsPZVvZWaw_UNHUI3MK";

const reviewsSlots = document.getElementById("reviewsSlots");
const reviewForm = document.getElementById("reviewForm");
const reviewFeedback = document.getElementById("reviewFeedback");
const reviewSubmitBtn = document.getElementById("reviewSubmitBtn");

function escapeHtml(text) {
    const div = document.createElement("div");
    div.textContent = text;
    return div.innerHTML;
}

// Cria o card no padrão visual da seção
function criarCardDepoimento(tutor, pet, mensagem) {
    const card = document.createElement("div");
    card.className = "review-slot";
    card.innerHTML = `
        <span class="review-slot-label">${escapeHtml(tutor)} &amp; ${escapeHtml(pet)}</span>
        <p>${escapeHtml(mensagem)}</p>
    `;
    return card;
}

// Carrega os depoimentos aprovados quando a página abre
async function carregarDepoimentos() {
    if (!reviewsSlots) return;

    try {
        const resposta = await fetch(
            `${SUPABASE_URL}/rest/v1/depoimentos?select=tutor,pet,mensagem&aprovado=eq.true&order=criado_em.desc&limit=3`,
            {
                headers: {
                    apikey: SUPABASE_KEY,
                    Authorization: `Bearer ${SUPABASE_KEY}`,
                },
            }
        );

        if (!resposta.ok) throw new Error("Falha ao buscar depoimentos");

        const depoimentos = await resposta.json();
        if (!Array.isArray(depoimentos) || depoimentos.length === 0) return;

        reviewsSlots.innerHTML = "";
        depoimentos.forEach((d) => {
            reviewsSlots.appendChild(criarCardDepoimento(d.tutor, d.pet, d.mensagem));
        });
    } catch (err) {
        // Em caso de erro (rede, banco fora), mantém os placeholders atuais
    }
}

carregarDepoimentos();

// Envio do depoimento
if (reviewForm) {
    reviewForm.addEventListener("submit", async (e) => {
        e.preventDefault();

        const tutor = document.getElementById("reviewTutor").value.trim();
        const pet = document.getElementById("reviewPet").value.trim();
        const mensagem = document.getElementById("reviewMessage").value.trim();

        if (!tutor || !pet || !mensagem) return;

        const originalBtnText = reviewSubmitBtn.textContent;
        reviewSubmitBtn.disabled = true;
        reviewSubmitBtn.textContent = "Enviando...";

        try {
            const resposta = await fetch(`${SUPABASE_URL}/rest/v1/depoimentos`, {
                method: "POST",
                headers: {
                    apikey: SUPABASE_KEY,
                    Authorization: `Bearer ${SUPABASE_KEY}`,
                    "Content-Type": "application/json",
                    Prefer: "return=minimal",
                },
                body: JSON.stringify({ tutor, pet, mensagem }),
            });

            if (!resposta.ok) {
                const detalhe = await resposta.text();
                throw new Error(detalhe || "Falha no envio");
            }

            // Mostra o card na hora, só pra quem enviou
            const card = criarCardDepoimento(tutor, pet, mensagem);
            const placeholder = reviewsSlots.querySelector(".review-slot p");
            if (placeholder && placeholder.textContent.includes("Aguardando publicação")) {
                placeholder.closest(".review-slot").remove();
            }
            if (reviewsSlots.firstElementChild) {
                reviewsSlots.insertBefore(card, reviewsSlots.firstElementChild);
            } else {
                reviewsSlots.appendChild(card);
            }
            while (reviewsSlots.children.length > 3) {
                reviewsSlots.removeChild(reviewsSlots.lastElementChild);
            }

            reviewFeedback.textContent =
                "Depoimento enviado! Obrigado por compartilhar sua experiência. Ele será publicado após revisão.";
            reviewFeedback.classList.add("is-visible");
            reviewForm.reset();

            setTimeout(() => reviewFeedback.classList.remove("is-visible"), 7000);
        } catch (err) {
            reviewFeedback.textContent =
                "Não conseguimos enviar seu depoimento. Tente novamente em instantes.";
            reviewFeedback.classList.add("is-visible");
        } finally {
            reviewSubmitBtn.disabled = false;
            reviewSubmitBtn.textContent = originalBtnText;
        }
    });
}