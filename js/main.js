import { translations, initLanguage } from "./translations.js";

// Smooth scroll for in-page links
function enableSmoothScroll(){
  document.querySelectorAll("a.nav-scroll[href^='#']").forEach(a=>{
    a.addEventListener("click", e=>{
      const target = document.querySelector(a.getAttribute("href"));
      if (target){
        e.preventDefault();
        target.scrollIntoView({behavior:"smooth", block:"start"});
      }
    });
  });
}

// Load HTML component into container
async function loadComponent(id, path){
  try{
    const res = await fetch(path, {cache:"no-store"});
    const html = await res.text();
    const mount = document.getElementById(id);
    if (mount) mount.innerHTML = html;
  }catch(err){ console.error("Component load failed:", path, err); }
}

// Create safe element helper
function el(tag, attrs={}, children=[]){
  const node = document.createElement(tag);
  Object.entries(attrs).forEach(([k,v])=>{
    if (k === "text") node.textContent = String(v);
    else if (k === "html") node.innerHTML = v; // Only for trusted literals in this file
    else node.setAttribute(k, v);
  });
  children.forEach(c=> node.appendChild(c));
  return node;
}

// Data caches
function getQueryParam(k){
  const u = new URL(window.location.href);
  return u.searchParams.get(k);
}

let roomsData = [];
let galleryData = [];
let reviewsData = [];

const COUNTRY_FLAGS = { RU:"🇷🇺", KZ:"🇰🇿", US:"🇺🇸", AZ:"🇦🇿", TR:"🇹🇷", DE:"🇩🇪", GB:"🇬🇧", FR:"🇫🇷", IT:"🇮🇹" };

function getInitials(name=""){
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return "★";
  const [first, second] = parts;
  return ((first?.[0] || "") + (second?.[0] || "")).toUpperCase() || (first?.slice(0,2).toUpperCase() || "★");
}

// Load JSON with basic error handling
async function loadJSON(url){
  const res = await fetch(url, {cache:"no-store"});
  if (!res.ok) throw new Error(`${url} ${res.status}`);
  return res.json();
}

// Rooms
async function loadRooms(containerId, selectId, lang="ru"){
  try{
    if (!roomsData.length) roomsData = await loadJSON("data/rooms.json");
  }catch(e){ console.error("rooms.json error", e); return; }

  // expose for other modules that expect window.roomsData
  window.roomsData = roomsData;

  const container = containerId ? document.getElementById(containerId) : null;
  const select = selectId ? document.getElementById(selectId) : null;

  if (container) container.innerHTML = "";
  if (select){
    select.innerHTML = "";
    const placeholder = el("option",{
      value:"",
      text:translations.selectRoom[lang] || translations.selectRoom.ru || "Select Room"
    });
    placeholder.disabled = true;
    placeholder.selected = true;
    select.appendChild(placeholder);
  }

  roomsData.forEach((room, idx)=>{
    const title = (room.title && room.title[lang]) ? room.title[lang] : (room.title?.ru || "Номер");
    const desc  = (room.description && room.description[lang]) ? room.description[lang] : (room.description?.ru || "");

    if (container){
      const detailText = translations.moreDetails?.[lang] || translations.moreDetails?.ru || "Подробнее";
      const bookText = translations.bookNow?.[lang] || translations.bookNow?.ru || "Забронировать";
      const priceText = room.price ? `от ${room.price} ₼/ночь` : "";

      const mediaChildren = [el("img", {src:room.image, alt:title})];
      if (priceText){
        mediaChildren.push(el("span", {class:"room-card__price", text:priceText}));
      }

      const actions = el("div", {class:"room-card__actions"}, [
        el("button", {type:"button", class:"btn btn-outline-accent ripple js-room-detail", text:detailText}),
        el("button", {type:"button", class:"btn btn-accent ripple js-book-room", text:bookText})
      ]);

      const article = el("article", {
        class:"room-card ripple",
        "data-room-index":String(idx),
        "data-room-id":String(room.id),
        "data-aos":"fade-up",
        "data-aos-delay":String(idx*80)
      }, [
        el("div", {class:"room-card__media"}, mediaChildren),
        el("div", {class:"room-card__body"}, [
          el("h3", {class:"room-card__title", text:title}),
          el("p", {class:"room-card__desc", text:desc}),
          actions
        ])
      ]);

      container.appendChild(article);
    }

    if (select){
      select.appendChild(el("option",{value:String(room.id), text:title}));
    }
  });

  if (container){
    const detail = { containerId, selectId, lang };
    const fire = ()=> document.dispatchEvent(new CustomEvent("rooms:rendered", {detail}));
    if (typeof requestAnimationFrame === "function") requestAnimationFrame(fire);
    else setTimeout(fire, 0);
  }

  if (window.AOS) AOS.refresh();
}

