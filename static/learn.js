// Stages 1-4 and 6 (stage 5 is index.html). Check this teaching text against your lecture notes.
const byId = (id) => document.getElementById(id);

const SQUARE = {
  view: "0 0 300 200",
  points: [[50,40],[250,40],[250,160],[50,160]],
  edges: [[0,1,4],[1,2,2],[2,3,5],[3,0,1],[0,2,3]],
};
// An example picture: text above it, and which edges to colour.
const picture = (caption, marked = []) => ({ ...SQUARE, caption, marked });

const triangle = (caption, marked) => ({
  view: "0 0 300 200", points: [[60,40],[240,40],[150,170]],
  edges: [[0,1,1],[1,2,5],[0,2,2]], caption, marked,
});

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
    question: "Build any spanning tree: click edges (or their buttons) to select them. Click a selected edge again to unselect it. Then press Check.",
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
    question: "Find the cheapest spanning tree by hand. Click an edge to select it, click it again to unselect it. Then press Check.",
  },
  {
    title: "Stage 4: Prim's idea",
    text: `<p>Instead of guessing, <b>Prim's algorithm</b> grows one tree, one edge at a time.</p>
      <p>1. Pick any vertex to start. It is your tree for now.<br>
      2. Look at all edges that <b>leave the tree</b>: one end inside, the other outside.<br>
      3. Add the cheapest of them, together with its new vertex.<br>
      4. Repeat until every vertex is in the tree.</p>`,
    examples: [
      { caption: `<b>Words we will use.</b><br>
        <b>Candidate edge:</b> an edge with one end in the tree and the other outside.<br>
        <b>Key</b> of an outside vertex: the cost of the cheapest candidate edge to it
        (∞ means there is none yet).<br>
        <b>Priority queue:</b> a list of (key, vertex) pairs; the smallest comes out first.` },
      { caption: `<b>Try wrong rule 1:</b> "go to the cheapest neighbour of the vertex you
        added <i>last</i>". Start at 0 and follow this rule.`,
        rule: "last", costs: [1,6,2,5,3,8] },
      { caption: `<b>Try wrong rule 2:</b> "only use edges from the <i>start</i> vertex".
        Start at 0 and follow this rule.`, rule: "start", costs: [5,1,6,2,7,8] },
      { caption: `<b>Why is the cheapest leaving edge safe?</b> The tree must get connected
        to the outside somehow. Suppose a spanning tree does <i>not</i> use the cheapest
        leaving edge. Add that edge: a cycle appears. The cycle goes out of our tree and
        must come back through another leaving edge, which costs at least as much. Remove
        that other edge. Everything is still connected, and the total is not higher.
        So choosing the cheapest leaving edge never hurts.` },
    ],
    points: [[60,60],[260,60],[260,240],[60,240]],
    edges: [[0,1,2],[0,2,4],[1,3,7],[0,3,6],[2,3,1],[1,2,5]],
    marked: [0],
    question: "The blue tree has vertices 0 and 1 (1 was added last). Which edge does Prim add next?",
    choices: [
      ["2-3 (cost 1)", "It is cheap, but neither end is in the tree yet."],
      ["1-2 (cost 5)", "That is the wrong rule: it only looks from the last vertex."],
      ["0-2 (cost 4)", ""],
    ],
    correct: 2,
  },
  {
    title: "Stage 6: From idea to program",
    text: `<p>You have run Prim yourself. How does a computer find the cheapest leaving edge
      without checking every edge each time?</p>`,
    examples: [
      { caption: `<b>A tiny example first.</b> Three vertices: 0-1 costs 5, 0-2 costs 2,
        2-1 costs 1. Read the queue line by line.<br><br>
        1. Start: queue = (0,0).<br>
        2. Take (0,0): <b>add 0</b>. Its neighbours get pairs: queue = (2,2), (5,1).<br>
        3. Take (2,2), the smallest: <b>add 2</b>. Vertex 1 can now be reached for 1,
        cheaper than 5: queue = (1,1), (5,1).<br>
        4. Take (1,1): <b>add 1</b>. Queue = (5,1).<br>
        5. Take (5,1): vertex 1 is already in the tree, so <b>skip</b> it. Done, total 2 + 1 = 3.` },
      { caption: `Now the same ideas in code. <code>key[v]</code> is the key of v,
        <code>in_tree[v]</code> says whether v is in the tree, and <code>parent[v]</code>
        remembers the other end of v's cheapest edge.` },
      { caption: `<b>Start</b> (step 1 of the example): the start vertex gets key 0 and enters the queue.`, tag: "start" },
      { caption: `<b>Add</b> (steps 2–4 of the example): <code>heappop</code> takes out the smallest pair.
        We mark its vertex u as in the tree and save the edge from parent[u].`, tag: "add" },
      { caption: `<b>Update</b> (steps 2–3 of the example): for each neighbour v of u that is outside, if the
        edge cost w is smaller than v's key, remember it and push (w, v).`, tag: "update" },
      { caption: `<b>Skip</b> (step 5 of the example): the old pair was never removed, so we check for it here.`, tag: "stale" },
      { caption: `With this queue, the work grows roughly like (n + m) × log n for n vertices
        and m edges, so even very large graphs are quick.` },
    ],
    points: [],
    edges: [],
    question: "The queue held (7, 4) and (2, 4). Vertex 4 joined with key 2. What happens when (7, 4) comes out?",
    choices: [
      ["Vertex 4 is added a second time", "Each vertex joins the tree only once."],
      ["It is skipped, because vertex 4 is already in the tree", ""],
      ["The key of vertex 4 changes to 7", "Keys only go down, and 4 is no longer outside."],
    ],
    correct: 1,
  },
];

