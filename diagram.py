import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.patches import FancyBboxPatch, FancyArrowPatch

NAVY="#16243F"; TEAL="#1C7293"; PAPER="#F4F6F9"; INK="#1B2A4A"
GREEN="#2E9E5B"; AMBER="#E8A33D"; RED="#D64545"; MUTED="#5C6B85"

fig, ax = plt.subplots(figsize=(13.6, 5.6), dpi=200)
ax.set_xlim(0,134); ax.set_ylim(0,56); ax.axis("off")
fig.patch.set_facecolor("white")

stages = [
    ("Boletins PDF", "fonte de dados (Bravo)", TEAL),
    ("Extracao", "pdfplumber", TEAL),
    ("Tratamento", "pandas", TEAL),
    ("PostgreSQL", "banco unico (on-premise)", NAVY),
    ("Modelo de\nRisco", "Python / regras", NAVY),
    ("Painel", "Metabase", TEAL),
]

bw, bh = 18.0, 13.0
gap = 2.6
x0 = 3.0
y = 31.0
centers = []
for i,(title, sub, color) in enumerate(stages):
    x = x0 + i*(bw+gap)
    box = FancyBboxPatch((x, y), bw, bh, boxstyle="round,pad=0.4,rounding_size=1.4",
                         linewidth=0, facecolor=color)
    ax.add_patch(box)
    cx = x+bw/2
    centers.append((cx, y, x, bw))
    ax.text(cx, y+8.4, title, ha="center", va="center", fontsize=13, linespacing=0.95,
            color="white", fontweight="bold")
    ax.text(cx, y+3.0, sub, ha="center", va="center", fontsize=9.3, color="#DCE6F2")

# forward arrows
for i in range(len(centers)-1):
    x_end = centers[i][2] + centers[i][3]
    x_start_next = centers[i+1][2]
    ya = y + bh/2
    arr = FancyArrowPatch((x_end+0.3, ya), (x_start_next-0.3, ya),
                          arrowstyle="-|>", mutation_scale=17, linewidth=2.2, color=MUTED)
    ax.add_patch(arr)

# feedback arrow: Modelo de Risco (5) writes scores back to PostgreSQL (4), well below boxes
cx4 = centers[3][0]; cx5 = centers[4][0]
arr = FancyArrowPatch((cx5, y-1.0), (cx4, y-1.0),
                      connectionstyle="arc3,rad=0.6", arrowstyle="-|>",
                      mutation_scale=14, linewidth=2.0, color=AMBER, linestyle=(0,(4,2)))
ax.add_patch(arr)
ax.text((cx4+cx5)/2, y-9.6, "grava o score de risco de volta no banco",
        ha="center", va="center", fontsize=8.6, color=AMBER, style="italic")

# semaphore legend below painel box
lx = centers[5][0]
for j,c in enumerate([GREEN, AMBER, RED]):
    ax.add_patch(plt.Circle((lx-3.6+j*3.6, y-3.0), 1.15, color=c))
ax.text(lx, y-6.6, "semaforo por aluno", ha="center", va="center",
        fontsize=8.6, color=MUTED)

# Docker band (own row, clearly separated)
bx0 = x0
bx1 = centers[5][2]+centers[5][3]
ax.add_patch(FancyBboxPatch((bx0, 12.5), bx1-bx0, 4.6,
             boxstyle="round,pad=0.2,rounding_size=1.0",
             linewidth=1.3, edgecolor=TEAL, facecolor="none", linestyle=(0,(5,3))))
ax.text((bx0+bx1)/2, 14.8, "orquestrado com Docker   ·   roda no notebook hoje, no servidor da secretaria amanha",
        ha="center", va="center", fontsize=9.6, color=TEAL, fontweight="bold")

# title
ax.text(x0, 52.5, "Arquitetura do servico", ha="left", va="center",
        fontsize=19, color=INK, fontweight="bold")
ax.text(x0, 47.4, "Boletins PDF  ->  extracao  ->  tratamento  ->  banco  ->  modelo de risco  ->  painel de auto-servico",
        ha="left", va="center", fontsize=10.5, color=MUTED)

# footer LGPD
ax.text(x0, 6.0, "Dados reais de alunos permanecem dentro da rede da secretaria (LGPD).   "
        "Portfolio publico usa apenas dados sinteticos.",
        ha="left", va="center", fontsize=9, color=MUTED, style="italic")

plt.savefig("arquitetura.png", bbox_inches="tight", facecolor="white", pad_inches=0.25)
print("saved")
