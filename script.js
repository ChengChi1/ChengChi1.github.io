const header = document.querySelector("[data-header]");
const nav = document.querySelector("[data-nav]");
const navToggle = document.querySelector("[data-nav-toggle]");

if (header && nav && navToggle) {
  navToggle.addEventListener("click", () => {
    const isOpen = nav.classList.toggle("is-open");
    navToggle.setAttribute("aria-expanded", String(isOpen));
    header.classList.toggle("is-open", isOpen);
  });

  nav.addEventListener("click", (event) => {
    if (event.target.closest("a")) {
      nav.classList.remove("is-open");
      navToggle.setAttribute("aria-expanded", "false");
      header.classList.remove("is-open");
    }
  });
}

const definitionTriggers = Array.from(
  document.querySelectorAll("[data-definition-trigger]"),
);

function getDefinitionPanel(trigger) {
  const panelId = trigger.getAttribute("aria-controls");
  return panelId ? document.getElementById(panelId) : null;
}

function setDefinitionOpen(trigger, isOpen) {
  const panel = getDefinitionPanel(trigger);

  if (!panel) {
    return;
  }

  panel.hidden = !isOpen;
  trigger.classList.toggle("is-open", isOpen);
  trigger.setAttribute("aria-expanded", String(isOpen));
}

function closeDefinitions(exceptTrigger = null) {
  definitionTriggers.forEach((trigger) => {
    if (trigger !== exceptTrigger) {
      setDefinitionOpen(trigger, false);
    }
  });
}

definitionTriggers.forEach((trigger) => {
  trigger.addEventListener("click", () => {
    const panel = getDefinitionPanel(trigger);
    const willOpen = panel?.hidden ?? false;

    closeDefinitions(trigger);
    setDefinitionOpen(trigger, willOpen);
  });
});

if (definitionTriggers.length) {
  document.addEventListener("click", (event) => {
    const clickedDefinition = definitionTriggers.some((trigger) => {
      const panel = getDefinitionPanel(trigger);
      return trigger.contains(event.target) || panel?.contains(event.target);
    });

    if (!clickedDefinition) {
      closeDefinitions();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") {
      return;
    }

    const openTrigger = definitionTriggers.find(
      (trigger) => trigger.getAttribute("aria-expanded") === "true",
    );

    if (openTrigger) {
      setDefinitionOpen(openTrigger, false);
      openTrigger.focus();
    }
  });
}

function initializeResearchWorkflowLoop() {
  const workflow = document.querySelector(".research-workflow");
  const branches = workflow
    ? Array.from(workflow.querySelectorAll("[data-loop-return]"))
    : [];

  if (!workflow || !branches.length) {
    return;
  }

  const svgNamespace = "http://www.w3.org/2000/svg";
  const loopColors = ["#2b7fa3", "#23806d", "#76578f", "#a96624"];
  const svg = document.createElementNS(svgNamespace, "svg");
  const definitions = document.createElementNS(svgNamespace, "defs");
  const paths = branches.map(() => document.createElementNS(svgNamespace, "path"));
  const ports = branches.map(() => document.createElementNS(svgNamespace, "circle"));

  svg.classList.add("research-workflow__loop");
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("focusable", "false");

  branches.forEach((_, index) => {
    const marker = document.createElementNS(svgNamespace, "marker");
    const markerArrow = document.createElementNS(svgNamespace, "path");

    marker.id = `research-workflow-loop-arrow-${index + 1}`;
    marker.setAttribute("viewBox", "0 0 8 8");
    marker.setAttribute("refX", "7");
    marker.setAttribute("refY", "4");
    marker.setAttribute("markerWidth", "7");
    marker.setAttribute("markerHeight", "7");
    marker.setAttribute("orient", "auto");
    markerArrow.setAttribute("d", "M0 0 L8 4 L0 8 Z");
    markerArrow.setAttribute("fill", loopColors[index]);
    marker.append(markerArrow);
    definitions.append(marker);
  });

  svg.append(definitions);

  paths.forEach((path, index) => {
    path.classList.add("research-workflow__loop-path");
    path.style.stroke = loopColors[index];
    path.setAttribute("marker-end", `url(#research-workflow-loop-arrow-${index + 1})`);
    svg.append(path);
  });

  ports.forEach((port, index) => {
    port.classList.add("research-workflow__loop-port");
    port.setAttribute("r", "3.2");
    port.style.fill = loopColors[index];
    svg.append(port);
  });

  workflow.prepend(svg);

  function drawLoop() {
    const workflowRect = workflow.getBoundingClientRect();
    const width = Math.max(1, Math.round(workflowRect.width));
    const height = Math.max(1, Math.round(workflowRect.height));
    const stacked = width < 680;
    const laneGap = stacked ? 6 : 10;
    const outerInset = stacked ? 5 : 8;
    const diagnosisContent = workflow.querySelector(
      ".research-workflow__diagnosis .research-workflow__content",
    );

    svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
    svg.setAttribute("width", String(width));
    svg.setAttribute("height", String(height));

    branches.forEach((branch, index) => {
      const target = document.getElementById(branch.dataset.loopReturn);
      const targetContent = target?.querySelector(".research-workflow__content");
      const targetNumber = target?.querySelector(".research-workflow__number");

      if (!targetContent || !targetNumber || !diagnosisContent) {
        paths[index].setAttribute("d", "");
        ports[index].setAttribute("r", "0");
        return;
      }

      const branchRect = branch.getBoundingClientRect();
      const contentRect = targetContent.getBoundingClientRect();
      const numberRect = targetNumber.getBoundingClientRect();
      const diagnosisRect = diagnosisContent.getBoundingClientRect();
      const startX = stacked
        ? branchRect.right - workflowRect.left + 2
        : branchRect.left - workflowRect.left + branchRect.width / 2;
      const startY = stacked
        ? branchRect.top - workflowRect.top + branchRect.height / 2
        : branchRect.bottom - workflowRect.top + 2;
      const targetX = contentRect.right - workflowRect.left + 1;
      const targetY = numberRect.top - workflowRect.top + numberRect.height / 2;
      const laneX = width - outerInset - index * laneGap;
      const turnRadius = stacked ? 5 : 7;
      let pathData;

      if (stacked) {
        pathData = [
          `M ${startX.toFixed(1)} ${startY.toFixed(1)}`,
          `H ${(laneX - turnRadius).toFixed(1)}`,
          `Q ${laneX.toFixed(1)} ${startY.toFixed(1)} ${laneX.toFixed(1)} ${(startY - turnRadius).toFixed(1)}`,
          `V ${(targetY + turnRadius).toFixed(1)}`,
          `Q ${laneX.toFixed(1)} ${targetY.toFixed(1)} ${(laneX - turnRadius).toFixed(1)} ${targetY.toFixed(1)}`,
          `H ${targetX.toFixed(1)}`,
        ].join(" ");
      } else {
        const corridorY =
          diagnosisRect.bottom - workflowRect.top - 11 - index * 14;

        pathData = [
          `M ${startX.toFixed(1)} ${startY.toFixed(1)}`,
          `V ${(corridorY - turnRadius).toFixed(1)}`,
          `Q ${startX.toFixed(1)} ${corridorY.toFixed(1)} ${(startX + turnRadius).toFixed(1)} ${corridorY.toFixed(1)}`,
          `H ${(laneX - turnRadius).toFixed(1)}`,
          `Q ${laneX.toFixed(1)} ${corridorY.toFixed(1)} ${laneX.toFixed(1)} ${(corridorY - turnRadius).toFixed(1)}`,
          `V ${(targetY + turnRadius).toFixed(1)}`,
          `Q ${laneX.toFixed(1)} ${targetY.toFixed(1)} ${(laneX - turnRadius).toFixed(1)} ${targetY.toFixed(1)}`,
          `H ${targetX.toFixed(1)}`,
        ].join(" ");
      }

      paths[index].setAttribute("d", pathData);
      ports[index].setAttribute("cx", startX.toFixed(1));
      ports[index].setAttribute("cy", startY.toFixed(1));
      ports[index].setAttribute("r", "3.2");
    });
  }

  let animationFrame = 0;
  const scheduleDraw = () => {
    window.cancelAnimationFrame(animationFrame);
    animationFrame = window.requestAnimationFrame(drawLoop);
  };

  if ("ResizeObserver" in window) {
    const observer = new ResizeObserver(scheduleDraw);
    observer.observe(workflow);
  }

  window.addEventListener("resize", scheduleDraw, { passive: true });
  window.addEventListener("load", scheduleDraw, { once: true });
  scheduleDraw();
}

