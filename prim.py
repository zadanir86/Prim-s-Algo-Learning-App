"""Prim's algorithm with a priority queue (lazy deletion of stale entries).

Test mode:  python prim.py tests/T1.txt (for Windows)     (python3 on Debian)
Add --tree to also list the tree edges (u v w) after the result line.
"""
import heapq
import sys


def read_graph(path):
    """Read 'n m' followed by m edges 'u v w'. Return (n, adjacency list)."""
    with open(path, encoding="utf-8") as f:
        numbers = [int(x) for x in f.read().split()]

    n, m = numbers[0], numbers[1]
    adj = [[] for _ in range(n)]
    for i in range(2, 2 + 3 * m, 3):
        u, v, w = numbers[i], numbers[i + 1], numbers[i + 2]
        adj[u].append((v, w))
        adj[v].append((u, w))      # the graph is undirected
    return n, adj


def prim(n, adj, first=0, steps=None):
    """Return the minimum spanning forest as a list of edges (u, v, w).

    first: the start vertex.
    steps: if a list is given, a snapshot is appended to it at every step.
    The "# [name]" comments mark the lines the app highlights for that step.
    """
    in_tree = [False] * n
    key = [float("inf")] * n       # cheapest known edge from a tree to v
    parent = [None] * n            # other end of that edge
    tree_edges = []
    queue = []                     # (key, vertex) pairs

    def record(step, u=None, v=None):
        if steps is None:          # test mode: nothing to record
            return
        steps.append({
            "step": step, "u": u, "v": v,
            "in_tree": in_tree[:],
            "key": [None if k == float("inf") else k for k in key],
            "queue": sorted(queue),
            "tree": tree_edges[:],
            "candidates": [(a, b, w) for a in range(n) if in_tree[a]
                           for b, w in adj[a] if not in_tree[b]],
        })

    # Vertex 0 comes first. A later vertex starts a new tree only if
    # no earlier tree reached it, which means the graph is disconnected.
    order = sorted(range(n), key=lambda x: x != first)   # first, then the rest
    for start in order:
        if in_tree[start]:
            continue

        key[start] = 0                            # [start]
        heapq.heappush(queue, (0, start))         # [start]
        record("start", u=start)

        while queue:
            _, u = heapq.heappop(queue)           # [stale] [add]
            if in_tree[u]:                        # [stale] already added
                record("stale", u=u)
                continue                          # [stale]
            in_tree[u] = True                     # [add]
            if parent[u] is not None:             # [add]
                tree_edges.append((parent[u], u, key[u]))   # [add]
            record("add", u=u)

            for v, w in adj[u]:
                if not in_tree[v] and w < key[v]:     # [update]
                    key[v] = w                        # [update]
                    parent[v] = u                     # [update]
                    heapq.heappush(queue, (w, v))     # [update]
                    record("update", u=u, v=v)

    return tree_edges


def main():
    if len(sys.argv) not in (2, 3) or sys.argv[2:] not in ([], ["--tree"]):
        sys.exit("usage: python prim.py graph.txt [--tree]")

    n, adj = read_graph(sys.argv[1])
    edges = prim(n, adj)

    total_weight = sum(w for _, _, w in edges)
    # A spanning tree has n - 1 edges; a forest with several trees has fewer.
    connected = "yes" if len(edges) == n - 1 else "no"
    print(f"weight {total_weight} edges {len(edges)} connected {connected}")

    if "--tree" in sys.argv:       # optional: the default output stays one line
        for u, v, w in edges:
            print(u, v, w)


if __name__ == "__main__":
    main()