// Gallery
async function loadGallery(containerId){
  try{
    if (!galleryData.length) galleryData = await loadJSON("data/gallery.json");
  }catch(e){ console.error("gallery.json error", e); return; }

  const container = document.getElementById(containerId);
  if (!container) return;
  container.innerHTML = "";

  if (!Array.isArray(galleryData) || galleryData.length === 0){
    galleryData = [
      {src:"images/gallery1.jpg", alt:"Hotel photo 1"},
      {src:"images/gallery2.jpg", alt:"Hotel photo 2"},
      {src:"images/gallery3.jpg", alt:"Hotel photo 3"},
      {src:"images/gallery4.jpg", alt:"Hotel photo 4"},
      {src:"images/gallery5.jpg", alt:"Hotel photo 5"},
      {src:"images/gallery6.jpg", alt:"Hotel photo 6"}
    ];
  }

  const normalized = galleryData.map((img, idx)=> typeof img === "string" ? {src:img, alt:`Hotel photo ${idx+1}`} : img);
  galleryData = normalized;
  const lightbox = document.getElementById("lightbox");
  const photos = normalized.map(item=> item.src);

  normalized.forEach((img, idx)=>{
    const item = el("figure", {class:"gallery-item", "data-index":String(idx), "data-aos":"zoom-in", "data-aos-delay":String(idx*60)}, [
      el("img", {src:img.src, alt:img.alt || "Gallery image"})
    ]);
    item.addEventListener("click", ()=>{
      if (lightbox){
        openLightbox(idx, photos);
      } else {
        window.location.href = "gallery.html";
      }
    });
    container.appendChild(item);
  });

  if (window.AOS) AOS.refresh();
}

// Reviews
async function loadReviews(containerId, lang="ru"){
  try{
    if (!reviewsData.length) reviewsData = await loadJSON("data/reviews.json");
  }catch(e){ console.error("reviews.json error", e); return; }

  const container = document.getElementById(containerId);
  if (!container) return;
  container.innerHTML = "";

  reviewsData.forEach((rv, idx)=>{
    const text = (rv.text && rv.text[lang]) ? rv.text[lang] : (rv.text?.ru || "");
    const name = rv.author || rv.name || "Гость";
    const ratingRaw = typeof rv.rating === "number" ? Math.round(rv.rating) : 0;
    const rating = Math.min(5, Math.max(0, ratingRaw));
    const country = (rv.country || rv.countryCode || "").toString().toUpperCase();
    const flag = country ? `${COUNTRY_FLAGS[country] || "🌍"} ${country}` : "";

    const author = el("div", {class:"testimonial-author"}, [
      el("div", {class:"testimonial-author__avatar", text:getInitials(name)}),
      el("div", {class:"testimonial-author__info"}, [
        el("span", {class:"testimonial-author__name", text:name}),
        flag ? el("span", {class:"testimonial-author__meta", text:flag}) : null
      ].filter(Boolean))
    ]);

    const content = [author];
    if (rating){
      content.push(el("div", {class:"stars", text:"★".repeat(rating)}));
    }
    content.push(el("p", {class:"mb-0", text:text}));

    const card = el("article", {
      class:"testimonial-card",
      "data-aos":"fade-up",
      "data-aos-delay":String(idx*100)
    }, content);

    container.appendChild(card);
  });

  if (window.AOS) AOS.refresh();
}