initializeResearchWorkflowLoop();

function initializeResearchIslands() {
  const branchGroups = document.querySelectorAll(".research-branches");

  branchGroups.forEach((branchGroup) => {
    const branches = Array.from(
      branchGroup.querySelectorAll(":scope > .research-branch"),
    );

    branches.forEach((branch) => {
      const title = branch.querySelector(".research-branch__heading h4");
      const categoryTitle = branch.querySelector(":scope > .research-branch__axis");
      const usesCategoryTitle = branchGroup.id === "theme-publications" && categoryTitle;

      if (!title) {
        return;
      }

      const island = document.createElement("details");
      const summary = document.createElement("summary");
      const summaryTitle = document.createElement("span");
      const toggle = document.createElement("span");
      const content = document.createElement("div");
      const icon = branch
        .querySelector(".research-branch__heading .theme-icon")
        ?.cloneNode(true);

      island.className = `${branch.className} research-island`;
      if (usesCategoryTitle) {
        island.classList.add("research-island--axis-title");
      }
      island.id = branch.id;
      summary.className = "research-island__summary";
      summaryTitle.className = "research-island__title";
      summaryTitle.textContent = usesCategoryTitle
        ? categoryTitle.textContent.trim()
        : title.textContent.trim();
      toggle.className = "research-island__toggle";
      toggle.setAttribute("aria-hidden", "true");
      content.className = "research-island__content";

      if (icon) {
        summary.append(icon);
      }

      summary.append(summaryTitle, toggle);

      while (branch.firstChild) {
        content.append(branch.firstChild);
      }

      island.append(summary, content);
      branch.replaceWith(island);
      island.querySelectorAll("video").forEach((video) => video.pause());

      island.addEventListener("toggle", () => {
        if (!island.open) {
          island.querySelectorAll("video").forEach((video) => video.pause());
          return;
        }

        branchGroup
          .querySelectorAll(":scope > .research-island[open]")
          .forEach((peer) => {
            if (peer !== island) {
              peer.open = false;
            }
          });

        island.querySelectorAll("video").forEach((video) => {
          video.play().catch(() => {});
        });
      });
    });
  });

  function openIslandFromHash() {
    const hash = window.location.hash.slice(1);
    const target = hash ? document.getElementById(hash) : null;

    if (target?.classList.contains("research-island")) {
      target.open = true;
    }
  }

  window.addEventListener("hashchange", openIslandFromHash);
  openIslandFromHash();
}

initializeResearchIslands();

const publicationItems = document.querySelectorAll(".theme-papers .archive__item");
const paperFigureAssetVersion = "20261226";
const paperFigureSources = Array.from(
  { length: 48 },
  (_, index) =>
    `assets/paper-figures/paper-${String(index + 1).padStart(2, "0")}.jpg?v=${paperFigureAssetVersion}`,
);

