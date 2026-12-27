"""Generate T9.txt and T10.txt using the rule in Appendix A of the handout."""
from pathlib import Path

def generate(path, n, steps, M):
    edges = []
    for i in range(n):            # order: by i, then d
        for d in steps:
            j = i + d
            if j < n:
                w = ((i + 1) * (j + 3)) % M + 1
                edges.append(f"{i} {j} {w}")
    Path(path).write_text(f"{n} {len(edges)}\n" + "\n".join(edges) + "\n", newline="\n")
    print(path, n, len(edges))

here = Path(__file__).parent
generate(here / "T9.txt", 1000, range(1, 11), 101)
generate(here / "T10.txt", 100000, [1, 7], 1009)