// Review form (optimistic add)
function initReviewForm(formId, containerId){
  const form = document.getElementById(formId);
  const list = document.getElementById(containerId);
  if (!form || !list) return;
  try{
    const savedName = localStorage.getItem("reviewName");
    const savedEmail = localStorage.getItem("reviewEmail");
    if (savedName && form.querySelector("#reviewName") && !form.querySelector("#reviewName").value){
      form.querySelector("#reviewName").value = savedName;
    }
    if (savedEmail && form.querySelector("#reviewEmail") && !form.querySelector("#reviewEmail").value){
      form.querySelector("#reviewEmail").value = savedEmail;
    }
  }catch(_){ /* ignore */ }
  form.addEventListener("submit", (e)=>{
    e.preventDefault();
    const name = form.querySelector("#reviewName")?.value.trim() || "";
    const text = form.querySelector("#reviewText")?.value.trim() || "";
    const email = form.querySelector("#reviewEmail")?.value.trim() || "";
    const country = (form.querySelector("#reviewCountry")?.value || "").toUpperCase();
    const rating = Number(form.querySelector("input[name='rating']:checked")?.value || 0);
    if (!name || !text) return;

    const flag = country ? `${COUNTRY_FLAGS[country] || "🌍"} ${country}` : "";
    const nodes = [
      el("div", {class:"testimonial-author"}, [
        el("div", {class:"testimonial-author__avatar", text:getInitials(name)}),
        el("div", {class:"testimonial-author__info"}, [
          el("span", {class:"testimonial-author__name", text:name}),
          flag ? el("span", {class:"testimonial-author__meta", text:flag}) : null
        ].filter(Boolean))
      ])
    ];
    if (rating > 0){
      nodes.push(el("div", {class:"stars", text:"★".repeat(Math.min(5, rating))}));
    }
    nodes.push(el("p", {class:"mb-0", text:text}));

    const card = el("article", {class:"testimonial-card", "data-aos":"fade-up"}, nodes);
    list.prepend(card);
    if (window.AOS) AOS.refresh();
    form.reset();
    if (country) form.querySelector("#reviewCountry")?.value = country;
    try{
      if (name) localStorage.setItem("reviewName", name);
      if (email) localStorage.setItem("reviewEmail", email);
    }catch(_){ /* ignore */ }
    showToast("Спасибо за отзыв!");
  });
}

// Booking form: load component, fill rooms, handle submit
async function loadBookingForm(containerId, selectId, lang="ru"){
  const container = document.getElementById(containerId);
  if (!container) return;

  try{
    const res = await fetch("components/booking_form.html", {cache:"no-store"});
    container.innerHTML = await res.text();
  }catch(e){ console.error("booking_form load error", e); return; }

  await loadRooms(null, selectId, lang);

  const form = document.getElementById("bookingForm");
  form?.addEventListener("submit", (e)=>{
    e.preventDefault();
    const data = {
      name: document.getElementById("name").value.trim(),
      email: document.getElementById("email").value.trim(),
      phone: document.getElementById("phone").value.trim(),
      checkin: document.getElementById("checkin").value,
      checkout: document.getElementById("checkout").value,
      room: document.getElementById("room").value,
      guests: document.getElementById("guests").value
    };

    if (new Date(data.checkout) <= new Date(data.checkin)){
      showToast("Дата отъезда должна быть позже даты заезда");
      return;
    }
    if (!data.room){
      showToast("Пожалуйста, выберите номер");
      return;
    }

    // Send booking + create checkout session
    fetch("/api/book",{method:"POST", headers:{"Content-Type":"application/json"}, body: JSON.stringify(data)}).catch(()=>{});
    fetch("/api/create-checkout-session",{method:"POST", headers:{"Content-Type":"application/json"}, body: JSON.stringify({roomId:data.room, nights:1, email:data.email})})
      .then(r=>r.json())
      .then(j=>{ if (j.url) { window.location.href = j.url; } else { showToast("Не удалось открыть оплату"); } })
      .catch(()=> showToast("Ошибка оплаты"));

  });
}