const publicationAuthors = [
  "C. Chi, B. Cuenot, and D. Thévenin",
  "C. Chen, C. Chi, W. Han, L. Yang, and D. Thévenin",
  "C. Yu, C. Chi, C. Tang, and B. Gorr",
  "C. Chi",
  "C. Chi, C. Yu, B. Cuenot, U. Maas, and D. Thévenin",
  "C. Yu, L. Cai, C. Chi, S. Mashruk, A. Valera-Medina, and U. Maas",
  "C. Chi, W. Guan, Z. Ou, K. Sundmacher, and D. Thévenin",
  "Z. Ou, L. Guo, C. Chi, J. Zhao, H. Jin, and D. Thévenin",
  "Z. Ou, L. Guo, C. Chi, S. Zhu, C. Ren, H. Jin, and D. Thévenin",
  "C. Chi, Z. Ou, C. Yu, W. Han, and D. Thévenin",
  "A. Hemaizia, D. Thévenin, and C. Chi",
  "C. Chi, H. Theisel, and D. Thévenin",
  "C. Chi, D. Thévenin, A. J. Smits, S. Wolligandt, and H. Theisel",
  "Z. Zhang, A. Abdelsamie, C. Chi, D. Thévenin, and K. H. Luo",
  "C. Chi, V. Inna, W. Guan, and D. Thévenin",
  "W. Guan, C. Chi, W. Liang, and D. Thévenin",
  "C. Chi and D. Thévenin",
  "C. Chi, W. Han, and D. Thévenin",
  "C. Chi, W. Han, and D. Thévenin",
  "C. Chi, Z. Chen, and D. Thévenin",
  "C. Chen, C. Chi, D. Thévenin, W. Han, and L. Yang",
  "Y. Wang, C. Xu, C. Chi, and Z. Chen",
  "Y. Wang, C. Xu, C. Chi, Y. Yang, and Z. Chen",
  "C. Chi, A. Abdelsamie, and D. Thévenin",
  "C. Chi, A. Abdelsamie, and D. Thévenin",
  "C. Chi, A. Dernbecher, K. P. R. Subramanian, J. J. Rico, A. Dieguez-Alonso, S. Adhikari, S. Deng, and D. Thévenin",
  "W. Guan, C. Chi, A. G. Szanthoffer, and D. Thévenin",
  "W. Guan, A. Abdelsamie, C. Chi, Z. He, and D. Thévenin",
  "C. Chi, S. Sreekumar, and D. Thévenin",
  "C. Chi, X. Xu, and D. Thévenin",
  "C. Chi, G. Janiga, and D. Thévenin",
  "C. Chi, G. Janiga, K. Zähringer, and D. Thévenin",
  "C. Chi, G. Janiga, A. Abdelsamie, K. Zähringer, T. Turányi, and D. Thévenin",
  "W. Guan, F. Gharibi, C. Chi, A. Abdelsamie, and D. Thévenin",
  "Z. Ou, Q. Xue, Y. Wan, H. Wei, C. Chi, and D. Thévenin",
  "Z. Ou, Y. Wan, Q. Xue, C. Chi, F. Gharibi, and D. Thévenin",
  "A. Abdelsamie, S. Voß, P. Berg, C. Chi, C. Arens, D. Thévenin, and G. Janiga",
  "S. Wolligandt, C. Rössl, C. Chi, D. Thévenin, and H. Theisel",
  "Z. Ou, C. Chi, L. Guo, and D. Thévenin",
  "A. Abdelsamie, C. Chi, M. Nanjaiah, I. Skenderović, S. Suleiman, and D. Thévenin",
  "C. Chi, A. Abdelsamie, and D. Thévenin",
  "C. Chi, B. J. Lee, and H. G. Im",
  "C. Chi, R. Kurose, and D. Thévenin",
  "C. Chi, M. Ihme, R. Kurose, and D. Thévenin",
  "C. Chi and M. Ihme",
  "Y. Wang, X. Chen, S. Xie, A. Scholtissek, C. Chi, C. Hasse, and Z. Chen",
  "F. Meng, D. Fan, C. Chi, Y. Tang, W. Han, and L. Yang",
  "R. Al-Hamadi, A. Abdelsamie, C. Chi, G. Janiga, and D. Thévenin",
];

const correspondingAuthorPaperIndices = new Set([
  1, // A flame marker for ammonia/hydrogen/air premixed flames during flame/wall interactions.
  15, // Revisiting performance of reactivity stratification with hydrogen addition for ammonia combustion.
]);

function getPublicationIndex(item, fallbackIndex = 0) {
  const index = Number.parseInt(item?.dataset.paperIndex || "", 10);

  if (Number.isFinite(index) && index > 0) {
    return index - 1;
  }

  return fallbackIndex;
}

function isFirstOrCorrespondingAuthorPaper(index) {
  const authorText = publicationAuthors[index] || "";
  return /^C\.\s*Chi\b/.test(authorText) || correspondingAuthorPaperIndices.has(index);
}

function getPublicationYear(item) {
  return Number.parseInt(item.querySelector(".page__meta")?.textContent.trim() || "0", 10) || 0;
}

function reorderPublicationItemsByRoleAndYear() {
  document.querySelectorAll(".theme-papers").forEach((paperGroup) => {
    const listItems = Array.from(paperGroup.children).filter((child) =>
      child.classList.contains("list__item"),
    );

    listItems.sort((a, b) => {
      const itemA = a.querySelector(".archive__item");
      const itemB = b.querySelector(".archive__item");
      const indexA = getPublicationIndex(itemA);
      const indexB = getPublicationIndex(itemB);
      const roleDelta =
        Number(isFirstOrCorrespondingAuthorPaper(indexB)) -
        Number(isFirstOrCorrespondingAuthorPaper(indexA));

      if (roleDelta) {
        return roleDelta;
      }

      const yearDelta = getPublicationYear(itemB) - getPublicationYear(itemA);

      if (yearDelta) {
        return yearDelta;
      }

      return indexA - indexB;
    });

    listItems.forEach((item) => paperGroup.append(item));
  });
}

const venueAbbreviations = {
  "Applications in Energy and Combustion Science": "Appl. Energy Combust. Sci.",
  "Chinese Journal of Aeronautics": "Chin. J. Aeronaut.",
  "Combustion and Flame": "Combust. Flame",
  "Computers and Fluids": "Comput. Fluids",
  "Energy & Fuels": "Energy Fuels",
  "Energy Conversion and Management": "Energy Convers. Manag.",
  "European Journal of Mechanics / B Fluids": "Eur. J. Mech. B Fluids",
  "Flow, Turbulence and Combustion": "Flow Turbul. Combust.",
  Fuel: "Fuel",
  "International Journal for Numerical Methods in Fluids": "Int. J. Numer. Meth. Fluids",
  "International Journal of Hydrogen Energy": "Int. J. Hydrogen Energy",
  "Journal of Computational Physics": "J. Comput. Phys.",
  "Journal of Fluid Mechanics": "J. Fluid Mech.",
  "Journal of Thermal Science": "J. Therm. Sci.",
  Particuology: "Particuology",
  "Physical Review Fluids": "Phys. Rev. Fluids",
  "Physics of Fluids": "Phys. Fluids",
  "Proceedings in Applied Mathematics and Mechanics": "PAMM",
  "Proceedings of the Combustion Institute": "Proc. Combust. Inst.",
  "Proceedings of the Conference on Vision, Modeling, and Visualization": "VMV Proc.",
};

