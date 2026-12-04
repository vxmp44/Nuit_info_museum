/* MUSEUM 2046 : le Mur du futur (idées des visiteurs).
   Version 1 : les idées sont gardées dans le navigateur (localStorage), rien n'est envoyé sur Internet. */
(() => {
  const KEY = "m2046-wall";
  const form = document.getElementById("idea-form");
  const nameInput = document.getElementById("idea-name");
  const textInput = document.getElementById("idea-text");
  const catInput = document.getElementById("idea-cat");
  const error = document.getElementById("idea-error");
  const counter = document.getElementById("idea-count");
  const wall = document.getElementById("ideas");
  const total = document.getElementById("ideas-total");

  // Idées d'exemple (écrites par l'équipe, non supprimables)
  const EXAMPLES = [
    { id: "ex1", name: "L'équipe", text: "Une montre qui prévient quand on n'a pas bu d'eau depuis trop longtemps.", room: "sante", example: true },
    { id: "ex2", name: "L'équipe", text: "Des trottoirs qui produisent de l'électricité à chaque pas.", room: "planete", example: true },
    { id: "ex3", name: "L'équipe", text: "Un parapluie qui se replie tout seul dès qu'il ne pleut plus.", room: "insolite", example: true }
  ];

  // Modération simple : mots interdits, liens, répétitions
  const BANNED = ["con", "connard", "connasse", "pute", "salope", "encule", "enculé", "merde", "fdp", "nique", "batard", "bâtard", "pd"];
  const norm = (s) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  function moderate(text, name) {
    const words = norm(text + " " + name).split(/[^a-z0-9]+/);
    if (words.some((w) => BANNED.map(norm).includes(w))) return "Merci de rester poli : votre message contient un mot interdit.";
    if (/https?:\/\/|www\./i.test(text + name)) return "Les liens ne sont pas autorisés sur le mur.";
    if (/(.)\1{6,}/.test(text)) return "Votre message contient trop de caractères répétés.";
    if (/@|\b\d{10}\b/.test(text + name)) return "Ne partagez pas d'adresse e-mail ni de numéro de téléphone.";
    return "";
  }

  catInput.innerHTML = ROOMS.map((r) => `<option value="${r.id}">${M.room(r.id).name}</option>`).join("");

  const mine = () => M.load(KEY, []);

  function render() {
    const ideas = [...mine().slice().reverse(), ...EXAMPLES];
    total.textContent = `${ideas.length} objet${ideas.length > 1 ? "s" : ""} proposé${ideas.length > 1 ? "s" : ""} pour 2046 · ◇ tous imaginaires`;
    wall.innerHTML = ideas.map((i) => {
      const room = M.room(i.room) || ROOMS[0];
      return `<article class="idea glass" style="--c:${room.color}">
        <span class="tag">${M.escape(room.short)}</span>
        <p>${M.escape(i.text)}</p>
        <footer>
          <span>${M.escape(i.name || "Anonyme")}${i.example ? " · exemple de l'équipe" : ""}</span>
          ${i.example ? "" : `<button class="remove" type="button" data-id="${i.id}">Retirer<span class="visually-hidden"> l'idée : ${M.escape(i.text.slice(0, 40))}</span></button>`}
        </footer>
      </article>`;
    }).join("");
  }

  textInput.addEventListener("input", () => (counter.textContent = `${textInput.value.length} / 280`));

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = nameInput.value.trim().slice(0, 30);
    const text = textInput.value.trim();
    let msg = "";
    if (text.length < 10) msg = "Décrivez votre invention en au moins 10 caractères.";
    else if (text.length > 280) msg = "Votre idée doit faire 280 caractères maximum.";
    else msg = moderate(text, name);
    if (!msg && Date.now() - M.load("m2046-wall-last", 0) < 8000) msg = "Patientez quelques secondes avant de publier une nouvelle idée.";
    if (!msg && mine().some((i) => norm(i.text) === norm(text))) msg = "Cette idée est déjà sur le mur.";

    error.textContent = msg;
    textInput.setAttribute("aria-invalid", msg ? "true" : "false");
    if (msg) { textInput.focus(); return; }

    const list = mine();
    list.push({ id: "i" + Date.now(), name, text, room: catInput.value });
    if (!M.save(KEY, list.slice(-60))) { error.textContent = "Impossible d'enregistrer l'idée sur ce navigateur."; return; }
    M.save("m2046-wall-last", Date.now());
    form.reset(); counter.textContent = "0 / 280";
    render();
    M.toast("C'est noté. Votre objet est affiché sur le mur.");
  });

  wall.addEventListener("click", (e) => {
    const b = e.target.closest(".remove");
    if (!b) return;
    M.save(KEY, mine().filter((i) => i.id !== b.dataset.id));
    render();
    M.toast("Idée retirée du mur.");
    textInput.focus();
  });

  render();
})();
