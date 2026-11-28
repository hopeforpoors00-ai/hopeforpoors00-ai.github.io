function element(tag, text, className) {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (className) node.className = className;
  return node;
}

function webUrl(value) {
  const url = new URL(value, location.origin);
  if (!["https:", "http:"].includes(url.protocol)) throw new Error("Invalid content URL");
  return url.href;
}

function eventCard(item) {
  const card = element("article", "", "event");
  const date = element("div", "", "event__date");
  date.append(element("strong", item.month), element("span", item.year));
  const copy = element("div");
  copy.append(element("h3", item.title), element("p", item.description));
  const link = element("a", item.linkText || "Join", "btn btn--ghost");
  link.href = webUrl(item.link || "/get-involved#volunteer");
  card.append(date, copy, link);
  return card;
}

function photoCard(item) {
  const figure = element("figure");
  figure.dataset.cat = item.category || "community";
  figure.tabIndex = 0;
  figure.setAttribute("role", "button");
  figure.setAttribute("aria-label", "View photo: " + item.caption);
  const img = element("img");
  img.src = webUrl(item.image);
  img.dataset.full = webUrl(item.fullImage || item.image);
  img.alt = item.alt || item.caption;
  img.loading = "lazy";
  if (item.width && item.height) { img.width = item.width; img.height = item.height; }
  figure.append(img, element("figcaption", item.caption));
  return figure;
}

export async function loadGallery() {
  const response = await fetch("/content/events-gallery.json", {cache: "no-cache"});
  if (!response.ok) throw new Error("Gallery unavailable");
  const data = await response.json();
  const events = data.events.map(eventCard);
  const photos = data.photos.map(photoCard);
  const eventPhotos = data.eventPhotos.map(photoCard);
  document.querySelector(".events").replaceChildren(...(events.length ? events : [element("p", "No upcoming events are listed.")]));
  document.querySelector(".masonry").replaceChildren(...photos);
  if (eventPhotos.length) {
    const gallery = element("div", "", "masonry");
    gallery.append(...eventPhotos);
    document.querySelector(".event-photos").replaceChildren(gallery);
  }
}