const schematicThemes = {
  "theme-wall-flame": {
    kind: "wall",
    label: "FWI",
    accent: "#e05242",
    secondary: "#2b7fa3",
  },
  "theme-interphase": {
    kind: "particle",
    label: "interface",
    accent: "#2c8c6b",
    secondary: "#d58a27",
  },
  "theme-flow": {
    kind: "flow",
    label: "flow",
    accent: "#2b7fa3",
    secondary: "#e05242",
  },
  "theme-mixture": {
    kind: "mixture",
    label: "mixing",
    accent: "#2c8c6b",
    secondary: "#d58a27",
  },
  "theme-reaction": {
    kind: "reaction",
    label: "limit",
    accent: "#dd5b3a",
    secondary: "#4468a8",
  },
  "theme-porous": {
    kind: "particle",
    label: "porous",
    accent: "#7b6f53",
    secondary: "#2b7fa3",
  },
  "theme-ai": {
    kind: "ai",
    label: "AI",
    accent: "#5f63b4",
    secondary: "#2c8c6b",
  },
  "theme-other": {
    kind: "method",
    label: "method",
    accent: "#65717a",
    secondary: "#2b7fa3",
  },
};

reorderPublicationItemsByRoleAndYear();

function getSchematicTheme(item) {
  const themeHost =
    item.closest(".research-branch--with-papers") ||
    item.closest(".research-domain--with-papers");

  if (themeHost?.id === "theme-waste-conversion") return schematicThemes["theme-interphase"];
  return schematicThemes[themeHost?.id] || schematicThemes["theme-other"];
}

function detectPaperFeatures(title) {
  const text = title.toLowerCase();
  return {
    diffusion: /diffusion|transport|species|molecular/.test(text),
    emission: /emission|\\bno\\b|nox|pollutant/.test(text),
    ignition: /ignition|hotspot|pre-chamber|prechamber|hot jet/.test(text),
    neural: /neural|machine learning|data-driven|manifold|kinetic|reduced|marker/.test(text),
    porous: /porous|pore|ghost-cell|immersed|boundary|flow map|larynx/.test(text),
    temperature: /temperature|cryogenic|cool|ultra-lean|extinction|flammability/.test(text),
    particle: /particle|gasification|pyrolysis|spray|interphase/.test(text),
  };
}

function schematicOverlay(features, id, accent, secondary) {
  const pieces = [];

  if (features.diffusion) {
    pieces.push(`
      <path d="M42 28 C62 18 78 38 96 28" stroke="${secondary}" stroke-width="2" fill="none" opacity=".55"/>
      <path d="M88 24 L98 28 L88 32" stroke="${secondary}" stroke-width="2" fill="none" opacity=".55"/>
    `);
  }

  if (features.emission) {
    pieces.push(`
      <circle cx="130" cy="28" r="3" fill="#2c8c6b" opacity=".9"/>
      <circle cx="145" cy="39" r="2.5" fill="#2c8c6b" opacity=".7"/>
      <circle cx="119" cy="45" r="2" fill="#2c8c6b" opacity=".65"/>
    `);
  }

  if (features.ignition) {
    pieces.push(`
      <path d="M136 70 l6 -12 l6 12 l-6 -4 Z" fill="${accent}" opacity=".85"/>
      <circle cx="142" cy="62" r="14" fill="${accent}" opacity=".08"/>
    `);
  }

  if (features.neural) {
    pieces.push(`
      <circle cx="133" cy="31" r="3" fill="${secondary}"/>
      <circle cx="150" cy="43" r="3" fill="${secondary}"/>
      <circle cx="132" cy="57" r="3" fill="${secondary}"/>
      <path d="M136 33 L147 41 M147 45 L136 56" stroke="${secondary}" stroke-width="1.6" opacity=".7"/>
    `);
  }

  if (features.porous) {
    pieces.push(`
      <circle cx="42" cy="31" r="5" fill="#fff" stroke="${accent}" stroke-width="1.6" opacity=".75"/>
      <circle cx="58" cy="50" r="4" fill="#fff" stroke="${accent}" stroke-width="1.6" opacity=".65"/>
      <circle cx="43" cy="68" r="3" fill="#fff" stroke="${accent}" stroke-width="1.6" opacity=".6"/>
    `);
  }

  if (features.temperature) {
    pieces.push(`
      <path d="M118 78 C130 55 145 55 157 78" stroke="${secondary}" stroke-width="2.2" fill="none" opacity=".75"/>
      <path d="M118 78 C130 68 145 68 157 78" stroke="${accent}" stroke-width="2.2" fill="none" stroke-dasharray="4 4" opacity=".75"/>
    `);
  }

  if (features.particle) {
    pieces.push(`
      <circle cx="112" cy="36" r="7" fill="url(#${id}-hot)" opacity=".85"/>
      <path d="M122 36 h18" stroke="${secondary}" stroke-width="1.8" opacity=".6"/>
      <path d="M135 31 l6 5 l-6 5" stroke="${secondary}" stroke-width="1.8" fill="none" opacity=".6"/>
    `);
  }

  return pieces.join("");
}