function initHeroBookingForm(){
  const form = document.getElementById("heroBookingForm");
  const roomSelect = document.getElementById("heroRoomSelect");
  if (!form || !roomSelect) return;

  const checkinInput = document.getElementById("heroCheckin");
  const checkoutInput = document.getElementById("heroCheckout");

  const today = new Date();
  const todayIso = today.toISOString().split("T")[0];
  if (checkinInput){
    if (!checkinInput.value) checkinInput.value = todayIso;
    checkinInput.min = todayIso;
  }
  if (checkoutInput){
    const base = checkinInput?.value ? new Date(checkinInput.value) : new Date(todayIso);
    const minCheckout = new Date(base);
    minCheckout.setDate(minCheckout.getDate() + 1);
    const minCheckoutIso = minCheckout.toISOString().split("T")[0];
    checkoutInput.min = minCheckoutIso;
    if (!checkoutInput.value || (checkinInput && new Date(checkoutInput.value) <= new Date(checkinInput.value))){
      checkoutInput.value = minCheckoutIso;
    }
  }
  if (checkinInput && checkoutInput){
    checkinInput.addEventListener("change", ()=>{
      if (!checkinInput.value) return;
      const start = new Date(checkinInput.value);
      const min = new Date(start);
      min.setDate(min.getDate() + 1);
      const iso = min.toISOString().split("T")[0];
      checkoutInput.min = iso;
      if (!checkoutInput.value || new Date(checkoutInput.value) <= start){
        checkoutInput.value = iso;
      }
    });
  }

  if (form.dataset.bound === "true") return;
  form.dataset.bound = "true";

  form.addEventListener("submit", (event)=>{
    event.preventDefault();
    const lang = window.currentLang || "ru";
    const checkin = checkinInput?.value || "";
    const checkout = checkoutInput?.value || "";
    if (!roomSelect.value){
      const message = lang === "en" ? "Please choose a room" : lang === "kz" ? "Бөлме таңдаңыз" : "Пожалуйста, выберите номер";
      showToast(message);
      return;
    }
    if (checkin && checkout && new Date(checkout) <= new Date(checkin)){
      const msg = lang === "en"
        ? "Check-out must be after check-in"
        : lang === "kz"
          ? "Шығу күні келу күнінен кейін болуы керек"
          : "Дата отъезда должна быть позже даты заезда";
      showToast(msg);
      return;
    }

    const params = new URLSearchParams();
    params.set("roomId", roomSelect.value);
    const selectedText = roomSelect.options[roomSelect.selectedIndex]?.text || "";
    if (selectedText) params.set("room", selectedText);
    if (checkin) params.set("checkin", checkin);
    if (checkout) params.set("checkout", checkout);
    const guests = document.getElementById("heroGuests")?.value;
    if (guests) params.set("guests", guests);
    window.location.href = `booking_contacts.html?${params.toString()}`;
  });
}

// Language switch
function updateCurrentFlag(lang){
  const current = document.querySelector(".lang-toggle .current-flag");
  if (!current) return;
  const flag = lang === "en" ? "🇺🇸" : lang === "kz" ? "🇰🇿" : "🇷🇺";
  current.textContent = flag;
  current.setAttribute("data-lang-current", lang);
}

function initLanguageSwitch(){
  document.querySelectorAll(".lang-item[data-lang]").forEach(item=>{
    item.addEventListener("click", async (e)=>{
      e.preventDefault();
      const lang = item.getAttribute("data-lang");
      if (!lang) return;
      window.currentLang = lang;
      try{ localStorage.setItem("lang", lang); }catch(_){ /* ignore */ }
      updateCurrentFlag(lang);
      initLanguage(lang);
      const prevHero = document.getElementById("heroRoomSelect")?.value || "";
      const prevBooking = document.getElementById("roomSelect")?.value || "";
      await loadRooms("roomsContainer", null, lang);
      await loadRooms(null, "heroRoomSelect", lang);
      await loadRooms(null, "roomSelect", lang);
      if (prevHero){
        const heroSelect = document.getElementById("heroRoomSelect");
        if (heroSelect) heroSelect.value = prevHero;
      }
      if (prevBooking){
        const bookingSelect = document.getElementById("roomSelect");
        if (bookingSelect) bookingSelect.value = prevBooking;
      }
      initHeroBookingForm();
      if (document.getElementById("roomsDetailedContainer")){
        await loadRoomsDetailed("roomsDetailedContainer", lang);
      }
      await loadReviews("reviewsContainer", lang);
      await loadBookingForm("bookingFormContainer", "room", lang);
    });
  });
}

// Button ripple coordinates
function enableRipples(){
  document.addEventListener("click", (e)=>{
    const btn = e.target.closest(".ripple");
    if (!btn) return;
    const rect = btn.getBoundingClientRect();
    btn.style.setProperty("--x", `${e.clientX - rect.left}px`);
    btn.style.setProperty("--y", `${e.clientY - rect.top}px`);
    btn.classList.remove("is-anim");
    void btn.offsetWidth;
    btn.classList.add("is-anim");
    setTimeout(()=>btn.classList.remove("is-anim"), 650);
  });
}

