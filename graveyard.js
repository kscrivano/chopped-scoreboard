
(() => {
  // https://chopped-ii-default-rtdb.firebaseio.com

  const DATABASE = "https://chopped-ii-default-rtdb.firebaseio.com";

  // Add newly eliminated managers here each week.
  const fallen = [
    {
      id: "shane",
      name: "SHANE",
      born: "NOV 22, 2026",
      died: "NOV 23, 2026",
      epitaph: "Taken too soon."
    },
    {
      id: "austin",
      name: "AUSTIN",
      born: "NOV 22, 2026",
      died: "NOV 30, 2026",
      epitaph: "Left no money behind."
    }
  ];

  const style = document.createElement("style");
  style.textContent = `
    #chopped-extras {
      max-width: 1000px;
      margin: 40px auto;
      font-family: inherit;
    }

    .chopped-graveyard {
      background: linear-gradient(#171c19, #252e25);
      border: 1px solid #424c40;
      border-radius: 16px;
      padding: 28px 16px;
      color: #e4e0d6;
      text-align: center;
    }

    .chopped-graveyard h2 {
      font-family: Georgia, serif;
      letter-spacing: 3px;
      font-size: 24px;
      margin: 0 0 8px;
      color: #e4e0d6;
    }

    .graveyard-subtitle {
      font-size: 13px;
      color: #a7afa0;
      font-style: italic;
    }

    .graveyard-grid {
      display: grid;
      grid-template-columns:
        repeat(auto-fit, minmax(140px, 1fr));
      gap: 24px 12px;
      max-width: 750px;
      margin: 30px auto 20px;
    }

    .grave-item {
      min-width: 0;
      text-align: center;
    }

    .tombstone {
      position: relative;
      max-width: 210px;
      min-height: 225px;
      margin: auto;
      padding: 25px 10px 12px;
      border-radius: 100px 100px 8px 8px;
      background: linear-gradient(
        135deg, #a4a69b, #777c73 55%, #92958a
      );
      border: 3px solid #aeb0a6;
      box-shadow:
        inset 0 0 0 5px #777d72,
        inset 0 0 25px #0003,
        6px 8px 12px #0005;
      box-sizing: border-box;
      color: #30362f;
      font-family: Georgia, serif;
    }

    .grave-cross {
      font-size: 30px;
      line-height: 32px;
      color: #444b41;
    }

    .grave-rip {
      font-size: 12px;
      letter-spacing: 3px;
      margin: 7px 0;
    }

    .grave-name {
      font-size: 25px;
      font-weight: bold;
      margin: 5px 0 12px;
    }

    .grave-dates {
      font-size: 11px;
      line-height: 1.6;
      letter-spacing: 0.5px;
    }

    .grave-epitaph {
      font-size: 12px;
      font-style: italic;
      margin-top: 12px;
    }

    .grave-flowers {
      position: relative;
      max-width: 235px;
      height: 48px;
      margin: -22px auto 0;
      border-bottom: 4px solid #45523c;
    }

    .grave-flower {
      position: absolute;
      font-size: 24px;
      filter: drop-shadow(1px 2px 2px #0005);
    }

    .grave-respects {
      font-size: 17px;
      font-weight: bold;
      margin: 12px 0;
      color: #e4e0d6;
    }

    .respect-button {
      border: 1px solid #697462;
      border-radius: 8px;
      background: #303b2e;
      color: #e4e0d6;
      font: inherit;
      font-size: 13px;
      padding: 10px 14px;
      cursor: pointer;
      width: 100%;
      max-width: 210px;
    }

    .respect-button:hover {
      background: #44543e;
    }

    .respect-button:active {
      transform: scale(.97);
    }

    .respect-button:disabled {
      opacity: .65;
    }

    .graveyard-footer {
      border-top: 1px solid #485244;
      padding-top: 15px;
      font-size: 12px;
      line-height: 1.8;
      color: #a7afa0;
    }

    .season-simulator {
      margin-top: 24px;
      background: #f4f1e9;
      border: 1px solid #d6d1c5;
      border-radius: 14px;
      padding: 24px;
      color: #272b27;
      text-align: left;
    }

    .sim-heading {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
    }

    .sim-heading h2 {
      font-size: 20px;
      margin: 0;
      color: #272b27;
    }

    .sim-new {
      background: #dce9d8;
      color: #365b39;
      border-radius: 5px;
      padding: 4px 8px;
      font-size: 10px;
      font-weight: bold;
    }

    .sim-subtitle {
      color: #777b72;
      font-size: 12px;
      margin: 6px 0 18px;
    }

    .season-simulator p {
      font-size: 14px;
      line-height: 1.6;
    }

    .simulate-button {
      width: 100%;
      background: #303b33;
      color: white;
      border: none;
      border-radius: 8px;
      padding: 14px;
      font: inherit;
      font-weight: bold;
      cursor: pointer;
    }

    .simulate-button:hover {
      background: #48564b;
    }

    .simulate-button:disabled {
      cursor: wait;
      opacity: .8;
    }

    .sim-progress {
      height: 6px;
      border-radius: 10px;
      background: #dcded7;
      overflow: hidden;
      margin-top: 15px;
    }

    .sim-progress-fill {
      height: 100%;
      width: 0%;
      background: #526d50;
      transition: width .7s ease;
    }

    .sim-status {
      text-align: center;
      font-size: 12px;
      color: #777b72;
      margin-top: 12px;
    }

    .sim-powered {
      font-size: 11px;
      text-align: center;
      color: #8a8b81;
      margin-top: 16px;
    }
  `;
  document.head.appendChild(style);

  const section = document.getElementById("chopped-extras");
  if (!section) return;

  section.innerHTML = `
    <div class="chopped-graveyard">
      <h2>THE CHOPPED II GRAVEYARD</h2>
      <div class="graveyard-subtitle">
        Gone, but not necessarily missed.
      </div>

      <div class="graveyard-grid">
        ${fallen.map(person => `
          <div class="grave-item">
            <div class="tombstone">
              <div class="grave-cross">✝</div>
              <div class="grave-rip">R.I.P.</div>
              <div class="grave-name">${person.name}</div>
              <div class="grave-dates">
                ${person.born}<br>
                —<br>
                ${person.died}
              </div>
              <div class="grave-epitaph">
                ${person.epitaph}
              </div>
            </div>

            <div class="grave-flowers"
                 id="flowers-${person.id}">
            </div>

            <div class="grave-respects"
                 id="respects-${person.id}">
              Loading...
            </div>

            <button class="respect-button"
                    data-grave="${person.id}">
              🌹 Pay Respects
            </button>
          </div>
        `).join("")}
      </div>

      <div class="graveyard-footer">
        ${9 - fallen.length} alive ·
        ${fallen.length} departed
        <div id="respect-leader"></div>
      </div>
    </div>

    <div class="season-simulator">
      <div class="sim-heading">
        <h2>📊 Chopped II Season Simulator</h2>
        <span class="sim-new">NEW</span>
      </div>

      <div class="sim-subtitle">
        Advanced predictive analytics
      </div>

      <p>
        Using current rosters, remaining captain
        eligibility and player projections, simulate
        10,000 possible season outcomes to determine
        your championship odds.
      </p>

      <button class="simulate-button" id="simulate-season">
        Simulate Rest of Season
      </button>

      <div id="sim-loading" hidden>
        <div class="sim-progress">
          <div class="sim-progress-fill"
               id="sim-progress-fill"></div>
        </div>
        <div class="sim-status" id="sim-status"></div>
      </div>

      <div class="sim-powered">
        Powered by Chopped Intelligence™
      </div>
    </div>
  `;

  let counts = {};
  let busy = false;

  function renderRespects() {
    const flowers = ["🌹", "🌷", "🌼", "🌸", "💐"];

    fallen.forEach(person => {
      const count = Number(counts[person.id]) || 0;

      document.getElementById(
        `respects-${person.id}`
      ).textContent = `${count} ${count === 1
        ? "respect" : "respects"}`;

      const flowerBed = document.getElementById(
        `flowers-${person.id}`
      );

      flowerBed.innerHTML = "";

      // Keep the display tidy after 60 flowers.
      // The actual respect counter remains unlimited.
      for (let i = 0; i < Math.min(count, 60); i++) {
        const flower = document.createElement("span");
        flower.className = "grave-flower";
        flower.textContent = flowers[i % flowers.length];
        flower.style.left = `${(i * 37 + 15) % 87}%`;
        flower.style.bottom = `${(i * 7) % 26}px`;
        flower.style.transform =
          `rotate(${(i * 19) % 50 - 25}deg)`;
        flowerBed.appendChild(flower);
      }
    });

    const highest = Math.max(
      0,
      ...fallen.map(p => counts[p.id] || 0)
    );

    const leaders = fallen.filter(
      p => (counts[p.id] || 0) === highest
    );

    document.getElementById(
      "respect-leader"
    ).textContent =
      highest === 0
        ? "No respects paid yet."
        : leaders.length > 1
        ? "Tied for most respected."
        : `${leaders[0].name} is the most respected fallen manager.`;
  }

  async function loadRespects() {
    if (busy) return;

    try {
      const response = await fetch(
        `${DATABASE}/respects.json`,
        { cache: "no-store" }
      );

      if (!response.ok) throw new Error("Database error");

      const data = await response.json();

      if (!busy) {
        counts = data || {};
        renderRespects();
      }
    } catch (error) {
      console.error("Could not load respects", error);

      fallen.forEach(person => {
        document.getElementById(
          `respects-${person.id}`
        ).textContent = "Unavailable";
      });
    }
  }

  section.querySelectorAll(
    ".respect-button"
  ).forEach(button => {
    button.addEventListener("click", async () => {
      if (busy) return;

      busy = true;
      const id = button.dataset.grave;
      button.disabled = true;

      try {
        const response = await fetch(
          `${DATABASE}/respects/${id}.json`,
          {
            method: "PUT",
            headers: {
              "Content-Type": "application/json"
            },
            body: JSON.stringify({
              ".sv": {
                increment: 1
              }
            })
          }
        );

        if (!response.ok) {
          throw new Error("Respect failed");
        }

        counts[id] = await response.json();
        renderRespects();

      } catch (error) {
        console.error(error);
        button.textContent = "Try again";
      } finally {
        busy = false;
        button.disabled = false;
        setTimeout(() => {
          button.textContent = "🌹 Pay Respects";
        }, 1000);
      }
    });
  });

  loadRespects();

  // Refresh shared respect totals every 15 seconds.
  setInterval(loadRespects, 15000);

  // Season simulator
  document.getElementById(
    "simulate-season"
  ).addEventListener("click", function () {

    const button = this;
    button.disabled = true;
    button.textContent = "Simulation in progress...";

    document.getElementById(
      "sim-loading"
    ).hidden = false;

    const stages = [
      "Analyzing remaining rosters...",
      "Evaluating captain eligibility...",
      "Calculating elimination probabilities...",
      "Running 10,000 simulations...",
      "Generating championship forecast..."
    ];

    stages.forEach((message, i) => {
      setTimeout(() => {
        document.getElementById(
          "sim-status"
        ).textContent = message;

        document.getElementById(
          "sim-progress-fill"
        ).style.width = `${(i + 1) * 20}%`;
      }, i * 1000);
    });

    setTimeout(() => {
      button.disabled = false;
      button.textContent = "Simulate Rest of Season";
      document.getElementById("sim-loading").hidden = true;

      window.location.href =
        "https://www.youtube.com/watch?v=dQw4w9WgXcQ";
    }, 5500);
  });
})();
