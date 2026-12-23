/* ==== GRIMSPIRE 2.0 core: shared palette, pixel helpers. See docs/GRIMSPIRE-2.md ==== */
const V2={on:true,
  C:{ink:'#07090f',iron:'#1b202b',ironL:'#3a4252',bone:'#e6e4de',ash:'#9aa0ab',gold:'#e2b04a',
    ruby:'#e0274f',magenta:'#ff2e88',cobalt:'#2f5bff',cyan:'#3ff3ff',amber:'#ffb21e',viridian:'#21c78a',violet:'#8b5cff',opal:'#e8f4ff'},
  img:{}};
// '#rrggbb' -> [r,g,b]
function v2rgb(h){const n=parseInt(h.slice(1),16);return[n>>16&255,n>>8&255,n&255]}
// a canvas from rows of single-character pixels and a palette: the simplest way to draw on the art grid
function v2px(rows,pal,flip){const h=rows.length,w=Math.max(...rows.map(r=>r.length)),c=mk(w,h),g=c.getContext('2d');
  for(let y=0;y<h;y++)for(let x=0;x<rows[y].length;x++){const k=pal[rows[y][x]];if(!k)continue;g.fillStyle=k;g.fillRect(flip?w-1-x:x,y,1,1)}return c}
// a stable hash in 0..1 for draw-only variation (never the sim's generator)
function v2h(a,b=0,c=0){let h=(a*374761393+b*668265263+c*2147483647)|0;h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296}
{const m=/type[=-](b|old)\b/.exec(location.hash);if(m)document.documentElement.classList.add('type-'+m[1])}