// Toast helper (Bootstrap)
function showToast(msg){
  let tc = document.querySelector(".toast-container");
  if (!tc){
    tc = el("div",{class:"toast-container"}); document.body.appendChild(tc);
  }
  const t = el("div",{class:"toast align-items-center border-0", role:"alert","aria-live":"assertive","aria-atomic":"true"}, [
    el("div",{class:"d-flex"}, [
      el("div",{class:"toast-body", text:msg}),
      el("button",{class:"btn-close btn-close-white me-2 m-auto","data-bs-dismiss":"toast","aria-label":"Close"})
    ])
  ]);
  tc.appendChild(t);
  const toast = new bootstrap.Toast(t,{delay:2500});
  toast.show();
  t.addEventListener("hidden.bs.toast", ()=> t.remove());
}

// INIT
document.addEventListener("DOMContentLoaded", async ()=>{
  let preferredLang = "ru";
  try{
    const stored = localStorage.getItem("lang");
    if (stored) preferredLang = stored;
  }catch(_){ /* ignore */ }
  window.currentLang = preferredLang;

  await loadComponent("headerContainer","components/header.html");
  await loadComponent("footerContainer","components/footer.html");

  updateCurrentFlag(preferredLang);
  initLanguage(preferredLang);

  // Sections
  await loadBookingForm("bookingFormContainer", "room", preferredLang);
  const queryRoomId = getQueryParam("roomId");
  const queryRoomName = getQueryParam("room");
  await loadRooms("roomsContainer", null, preferredLang);
  await loadRooms(null, "heroRoomSelect", preferredLang);
  await loadRooms(null, "roomSelect", preferredLang);
  const heroSelect = document.getElementById("heroRoomSelect");
  if (queryRoomId && heroSelect){
    heroSelect.value = queryRoomId;
  }
  initHeroBookingForm();
  prefillBookingForm(queryRoomId, queryRoomName);
  const onRoomsPage = window.location.pathname.endsWith("/rooms.html") || window.location.pathname.endsWith("rooms.html");
  if (onRoomsPage){
    await loadRoomsDetailed("roomsDetailedContainer", preferredLang);
  }
  await loadGallery("galleryGrid");
  await loadReviews("reviewsContainer", preferredLang);
  initReviewForm("reviewForm","reviewsContainer");
  attachRoomListeners("roomsContainer");

  // UI
  enableSmoothScroll();
  enableRipples();
  initLanguageSwitch();

  // AOS
  if (window.AOS) AOS.init({duration:1000, once:true});

  // Secret owner access: triple-click brand OR Ctrl+Shift+O
  let clicks = 0; const brand = document.querySelector(".navbar-brand");
  if (brand){
    brand.addEventListener("click", ()=>{
      clicks++; setTimeout(()=>clicks=0, 800);
      if (clicks>=3) window.location.href = "owner.html";
    });
  }
  document.addEventListener("keydown", (e)=>{
    if (e.ctrlKey && e.shiftKey && (e.key==='O' || e.key==='o')){
      window.location.href = "owner.html";
    }
  });
});

