"""Learner-driven mode. All states come from prim() in prim.py."""
from prim import prim


def state_for(n, adj, picks):
    """Return prim()'s state after the learner has added the vertices in picks.

    With equal keys, prim() takes the smallest vertex number. So we renumber
    the graph to give the picked vertices the smallest numbers, run prim(),
    and translate the numbers back. This way every valid tie choice works.
    """
    old = picks + [v for v in range(n) if v not in picks]    # new -> old
    new = {v: i for i, v in enumerate(old)}                  # old -> new
    renumbered = [[(new[v], w) for v, w in adj[u]] for u in old]

    steps = []
    prim(n, renumbered, first=0, steps=steps)
    adds = [i for i, s in enumerate(steps) if s["step"] == "add"]
    s = steps[adds[len(picks)] - 1] if len(picks) < n else steps[-1]

    return {
        "in_tree": [s["in_tree"][new[v]] for v in range(n)],
        "key": [s["key"][new[v]] for v in range(n)],
        "queue": sorted((k, old[v]) for k, v in s["queue"]),
        "tree": [(old[a], old[b], w) for a, b, w in s["tree"]],
        "candidates": [(old[a], old[b], w) for a, b, w in s["candidates"]],
    }


def explain_wrong(state, adj, last, u, v, w):
    """Say why the edge u-v (cost w) is not the next edge."""
    if state["in_tree"][u] and state["in_tree"][v]:
        return (f"Both ends of {u}-{v} are already in the tree, so this edge "
                "would make a cycle.")
    if not state["in_tree"][u] and not state["in_tree"][v]:
        return f"Edge {u}-{v} does not touch the tree yet, so it is not a candidate."
    text = (f"Edge {u}-{v} is a candidate with cost {w}, but a cheaper candidate "
            "exists. Compare all the dashed edges.")
    from_last = [(c, b) for b, c in adj[last] if not state["in_tree"][b]]
    if from_last and last in (u, v) and min(from_last)[0] == w:
        text += (f" It is the cheapest edge from {last}, the last vertex, but "
                 "Prim looks from the whole tree.")
    return text


def pick(n, adj, picks, choice):
    """Check the chosen edge [u, v] (None = show the state). Practice graphs
    have different weights, so exactly one edge is correct."""
    state = state_for(n, adj, picks)
    correct, message = None, "Which edge does Prim add next?"
    if choice is not None:
        u, v = choice
        w = min(c for b, c in adj[u] if b == v)
        outside = v if state["in_tree"][u] else u
        keys = [k for k, done in zip(state["key"], state["in_tree"])
                if not done and k is not None]
        correct = state["in_tree"][u] != state["in_tree"][v] and w == min(keys)
        if correct:
            message = (f"Correct! {u}-{v} (cost {w}) is the cheapest candidate, "
                       f"so vertex {outside} joins the tree.")
            picks = picks + [outside]
            state = state_for(n, adj, picks)
        else:
            message = explain_wrong(state, adj, picks[-1], u, v, w)
    done = len(picks) == n
    if done:
        message += f" Done! Total cost: {sum(w for _, _, w in state['tree'])}."
    return {"state": state, "picks": picks, "correct": correct,
            "message": message, "done": done}
