"""Research thumbnail for Frugal-GS: throughput against peak memory, redrawn from Figure 1 of the paper.

The canvas has the aspect ratio of the other research thumbnail (750 x 400) and is written at 1500 x 800.
The three points are read off the published figure and agree with the ratios printed in it
(1.05x memory and 1.55x throughput against CLM, 3.56x memory and 1.47x throughput between CLM and GPU-only 3DGS).
Colours, weights, outlines, and the dashed grid follow the published figure.

    uv run --with matplotlib python scripts/make-frugalgs-thumb.py
"""
import os

import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.offsetbox import AnnotationBbox, HPacker, TextArea, VPacker

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
OUT = os.path.join(ROOT, "assets", "figures", "frugalgs-thumb.png")

# (peak memory in GB, throughput in FPS)
CLM = (5.09, 14.22)
FRUGAL = (5.35, 22.04)
GPU_ONLY = (18.14, 20.88)

# colours sampled from the published figure
RED, GREEN, BLUE = "#dd3434", "#4a843a", "#3078c2"
BLACK, WORDS, GRID = "#000000", "#303030", "#d4d4d4"
TEXT = 17.5          # one size for every text, as in the published figure

plt.rcParams.update({"font.family": "Arial", "font.size": TEXT})
fig = plt.figure(figsize=(7.5, 4.0), dpi=200)
ax = fig.add_axes([0.118, 0.215, 0.866, 0.765])
ax.set_xlim(3.6, 20.2)
ax.set_ylim(12.7, 23.4)
ax.set_xticks([5, 10, 15, 20])
ax.set_yticks([14, 16, 18, 20, 22])
ax.grid(color=GRID, linewidth=1.0, linestyle=(0, (5, 2.4)), zorder=0)
ax.set_axisbelow(True)
for side in ("top", "right"):
    ax.spines[side].set_visible(False)
for side in ("left", "bottom"):
    ax.spines[side].set_color(BLACK)
    ax.spines[side].set_linewidth(1.3)
ax.tick_params(colors=BLACK, labelsize=TEXT, length=5, width=1.3, pad=5)
ax.set_xlabel("Peak Memory (GB)", fontsize=TEXT, color=BLACK, labelpad=3)
ax.set_ylabel("Throughput (FPS)", fontsize=TEXT, color=BLACK, labelpad=5)

arrow = dict(arrowstyle="-|>,head_length=0.75,head_width=0.38", color=WORDS, linewidth=2.6)
ax.annotate("", xy=FRUGAL, xytext=CLM, arrowprops=dict(arrow, shrinkA=20, shrinkB=23), zorder=2)
ax.annotate("", xy=CLM, xytext=GPU_ONLY, arrowprops=dict(arrow, shrinkA=19, shrinkB=20), zorder=2)

edge = dict(edgecolors=BLACK, linewidths=1.3, zorder=3)
ax.scatter(*CLM, s=760, marker="s", color=GREEN, **edge)
ax.scatter(*GPU_ONLY, s=900, marker="o", color=BLUE, **edge)
ax.scatter(*FRUGAL, s=2300, marker="*", color=RED, **edge)

label = dict(textcoords="offset points", va="center", fontsize=TEXT + 1)
ax.annotate("Frugal-GS", FRUGAL, xytext=(27, 1), ha="left", color=RED, **label)
ax.annotate("CLM", CLM, xytext=(23, -13), ha="left", color=GREEN, **label)
ax.annotate("GPU-Only 3DGS", GPU_ONLY, xytext=(-22, 14), ha="right", color=BLUE, **label)


def note(xy, colour, lines):
    """Two short lines; the ratio wears the colour of the method and the words the dark grey."""
    rows = [HPacker(children=[TextArea(number, textprops=dict(fontsize=TEXT, color=colour)),
                              TextArea(words, textprops=dict(fontsize=TEXT, color=WORDS))], pad=0, sep=6)
            for number, words in lines]
    box = AnnotationBbox(VPacker(children=rows, pad=0, sep=4, align="left"), xy,
                         box_alignment=(0, 0.5), frameon=False, pad=0)
    ax.add_artist(box)


note((6.0, 19.75), RED, [("1.05×", "more memory"), ("1.55×", "higher throughput")])
note((12.1, 16.05), GREEN, [("3.56×", "less memory"), ("1.47×", "lower throughput")])

fig.savefig(OUT, facecolor="white")
print("wrote", os.path.relpath(OUT, ROOT), fig.canvas.get_width_height())
