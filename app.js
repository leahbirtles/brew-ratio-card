const controls = [...document.querySelectorAll("input")];
const results = document.querySelector("dl");
const preview = document.querySelector("#preview");
function update() {
  document.querySelector('[role="status"]').textContent = "";
  if (controls.some((input) => !input.validity.valid)) {
    preview.replaceChildren();
    results.innerHTML =
      "<dt>Check inputs</dt><dd>Use the ranges beside the fields.</dd>";
    return;
  }
  const [dose, ratio, bloom] = controls.map((input) =>
    input.type === "color" ? input.value : input.valueAsNumber,
  );
  const water = Math.round(dose * ratio);
  const first = Math.round(dose * bloom);
  const second = Math.floor((water - first) / 2);
  results.replaceChildren();
  function row(label, value) {
    const term = document.createElement("dt");
    const definition = document.createElement("dd");
    term.textContent = label;
    definition.textContent = value;
    results.append(term, definition);
  }
  row("Total water", water + " g");
  row("Bloom", first + " g");
  row("Second pour", second + " g");
  row("Scale after second pour", first + second + " g");
  row("Final pour", water - first - second + " g");
  row("Coffee per liter", ((dose * 1000) / water).toFixed(1) + " g");

  preview.innerHTML = `<p>Bloom · Second · Final</p><div class="bar"><i style="width:${(100 * first) / water}%"></i><i style="width:${(100 * second) / water}%"></i></div>`;
}
for (const input of controls) input.addEventListener("input", update);
function apply(values) {
  controls.forEach((input, index) => (input.value = values[index]));
  update();
}
document.querySelector(".buttons").addEventListener("click", (event) => {
  const values = event.target.dataset.values;
  if (values) apply(values.split(","));
});
document.querySelector("#reset").onclick = () =>
  apply(controls.map((input) => input.defaultValue));
document.querySelector("#copy").onclick = async () => {
  const status = document.querySelector('[role="status"]');
  try {
    await navigator.clipboard.writeText(results.innerText);
    status.textContent = " Copied";
  } catch {
    status.textContent = " Select the results and copy manually.";
  }
};

update();
