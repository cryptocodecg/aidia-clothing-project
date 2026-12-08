/*
  CHER'S CLOSET — ASSETS.JSON EDITION

  The clothing catalog is loaded from assets.json.
  To add or remove wardrobe items, edit assets.json — you do not need
  to edit this JavaScript file.

  IMPORTANT: Run this project with VS Code Live Server (or another local
  web server). Fetching assets.json is blocked when index.html is opened
  directly using a file:// URL.
*/

const CONFIG_URL = "assets.json";
const CATEGORY_LABELS = {
  tops: "Browse tops",
  bottoms: "Browse bottoms",
  dresses: "Browse dresses",
  shoes: "Browse shoes",
  accessories: "Browse accessories"
};

const state = {
  items: [],
  category: "tops",
  sliderIndex: { upper: 0, lower: 0 },
  selected: { upper: null, lower: null, dress: null, shoes: null, accessory: null },
  saved: loadSavedLooks(),
  mannequinUrl: "",
  backgroundUrl: ""
};

const $ = (selector) => document.querySelector(selector);
const catalogGrid = $("#catalogGrid");
const itemDialog = $("#itemDialog");

function loadSavedLooks() {
  try {
    const saved = JSON.parse(localStorage.getItem("chersClosetSavedLooks") || "[]");
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

function persistSavedLooks() {
  try {
    localStorage.setItem("chersClosetSavedLooks", JSON.stringify(state.saved));
  } catch (error) {
    console.warn("Could not save looks in this browser:", error);
    $("#matchStatus").textContent = "Your browser could not save this look. Check browser storage settings.";
  }
}

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);
}

function findItem(id) {
  return state.items.find(item => item.id === id) || null;
}

function normalizeItem(item, index) {
  const allowed = {
    tops: "upper",
    bottoms: "lower",
    dresses: "dress",
    shoes: "shoes",
    accessories: "accessory"
  };
  if (!item || !allowed[item.category]) return null;

  return {
    id: String(item.id || `item-${index + 1}`),
    name: String(item.name || `Wardrobe item ${index + 1}`),
    category: item.category,
    slot: item.slot || allowed[item.category],
    image: typeof item.image === "string" ? item.image.trim() : "",
    emoji: String(item.emoji || "✨")
  };
}

function itemVisual(item, extraClass = "") {
  const fallback = `<span class="item-emoji">${escapeHTML(item.emoji)}</span>`;
  if (!item.image) return fallback;

  return `<img class="${extraClass}" src="${escapeHTML(item.image)}" alt="${escapeHTML(item.name)}"
    onerror="this.remove(); this.parentElement.insertAdjacentHTML('beforeend', '${fallback.replace(/'/g, "\\'")}')">`;
}

async function loadCatalog() {
  try {
    const response = await fetch(CONFIG_URL, { cache: "no-store" });
    if (!response.ok) throw new Error(`Could not load ${CONFIG_URL} (${response.status})`);
    const config = await response.json();

    if (!config || !Array.isArray(config.items)) {
      throw new Error("assets.json must contain an 'items' array.");
    }

    state.items = config.items.map(normalizeItem).filter(Boolean);

    if (config.mannequin) state.mannequinUrl = config.mannequin;
    if (config.background) {
      state.backgroundUrl = config.background;
      document.body.style.backgroundImage = `url("${config.background}")`;
      document.body.classList.add("custom-background");
    }

    if (!state.items.length) {
      $("#catalogGrid").innerHTML = '<p class="empty-saved">Your catalog is empty. Add items to the items array in assets.json.</p>';
    }

    renderAll();
  } catch (error) {
    console.error(error);
    $("#catalogTitle").textContent = "Catalog could not load";
    $("#itemCount").textContent = "CHECK SETUP";
    $("#catalogGrid").innerHTML = `
      <p class="empty-saved">
        ${escapeHTML(error.message)}<br><br>
        Make sure assets.json is in the same folder as index.html and open the project using VS Code Live Server.
      </p>`;
    $("#matchStatus").textContent = "Please check the assets.json file and run the app with Live Server.";
  }
}

