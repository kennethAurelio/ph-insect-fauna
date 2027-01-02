(() => {
  // Paste your Google Apps Script web app URL here (it ends in /exec)
  const SCRIPT_URL =
    "https://script.google.com/macros/s/AKfycbzY9vn-0hFllbbzosWlR0sVGpoTVbtGGeXe0J0EkuwCWUvxkPLgLeMgBCDTqA1TquL9/exec";

  // Also used by contribute.js
  window.sendToCatalog = async (message) => {
    // No Content-Type header: Apps Script cannot answer a CORS preflight
    const response = await fetch(SCRIPT_URL, {
      method: "POST",
      body: JSON.stringify(message),
    });
    const result = await response.json();
    if (!result.success) throw new Error(result.message);
  };

  const style = document.createElement("style");
  style.textContent = `
    #suggest { width: min(440px, calc(100% - 32px)); padding: 24px; }
    #suggest form { display: flex; flex-direction: column; gap: 14px; }
    #suggest h2 { font-size: 22px; }
    #suggest label { display: flex; flex-direction: column; gap: 4px; font-size: 14px; font-weight: 500; }
    #suggest input, #suggest textarea { width: 100%; padding: 10px 12px; border: 1px solid #8A8F86; font: 14px Inter, sans-serif; }
    #suggest .actions { display: flex; justify-content: flex-end; gap: 8px; }
    #suggest button { min-height: 44px; padding: 0 20px; border: 1px solid var(--green); background: #fff; color: var(--green); cursor: pointer; }
    #suggest button[type="submit"] { background: var(--green); color: #fff; }
    #suggest .note { margin: 0; font-size: 14px; color: var(--muted); }
    #s-thanks { display: flex; flex-direction: column; align-items: center; gap: 14px; text-align: center; }
    #suggest [hidden] { display: none; }
    #s-status { margin: 0; font-size: 14px; min-height: 20px; }
  `;
  document.head.append(style);

  const dialog = document.createElement("dialog");
  dialog.id = "suggest";
  dialog.setAttribute("aria-labelledby", "s-title");
  dialog.innerHTML = `
    <form>
      <h2 id="s-title">Suggest an ID</h2>
      <span id="s-record" class="mono"></span>
      <p class="note">Know this insect, or can you confirm its ID? We would appreciate your help. Every suggestion or confirmation makes this record more accurate. Fill in only what you know.</p>
      <label>Your name (for credit, optional) <input name="person" autocomplete="name"></label>
      <label>Your email <input type="email" name="email" autocomplete="email" placeholder="you@example.com" required></label>
      <label>Common name <input name="commonName"></label>
      <label>Order <input name="order"></label>
      <label>Family <input name="family"></label>
      <label>Subfamily <input name="subfamily"></label>
      <label>Taxon authority <input name="taxonAuthority"></label>
      <label>Endemism <input name="endemism"></label>
      <label>Life stage <input name="lifeStage"></label>
      <label>Sex <input name="sex"></label>
      <label>Habitat <input name="habitat"></label>
      <label>Additional notes <textarea name="notes" rows="3"></textarea></label>
      <input type="text" name="_honey" tabindex="-1" autocomplete="off" hidden>
      <p id="s-status" role="status"></p>
      <div class="actions">
        <button type="button" id="s-cancel">Close</button>
        <button type="submit">Send</button>
      </div>
    </form>
    <div id="s-thanks" hidden>
      <h2>Thank you!</h2>
      <p class="note">Your suggestion has been sent. It will be reviewed before the record is updated.</p>
      <button type="button" id="s-done">Done</button>
    </div>`;
  document.body.append(dialog);

  const form = dialog.querySelector("form");
  const status = dialog.querySelector("#s-status");
  const send = dialog.querySelector('[type="submit"]');
  const thanks = dialog.querySelector("#s-thanks");
  let current = {};
  const FIELDS = [
    "commonName",
    "order",
    "family",
    "subfamily",
    "taxonAuthority",
    "endemism",
    "lifeStage",
    "sex",
    "habitat",
  ];

  // Reads the current values from the open specimen popup
  function readSpecimen() {
    const cell = (label) => {
      const row = [...document.querySelectorAll("#d-table tr")].find(
        (tr) => tr.querySelector("th").textContent === label,
      );
      return row ? row.querySelector("td").textContent : "";
    };
    return {
      id: document.getElementById("d-id").textContent,
      commonName: document.getElementById("d-name").textContent,
      order: cell("Order"),
      family: cell("Family"),
      subfamily: cell("Subfamily"),
      taxonAuthority: cell("Authority"),
      endemism: cell("Endemism"),
      lifeStage: cell("Life stage"),
      sex: cell("Sex"),
      habitat: cell("Habitat"),
    };
  }

  document.getElementById("d-suggest").addEventListener("click", (event) => {
    event.preventDefault();
    current = readSpecimen();
    form.reset();
    form.hidden = false;
    thanks.hidden = true;
    dialog.setAttribute("aria-labelledby", "s-title");
    status.textContent = "";
    send.disabled = false;
    dialog.querySelector("#s-record").textContent = current.id;
    for (const key of FIELDS) {
      form.elements[key].placeholder = current[key];
    }
    dialog.showModal();
  });

  dialog.querySelector("#s-cancel").onclick = () => dialog.close();
  dialog.querySelector("#s-done").onclick = () => dialog.close();

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const value = (key) => form.elements[key].value.trim();
    if (![...FIELDS, "notes"].some(value)) {
      status.textContent = "Please fill in at least one field.";
      return;
    }
    send.disabled = true;
    status.textContent = "Sending...";
    const line = (key) =>
      value(key) || `(no suggestion, currently: ${current[key] || "none"})`;

    try {
      if (!value("_honey")) {
        await window.sendToCatalog({
          subject: `[PH Insect Fauna] ID suggestion for ${current.id}: ${current.commonName}`,
          replyTo: value("email"),
          fields: {
            Email: value("email"),
            Name: value("person") || "(not given)",
            Record: current.id,
            "Common name": line("commonName"),
            Order: line("order"),
            Family: line("family"),
            Subfamily: line("subfamily"),
            "Taxon authority": line("taxonAuthority"),
            Endemism: line("endemism"),
            "Life stage": line("lifeStage"),
            Sex: line("sex"),
            Habitat: line("habitat"),
            "Additional notes": value("notes") || "(none)",
          },
        });
      }
      form.hidden = true;
      thanks.hidden = false;
      thanks.querySelector("h2").id = "s-thanks-title";
      dialog.setAttribute("aria-labelledby", "s-thanks-title");
      dialog.querySelector("#s-done").focus();
    } catch {
      send.disabled = false;
      status.textContent = "Could not send. Please try again later.";
    }
  });
})();
