"""Cuts assets/glass/factions-1.webp, the four squads' windows, from ChatGPT's sheet factions-src.webp (Ash, Choir, Hollow, Halo). Used wherever you choose a squad.
The rippled glass is smoothed a little: it turns to noise on a phone, and costs a third of the file. New art: rename the output here and in src/v2/front.css,
so no browser keeps the old one. python3 art/glass/factions.py"""
import pathlib
import numpy as np, cv2
D = pathlib.Path(__file__).parent; OUT = D.parent.parent/'assets/glass/factions-1.webp'; CW, CH = 300, 480
src = cv2.imread(str(D/'factions-src.webp')); H, W = src.shape[:2]; cells = []
for r, c in ((0,0),(0,1),(1,0),(1,1)):
    q = src[r*H//2:(r+1)*H//2, c*W//2:(c+1)*W//2]
    if r == 0: q = src[0:721, c*W//2:(c+1)*W//2]
    else: q = src[721:H, c*W//2:(c+1)*W//2]
    on = cv2.morphologyEx((q.max(2) > 40).astype(np.uint8), cv2.MORPH_OPEN, np.ones((5,5), np.uint8))
    hull = cv2.convexHull(cv2.findNonZero(on)); m = np.zeros(q.shape[:2], np.uint8); cv2.fillConvexPoly(m, hull, 255, cv2.LINE_AA)
    m = cv2.dilate(m, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (9,9)))  # a rim of lead
    x, y, w, h = cv2.boundingRect(m); print(x, y, w, h)
    q = cv2.bilateralFilter(q, 7, 38, 4)
    cells.append(cv2.resize(np.dstack([q, m])[y:y+h, x:x+w], (CW, CH), interpolation=cv2.INTER_AREA))
cv2.imwrite(str(OUT), np.hstack(cells), [cv2.IMWRITE_WEBP_QUALITY, 74]); print(OUT.stat().st_size//1024, 'KB')
