export const translations = {
  aboutLink: { ru: "О нас", en: "About", kz: "Біз туралы" },
  roomsLink: { ru: "Номера", en: "Suites", kz: "Бөлмелер" },
  servicesLink: { ru: "Услуги", en: "Services", kz: "Қызметтер" },
  galleryLink: { ru: "Галерея", en: "Gallery", kz: "Галерея" },
  reviewsLink: { ru: "Отзывы", en: "Reviews", kz: "Пікірлер" },
  bookingLink: { ru: "Бронирование", en: "Booking", kz: "Брондау" },

  heroTitle: {
    ru: "Пятизвёздочный комфорт в сердце Ичеришехера",
    en: "Five-star comfort in the heart of Icherisheher",
    kz: "Ічэрішәхәр жүрегіндегі бес жұлдызды жайлылық"
  },
  heroLead: {
    ru: "Светлые интерьеры и азербайджанское гостеприимство рядом с Девичьей башней и набережной Баку.",
    en: "Bright interiors and Azerbaijani hospitality steps from Maiden Tower and the Baku promenade.",
    kz: "Жарық интерьер және әзірбайжандық қонақжайлылық — Тұғым мұнарасынан бірнеше қадам." 
  },
  bookingButton: { ru: "Забронировать сейчас", en: "Book Now", kz: "Қазір брондау" },
<<<<<<<<< Temporary merge branch 1
  discoverRooms: { ru: "Посмотреть номера", en: "Explore Rooms", kz: "Бөлмелерді қарау" },
  heroBookingTitle: { ru: "Бронирование номера", en: "Book Your Stay", kz: "Бөлмені брондау" },
=========
  discoverRooms: { ru: "Выбрать номер", en: "Choose a suite", kz: "Бөлме таңдаңыз" },
  heroBookingTitle: { ru: "Бронирование номера", en: "Book your stay", kz: "Бөлмені брондау" },
>>>>>>>>> Temporary merge branch 2
  heroSubmit: { ru: "Проверить доступность", en: "Check availability", kz: "Қолжетімділікті тексеру" },
  moreDetails: { ru: "Подробнее", en: "View details", kz: "Толығырақ" },
  bookNow: { ru: "Забронировать", en: "Book", kz: "Брондау" },

  aboutTitle: { ru: "Old Baku Boutique — история и характер", en: "Old Baku Boutique — story and character", kz: "Old Baku Boutique — тарих пен болмыс" },
  aboutText: {
    ru: "Бутик-отель в сердце Ичеришехер с современным дизайном и персональным сервисом. Мы создаём светлые пространства и незабываемые впечатления.",
    en: "Boutique hotel in the heart of Icherisheher with contemporary design and personalised service.",
    kz: "Ічэрішәхәр жүрегіндегі заманауи дизайн мен жеке сервисі бар бутик қонақүй." 
  },

  roomsTitle: { ru: "Коллекция номеров", en: "Suite collection", kz: "Бөлмелер топтамасы" },
  servicesTitle: { ru: "Индивидуальный сервис", en: "Tailored services", kz: "Жеке қызметтер" },
  galleryTitle: { ru: "Галерея Old Baku Boutique", en: "Old Baku Boutique Gallery", kz: "Old Baku Boutique галереясы" },
  reviewsTitle: { ru: "Отзывы гостей", en: "Guest reviews", kz: "Қонақ пікірлері" },
  bookingTitle: { ru: "Связаться с Old Baku Boutique", en: "Contact Old Baku Boutique", kz: "Old Baku Boutique-пен байланысу" },

  name: { ru: "Имя", en: "Name", kz: "Аты" },
  email: { ru: "Email", en: "Email", kz: "Эл. пошта" },
  phone: { ru: "Телефон", en: "Phone", kz: "Телефон" },
  checkin: { ru: "Дата заезда", en: "Check-in", kz: "Келу күні" },
  checkout: { ru: "Дата отъезда", en: "Check-out", kz: "Шығу күні" },
  room: { ru: "Тип номера", en: "Room type", kz: "Бөлме түрі" },
  selectRoom: { ru: "Выберите номер", en: "Choose a suite", kz: "Бөлме таңдаңыз" },
  guests: { ru: "Количество гостей", en: "Guests", kz: "Қонақтар" },
  submit: { ru: "Отправить бронирование", en: "Submit booking", kz: "Брондауды жіберу" },

<<<<<<<<< Temporary merge branch 1
  footerText: { ru: "© 2025 Old Baku Boutique Hotel. Все права защищены.", en: "© 2025 Old Baku Boutique Hotel. All rights reserved.", kz: "© 2025 Old Baku Boutique Hotel. Барлық құқықтар қорғалған." },
=========
  footerText: {
    ru: "© 2025 Old Baku Boutique Hotel. Все права защищены.",
    en: "© 2025 Old Baku Boutique Hotel. All rights reserved.",
    kz: "© 2025 Old Baku Boutique Hotel. Барлық құқықтар қорғалған."
  },
>>>>>>>>> Temporary merge branch 2

  guestOptionOne: { ru: "1 гость", en: "1 guest", kz: "1 қонақ" },
  guestOptionTwo: { ru: "2 гостя", en: "2 guests", kz: "2 қонақ" },
  guestOptionThree: { ru: "3 гостя", en: "3 guests", kz: "3 қонақ" },
  guestOptionFour: { ru: "4 гостя", en: "4 guests", kz: "4 қонақ" }
};

export function initLanguage(defaultLang="ru"){
  window.currentLang = defaultLang;
  const ids = [
    "aboutLink","roomsLink","servicesLink","galleryLink","reviewsLink","bookingLink",
    "heroTitle","heroLead","bookingButton","discoverRooms","heroBookingTitle",
    "aboutTitle","aboutText",
    "roomsTitle","servicesTitle","galleryTitle","reviewsTitle","bookingTitle",
    "footerText"
  ];

  ids.forEach(id=>{
    const el = document.getElementById(id);
    if (!el) return;
    const key = translations[id];
    if (key && key[defaultLang]) el.textContent = key[defaultLang];
  });

  const map = {
    nameLabel:"name", emailLabel:"email", phoneLabel:"phone",
    checkinLabel:"checkin", checkoutLabel:"checkout", roomLabel:"room",
    guestsLabel:"guests", submitBtn:"submit",
    heroCheckinLabel:"checkin", heroCheckoutLabel:"checkout", heroRoomLabel:"room", heroGuestsLabel:"guests",
    heroSubmit:"heroSubmit"
  };
  for (const [labelId, tKey] of Object.entries(map)){
    const el = document.getElementById(labelId);
    if (el && translations[tKey] && translations[tKey][defaultLang]){
      el.textContent = translations[tKey][defaultLang];
    }
  }

  const guestOptions = [
    { value:"1", key:"guestOptionOne" },
    { value:"2", key:"guestOptionTwo" },
    { value:"3", key:"guestOptionThree" },
    { value:"4", key:"guestOptionFour" }
  ];
  const heroGuests = document.getElementById("heroGuests");
  if (heroGuests){
    guestOptions.forEach(({value, key})=>{
      const opt = heroGuests.querySelector(`option[value='${value}']`);
      if (opt && translations[key] && translations[key][defaultLang]){
        opt.textContent = translations[key][defaultLang];
      }
    });
  }
}