function schematicMotif(kind, id, accent, secondary) {
  const hot = `url(#${id}-hot)`;
  const cool = `url(#${id}-cool)`;

  if (kind === "wall") {
    return `
      <rect x="22" y="20" width="12" height="68" rx="2" fill="${cool}" stroke="${secondary}" stroke-width="1.4"/>
      <path d="M28 23 v62" stroke="#fff" stroke-width="1" opacity=".7"/>
      <path d="M36 30 C54 34 47 54 65 58 C82 62 76 82 101 84" stroke="${secondary}" stroke-width="2" fill="none" opacity=".45"/>
      <path d="M73 83 C55 70 61 48 79 34 C79 52 100 55 101 77 C98 92 80 94 73 83Z" fill="${hot}" stroke="${accent}" stroke-width="1.2"/>
      <path d="M82 82 C75 73 78 61 88 52 C89 66 99 69 95 82 C92 89 85 89 82 82Z" fill="#fff" opacity=".55"/>
    `;
  }

  if (kind === "particle") {
    return `
      <circle cx="78" cy="56" r="25" fill="${hot}" stroke="${accent}" stroke-width="1.5"/>
      <circle cx="78" cy="56" r="14" fill="#fff" opacity=".25"/>
      <path d="M35 32 C55 20 84 19 111 30" stroke="${secondary}" stroke-width="2" fill="none" opacity=".5"/>
      <path d="M117 31 l-8 4 l2 -8" stroke="${secondary}" stroke-width="2" fill="none" opacity=".5"/>
      <path d="M46 78 C67 92 101 90 126 72" stroke="${secondary}" stroke-width="2" fill="none" opacity=".5"/>
      <circle cx="132" cy="43" r="6" fill="${cool}" stroke="${secondary}" stroke-width="1.2"/>
      <circle cx="148" cy="63" r="4" fill="${cool}" stroke="${secondary}" stroke-width="1.2"/>
    `;
  }

  if (kind === "flow") {
    return `
      <path d="M22 32 H104 C125 32 124 16 108 18" stroke="${secondary}" stroke-width="3" fill="none" opacity=".55"/>
      <path d="M19 55 H132 C151 55 151 76 132 74" stroke="${secondary}" stroke-width="3" fill="none" opacity=".48"/>
      <path d="M31 78 H86" stroke="${secondary}" stroke-width="3" fill="none" opacity=".42"/>
      <path d="M73 86 C56 69 61 48 82 37 C80 56 104 60 101 80 C96 93 79 95 73 86Z" fill="${hot}" stroke="${accent}" stroke-width="1.2"/>
      <circle cx="132" cy="35" r="13" fill="none" stroke="${accent}" stroke-width="2" stroke-dasharray="5 4" opacity=".75"/>
    `;
  }

  if (kind === "mixture") {
    return `
      <rect x="22" y="25" width="132" height="16" rx="8" fill="${secondary}" opacity=".16"/>
      <rect x="35" y="48" width="118" height="16" rx="8" fill="${accent}" opacity=".18"/>
      <rect x="23" y="71" width="133" height="16" rx="8" fill="${secondary}" opacity=".13"/>
      <path d="M24 57 C45 40 60 74 82 57 S120 40 148 58" stroke="${accent}" stroke-width="3" fill="none"/>
      <path d="M52 26 v58 M104 26 v58" stroke="${secondary}" stroke-width="1.4" stroke-dasharray="4 4" opacity=".55"/>
      <circle cx="48" cy="36" r="3" fill="${secondary}"/>
      <circle cx="118" cy="77" r="3" fill="${accent}"/>
    `;
  }

  if (kind === "reaction") {
    return `
      <path d="M30 82 H151 M30 82 V22" stroke="#7d878e" stroke-width="1.5"/>
      <path d="M32 80 C55 74 68 33 91 32 C116 31 129 70 150 79" stroke="${secondary}" stroke-width="3" fill="none"/>
      <path d="M32 80 C56 73 72 53 93 52 C116 51 132 73 150 80" stroke="${accent}" stroke-width="3" fill="none" stroke-dasharray="6 5"/>
      <path d="M76 31 l4 -9 l4 9" fill="${accent}" opacity=".85"/>
      <circle cx="93" cy="52" r="5" fill="${hot}" opacity=".85"/>
    `;
  }

  if (kind === "ai") {
    return `
      <path d="M34 76 C58 34 93 94 124 41 C135 23 150 28 158 43" stroke="${accent}" stroke-width="3" fill="none"/>
      <circle cx="45" cy="38" r="5" fill="${secondary}"/>
      <circle cx="75" cy="27" r="5" fill="${secondary}"/>
      <circle cx="75" cy="64" r="5" fill="${secondary}"/>
      <circle cx="108" cy="45" r="5" fill="${secondary}"/>
      <circle cx="137" cy="31" r="5" fill="${secondary}"/>
      <path d="M50 38 L70 29 M50 40 L70 62 M80 29 L103 43 M80 63 L103 47 M113 44 L132 33" stroke="${secondary}" stroke-width="1.7" opacity=".55"/>
      <path d="M134 76 C123 65 129 49 142 41 C142 54 155 58 154 73 C151 84 139 84 134 76Z" fill="${hot}" opacity=".85"/>
    `;
  }

  return `
    <path d="M25 24 H154 V84 H25 Z" fill="${cool}" stroke="${secondary}" stroke-width="1.4"/>
    <path d="M25 44 H154 M25 64 H154 M55 24 V84 M88 24 V84 M121 24 V84" stroke="#fff" stroke-width="1" opacity=".75"/>
    <path d="M35 73 C59 27 89 92 122 39 C132 23 146 30 154 43" stroke="${accent}" stroke-width="3" fill="none"/>
    <path d="M45 52 h26 M58 39 v26 M111 55 h26" stroke="${secondary}" stroke-width="2" opacity=".7"/>
  `;
}

function getVenueAbbreviation(venue) {
  const normalizedVenue = venue.replace(/\s+/g, " ").trim();
  return venueAbbreviations[normalizedVenue] || normalizedVenue;
}

function getPublicationLinkLabel(href) {
  return href.includes("doi.org/") ? "DOI" : "Paper";
}

function appendHighlightedName(container, text, shouldMarkCorrespondingAuthor) {
  let cursor = 0;
  const namePattern = /C\.\s*Chi/g;

  for (const match of text.matchAll(namePattern)) {
    if (match.index > cursor) {
      container.append(document.createTextNode(text.slice(cursor, match.index)));
    }

    const highlight = document.createElement("strong");
    highlight.className = "publication-entry__author-highlight";
    highlight.textContent = match[0].replace(/\s+/, " ");

    if (shouldMarkCorrespondingAuthor) {
      const marker = document.createElement("sup");
      marker.className = "publication-entry__corresponding-marker";
      marker.title = "Corresponding author";
      marker.setAttribute("aria-label", " corresponding author");
      marker.textContent = "*";
      highlight.append(marker);
    }

    container.append(highlight);
    cursor = match.index + match[0].length;
  }

  if (cursor < text.length) {
    container.append(document.createTextNode(text.slice(cursor)));
  }
}

