// The page only displays steps. All results come from prim() in Python.

// The campus graph (T1): [u, v, weight]
const N = 7;
const EDGES = [[0,1,4],[0,2,3],[1,2,5],[1,3,6],[2,4,7],[3,4,2],
               [3,5,9],[4,5,8],[4,6,10],[5,6,1],[1,4,11]];

let data = null;   // answer from the server
let current = 0;   // index of the step on screen
let choosing = false;   // true in the "You choose" mode
let turn = null;        // the server's last answer in that mode

const byId = (id) => document.getElementById(id);

// Place the vertices evenly on a circle.
function position(v) {
  const angle = 2 * Math.PI * v / N - Math.PI / 2;
  return [220 + 180 * Math.cos(angle), 220 + 180 * Math.sin(angle)];
}

// Is edge a-b in the list (in either direction)?
function contains(list, a, b) {
  return list.some(([u, v]) => (u === a && v === b) || (u === b && v === a));
}

function drawGraph(step) {
  let lines = "", weights = "", vertices = "";
  for (const [u, v, w] of EDGES) {
    const [x1, y1] = position(u), [x2, y2] = position(v);
    let kind = "";
    if (contains(step.tree, u, v)) kind = "tree";
    else if (contains(step.candidates, u, v)) kind = "candidate";
    lines += `<line class="${kind}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`;
    // Put the weight a bit off the middle so labels overlap less.
    weights += `<text class="weight" x="${x1 + 0.4 * (x2 - x1)}" y="${y1 + 0.4 * (y2 - y1)}">${w}</text>`;
  }
  for (let v = 0; v < N; v++) {
    const [x, y] = position(v);
    const kind = step.in_tree[v] ? "tree" : "";
    vertices += `<g data-v="${v}"><circle class="${kind}" cx="${x}" cy="${y}" r="18"/>` +
                `<text class="${kind}" x="${x}" y="${y}">${v}</text></g>`;
  }
  byId("graph").innerHTML = lines + weights + vertices;
}

function describe(step) {
  if (step.step === "start") return `Start at vertex ${step.u}: its key is 0.`;
  if (step.step === "add") return `Vertex ${step.u} has the smallest key, so it joins the tree.`;
  if (step.step === "stale") return `Vertex ${step.u} is already in the tree. Skip this old entry.`;
  return `Found a cheaper edge ${step.u}-${step.v}: update the key of ${step.v}.`;
}

// Write the items into an element. Items that were not there
// in the previous step get the class "changed" (dark red).
function fillList(id, items, oldItems, separator, emptyText) {
  const element = byId(id);
  element.replaceChildren();
  items.forEach((item, i) => {
    const span = document.createElement("span");
    span.textContent = item;
    if (!oldItems.includes(item)) span.className = "changed";
    if (i > 0) element.append(separator);
    element.append(span);
  });
  if (items.length === 0) element.textContent = emptyText;
}

// Draw one state. "before" is the previous one (for the dark red entries),
// "active" is the list of code lines to highlight.
function render(step, before, active) {
  drawGraph(step);
  // The text of the three lists for one step.
  const keys = (s) => s.key
    .map((k, v) => s.in_tree[v] ? null : `${v}: ${k === null ? "∞" : k}`)
    .filter((text) => text !== null);
  const candidates = (s) => s.candidates.map(([a, b, w]) => `${a}-${b} (${w})`);
  const queue = (s) => s.queue.map(([k, v]) => `(${k}, ${v})`);

  fillList("keys", keys(step), keys(before), ", ", "none");
  fillList("candidates", candidates(step), candidates(before), ", ", "none");
  fillList("queue", queue(step), queue(before), " ", "empty");

  byId("code").replaceChildren(...data.code.map((line, i) => {
    const row = document.createElement("div");
    row.textContent = line || " ";
    if (active.includes(i)) row.className = "active";
    return row;
  }));

}

// Show the current step of the "Watch Prim" mode.
function show() {
  const step = data.steps[current];
  // Before the first step: every key is ∞ and both other lists are empty.
  const before = current > 0 ? data.steps[current - 1] : {
    in_tree: Array(N).fill(false), key: Array(N).fill(null),
    candidates: [], queue: [],
  };
  render(step, before, data.lines[step.step]);
  byId("message").textContent =
    `Step ${current + 1} of ${data.steps.length}. ${describe(step)}`;
  byId("back").disabled = current === 0;
  byId("next").disabled = current === data.steps.length - 1;
}

// Send a choice to Python (null = start over) and show the answer.
async function choose(v) {
  if (v !== null && turn.done) return;
  const response = await fetch("/api/pick", {
    method: "POST",
    body: JSON.stringify({ n: N, edges: EDGES, start: 0,
                           picks: v === null ? [] : turn.picks, choice: v }),
  });
  const before = v === null ? null : turn.state;
  turn = await response.json();
  render(turn.state, before || turn.state, turn.correct ? data.lines.add : []);
  byId("message").textContent = turn.message;
}

function setMode(learner) {
  choosing = learner;
  byId("picks").hidden = !learner;
  byId("steps").hidden = learner;
  if (learner) choose(null);
  else show();
}

function move(change) {
  if (choosing) return;
  current = Math.min(Math.max(current + change, 0), data.steps.length - 1);
  show();
}

async function load() {
  const response = await fetch("/api/run", {
    method: "POST",
    body: JSON.stringify({ n: N, edges: EDGES, start: 0 }),
  });
  data = await response.json();
  // One button per vertex, so the keyboard works too.
  byId("picks").append("Add vertex: ");
  for (let v = 0; v < N; v++) {
    const button = document.createElement("button");
    button.textContent = v;
    button.onclick = () => choose(v);
    byId("picks").append(button);
  }
  byId("graph").onclick = (event) => {
    const vertex = event.target.closest("[data-v]");
    if (choosing && vertex) choose(Number(vertex.dataset.v));
  };
  byId("watch").onclick = () => setMode(false);
  byId("choose").onclick = () => setMode(true);
  show();
  byId("back").onclick = () => move(-1);
  byId("next").onclick = () => move(1);
  document.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft") move(-1);
    if (event.key === "ArrowRight") move(1);
  });
}

load();