// index.html sends the learner to learn.html?stage=6
let stage = location.search === "?stage=6" ? 4 : 0;
const passed = STAGES.map(() => false);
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
  byId("forward").textContent = stage === 4 ? "Start again" : "Next stage ▶";
}

function showStage() {
  const s = STAGES[stage];
  picked = new Set(s.marked);
  byId("title").textContent = s.title;
  byId("text").innerHTML = s.text;
  byId("question").textContent = s.question;
  byId("answers").replaceChildren();
  byId("feedback").textContent = "";

  if (s.choices) {
    s.choices.forEach(([label, hint], i) => button(label, () => {
      const right = i === s.correct;
      if (right) passed[stage] = true;
      byId("feedback").textContent = right
        ? "Correct!" + (stage === 4 ? " You have finished all six stages." : "")
        : `Not yet. ${hint}`;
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
    if (example.tag) showCode(example.tag, paragraph);
    if (example.rule) tryRule(example, paragraph);
    if (!example.points) continue;              // text only
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    const [, , width, height] = example.view.split(" ");
    svg.setAttribute("viewBox", example.view);
    svg.setAttribute("width", width);
    svg.setAttribute("height", height);
    draw(example, svg, new Set(example.marked));
    byId("text").append(svg);
  }
  byId("graph").toggleAttribute("hidden", s.points.length === 0);
  draw();
  updateNav();
}

// Show the lines of the real prim() that belong to one kind of step.
const source = fetch("/api/run", {
  method: "POST", body: JSON.stringify({ n: 1, edges: [] }),
}).then((response) => response.json());

async function showCode(tag, after) {
  const pre = document.createElement("pre");
  after.after(pre);
  const { code, lines } = await source;
  // Drop the comments, and keep the indentation relative to the first level.
  const rows = lines[tag].map((i) => code[i].split("#")[0].trimEnd());
  const indent = Math.min(...rows.map((row) => row.search(/\S/)));
  pre.textContent = rows.map((row) => row.slice(indent)).join("\n");
}

// Mini exercise: the learner follows a wrong rule and sees what it costs.
function tryRule({ rule, costs }, after) {
  const points = [[50,40],[250,40],[250,160],[50,160]];
  const edges = [[0,1],[1,2],[0,2],[2,3],[0,3],[1,3]].map(([u, v], i) => [u, v, costs[i]]);
  const box = document.createElement("div");
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", "0 0 300 200");
  svg.setAttribute("width", 300);
  svg.setAttribute("height", 200);
  const message = document.createElement("p");
  message.setAttribute("aria-live", "polite");
  box.append(svg);
  after.after(box);

  let inTree = [0], chosen = new Set(), total = 0;
  const redraw = () => draw({ points, edges }, svg, chosen);
  const buttons = edges.map(([u, v, w], i) => {
    const b = document.createElement("button");
    b.textContent = `${u}-${v} (${w})`;
    b.onclick = async () => {
      const from = rule === "last" ? inTree.at(-1) : 0;
      // the edges this wrong rule allows, cheapest first
      const allowed = edges.filter(([a, c]) =>
        (a === from && !inTree.includes(c)) || (c === from && !inTree.includes(a)))
        .sort((x, y) => x[2] - y[2]);
      if (inTree.length === 4) return;
      if (allowed[0] !== edges[i]) {
        message.textContent = `Not what this rule says: take the cheapest edge from vertex ${from} to a new vertex.`;
        return;
      }
      chosen.add(i);
      total += w;
      inTree.push(inTree.includes(u) ? v : u);
      message.textContent = `Added. Total so far: ${total}.`;
      redraw();
      if (inTree.length === 4) {
        const best = await minimumCost(4, edges);
        message.textContent = `This rule gives total ${total}, but Prim gives ${best}. So the rule is wrong.`;
      }
    };
    return b;
  });
  const again = document.createElement("button");
  again.textContent = "Restart";
  again.onclick = () => { box.remove(); tryRule({ rule, costs }, after); };
  const grid = document.createElement("div");
  grid.className = "grid";
  grid.append(...buttons, again);
  box.append(grid, message);
  redraw();
}

byId("graph").onclick = (event) => {
  const edge = event.target.dataset.e;
  if (edge !== undefined && !STAGES[stage].choices) toggle(Number(edge));
};
byId("prev").onclick = () => {
  if (stage === 4) location.href = "index.html";
  else { stage--; showStage(); }
};
byId("forward").onclick = () => {
  if (stage === 3) location.href = "index.html";
  else if (stage === 4) location.href = "learn.html";
  else { stage++; showStage(); }
};
showStage();
