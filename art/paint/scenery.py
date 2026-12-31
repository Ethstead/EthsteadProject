"""Paints the landscapes of the site with a local ComfyUI: python art/paint/scenery.py [names]

Writes art/textures/raw/<name>.png and skips files that exist.
"""
import sys; import paint
G = "Soft gouache painting with loose visible brush strokes, painterly storybook illustration, calm warm afternoon light, fresh olive greens, cream and pale sky blue. No people, no text, no letters, no signature. "
CUT = "Gouache illustration with bold flat brush shapes, isolated on a completely plain pure white background, no shadow, no sky, no text. "
TREE = "Loose impressionist gouache painting of tree foliage made of many small rough brush dabs, soft irregular leaf clumps with gaps between them, muted olive green, sage and dark forest green, a few thin dark curved twigs, sparse pale lavender-white blossoms as simple blobs. Matte, no outlines, no gradients, no fruit. "
paint.JOBS = {
  "l-sky": (1536, 1088, 221, "Soft gouache painting of nothing but open sky: clear light blue, big soft cream white clouds at the left side and the upper right with loose brush strokes, fading to very pale misty blue at the bottom. Airy, low contrast. No plants, no leaves, no birds, no ground, no text."),
  "l-end": (1472, 1472, 222, G + "Tall landscape with a very low horizon. The upper two thirds are only open pale blue sky with soft peach and cream clouds just above the hills. In the lower third on the right stands a cream coloured old country house with a grey roof, dormer windows and two brick chimneys, with climbing white roses, on a sunny lawn, dark round trees behind it. A white picket fence with white flowering bushes runs from the middle to the right foreground. On the left soft misty green hills and round trees, and a sandy path that winds from the bottom middle to the left. The bottom edge is dark green grass in shadow."),
  "l-branch-a": (1024, 1408, 223, CUT + TREE + "The foliage grows in from the left edge of the picture and spreads to the right in several separate clusters, the lowest leaves hang down. The right third of the picture is empty white."),
  "l-branch-b": (1024, 1408, 224, CUT + TREE + "The foliage grows in from the right edge of the picture and spreads to the left in several separate clusters, the lowest leaves hang down. The left third of the picture is empty white."),
  "l-desk": (1408, 960, 235, G + "Close view of a round wooden table by a bright window with cream curtains and green trees outside, golden sunlight and thick loose brush strokes. At the left a small brass desk bell, at the right a white cup of coffee on a saucer, in front sheets of blank paper and a dark pen. The middle is calm and empty."),
  "l-stamp": (1088, 832, 246, G + "Warm vintage painting: two people in suits shake hands over a wooden desk, only the forearms and hands are visible, one sleeve dark green, the other navy blue, white cuffs. On the desk a blank sheet of paper and a black pen, nothing else. Framed little landscape paintings on the cream wall behind, white flowers at the left."),
  "l-bee": (832, 640, 217, CUT + "A detailed vintage natural history watercolour of one small bee seen from above with its wings spread wide, whose round body is a shiny gold coin with a reeded edge, two translucent veined wings on each side, small dark legs and antennae. Centred, symmetrical."),
  "l-hill": (1920, 832, 207, G + "Wide calm landscape: soft rolling meadow hills with a line of narrow cypress trees of different heights on the horizon, hazy pale blue sky with cream clouds above, very low contrast, misty and light."),
}
n = sys.argv[1:]
if n: paint.JOBS = {k: v for k, v in paint.JOBS.items() if k in n}
paint.run()
