const REPO = "kennethAurelio/ph-insect-fauna";

const $ = (id) => document.getElementById(id);
let specimens = [];
let activeOrder = "All";

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function badge(node, status) {
  node.className = "badge " + status.toLowerCase();
  node.textContent = status;
}

function photo(s) {
  const box = el("span", "photo");
  const img = el("img");
  img.src = s.image;
  img.alt = s.commonName || "Unidentified " + s.order;
  img.loading = "lazy";
  img.onerror = () => box.replaceChildren("No photo yet");
  box.append(img);
  return box;
}

function card(s) {
  const button = el("button", "card");
  button.type = "button";

  const body = el("span", "body");
  const row = el("span", "row");
  const status = el("span");
  badge(status, s.status);
  row.append(el("span", "mono", s.id), status);

  body.append(
    row,
    el("span", "name", s.commonName || "Pending identification"),
    el("em", "sci", s.scientificName || "Order " + s.order),
    el("span", "credit", "Photo by " + s.photographer),
    el("span", "meta", `${s.order} · ${s.location} · ${s.date}`),
  );
  button.append(photo(s), body);
  button.onclick = () => openDetail(s);
  return button;
}

function openDetail(s) {
  $("d-photo").replaceChildren(photo(s));
  $("d-id").textContent = s.id;
  badge($("d-status"), s.status);
  $("d-name").textContent = s.commonName || "Pending identification";
  $("d-sci").textContent = s.scientificName || "";

  const rows = [
    ["Order", s.order],
    ["Family", s.family],
    ["Subfamily", s.subfamily],
    ["Authority", s.taxonAuthority],
    ["Endemism", s.endemism],
    ["Life stage", s.lifeStage],
    ["Sex", s.sex],
    ["Habitat", s.habitat],
    ["Locality", s.location],
    ["Date", s.date],
    ["Photographer", s.photographer],
  ];
  $("d-table").replaceChildren(
    ...rows
      .filter(([, value]) => value)
      .map(([label, value]) => {
        const tr = el("tr");
        tr.append(el("th", "", label), el("td", "", value));
        return tr;
      }),
  );

  $("d-notes").textContent = s.notes;
  $("d-suggest").href =
    `https://github.com/${REPO}/issues/new?title=` +
    encodeURIComponent("ID suggestion: " + s.id);
  $("detail").showModal();
}

function render() {
  const query = $("search").value.trim().toLowerCase();
  const matches = specimens.filter((s) => {
    const text = [
      s.id,
      s.commonName,
      s.scientificName,
      s.order,
      s.family,
      s.subfamily,
      s.location,
    ]
      .join(" ")
      .toLowerCase();
    return (
      (activeOrder === "All" || s.order === activeOrder) && text.includes(query)
    );
  });
  $("grid").replaceChildren(...matches.map(card));
  $("message").textContent = "No records match your search.";
  $("message").hidden = matches.length > 0;
}

function renderFilters() {
  const orders = ["All", ...new Set(specimens.map((s) => s.order))];
  $("filters").replaceChildren(
    ...orders.map((order) => {
      const button = el("button", "", order);
      button.type = "button";
      button.setAttribute("aria-pressed", order === activeOrder);
      button.onclick = () => {
        activeOrder = order;
        for (const b of $("filters").children)
          b.setAttribute("aria-pressed", b === button);
        render();
      };
      return button;
    }),
  );
}

$("search").addEventListener("input", render);
$("close").onclick = () => $("detail").close();

fetch("data.json")
  .then((res) => {
    if (!res.ok) throw new Error(res.status);
    return res.json();
  })
  .then((data) => {
    specimens = data;
    renderFilters();
    render();
  })
  .catch(() => {
    $("message").textContent =
      "Could not load data.json. Open the site through a local server.";
    $("message").hidden = false;
  });

function markNav() {
  let current = "";
  for (const id of ["catalog", "why"]) {
    if ($(id).getBoundingClientRect().top <= window.innerHeight / 2)
      current = "#" + id;
  }
  for (const link of document.querySelectorAll(".site-header nav a")) {
    link.classList.toggle("active", link.getAttribute("href") === current);
  }
}
window.addEventListener("scroll", markNav, { passive: true });
markNav();
