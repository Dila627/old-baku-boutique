// js/main.js

// инициализация AOS, раз уж он у тебя подключен
if (window.AOS) {
  AOS.init({
    duration: 700,
    once: true
  });
}

// параллакс для hero
const hero = document.querySelector('[data-parallax-bg]');
if (hero) {
  // читаем скорость из атрибута, как ты хотела: data-parallax-bg="-0.08"
  const speedAttr = hero.getAttribute('data-parallax-bg');
  const speed = speedAttr ? parseFloat(speedAttr) : -0.15;

  const onScroll = () => {
    const y = window.scrollY * speed;
    hero.style.transform = `translateY(${y}px)`;
  };

  // первый вызов
  onScroll();

  window.addEventListener('scroll', onScroll, { passive: true });
} else {
  // если вдруг hero нет
  console.warn('Parallax hero not found');
}

// эффект для кнопок .ripple (у тебя они уже в верстке)
document.querySelectorAll('.ripple').forEach((btn) => {
  btn.addEventListener('click', function (e) {
    const circle = document.createElement('span');
    const diameter = Math.max(this.clientWidth, this.clientHeight);
    const radius = diameter / 2;

    circle.style.width = circle.style.height = `${diameter}px`;
    circle.style.left = `${e.clientX - this.getBoundingClientRect().left - radius}px`;
    circle.style.top = `${e.clientY - this.getBoundingClientRect().top - radius}px`;
    circle.classList.add('ripple-circle');

    // очистим предыдущий
    const existed = this.querySelector('.ripple-circle');
    if (existed) {
      existed.remove();
    }

    this.appendChild(circle);

    setTimeout(() => circle.remove(), 600);
  });
});
