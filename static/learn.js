// Stages 1-3. Check this teaching text against your lecture notes.
const byId = (id) => document.getElementById(id);

const STAGES = [
  {
    title: "Stage 1: Graphs",
    text: `<p>Think of towns and the roads between them. We draw each town as a point,
      called a <b>vertex</b> (plural: vertices), and each road as a line joining two
      points, called an <b>edge</b>. All the vertices and edges together are a <b>graph</b>.</p>
      <p>Only the connections matter, not where the points are drawn.</p>`,
    points: [[60,150],[180,50],[260,230],[380,120]],
    names: ["A","B","C","D"],
    edges: [[0,1],[0,2],[1,2],[1,3],[2,3]],
    question: "How many vertices and edges does this graph have?",
    choices: [
      ["5 vertices, 4 edges", "The other way round: the circles are the vertices, the lines are the edges."],
      ["4 vertices, 5 edges", ""],
      ["4 vertices, 4 edges", "Count the lines again, including the one between B and C."],
    ],
    correct: 1,
  },
  {
    title: "Stage 2: Weights and spanning trees",
    text: `<p>Building a road costs money. The number on an edge is its <b>weight</b> (cost).</p>
      <p>A <b>cycle</b> is a round trip that returns to its start without using an edge twice.
      A <b>spanning tree</b> is a choice of edges that connects <b>all</b> vertices and has
      <b>no cycle</b>. With n vertices it always has exactly n − 1 edges.</p>`,
    points: [[50,150],[160,50],[180,240],[320,70],[380,220]],
    edges: [[0,1,2],[0,2,6],[1,2,3],[1,3,8],[2,3,5],[2,4,7],[3,4,9]],
    question: "Build any spanning tree: click edges (or their buttons), then press Check.",
  },
  {
    title: "Stage 3: The cheapest spanning tree",
    text: `<p>A graph usually has many spanning trees. The one with the smallest total weight
      is a <b>minimum spanning tree</b> (MST). Imagine connecting 7 buildings with cable
      while paying as little as possible.</p>
      <p>Trying every possibility soon becomes hopeless: if every pair of 7 buildings could
      be joined, there would be 16,807 different spanning trees.</p>`,
    points: [[40,150],[140,50],[140,250],[270,50],[260,230],[390,90],[390,240]],
    edges: [[0,1,4],[0,2,3],[1,2,5],[1,3,6],[2,4,7],[3,4,2],
            [3,5,9],[4,5,8],[4,6,10],[5,6,1],[1,4,11]],
    question: "Find the cheapest spanning tree by hand, then press Check.",
  },
];

let stage = 0;
const passed = [false, false, false];
let picked = new Set();   // indexes of the chosen edges
let tries = 0;            // spanning trees tried in stage 3

// Return why the chosen edges are not a spanning tree, or "" if they are.
function problem(n, chosen) {
  const group = [...Array(n).keys()];              // union-find
  const find = (x) => group[x] === x ? x : find(group[x]);
  for (const [u, v] of chosen) {
    if (find(u) === find(v)) return "Your edges contain a cycle. Remove one edge of the loop.";
    group[find(u)] = find(v);
  }
  if (chosen.length < n - 1) {
    return `Not all vertices are connected yet: you have ${chosen.length} of ${n - 1} edges.`;
  }
  return "";
}

// The minimum is computed by prim() in Python, not written here.
async function minimumCost(n, edges) {
  const response = await fetch("/api/run", {
    method: "POST", body: JSON.stringify({ n, edges, start: 0 }),
  });
  const data = await response.json();
  return data.steps.at(-1).tree.reduce((sum, edge) => sum + edge[2], 0);
}

function draw() {
  const s = STAGES[stage];
  let lines = "", labels = "", circles = "";
  s.edges.forEach(([u, v, w], i) => {
    const [x1, y1] = s.points[u], [x2, y2] = s.points[v];
    lines += `<line data-e="${i}" class="${picked.has(i) ? "tree" : ""}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`;
    if (w !== undefined) {
      labels += `<text class="weight" x="${x1 + 0.4 * (x2 - x1)}" y="${y1 + 0.4 * (y2 - y1)}">${w}</text>`;
    }
  });
  s.points.forEach(([x, y], v) => {
    circles += `<circle cx="${x}" cy="${y}" r="17"/><text x="${x}" y="${y}">${s.names ? s.names[v] : v}</text>`;
  });
  byId("graph").innerHTML = lines + labels + circles;
}

function button(label, action) {
  const b = document.createElement("button");
  b.textContent = label;
  b.onclick = () => action(b);
  byId("answers").append(b, " ");
  return b;
}

function toggle(i) {
  if (picked.has(i)) picked.delete(i);
  else picked.add(i);
  byId(`edge${i}`).setAttribute("aria-pressed", picked.has(i));
  byId("feedback").textContent = "";
  draw();
}

async function check() {
  const s = STAGES[stage];
  const n = s.points.length;
  const chosen = [...picked].map((i) => s.edges[i]);
  const cost = chosen.reduce((sum, edge) => sum + edge[2], 0);
  let message = problem(n, chosen);

  if (!message && stage === 1) {
    passed[1] = true;
    message = `Correct! That is a spanning tree with ${n - 1} edges and total cost ${cost}.`;
  } else if (!message) {
    tries++;
    const best = await minimumCost(n, s.edges);
    if (cost === best) {
      message = `Excellent! Cost ${cost} is the minimum.`;
      passed[2] = true;
    } else {
      message = `A spanning tree with cost ${cost}, but a cheaper one exists.`;
      if (tries >= 3) {
        passed[2] = true;
        message += ` The minimum is ${best}. Guessing is hard, so you may continue.`;
      }
    }
  }
  byId("feedback").textContent = message;
  updateNav();
}

function updateNav() {
  byId("prev").disabled = stage === 0;
  byId("forward").disabled = !passed[stage];
  byId("forward").textContent =
    stage === STAGES.length - 1 ? "Practise Prim ▶" : "Next stage ▶";
}

function showStage() {
  const s = STAGES[stage];
  picked = new Set();
  byId("title").textContent = s.title;
  byId("text").innerHTML = s.text;
  byId("question").textContent = s.question;
  byId("answers").replaceChildren();
  byId("feedback").textContent = "";

  if (s.choices) {
    s.choices.forEach(([label, hint], i) => button(label, () => {
      const right = i === s.correct;
      if (right) passed[stage] = true;
      byId("feedback").textContent = right ? "Correct!" : `Not yet. ${hint}`;
      updateNav();
    }));
  } else {
    s.edges.forEach(([u, v, w], i) => {
      const b = button(`${u}-${v} (${w})`, () => toggle(i));
      b.id = `edge${i}`;
      b.setAttribute("aria-pressed", "false");
    });
    button("Check", check);
  }
  draw();
  updateNav();
}

byId("graph").onclick = (event) => {
  const edge = event.target.dataset.e;
  if (edge !== undefined && !STAGES[stage].choices) toggle(Number(edge));
};
byId("prev").onclick = () => { stage--; showStage(); };
byId("forward").onclick = () => {
  if (stage === STAGES.length - 1) location.href = "index.html";
  else { stage++; showStage(); }
};
showStage();
