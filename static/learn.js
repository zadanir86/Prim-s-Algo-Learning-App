// Stages 1-3. Check this teaching text against your lecture notes.
const byId = (id) => document.getElementById(id);

const SQUARE = {
  view: "0 0 300 200",
  points: [[50,40],[250,40],[250,160],[50,160]],
  edges: [[0,1,4],[1,2,2],[2,3,5],[3,0,1],[0,2,3]],
};
// An example picture: text above it, and which edges to colour.
const picture = (caption, marked = []) => ({ ...SQUARE, caption, marked });

const STAGES = [
  {
    title: "Stage 1: Graphs",
    text: `<p>Think of towns and the roads between them. We draw each town as a point,
      called a <b>vertex</b> (plural: vertices), and each road as a line joining two
      points, called an <b>edge</b>. All the vertices and edges together are a <b>graph</b>.
      For the graph below, the vertices are A, B, C and D; and the edges are the lines
      between them.</p>
      <p>Only the connections matter, not where the points are drawn.</p>`,
    examples: [{
      view: "0 0 440 300",
      points: [[60,150],[180,50],[260,230],[380,120]],
      names: ["A","B","C","D"],
      edges: [[0,1],[0,2],[1,2],[1,3],[2,3]],
    }],
    points: [[60,60],[60,240],[220,150],[380,60],[380,240]],
    names: ["P","Q","R","S","T"],
    edges: [[0,1],[0,2],[1,2],[2,3],[2,4],[3,4]],
    question: "How many vertices and edges does this graph have?",
    choices: [
      ["6 vertices, 5 edges", "The other way round: the circles are the vertices, the lines are the edges."],
      ["5 vertices, 6 edges", ""],
      ["5 vertices, 5 edges", "Count the lines again, one by one."],
    ],
    correct: 1,
  },
  {
    title: "Stage 2: Weights and spanning trees",
    text: `<p>Let's add one new idea at a time.</p>`,
    examples: [
      picture(`<b>1. Weights.</b> Building a road costs money. We write the cost next
        to the edge and call it the <b>weight</b>. Here, the edge between 0 and 1
        has weight 4.`),
      picture(`<b>2. Cycles.</b> Follow the blue edges: from 0 to 1, then to 2, then
        back to 0. A round trip like this, which never uses an edge twice, is called
        a <b>cycle</b>. One of its roads is not needed: without it, you can still
        reach all three towns.`, [0,1,4]),
      picture(`<b>3. Spanning trees.</b> Now the blue edges connect <b>all</b> the
        vertices, and there is <b>no cycle</b>. Such a choice of edges is called a
        <b>spanning tree</b>. There are 4 vertices and 3 blue edges. With n vertices,
        a spanning tree always has n − 1 edges.`, [0,1,2]),
    ],
    points: [[50,150],[160,50],[180,240],[320,70],[380,220]],
    edges: [[0,1,2],[0,2,6],[1,2,3],[1,3,8],[2,3,5],[2,4,7],[3,4,9]],
    question: "Build any spanning tree: click edges (or their buttons), then press Check.",
  },
  {
    title: "Stage 3: The cheapest spanning tree",
    text: `<p>A graph usually has more than one spanning tree. Compare these two
      trees of the same graph.</p>`,
    examples: [
      picture(`<b>Tree 1.</b> Add the weights of the blue edges: 4 + 2 + 5 = 11.
        This is the total cost of the tree.`, [0,1,2]),
      picture(`<b>Tree 2.</b> It also connects all the vertices, but costs only
        1 + 3 + 2 = 6.`, [3,4,1]),
      { caption: `The spanning tree with the <b>smallest total cost</b> is called a
        <b>minimum spanning tree</b> (MST). Finding it by trying every tree soon
        becomes hopeless: if every pair of 7 towns could be joined by a road, there
        would be 16,807 different spanning trees.` },
    ],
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

// Draw the graph s into the svg element with this id.
function draw(s = STAGES[stage], svg = byId("graph"), marked = picked) {
  let lines = "", labels = "", circles = "";
  s.edges.forEach(([u, v, w], i) => {
    const [x1, y1] = s.points[u], [x2, y2] = s.points[v];
    lines += `<line data-e="${i}" class="${marked.has(i) ? "tree" : ""}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`;
    if (w !== undefined) {
      labels += `<text class="weight" x="${x1 + 0.4 * (x2 - x1)}" y="${y1 + 0.4 * (y2 - y1)}">${w}</text>`;
    }
  });
  s.points.forEach(([x, y], v) => {
    circles += `<circle cx="${x}" cy="${y}" r="17"/><text x="${x}" y="${y}">${s.names ? s.names[v] : v}</text>`;
  });
  svg.innerHTML = lines + labels + circles;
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
  for (const example of s.examples) {
    const paragraph = document.createElement("p");
    paragraph.innerHTML = example.caption || "";
    byId("text").append(paragraph);
    if (!example.points) continue;              // text only
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    const [, , width, height] = example.view.split(" ");
    svg.setAttribute("viewBox", example.view);
    svg.setAttribute("width", width);
    svg.setAttribute("height", height);
    draw(example, svg, new Set(example.marked));
    byId("text").append(svg);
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
