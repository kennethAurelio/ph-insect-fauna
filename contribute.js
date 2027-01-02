// "Help grow the catalog" button and submission form (photo + details by email).
(() => {
  const style = document.createElement("style");
  style.textContent = `
    .contribute { text-align: center; padding: 0 24px 64px; }
    .contribute h2 { font-size: 26px; margin-bottom: 8px; }
    .contribute p { margin: 0 0 16px; color: var(--muted); }
    .contribute button, #contribute button { min-height: 44px; padding: 0 24px; border: 1px solid var(--green); background: var(--green); color: #fff; font: 500 14px Inter, sans-serif; cursor: pointer; }
    #contribute { width: min(480px, calc(100% - 32px)); padding: 24px; }
    #contribute form, #contribute fieldset { display: flex; flex-direction: column; gap: 14px; }
    #contribute fieldset { margin: 0; padding: 0; border: 0; min-width: 0; }
    #contribute [hidden] { display: none; }
    #contribute h2 { font-size: 22px; }
    #contribute .note { margin: 0; font-size: 14px; color: var(--muted); }
    #contribute label { display: flex; flex-direction: column; gap: 4px; font-size: 14px; font-weight: 500; }
    #contribute label.inline { flex-direction: row; align-items: center; gap: 10px; min-height: 32px; font-weight: 400; }
    #contribute input:not([type="radio"], [type="checkbox"]), #contribute select { width: 100%; padding: 10px 12px; border: 1px solid #8A8F86; font: 14px Inter, sans-serif; }
    #contribute .actions { display: flex; justify-content: flex-end; gap: 8px; }
    #contribute button.secondary { background: #fff; color: var(--green); }
    #c-error { margin: 0; font-size: 14px; color: #9B1C1C; }
  `;
  document.head.append(style);

  const section = document.createElement("section");
  section.className = "contribute";
  section.innerHTML = `
    <h2>Want to help us grow the catalog?</h2>
    <p>Share your photo of an insect, whether or not you know what it is.</p>
    <button type="button">Submit a photo</button>`;
  document.getElementById("catalog").after(section);

  const dialog = document.createElement("dialog");
  dialog.id = "contribute";
  dialog.setAttribute("aria-label", "Submit an insect photo");
  dialog.innerHTML = `
    <form>
      <h2>Submit an insect photo</h2>
      <p class="note">Do you want us to help you identify an insect, or would you like to help grow our catalog? Send us your photo and fill in what you know.</p>
      <input type="text" name="_honey" tabindex="-1" autocomplete="off" hidden>
      <label>Photo (JPG or PNG, up to 5 MB) <input type="file" name="attachment" accept="image/jpeg,image/png" required></label>
      <div>
        <label class="inline"><input type="radio" name="Knows the insect" value="Yes" required> I know what insect this is</label>
        <label class="inline"><input type="radio" name="Knows the insect" value="No"> I don't know it</label>
      </div>
      <fieldset id="c-id" hidden disabled>
        <label>Common name <input name="Common name"></label>
        <label>Order <input name="Order"></label>
        <label>Family <input name="Family"></label>
        <label>Subfamily <input name="Subfamily"></label>
        <label>Scientific name <input name="Scientific name"></label>
        <label>Taxon authority <input name="Taxon authority" placeholder="e.g. Linnaeus, 1758"></label>
        <label>Endemism <input name="Endemism" placeholder="e.g. Native, Philippine Endemic"></label>
      </fieldset>
      <label>Life stage (optional)
        <select name="Life stage"><option value="">Not sure</option><option>Adult</option><option>Nymph</option><option>Larva</option><option>Pupa</option><option>Egg</option></select>
      </label>
      <label>Sex (optional)
        <select name="Sex"><option value="">Not sure</option><option>Male</option><option>Female</option></select>
      </label>
      <label>Habitat (optional) <input name="Habitat" placeholder="e.g. garden, tree trunk"></label>
      <label>Date captured <input type="date" name="Date captured" required></label>
      <label>Photographer <input name="Photographer" autocomplete="name" required></label>
      <label>Where was it taken? <input name="Location" placeholder="Barangay, town, province" required></label>
      <label>Your email <input type="email" name="email" autocomplete="email" required></label>
      <label class="inline"><input type="checkbox" name="Permission" value="May be published with credit" required> You may publish this photo with credit</label>
      <p id="c-error" role="alert"></p>
      <div class="actions">
        <button type="button" class="secondary" id="c-close">Close</button>
        <button type="submit" id="c-send">Send</button>
      </div>
    </form>
    <div id="c-thanks" hidden>
      <h2>Thank you!</h2>
      <p>Your photo has been sent. It will be reviewed before it appears in the catalog.</p>
      <button type="button" id="c-done">Done</button>
    </div>`;
  document.body.append(dialog);

  const find = (selector) => dialog.querySelector(selector);
  const form = find("form");
  const file = find('[type="file"]');
  const send = find("#c-send");

  find('[name="Date captured"]').max = new Date().toLocaleDateString("en-CA");

  function toggleId() {
    const knows = form.elements["Knows the insect"].value === "Yes";
    find("#c-id").hidden = !knows;
    find("#c-id").disabled = !knows;
  }

  function open() {
    form.hidden = false;
    find("#c-thanks").hidden = true;
    find("#c-error").textContent = "";
    dialog.showModal();
  }

  // Turns the chosen photo into text so it can be sent with the other fields
  const readPhoto = (chosen) =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () =>
        resolve({
          name: chosen.name,
          type: chosen.type,
          data: reader.result.split(",")[1],
        });
      reader.onerror = reject;
      reader.readAsDataURL(chosen);
    });

  section.querySelector("button").onclick = open;
  find("#c-close").onclick = find("#c-done").onclick = () => dialog.close();
  form.addEventListener("change", toggleId);
  file.addEventListener("change", () => {
    const tooBig = file.files[0] && file.files[0].size > 5 * 1024 * 1024;
    find("#c-error").textContent = tooBig
      ? "That photo is over 5 MB. Please choose a smaller one."
      : "";
    if (tooBig) file.value = "";
  });
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    send.disabled = true;
    send.textContent = "Sending...";
    find("#c-error").textContent = "";

    const data = new FormData(form);
    const fields = {};
    for (const [label, value] of data) {
      if (!["attachment", "_honey", "email"].includes(label))
        fields[label] = value || "(not given)";
    }
    fields.Email = data.get("email");

    try {
      if (!data.get("_honey")) {
        await window.sendToCatalog({
          subject: "[PH Insect Fauna] New photo submission",
          replyTo: data.get("email"),
          fields,
          photo: await readPhoto(file.files[0]),
        });
      }
      form.reset();
      toggleId();
      form.hidden = true;
      find("#c-thanks").hidden = false;
    } catch {
      find("#c-error").textContent = "Could not send. Please try again later.";
    }
    send.disabled = false;
    send.textContent = "Send";
  });
})();