function renderCatalog() {
  const items = state.items.filter(item => item.category === state.category);
  $("#catalogTitle").textContent = CATEGORY_LABELS[state.category] || "Browse wardrobe";
  $("#itemCount").textContent = `${items.length} ITEMS`;
  catalogGrid.innerHTML = "";

  if (!items.length) {
    catalogGrid.innerHTML = '<p class="empty-saved">No items in this category yet. Add one to assets.json.</p>';
    return;
  }

  items.forEach(item => {
    const selected = Object.values(state.selected).includes(item.id);
    const button = document.createElement("button");
    button.type = "button";
    button.className = `catalog-item${selected ? " selected" : ""}`;
    button.innerHTML = `
      <div class="item-image">${itemVisual(item)}</div>
      <span class="item-name">${escapeHTML(item.name)}</span>
      <span class="item-type">${escapeHTML(item.category)}</span>
      ${selected ? '<span class="selected-mark">✓</span>' : ""}
    `;
    button.addEventListener("click", () => selectItem(item));
    catalogGrid.appendChild(button);
  });
}

function selectItem(item) {
  if (item.slot === "dress") {
    state.selected.upper = null;
    state.selected.lower = null;
    state.selected.dress = item.id;
  } else if (item.slot === "upper") {
    state.selected.dress = null;
    state.selected.upper = item.id;
  } else if (item.slot === "lower") {
    state.selected.dress = null;
    state.selected.lower = item.id;
  } else if (["shoes", "accessory"].includes(item.slot)) {
    state.selected[item.slot] = item.id;
  }
  renderAll();
}

function renderPickerSlot(slot, category) {
  const items = state.items.filter(item => item.category === category);
  const track = $(`#${slot}Track`);
  const name = $(`#${slot}Name`);
  const position = $(`#${slot}Position`);
  const previous = $(`#${slot}Prev`);
  const next = $(`#${slot}Next`);
  const selectedItem = findItem(state.selected[slot]);
  const maxIndex = Math.max(0, items.length - 1);

  state.sliderIndex[slot] = Math.min(state.sliderIndex[slot], maxIndex);
  name.textContent = selectedItem ? selectedItem.name : (slot === "upper" ? "Choose a top" : "Choose a bottom");
  position.textContent = items.length ? `${Math.min(state.sliderIndex[slot] + 1, items.length)} / ${items.length}` : "0 / 0";
  previous.disabled = !items.length || state.sliderIndex[slot] <= 0;
  next.disabled = !items.length || state.sliderIndex[slot] >= maxIndex;
  track.innerHTML = "";

  const visibleItems = items.slice(state.sliderIndex[slot], state.sliderIndex[slot] + 3);
  visibleItems.forEach(item => {
    const button = document.createElement("button");
    const isSelected = state.selected[slot] === item.id;
    button.type = "button";
    button.className = `slider-item${isSelected ? " selected" : ""}`;
    button.setAttribute("aria-label", `Choose ${item.name}`);
    button.setAttribute("aria-pressed", String(isSelected));
    button.innerHTML = `<div class="slider-item-image">${itemVisual(item)}</div><span>${escapeHTML(item.name)}</span>${isSelected ? '<b class="slider-check">✓</b>' : ""}`;
    button.addEventListener("click", () => selectItem(item));
    track.appendChild(button);
  });
}

function moveSlider(slot, direction) {
  const category = slot === "upper" ? "tops" : "bottoms";
  const count = state.items.filter(item => item.category === category).length;
  state.sliderIndex[slot] = Math.max(0, Math.min(Math.max(0, count - 1), state.sliderIndex[slot] + direction));
  renderPickerSlot(slot, category);
}

function renderPlaceholderOutfit() {
  const preview = $("#placeholderOutfit");
  preview.innerHTML = "";

  const slots = [
    { key: "dress", className: "preview-dress" },
    { key: "upper", className: "preview-upper" },
    { key: "lower", className: "preview-lower" },
    { key: "shoes", className: "preview-shoes" },
    { key: "accessory", className: "preview-accessory" }
  ];

  slots.forEach(slot => {
    const item = findItem(state.selected[slot.key]);
    if (!item || item.image) return;

    const piece = document.createElement("div");
    piece.className = `preview-piece ${slot.className}`;
    piece.innerHTML = `<span class="preview-emoji">${escapeHTML(item.emoji)}</span><span class="preview-piece-name">${escapeHTML(item.name)}</span>`;
    piece.title = item.name;
    preview.appendChild(piece);
  });
}

