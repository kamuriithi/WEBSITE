const CDAM_EMAIL = "dataanalytics@chuka.ac.ke";
const $ = (selector) => document.querySelector(selector);
const toHTML = (items, template) => items.map(template).join("");

// Mobile menu
const menuBtn = $(".menu-btn");
const nav = $("#nav");

function setMenu(open) {
  nav.classList.toggle("open", open);
  menuBtn.setAttribute("aria-expanded", open);
}
menuBtn.addEventListener("click", () =>
  setMenu(!nav.classList.contains("open")),
);
nav.addEventListener("click", (e) => {
  if (e.target.closest("a")) setMenu(false);
});

$("#year").textContent = new Date().getFullYear();

// Build the page from JSON (your own file, never visitor input)
function render(data) {
  const {
    services,
    skills,
    programs,
    entryRequirements,
    certificate,
    benefits,
    impact,
  } = data;

  $("#stats").innerHTML = toHTML(
    [
      [impact.total, "Learners trained to date"],
      [programs[0].courses.length, "Beginner short courses"], // first program = beginners
      ["90%", "Practical hands-on training"],
      [certificate.details.Duration, "Certificate program"],
    ],
    ([value, label]) =>
      `<div class="card"><strong>${value}</strong>${label}</div>`,
  );

  $("#services").innerHTML = toHTML(
    services,
    (s) =>
      `<article class="card"><h3>${s.title}</h3><p>${s.text}</p></article>`,
  );

  $("#skills").innerHTML = toHTML(skills, (s) => `<span>${s}</span>`);

  $("#programList").innerHTML = toHTML(
    programs,
    (p) => `
    <article class="card program">
      <div class="program-head"><h3>${p.title}</h3><span class="fee">${p.fee}</span></div>
      <ul class="course-list">${toHTML(p.courses, (c) => `<li>${c}</li>`)}</ul>
      ${p.duration ? `<p class="meta">Duration: ${p.duration} · Intake: ${p.intake} · Mode: ${p.mode}</p>` : ""}
    </article>`,
  );

  $("#requirements").innerHTML = toHTML(
    entryRequirements,
    (r) => `<li>${r}</li>`,
  );

  $("#certTitle").textContent = certificate.title;
  $("#certDetails").innerHTML = toHTML(
    Object.entries(certificate.details),
    ([key, value]) => `<dt>${key}</dt><dd>${value}</dd>`,
  );
  $("#certModules").innerHTML = toHTML(
    certificate.modules,
    (m) => `<li>${m}</li>`,
  );

  $("#benefitList").innerHTML = toHTML(
    benefits,
    (b) => `<li class="card">${b}</li>`,
  );

  $("#impactText").textContent =
    `The ${impact.session} session attracted ${impact.sessionTotal} learners, including ${impact.audience}. ` +
    `To date, ${impact.total} learners have been trained in data analytics, machine learning, computer literacy and AI skills.`;
  $("#impactBreakdown").innerHTML = toHTML(
    impact.breakdown,
    (g) => `<li>${g.count} ${g.group}</li>`,
  );

  // Course dropdown in the form
  [certificate.title, ...programs.flatMap((p) => p.courses)].forEach((course) =>
    $("#courseSelect").add(new Option(course)),
  );
}

async function loadData() {
  try {
    const response = await fetch("data/site.json");
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    render(await response.json());
  } catch (error) {
    console.error("Could not load data/site.json:", error);
    $("#programList").innerHTML =
      `<p class="card">Course details could not load. Please email ${CDAM_EMAIL}.</p>`;
  }
}

// Course search
$("#courseSearch").addEventListener("input", (e) => {
  const query = e.target.value.trim().toLowerCase();
  let total = 0;

  document.querySelectorAll(".program").forEach((card) => {
    let found = 0;
    card.querySelectorAll("li").forEach((item) => {
      item.hidden = !item.textContent.toLowerCase().includes(query);
      if (!item.hidden) found++;
    });
    card.hidden = found === 0;
    total += found;
  });

  $("#noResults").hidden = total > 0;
});

// Enquiry form: opens the visitor's email app
$("#enquiryForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const { name, phone, course, message } = Object.fromEntries(
    new FormData(e.target),
  );
  const subject = encodeURIComponent(`CDAM enquiry: ${course}`);
  const body = encodeURIComponent(
    `Name: ${name}\nPhone: ${phone}\nCourse: ${course}\n\n${message}`,
  );
  location.href = `mailto:${CDAM_EMAIL}?subject=${subject}&body=${body}`;
});

loadData();
