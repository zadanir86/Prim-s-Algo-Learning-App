// The page only displays steps. All results come from prim() in Python.

// Watch mode uses the campus graph (T1): [u, v, weight]
const N = 7;
const WATCH = [[0,1,4],[0,2,3],[1,2,5],[1,3,6],[2,4,7],[3,4,2],
               [3,5,9],[4,5,8],[4,6,10],[5,6,1],[1,4,11]];
// Five practice graphs: the same roads with different costs (all different).
const PRACTICE = [
  [7,2,6,4,9,3,8,11,5,10,1], [3,9,1,8,6,11,2,5,10,4,7], [10,4,7,1,3,8,5,9,2,11,6],
  [5,11,3,9,2,7,10,1,8,6,4], [8,6,10,2,11,1,4,7,3,5,9],
].map((costs) => WATCH.map(([u, v], i) => [u, v, costs[i]]));
const POINTS = [[40,150],[140,50],[140,250],[270,50],[260,230],[390,90],[390,240]];
let EDGES = WATCH;

let data = null;   // answer from the server
let current = 0;   // index of the step on screen
let choosing = false;   // true in the "You choose" mode
let turn = null;        // the server's last answer in that mode

const byId = (id) => document.getElementById(id);

const position = (v) => POINTS[v];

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
    lines += `<line data-e="${u},${v}" class="${kind}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`;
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
  const u = step.u, v = step.v;
  if (step.step === "start") {
    return `We start at vertex ${u}. Its key is 0 and the pair (0, ${u}) goes into the queue.`;
  }
  if (step.step === "add") {
    const edge = step.tree.find(([, b]) => b === u);
    return `The smallest pair in the queue belongs to vertex ${u}, so ${u} joins the tree` +
      (edge ? ` with edge ${edge[0]}-${u} (cost ${edge[2]}).` : ".") +
      ` Next we check the neighbours of ${u}.`;
  }
  if (step.step === "stale") {
    return `An old pair for vertex ${u} came out. ${u} is already in the tree, so we ignore it.`;
  }
  return `Vertex ${u} just joined. Edge ${u}-${v} costs ${step.key[v]}, which is cheaper than ` +
    `the old key of ${v}. So the key of ${v} becomes ${step.key[v]} and ` +
    `(${step.key[v]}, ${v}) goes into the queue.`;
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
  if (turn.done) byId("stage6").disabled = false;
  byId("another").hidden = !turn.done;
}

function setMode(learner) {
  choosing = learner;
  byId("practice").hidden = !learner;
  EDGES = learner ? PRACTICE[Number(byId("which").value)] : WATCH;
  byId("steps").hidden = learner;
  if (learner) { edgeButtons(); choose(null); }
  else show();
}

// One button per edge, so the keyboard works too.
function edgeButtons() {
  byId("picks").replaceChildren(...EDGES.map(([u, v, w]) => {
    const button = document.createElement("button");
    button.textContent = `${u}-${v} (${w})`;
    button.onclick = () => choose([u, v]);
    return button;
  }));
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
  PRACTICE.forEach((_, i) => byId("which").add(new Option(i + 1, i)));
  byId("which").onchange = () => setMode(true);
  byId("another").onclick = () => {
    byId("which").value = (Number(byId("which").value) + 1) % PRACTICE.length;
    setMode(true);
  };
  byId("graph").onclick = (event) => {
    const edge = event.target.dataset.e;
    if (choosing && edge) choose(edge.split(",").map(Number));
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