function renderOutfit() {
  renderPickerSlot("upper", "tops");
  renderPickerSlot("lower", "bottoms");

  const extras = ["shoes", "accessory"].map(slot => findItem(state.selected[slot])).filter(Boolean);
  $("#extrasSummary").textContent = extras.length ? extras.map(item => item.name).join(" · ") : "No extras selected";

  const layers = $("#outfitLayers");
  layers.innerHTML = "";

  const selectedItems = ["dress", "upper", "lower", "shoes", "accessory"]
    .map(slot => findItem(state.selected[slot])).filter(Boolean);

  selectedItems.forEach((item, index) => {
    if (!item.image) return;
    const img = document.createElement("img");
    img.className = "outfit-layer";
    img.src = item.image;
    img.alt = item.name;
    img.style.zIndex = String(index + 1);
    img.onerror = () => img.remove();
    layers.appendChild(img);
  });

  renderPlaceholderOutfit();

  const hasMannequin = Boolean(state.mannequinUrl);
  $("#mannequinPlaceholder").hidden = hasMannequin;
  const mannequinImage = $("#mannequinImage");
  if (hasMannequin) {
    mannequinImage.src = state.mannequinUrl;
    mannequinImage.hidden = false;
    mannequinImage.onerror = () => {
      mannequinImage.hidden = true;
      $("#mannequinPlaceholder").hidden = false;
    };
  } else {
    mannequinImage.hidden = true;
  }

  const hasDress = Boolean(state.selected.dress);
  const upper = Boolean(state.selected.upper);
  const lower = Boolean(state.selected.lower);
  let message = "✨ Choose an upper and lower piece to build a pair.";
  if (hasDress) message = "💖 A complete dress look! Add shoes or accessories.";
  else if (upper && lower) message = "✨ Your outfit is paired! Try adding shoes and accessories.";
  else if (upper) message = "👖 Great top! Now choose a lower piece.";
  else if (lower) message = "👚 Great bottom! Now choose an upper piece.";
  $("#matchStatus").textContent = message;
}

function renderSavedLooks() {
  const container = $("#savedLooks");
  if (!state.saved.length) {
    container.innerHTML = '<p class="empty-saved">No saved looks yet.</p>';
    return;
  }

  container.innerHTML = "";
  state.saved.forEach((look, index) => {
    const row = document.createElement("div");
    row.className = "saved-look";

    const title = document.createElement("span");
    title.textContent = look.name || `Look ${index + 1}`;

    const actions = document.createElement("span");
    const load = document.createElement("button");
    load.type = "button";
    load.textContent = "Load";
    load.addEventListener("click", () => {
      state.selected = { upper: null, lower: null, dress: null, shoes: null, accessory: null, ...look.selected };
      renderAll();
    });

    const remove = document.createElement("button");
    remove.type = "button";
    remove.textContent = "×";
    remove.setAttribute("aria-label", "Delete saved look");
    remove.addEventListener("click", () => {
      state.saved.splice(index, 1);
      persistSavedLooks();
      renderSavedLooks();
    });

    actions.append(load, remove);
    row.append(title, actions);
    container.appendChild(row);
  });
}

function renderAll() {
  renderCatalog();
  renderOutfit();
  renderSavedLooks();

  document.querySelectorAll(".category-tab").forEach(tab => {
    tab.classList.toggle("active", tab.dataset.category === state.category);
  });
}

function setCategory(category) {
  if (!CATEGORY_LABELS[category]) return;
  state.category = category;
  renderCatalog();
  document.querySelectorAll(".category-tab").forEach(tab => {
    tab.classList.toggle("active", tab.dataset.category === category);
  });
}

