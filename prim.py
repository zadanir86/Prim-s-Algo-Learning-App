"""Prim's algorithm with a priority queue (lazy deletion of stale entries).

Test mode:  python prim.py tests/T1.txt      (python3 on Debian)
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


def prim(n, adj):
    """Return the minimum spanning forest as a list of edges (u, v, w)."""
    in_tree = [False] * n
    key = [float("inf")] * n       # cheapest known edge from a tree to v
    parent = [None] * n            # other end of that edge
    tree_edges = []

    # Vertex 0 comes first. A later vertex starts a new tree only if
    # no earlier tree reached it, which means the graph is disconnected.
    for start in range(n):
        if in_tree[start]:
            continue

        key[start] = 0
        queue = [(0, start)]       # (key, vertex) pairs

        while queue:
            _, u = heapq.heappop(queue)
            if in_tree[u]:         # stale entry: u was already added
                continue
            in_tree[u] = True
            if parent[u] is not None:
                tree_edges.append((parent[u], u, key[u]))

            for v, w in adj[u]:
                if not in_tree[v] and w < key[v]:
                    key[v] = w
                    parent[v] = u
                    heapq.heappush(queue, (w, v))

    return tree_edges


def main():
    if len(sys.argv) != 2:
        sys.exit("usage: python prim.py graph.txt")

    n, adj = read_graph(sys.argv[1])
    edges = prim(n, adj)

    total_weight = sum(w for _, _, w in edges)
    # A spanning tree has n - 1 edges; a forest with several trees has fewer.
    connected = "yes" if len(edges) == n - 1 else "no"
    print(f"weight {total_weight} edges {len(edges)} connected {connected}")


if __name__ == "__main__":
    main()