// Detailed rooms renderer for rooms.html
async function loadRoomsDetailed(containerId="roomsDetailedContainer", lang="ru"){
  try{
    if (!roomsData.length) roomsData = await loadJSON("data/rooms.json");
  }catch(e){ console.error("rooms.json error", e); return; }

  const container = document.getElementById(containerId);
  if (!container) return;
  container.innerHTML = "";

  const activeLang = lang || window.currentLang || "ru";

  roomsData.forEach((room, idx)=>{
    const title = room.title?.[activeLang] || room.title?.ru || "Номер";
    const desc  = room.description?.[activeLang] || room.description?.ru || "";
    const features = room.features || ["wifi","tv","ac","kettle","safe","breakfast"];

    const mapIcon = {
      wifi: "bi-wifi", tv:"bi-tv", ac:"bi-snow", kettle:"bi-cup-hot", safe:"bi-shield-lock", breakfast:"bi-egg-fried", balcony:"bi-building"
    };

    const featureList = document.createElement("ul");
    featureList.className = "features-list";
    features.forEach(f=>{
      const li = document.createElement("li");
      const i = document.createElement("i");
      i.className = `bi ${mapIcon[f]||"bi-dot"}`;
      const span = document.createElement("span");
      const human = {wifi:"Wi‑Fi", tv:"TV", ac:"Кондиционер", kettle:"Чайник", safe:"Сейф", breakfast:"Завтрак", balcony:"Балкон"};
      span.textContent = human[f] || f;
      li.append(i, span);
      featureList.appendChild(li);
    });

    const priceNode = room.price ? el("div", {class:"price-tag", text:`от ${room.price} ₼/ночь`}) : null;
    const actions = el("div", {class:"actions"}, [
      priceNode,
      el("a", {href:`booking_contacts.html?roomId=${room.id}`, class:"btn btn-accent ripple"}, [document.createTextNode("Забронировать")])
    ].filter(Boolean));

    const detail = el("article", {
      class:"room-detail",
      "data-room-id": String(room.id),
      "data-aos":"fade-up",
      "data-aos-delay": String(idx*80)
    }, [
      el("div", {class:"room-detail__media"}, [el("img", {src:room.image, alt:title})]),
      el("div", {class:"room-detail__body"}, [
        el("h3", {text:title}),
        el("p", {text:desc}),
        featureList,
        actions
      ])
    ]);

    container.appendChild(detail);
  });

  if (window.AOS) AOS.refresh();

  const highlightId = getQueryParam("id") || getQueryParam("roomId");
  if (highlightId){
    const safeId = String(highlightId).replace(/"/g, '\\"');
    const match = container.querySelector(`[data-room-id="${safeId}"]`);
    if (match){
      match.classList.add("room-highlight");
      match.scrollIntoView({behavior:"smooth", block:"center"});
      setTimeout(()=> match.classList.remove("room-highlight"), 2200);
    }
  }
}

  const highlightId = getQueryParam("id") || getQueryParam("roomId");
  if (highlightId){
    const safeId = String(highlightId).replace(/"/g, '\\"');
    const match = container.querySelector(`[data-room-id="${safeId}"]`);
    if (match){
      match.classList.add("room-highlight");
      match.scrollIntoView({behavior:"smooth", block:"center"});
      setTimeout(()=> match.classList.remove("room-highlight"), 2200);
    }
  }
}


// === Rooms "Подробнее" modal/gallery ===
function openRoomModal(room){
  const modalEl = document.getElementById("roomModal");
  if (!modalEl) return;
  const lang = window.currentLang || "ru";
  const title = modalEl.querySelector(".modal-title");
  const body = modalEl.querySelector(".modal-body");
  if (title) title.textContent = room.title?.[lang] || room.title?.ru || "Номер";
  if (body){
    body.innerHTML = "";
    const imgs = room.extraImages && room.extraImages.length ? room.extraImages : [room.image];
    imgs.forEach(src=>{
      const img = document.createElement("img");
      img.loading = "lazy";
      img.src = src;
      body.appendChild(img);
    });
    const desc = room.description?.[lang] || room.description?.ru || "";
    if (desc){
      const p = document.createElement("p");
      p.className = "mt-2";
      p.textContent = desc;
      body.appendChild(p);
    }
    if (Array.isArray(room.features) && room.features.length){
      const list = document.createElement("ul");
      list.className = "features-list";
      const human = {wifi:"Wi‑Fi", tv:"TV", ac:"Кондиционер", kettle:"Чайник", safe:"Сейф", breakfast:"Завтрак", balcony:"Балкон"};
      room.features.forEach(f=>{
        const li = document.createElement("li");
        li.textContent = human[f] || f;
        list.appendChild(li);
      });
      body.appendChild(list);
    }
    if (room.price){
      const price = document.createElement("div");
      price.className = "fw-semibold mt-2";
      price.textContent = `от ${room.price} ₼/ночь`;
      body.appendChild(price);
    }
  }
  const modal = bootstrap.Modal.getOrCreateInstance(modalEl);
  modal.show();
}

function attachRoomListeners(containerId="roomsContainer"){ 
  const container = document.getElementById(containerId);
  if (!container || container.dataset.roomHandlersBound === "true") return;
  container.dataset.roomHandlersBound = "true";

  container.addEventListener("click", (event)=>{
    const card = event.target.closest("[data-room-index]");
    if (!card) return;
    const idx = Number(card.getAttribute("data-room-index"));
    const room = (window.roomsData || [])[idx];
    if (!room) return;

    const lang = window.currentLang || "ru";
    const bookBtn = event.target.closest(".js-book-room");
    const detailBtn = event.target.closest(".js-room-detail");

    if (bookBtn){
      event.preventDefault();
      const title = room.title?.[lang] || room.title?.ru || `Room ${room.id}`;
      window.location.href = `booking_contacts.html?roomId=${encodeURIComponent(room.id)}&room=${encodeURIComponent(title)}`;
      return;
    }

    if (detailBtn){
      event.preventDefault();
      if (document.getElementById("roomModal")){
        openRoomModal(room);
      } else {
        window.location.href = `rooms.html?id=${encodeURIComponent(room.id)}`;
      }
      return;
    }

    if (event.target.closest(".room-card")){
      window.location.href = `rooms.html?id=${encodeURIComponent(room.id)}`;
    }
  });
}

// Try attach after dynamic loads
document.addEventListener("rooms:rendered", (evt)=>{
  const containerId = evt.detail?.containerId || "roomsContainer";
  attachRoomListeners(containerId);
});

// === Booking: populate rooms, prefill, and send ===
function prefillBookingForm(roomId, roomName){
  const form = document.getElementById("bookingForm");
  if (!form) return;

  const select = document.getElementById("roomSelect");
  if (select){
    if (roomId && select.querySelector(`option[value='${roomId}']`)){
      select.value = roomId;
    } else if (roomName){
      const match = [...select.options].find(opt => opt.textContent.trim().toLowerCase() === roomName.trim().toLowerCase());
      if (match) select.value = match.value;
    }
  }

  const checkin = getQueryParam("checkin");
  const checkout = getQueryParam("checkout");
  const guests = getQueryParam("guests");

  if (checkin){
    const el = document.getElementById("checkin");
    if (el) el.value = checkin;
  }
  if (checkout){
    const el = document.getElementById("checkout");
    if (el) el.value = checkout;
  }
  if (guests){
    const el = document.getElementById("guests");
    if (el) el.value = guests;
  }
}

async function initBookingForm(){
  const form = document.getElementById("bookingForm");
  if (!form) return;

  form.addEventListener("submit", (e)=>{
    e.preventDefault();
    const payload = {
      name: document.getElementById("name")?.value.trim() || "",
      email: document.getElementById("email")?.value.trim() || "",
      phone: document.getElementById("phone")?.value.trim() || "",
      room: document.getElementById("roomSelect")?.value || "",
      checkin: document.getElementById("checkin")?.value || "",
      checkout: document.getElementById("checkout")?.value || "",
      guests: document.getElementById("guests")?.value || "",
      message: document.getElementById("message")?.value.trim() || ""
    };

    if (!payload.room){
      showToast("Пожалуйста, выберите тип номера");
      return;
    }

    if (payload.checkin && payload.checkout && new Date(payload.checkout) <= new Date(payload.checkin)){
      showToast("Дата отъезда должна быть позже даты заезда");
      return;
    }

    fetch("/api/book", {method:"POST", headers:{"Content-Type":"application/json"}, body: JSON.stringify(payload)})
      .catch(()=>{});
    showToast("Заявка отправлена. Мы скоро свяжемся!");
    form.reset();
  });
}

document.addEventListener("DOMContentLoaded", initBookingForm);

// === Gallery Lightbox ===
function openLightbox(index, list){
  const lb = document.getElementById("lightbox");
  if (!lb) return;
  lb.dataset.index = index;
  lb.dataset.total = list.length;
  const img = lb.querySelector("img");
  img.src = list[index];
  lb.classList.add("is-open");
  const prev = lb.querySelector(".lb-prev");
  const next = lb.querySelector(".lb-next");
  const close = lb.querySelector(".lb-close");
  prev.onclick = ()=>{ let i = (+lb.dataset.index+list.length-1)%list.length; lb.dataset.index=i; img.src=list[i]; };
  next.onclick = ()=>{ let i = (+lb.dataset.index+1)%list.length; lb.dataset.index=i; img.src=list[i]; };
  close.onclick = ()=> lb.classList.remove("is-open");
  lb.onclick = (e)=>{ if (e.target===lb) lb.classList.remove("is-open"); };
}