function openItemDialog(category) {
  const items = state.items.filter(item => item.category === category);
  $("#dialogTitle").textContent = CATEGORY_LABELS[category] || "Choose an item";
  $("#dialogDescription").textContent = "Choose an item. Your other outfit selections will stay in place.";

  const grid = $("#dialogGrid");
  grid.innerHTML = "";

  items.forEach(item => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "catalog-item";
    button.innerHTML = `<div class="item-image">${itemVisual(item)}</div><span class="item-name">${escapeHTML(item.name)}</span>`;
    button.addEventListener("click", () => {
      selectItem(item);
      itemDialog.close();
    });
    grid.appendChild(button);
  });

  if (!items.length) grid.innerHTML = '<p>No items in this category yet. Add one to assets.json.</p>';
  itemDialog.showModal();
}

function randomItem(category) {
  const options = state.items.filter(item => item.category === category);
  return options.length ? options[Math.floor(Math.random() * options.length)] : null;
}

function dressMe() {
  const dressChoice = Math.random() < 0.18 ? randomItem("dresses") : null;

  if (dressChoice) {
    state.selected.dress = dressChoice.id;
    state.selected.upper = null;
    state.selected.lower = null;
  } else {
    state.selected.dress = null;
    const top = randomItem("tops");
    const bottom = randomItem("bottoms");
    state.selected.upper = top ? top.id : null;
    state.selected.lower = bottom ? bottom.id : null;
  }

  const shoes = randomItem("shoes");
  const accessory = randomItem("accessories");
  state.selected.shoes = shoes ? shoes.id : null;
  state.selected.accessory = accessory ? accessory.id : null;
  renderAll();
}

function resetOutfit() {
  state.selected = { upper: null, lower: null, dress: null, shoes: null, accessory: null };
  renderAll();
}

function saveLook() {
  const hasMainPiece = state.selected.dress || (state.selected.upper && state.selected.lower);
  if (!hasMainPiece) {
    $("#matchStatus").textContent = "Choose both an upper and lower piece (or a dress) before saving.";
    return;
  }

  const suggestedName = `Look ${state.saved.length + 1}`;
  const name = prompt("Name this outfit:", suggestedName);
  if (name === null) return;

  state.saved.unshift({
    name: name.trim() || suggestedName,
    selected: { ...state.selected }
  });

  persistSavedLooks();
  renderSavedLooks();
  $("#matchStatus").textContent = "♡ Your look has been saved in this browser.";
}

function handleImageUpload(input, callback) {
  const file = input.files && input.files[0];
  if (!file) return;

  if (!file.type.startsWith("image/")) {
    alert("Please choose an image file.");
    input.value = "";
    return;
  }

  const reader = new FileReader();
  reader.onload = () => callback(reader.result);
  reader.readAsDataURL(file);
  input.value = "";
}

$("#upperPrev").addEventListener("click", () => moveSlider("upper", -1));
$("#upperNext").addEventListener("click", () => moveSlider("upper", 1));
$("#lowerPrev").addEventListener("click", () => moveSlider("lower", -1));
$("#lowerNext").addEventListener("click", () => moveSlider("lower", 1));

document.querySelectorAll(".category-tab").forEach(tab => {
  tab.addEventListener("click", () => setCategory(tab.dataset.category));
});

document.querySelectorAll(".browse-button, .extra-chip").forEach(button => {
  button.addEventListener("click", () => openItemDialog(button.dataset.category));
});

$("#dressMeBtn").addEventListener("click", dressMe);
$("#resetBtn").addEventListener("click", resetOutfit);
$("#saveBtn").addEventListener("click", saveLook);

$("#uploadBackgroundBtn").addEventListener("click", () => $("#backgroundUpload").click());
$("#backgroundUpload").addEventListener("change", event => {
  handleImageUpload(event.target, dataUrl => {
    state.backgroundUrl = dataUrl;
    document.body.style.backgroundImage = `url("${dataUrl}")`;
    document.body.classList.add("custom-background");
  });
});

$("#mannequinUpload").addEventListener("change", event => {
  handleImageUpload(event.target, dataUrl => {
    state.mannequinUrl = dataUrl;
    renderOutfit();
  });
});

loadCatalog();
