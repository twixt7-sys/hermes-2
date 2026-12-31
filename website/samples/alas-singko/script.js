// The bakery's clock. The page is complete without it: then the dial simply shows the first bread of the day.
(() => {
  const breads = [...document.querySelectorAll(".bread")], hand = document.querySelector(".hand"), [when, name, cost] = document.querySelector(".now").children;
  const hour = +new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Manila", hour: "2-digit", hourCycle: "h23" }).format(new Date()), OPEN = 5, CLOSE = 19;
  const clock = (h) => (h === 12 ? "noon" : h > 12 ? `${h - 12} PM` : `${h} AM`);
  const show = (bread, says) => {
    breads.forEach((other) => { other.classList.toggle("on", other === bread); other.ariaPressed = String(other === bread); });
    hand.style.setProperty("--a", bread.style.getPropertyValue("--a"));
    when.textContent = says;
    name.textContent = bread.dataset.name;
    cost.textContent = bread.dataset.price;
  };
  // The last one that came out is the warm one. At night it is the first of tomorrow.
  const open = hour >= OPEN && hour < CLOSE, warm = open ? breads.findLast((bread) => +bread.dataset.hour <= hour) : breads[0];
  show(warm, open ? "Warm now" : "First out, at 5 AM");
  if (open) document.querySelector(`.breads [data-hour="${warm.dataset.hour}"]`).classList.add("warm");
  breads.forEach((bread) => bread.addEventListener("click", () => show(bread, open && bread === warm ? "Warm now" : `Out at ${clock(+bread.dataset.hour)}`)));

  document.querySelector("form").addEventListener("submit", (event) => {
    event.preventDefault();
    document.querySelector("[role=status]").textContent = "This is a sample, so nothing was sent. On your website this arrives as an email.";
  });
})();