function makeAuthorLine(authorText, shouldMarkCorrespondingAuthor) {
  const authors = document.createElement("p");
  authors.className = "publication-entry__authors";
  authors.setAttribute("aria-label", "Authors");
  appendHighlightedName(authors, authorText, shouldMarkCorrespondingAuthor);
  return authors;
}

function enhancePublicationEntry(item, index) {
  if (item.classList.contains("publication-entry")) {
    return;
  }

  const yearEl = item.querySelector(".page__meta");
  const titleEl = item.querySelector(".archive__item-title");
  const excerptEl = item.querySelector(".archive__item-excerpt");
  const venueEl = excerptEl?.querySelector("em");
  const linkEl = excerptEl?.querySelector(".paper-link");
  const year = yearEl?.textContent.trim() || "";
  const venue = venueEl?.textContent.trim() || "";
  const linkHref = linkEl?.getAttribute("href") || "";

  item.classList.add("publication-entry");

  if (titleEl && (year || venue)) {
    const meta = document.createElement("div");
    meta.className = "publication-entry__meta";

    if (year) {
      const yearBadge = document.createElement("span");
      yearBadge.className = "publication-entry__year";
      yearBadge.textContent = year;
      meta.append(yearBadge);
    }

    if (venue) {
      const venueBadge = document.createElement("span");
      venueBadge.className = "publication-entry__venue";
      venueBadge.textContent = getVenueAbbreviation(venue);
      venueBadge.title = venue;
      meta.append(venueBadge);
    }

    titleEl.before(meta);
  }

  if (titleEl && publicationAuthors[index]) {
    titleEl.after(makeAuthorLine(publicationAuthors[index], correspondingAuthorPaperIndices.has(index)));
  }

  yearEl?.remove();

  if (!excerptEl) {
    return;
  }

  excerptEl.replaceChildren();

  if (venue || year) {
    const citation = document.createElement("span");
    citation.className = "publication-entry__citation";

    if (venue) {
      const venueName = document.createElement("em");
      venueName.textContent = venue;
      citation.append(venueName);
    }

    if (year) {
      citation.append(document.createTextNode(`${venue ? ", " : ""}${year}.`));
    } else if (venue) {
      citation.append(document.createTextNode("."));
    }

    excerptEl.append(citation);
  }

  if (linkHref) {
    const links = document.createElement("span");
    const link = document.createElement("a");

    links.className = "publication-entry__links";
    link.className = "paper-link publication-entry__link";
    link.href = linkHref;
    link.target = "_blank";
    link.rel = "noopener";
    link.textContent = getPublicationLinkLabel(linkHref);

    links.append(link);
    excerptEl.append(links);
  }
}

// These papers currently have only a thumbnail in the archive.
const thumbnailOnly = new Set([11, 36]);

const viewer = document.querySelector(".figure-viewer");
const viewerImage = viewer.querySelector("img");
const viewerCanvas = viewer.querySelector(".figure-viewer__canvas");
const zoomButton = viewer.querySelector("[data-zoom]");

function sizeZoomedFigure() {
  if (!viewerCanvas.classList.contains("is-zoomed") || !viewerImage.naturalWidth) return;

  const { naturalWidth, naturalHeight } = viewerImage;
  const fit = Math.min(viewerCanvas.clientWidth / naturalWidth, viewerCanvas.clientHeight / naturalHeight);
  // On small screens, let readers pan the original at its native resolution.
  const scale = Math.max(1, fit * 2);
  viewerImage.style.width = `${Math.ceil(naturalWidth * scale)}px`;
  viewerImage.style.height = `${Math.ceil(naturalHeight * scale)}px`;
  viewerCanvas.scrollLeft = (viewerCanvas.scrollWidth - viewerCanvas.clientWidth) / 2;
  viewerCanvas.scrollTop = (viewerCanvas.scrollHeight - viewerCanvas.clientHeight) / 2;
}

viewerImage.addEventListener("load", sizeZoomedFigure);
viewerImage.addEventListener("error", () => {
  if (viewerImage.src !== viewerImage.dataset.preview) viewerImage.src = viewerImage.dataset.preview;
});

function setFigureZoom(zoomed) {
  viewerCanvas.classList.toggle("is-zoomed", zoomed);
  zoomButton.textContent = zoomed ? "Fit" : "Zoom in";
  if (zoomed) {
    sizeZoomedFigure();
  } else {
    viewerImage.style.removeProperty("width");
    viewerImage.style.removeProperty("height");
  }
}

zoomButton.addEventListener("click", () => {
  setFigureZoom(!viewerCanvas.classList.contains("is-zoomed"));
});
viewer.querySelector("[data-close]").addEventListener("click", () => viewer.close());
viewer.addEventListener("click", (event) => {
  if (event.target === viewer) viewer.close();
});

function makePaperSchematic(item, index) {
  const publicationIndex = getPublicationIndex(item, index);

  enhancePublicationEntry(item, publicationIndex);

  if (item.querySelector(".paper-schematic")) {
    return;
  }

  const title = item.querySelector(".archive__item-title")?.textContent || "";
  const paperFigureSource = paperFigureSources[publicationIndex];

  if (paperFigureSource) {
    const figure = document.createElement("button");
    const image = document.createElement("img");

    figure.className = "paper-schematic paper-schematic--image";
    image.className = "paper-schematic__image";
    image.src = paperFigureSource;
    image.alt = `Figure from the paper: ${title}`;
    image.loading = "lazy";
    image.decoding = "async";

    figure.type = "button";
    figure.setAttribute("aria-label", `Enlarge figure for ${title}`);
    figure.setAttribute("aria-haspopup", "dialog");
    figure.addEventListener("click", () => {
      viewer.querySelector("#figure-title").textContent = title;
      viewerImage.dataset.preview = image.src;
      const number = publicationIndex + 1;
      viewerImage.src = thumbnailOnly.has(number)
        ? image.src
        : `assets/paper-figures/full/paper-${String(number).padStart(2, "0")}.webp`;
      viewerImage.alt = image.alt;
      viewer.showModal();
      setFigureZoom(false);
    });
    figure.append(image);
    item.classList.add("archive__item--visual");
    item.prepend(figure);
    return;
  }

  const meta = getSchematicTheme(item);
  const features = detectPaperFeatures(title);
  const id = `paper-schematic-${index}`;
  const overlay = schematicOverlay(features, id, meta.accent, meta.secondary);
  const motif = schematicMotif(meta.kind, id, meta.accent, meta.secondary);
  const figure = document.createElement("figure");

  figure.className = "paper-schematic";
  figure.setAttribute("aria-hidden", "true");
  figure.innerHTML = `
    <svg class="paper-schematic__svg" viewBox="0 0 180 108" focusable="false">
      <defs>
        <linearGradient id="${id}-bg" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stop-color="#ffffff"/>
          <stop offset="1" stop-color="#f4f8fa"/>
        </linearGradient>
        <linearGradient id="${id}-hot" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stop-color="#fff1b8"/>
          <stop offset=".58" stop-color="${meta.accent}"/>
          <stop offset="1" stop-color="#8f2f2f"/>
        </linearGradient>
        <linearGradient id="${id}-cool" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stop-color="#eaf5f9"/>
          <stop offset="1" stop-color="${meta.secondary}"/>
        </linearGradient>
      </defs>
      <rect x="1" y="1" width="178" height="106" rx="10" fill="url(#${id}-bg)" stroke="#dbe4e8"/>
      <path d="M18 87 H162" stroke="#dbe4e8" stroke-width="1"/>
      ${motif}
      ${overlay}
      <text x="18" y="18" class="paper-schematic__label">${meta.label}</text>
    </svg>
  `;

  item.classList.add("archive__item--visual");
  item.prepend(figure);
}

