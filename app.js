const defaultCatalog = [
  { title: "Captain Underpants", copies: 4, type: "Movie", rating: "PG" },
  { title: "Angry Birds", copies: 2, type: "Movie", rating: "PG" },
  { title: "Thriller", copies: 3, type: "Album", artist: "Michael Jackson", songs: "Thriller, Beat It, Billie Jean" },
  { title: "Off the Wall", copies: 2, type: "Album", artist: "Michael Jackson", songs: "Don't Stop 'Til You Get Enough, Rock with You" }
];

const defaultCustomer = {
  name: "Artez Terry",
  plan: "UNLIMITED",
  queue: [],
  rented: []
};

let catalog = JSON.parse(localStorage.getItem("mv_catalog")) || structuredClone(defaultCatalog);
let customer = JSON.parse(localStorage.getItem("mv_customer")) || structuredClone(defaultCustomer);

function saveData() {
  localStorage.setItem("mv_catalog", JSON.stringify(catalog));
  localStorage.setItem("mv_customer", JSON.stringify(customer));
}

function renderMedia() {
  const searchVal = document.getElementById("searchInput").value.toLowerCase();
  const grid = document.getElementById("catalogGrid");

  const visibleItems = catalog.filter(function(item) {
    return item.title.toLowerCase().includes(searchVal);
  });

  visibleItems.sort(function(a, b) {
    return a.title.localeCompare(b.title);
  });

  let cardsHTML = "";
  for (let i = 0; i < visibleItems.length; i++) {
    const item = visibleItems[i];
    const details = item.type === "Movie" ? "Rating: " + item.rating : "Artist: " + item.artist;
    const isOut = item.copies === 0 ? "disabled" : "";

    cardsHTML += `
      <div class="card">
        <span class="badge">${item.type}</span>
        <h3>${item.title}</h3>
        <p>${details}</p>
        <p class="copies">Available Copies: ${item.copies}</p>
        <button onclick="addToQueue('${item.title}')" ${isOut}>+ Add to Queue</button>
      </div>
    `;
  }

  grid.innerHTML = cardsHTML;
  document.getElementById("queueList").innerText = customer.queue.length > 0 ? customer.queue.join(", ") : "Empty";
  document.getElementById("rentedList").innerText = customer.rented.length > 0 ? customer.rented.join(", ") : "None";
}

function addToQueue(title) {
  if (customer.queue.includes(title) || customer.rented.includes(title)) {
    alert("You already have this in your queue or rented.");
    return;
  }

  customer.queue.push(title);
  saveData();
  renderMedia();
}

function processRentals() {
  const maxAllowed = customer.plan === "LIMITED" ? 2 : 999;
  const leftoverQueue = [];

  for (let i = 0; i < customer.queue.length; i++) {
    const title = customer.queue[i];
    const mediaItem = catalog.find(function(m) {
      return m.title === title;
    });

    if (mediaItem && mediaItem.copies > 0 && customer.rented.length < maxAllowed) {
      mediaItem.copies--;
      customer.rented.push(title);
    } else {
      leftoverQueue.push(title);
    }
  }

  customer.queue = leftoverQueue;
  saveData();
  renderMedia();
}

function resetDemo() {
  localStorage.removeItem("mv_catalog");
  localStorage.removeItem("mv_customer");
  catalog = structuredClone(defaultCatalog);
  customer = structuredClone(defaultCustomer);
  renderMedia();
}

renderMedia();