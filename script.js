const cards = document.querySelectorAll(".project-card");

cards.forEach((card, index) => {
  card.style.transitionDelay = `${index * 80}ms`;
  card.animate(
    [
      { opacity: 0, transform: "translateY(16px)" },
      { opacity: 1, transform: "translateY(0)" },
    ],
    {
      duration: 520,
      delay: 160 + index * 80,
      easing: "cubic-bezier(.2,.8,.2,1)",
      fill: "both",
    },
  );
});