publicationItems.forEach(makePaperSchematic);

function getFoldedEntryMeta(listItem) {
  const preferredTerms = new Set(["date", "year", "amount", "allocation", "system", "country"]);
  return Array.from(listItem.querySelectorAll(":scope > dl > div"))
    .map((item) => {
      const term = item.querySelector("dt")?.textContent.trim() || "";
      const value = item.querySelector("dd")?.textContent.trim() || "";
      return { term, value };
    })
    .filter(({ term, value }) => preferredTerms.has(term.toLowerCase()) && value)
    .slice(0, 3);
}

function foldProjectEntry(listItem) {
  if (listItem.querySelector(":scope > .folded-entry")) {
    return;
  }

  const title = listItem.querySelector(":scope > h4");

  if (!title) {
    return;
  }

  const details = document.createElement("details");
  const summary = document.createElement("summary");
  const summaryTitle = document.createElement("span");
  const summaryMeta = document.createElement("span");
  const content = document.createElement("div");
  const metaItems = getFoldedEntryMeta(listItem);

  details.className = "folded-entry";
  summary.className = "folded-entry__summary";
  summaryTitle.className = "folded-entry__title";
  summaryMeta.className = "folded-entry__meta";
  content.className = "folded-entry__content";

  while (title.firstChild) {
    summaryTitle.append(title.firstChild);
  }

  title.remove();
  summary.append(summaryTitle);

  metaItems.forEach(({ term, value }) => {
    const chip = document.createElement("span");
    chip.textContent = `${term}: ${value}`;
    summaryMeta.append(chip);
  });

  if (metaItems.length) {
    summary.append(summaryMeta);
  }

  while (listItem.firstChild) {
    content.append(listItem.firstChild);
  }

  details.append(summary, content);

  if (listItem.id && window.location.hash === `#${listItem.id}`) {
    details.open = true;
  }

  listItem.append(details);
}

document
  .querySelectorAll(".funding-card .funding-list > li, .hpc-card .funding-list > li, .teaching-card .funding-list > li, .honors-card .funding-list > li")
  .forEach(foldProjectEntry);

// The journey controls and map use the same set of stops.
const stops = [
  ["Wuhan", "China", 604, 204, "2009 – 2013", "I earned my bachelor’s degree at Huazhong University of Science and Technology."],
  ["Thuwal", "Saudi Arabia", 266, 243, "2013 – 2015", "I moved to the Red Sea coast for my master’s degree at King Abdullah University of Science and Technology."],
  ["Magdeburg", "Germany", 143, 107, "2015 – present", "I completed my doctorate at the Max Planck Institute and Otto von Guericke University. I’ve led a research group at the university since 2021."],
  ["Toulouse", "France", 96, 146, "2024", "I joined Prof. Bénédicte Cuenot’s group at CERFACS as a visiting research scientist."],
  ["Kyoto", "Japan", 701, 184, "2026", "I spent time at Kyoto University as a visiting scholar hosted by Prof. Ryoichi Kurose."]
];
let stopIndex = 0;
const pins = stops.map(([city, country, x, y], i) => {
  const button = document.createElement("button");
  button.style.left = x / 8 + "%";
  button.style.top = y / 3.6 + "%";
  button.textContent = city;
  button.className = "pin pin-" + i;
  button.addEventListener("click", () => selectStop(i));
  document.querySelector(".map").append(button);
  return button;
});
function selectStop(i) {
  stopIndex = (i + stops.length) % stops.length;
  const [city, country, , , dates, description] = stops[stopIndex];
  pins.forEach((pin, index) => pin.setAttribute("aria-pressed", index === stopIndex));
  document.querySelector("#stop").innerHTML =
    "<h3>" + city + ", " + country + "</h3><span>" + dates + "</span><p>" + description + "</p>";
  document.querySelector("#position").textContent = (stopIndex + 1) + " / " + stops.length;
}
document.querySelectorAll("[data-step]").forEach(button =>
  button.addEventListener("click", () => selectStop(stopIndex + Number(button.dataset.step)))
);
selectStop(0);
document.querySelector("#courses").append(document.querySelector(".teaching-card").cloneNode(true));

// Build the chronological index from the existing, enhanced research entries.
const catalog = new Map();
const topics = new Set();
publicationItems.forEach(item => {
  const id = item.dataset.paperIndex;
  const topic = item.closest(".research-island").querySelector("h4").textContent.trim();
  topics.add(topic);
  if (!catalog.has(id)) {
    catalog.set(id, {
      id, item, topics: [],
      year: item.querySelector(".publication-entry__year").textContent.slice(0, 4),
      text: item.textContent.toLowerCase()
    });
  }
  catalog.get(id).topics.push(topic);
});
const papers = Array.from(catalog.values()).sort((a, b) =>
  b.year - a.year || (a.id >= 43 ? -1 : 1) - (b.id >= 43 ? -1 : 1) || a.id - b.id
);
function paperCard(paper) {
  const card = paper.item.cloneNode(true);
  card.removeAttribute("data-paper-index");
  card.querySelector("button").addEventListener("click", () => paper.item.querySelector("button").click());
  const title = card.querySelector("h5");
  const heading = document.createElement("h3");
  heading.className = title.className;
  heading.textContent = title.textContent;
  title.replaceWith(heading);
  return card;
}
const search = document.querySelector("#keywords");
const years = document.querySelector("#year");
const themes = document.querySelector("#topic");
for (const year of new Set(papers.map(p => p.year))) years.add(new Option(year, year));
for (const topic of topics) themes.add(new Option(topic, topic));
function filterPapers() {
  const words = search.value.toLowerCase().trim().split(/\s+/);
  const matches = papers.filter(p => (!years.value || years.value === p.year)
    && (!themes.value || p.topics.includes(themes.value)) && words.every(w => p.text.includes(w)));
  document.querySelector("#paper-list").replaceChildren(...matches.map(paperCard));
  document.querySelector("#results").textContent = matches.length
    ? matches.length + " of " + papers.length + " publications"
    : "No publications found. Try another keyword or reset the filters.";
}
document.querySelector(".filters").addEventListener("input", filterPapers);
document.querySelector("#clear").addEventListener("click", () => {
  search.value = years.value = themes.value = "";
  filterPapers();
  search.focus();
});
document.querySelector("#recent-list").append(...papers.slice(0, 3).map(paperCard));
document.querySelector("#latest .text-link").textContent = "Browse all " + papers.length + " publications →";

// Preserve existing links to individual research themes, projects and workflow steps.
const views = document.querySelectorAll("[data-view]");
document.addEventListener("click", event => {
  const link = event.target.closest('a[href^="#"]');
  if (link && link.hash === location.hash && !event.ctrlKey && !event.metaKey && !event.shiftKey) {
    event.preventDefault();
    route();
  }
});
function route() {
  const id = location.hash.slice(1) || "top";
  const target = document.getElementById(id) || document.querySelector("#top");
  const active = target.closest("[data-view]") || document.querySelector("#home");
  if (viewer.open) viewer.close();
  views.forEach(view => { view.hidden = view !== active; });
  if (active.id === "publications" && !document.querySelector("#results").textContent) filterPapers();
  if (target.matches(".research-island")) target.open = true;
  if (id === "experience") document.querySelector(".timeline").open = true;
  if (id === "nic-excellence-project") target.querySelector("details").open = true;
  for (const video of document.querySelectorAll(".research-island[open] video")) {
    if (active.id === "research") video.play().catch(() => {});
    else video.pause();
  }
  const pageTitle = {research: "Research", work: "Projects & honors", publications: "Publications"}[active.id];
  document.title = pageTitle ? pageTitle + " | Cheng Chi" : "Cheng Chi | Computational scientist";
  const link = active.id === "research" || active.id === "work" ? "research" :
    ["journey", "experience"].includes(id) ? "journey" : id;
  nav.querySelectorAll("a").forEach(a => {
    if (a.hash === "#" + link) a.setAttribute("aria-current", "location");
    else a.removeAttribute("aria-current");
  });
  const destination = ["research", "projects", "top", "main", "publications"].includes(id) ? active : target;
  if (location.hash) {
    destination.scrollIntoView({behavior: "instant"});
    if (!destination.matches("details, li")) {
      destination.setAttribute("tabindex", "-1");
      destination.focus({ preventScroll: true });
    }
  }
  window.dispatchEvent(new Event("resize"));
}
window.addEventListener("hashchange", route);
route();

document.querySelectorAll(".simulation video").forEach(video => {
  const box = video.parentElement;
  const title = video.getAttribute("aria-label");
  const bar = document.createElement("div");
  bar.className = "movie-controls";
  bar.innerHTML = '<button type="button"></button><input type="range" min="0" max="1000" value="0"><button type="button"></button>';
  const [toggle, expand] = bar.querySelectorAll("button");
  const seek = bar.querySelector("input");
  seek.setAttribute("aria-label", "Seek in " + title);
  function icon(button, label, path) {
    button.title = label;
    button.setAttribute("aria-label", label + " " + title);
    button.innerHTML = '<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="' + path + '"/></svg>';
  }
  function update() {
    if (video.paused) icon(toggle, "Play", "M5 3L21 12L5 21Z");
    else icon(toggle, "Pause", "M5 3H10V21H5ZM14 3H19V21H14Z");
  }
  function screenIcon() {
    if (document.fullscreenElement === box) icon(expand, "Exit fullscreen", "M8 2H10V10H2V8H8ZM14 2H16V8H22V10H14ZM2 14H10V22H8V16H2ZM14 14H22V16H16V22H14Z");
    else icon(expand, "Fullscreen", "M2 2H10V4H4V10H2ZM14 2H22V10H20V4H14ZM2 14H4V20H10V22H2ZM20 14H22V22H14V20H20Z");
  }
  if (!document.fullscreenEnabled && !video.webkitEnterFullscreen) return;
  screenIcon();
  document.addEventListener("fullscreenchange", screenIcon);
  expand.onclick = () => {
    if (document.fullscreenElement === box) document.exitFullscreen();
    else if (document.fullscreenEnabled) box.requestFullscreen();
    else video.webkitEnterFullscreen();
  };
  let auto = !matchMedia("(prefers-reduced-motion: reduce)").matches;
  const play = () => video.play().catch(update);
  toggle.onclick = video.onclick = () => {
    auto = video.paused;
    if (auto) play();
    else video.pause();
  };
  video.addEventListener("play", update);
  video.addEventListener("pause", update);
  video.addEventListener("timeupdate", () => {
    if (video.duration) seek.value = 1000 * video.currentTime / video.duration;
  });
  seek.oninput = () => {
    auto = false;
    video.pause();
    if (video.duration) video.currentTime = Math.min(video.duration - .01, seek.value * video.duration / 1000);
  };
  update();
  video.controls = false;
  box.append(bar);
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) video.pause();
      else if (auto) play();
    }, {threshold:0.15}).observe(video);
  }
});
