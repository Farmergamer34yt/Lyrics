// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// More rides: cars, boats, bikes, rockets
// ---------- new travelling scenes. The words pass by, something that suits the song leads them ----------
var inkMix = (v, k, c) => `color-mix(in srgb,var(--${v}) ${k}%,${c})`;
var wire = (x, y, r) =>
  wheelArt(x, y, r, "#f0d48a", 14).replace(
    "</g>",
    `<circle cx="${x}" cy="${y}" r="${r * 0.84}" fill="none" stroke="#f4f1ea" stroke-width="${r * 0.17}"/></g>`,
  );
var RideArt = {
  lowrider: () => {
    let u = "vb" + ++artId;
    return `<svg viewBox="0 0 470 160">${paint(u)}<ellipse cx="236" cy="150" rx="214" ry="7" fill="#000" opacity=".45"/><polygon class="beam" points="452,92 640,66 640,146 452,106" fill="url(#${u}b)"/><g class="hyd"><path d="M48 122H424V104H48Z" fill="#0a0a0f"/>${shell(u, "M10 104C8 88 14 80 34 76L132 68C150 46 176 37 214 37H252C276 38 292 52 308 66L418 72C446 75 458 84 460 98L456 116L428 120A40 40 0 0 0 348 120H146A40 40 0 0 0 66 120L22 118C14 116 11 112 10 104Z")}<path d="M142 67C158 50 180 43 208 43V67Z" fill="url(#${u}g)"/><path d="M217 43H250C270 45 284 55 296 67H217Z" fill="url(#${u}g)"/><path d="M20 92C120 84 340 84 452 92" stroke="#ffe9b0" stroke-width="2.4" fill="none"/><path d="M40 99C140 93 320 93 440 99" style="stroke:var(--b)" stroke-width="3.4" fill="none"/><path d="M4 100H30V110H8Z M438 102H466V112H442Z" fill="#e8ecf2"/><path d="M8 84H20V94H8Z" fill="#ff3b30"/><circle cx="450" cy="90" r="6.5" fill="#fff6cf"/><path d="M212 76V112" stroke="#000" stroke-opacity=".35" stroke-width="2"/><rect x="224" y="80" width="18" height="4" rx="2" fill="#e8ecf2"/><path d="M36 74L6 60L2 64L34 80Z" fill="#e8ecf2" opacity=".85"/></g>${wire(106, 122, 29)}${wire(388, 122, 29)}</svg>`;
  },
  metro: () => {
    let u = "vb" + ++artId;
    return `<svg viewBox="0 0 430 160">${paint(u)}<polygon class="beam" points="418,96 640,60 640,150 418,108" fill="url(#${u}b)"/><path d="M0 14H330C376 14 404 40 414 84L418 126H0Z" fill="#aeb5bf"/><path d="M0 14H330C376 14 404 40 414 84L418 126H0Z" fill="url(#${u}p)"/><g stroke="#8b929d" stroke-width="1.6" opacity=".8"><path d="M0 26H350M0 34H372M0 104H416M0 111H417M0 118H418"/></g><rect x="0" y="92" width="416" height="8" style="fill:var(--b)"/><g fill="#ffe9ae"><rect x="14" y="40" width="54" height="36" rx="6"/><rect x="150" y="40" width="54" height="36" rx="6"/><rect x="214" y="40" width="54" height="36" rx="6"/></g><rect x="84" y="34" width="48" height="84" rx="4" fill="#8f97a3"/><path d="M108 34V118" stroke="#5c636e" stroke-width="2"/><rect x="90" y="42" width="14" height="32" rx="3" fill="#ffe9ae"/><rect x="112" y="42" width="14" height="32" rx="3" fill="#ffe9ae"/><path d="M296 36H338C366 38 384 54 392 80H296Z" fill="url(#${u}g)"/><g class="tagart" stroke="#14101c" stroke-width="3.4" stroke-linejoin="round"><path d="M136 122C138 92 158 80 170 96C178 78 200 78 198 100C214 84 232 90 226 108C246 96 258 106 250 122Z" style="fill:var(--a)"/><path d="M150 120C152 106 162 102 168 110M184 120C184 106 194 102 198 112M212 120C214 110 222 108 226 116" fill="none" stroke="#fff" stroke-width="4"/><path d="M262 84L284 74L278 92L300 90L276 118L282 100L260 104Z" style="fill:var(--c)"/></g><circle cx="404" cy="102" r="7" fill="#fff8d8"/><rect x="340" y="20" width="34" height="9" rx="3" fill="#15161d"/><rect x="344" y="22" width="26" height="5" style="fill:var(--a)"/><path d="M20 126H404V136H20Z" fill="#23262e"/>${[48, 92, 318, 362].map((x) => wheelArt(x, 140, 13, "#9aa2ae", 4)).join("")}</svg>`;
  },
  pickup: () => {
    let u = "vb" + ++artId;
    return `<svg viewBox="0 0 440 190">${paint(u)}<ellipse cx="220" cy="180" rx="200" ry="7" fill="#000" opacity=".4"/><polygon class="beam" points="424,118 640,92 640,176 424,134" fill="url(#${u}b)"/><g><rect x="34" y="62" width="70" height="40" rx="6" fill="#d9a441"/><rect x="96" y="54" width="66" height="48" rx="6" fill="#e2b254"/><path d="M34 74H104M34 88H104M96 68H162M96 84H162" stroke="#a87424" stroke-width="3"/><path d="M52 62V102M84 62V102M116 54V102M146 54V102" stroke="#8a5a2a" stroke-width="3"/><g class="dog"><path d="M170 100C168 82 176 72 190 72L196 100Z" fill="#8a5a34"/><circle cx="196" cy="64" r="12" fill="#9a683e"/><path d="M204 62L218 66L206 72Z" fill="#7a4e2c"/><path class="ear" d="M190 56C182 58 178 68 182 76L192 66Z" fill="#5c3a20"/><circle cx="200" cy="61" r="1.8" fill="#15110d"/><path d="M212 70C216 74 214 80 210 80L207 72Z" fill="#ff7f8f"/></g></g><path d="M52 160H396V136H52Z" fill="#0d0d12"/>${shell(u, "M14 100H206V96L222 58C226 48 236 44 248 44H290C302 44 310 50 316 60L330 92L392 98C416 102 426 114 426 130V146L398 150A38 38 0 0 0 322 150H144A38 38 0 0 0 68 150H14Z")}<path d="M228 92L242 60C244 56 248 54 252 54H270V92Z" fill="url(#${u}g)"/><path d="M278 54H290C298 54 302 58 306 64L318 92H278Z" fill="url(#${u}g)"/><path d="M14 112H206" stroke="#000" stroke-opacity=".28" stroke-width="3"/><path d="M14 100H206V108H14Z" fill="#fff" opacity=".22"/><rect x="284" y="104" width="18" height="5" rx="2.5" fill="#eef1f5"/><path d="M322 150A38 38 0 0 1 398 150" fill="none" stroke="#000" stroke-opacity=".28" stroke-width="7"/><circle cx="414" cy="122" r="9" fill="#fff4c8" stroke="#d8dde4" stroke-width="3"/><path d="M396 140H434V152H398Z M6 142H36V152H6Z" fill="#dfe4ea"/>${wheelArt(106, 152, 29, "#dfe4ea", 6)}${wheelArt(360, 152, 29, "#dfe4ea", 6)}</svg>`;
  },
  horse: () => {
    let leg = (x, y, c, d, far) =>
      `<g class="leg4" style="transform-origin:${x}px ${y}px;animation-delay:${d}s"><path d="M${x - 9} ${y - 6}C${x - 11} ${y + 18} ${x - 7} ${y + 28} ${x - 6} ${y + 40}L${x + 5} ${y + 40}C${x + 7} ${y + 24} ${x + 11} ${y + 12} ${x + 11} ${y - 6}Z" fill="${c}"/><g class="shin" style="transform-origin:${x}px ${y + 38}px;animation-delay:${d}s"><path d="M${x - 6} ${y + 36}L${x - 4} ${y + 70}H${x + 4}L${x + 5} ${y + 36}Z" fill="${c}"/><path d="M${x - 6} ${y + 68}H${x + 8}L${x + 10} ${y + 77}H${x - 6}Z" fill="#17100b"/></g></g>`;
    return `<svg viewBox="0 0 330 250"><ellipse cx="160" cy="240" rx="110" ry="6" fill="#000" opacity=".35"/>${leg(98, 150, "#4a2a18", -0.1, 1)}${leg(206, 150, "#4a2a18", -0.32, 1)}<path class="tail4" d="M72 118C46 112 28 128 10 124C22 140 40 146 56 138C62 134 68 130 76 130Z" fill="#23140c"/><path d="M70 124C72 100 98 92 130 98C162 104 186 102 206 92C222 82 234 66 246 48L262 40L276 44L272 52C284 60 300 72 306 84C306 92 296 94 288 90L262 84C254 100 246 118 238 136C226 156 200 158 170 154C140 160 100 166 84 154C74 146 70 136 70 124Z" fill="#7a4526"/><path d="M84 154C100 166 140 160 170 154C200 158 226 156 238 136C222 146 196 146 170 142C136 150 104 152 84 154Z" fill="#000" opacity=".22"/><path d="M246 48C236 56 224 74 210 92C206 88 208 78 216 64C224 50 238 40 252 36L264 24L266 42Z" fill="#23140c"/><circle cx="274" cy="60" r="3" fill="#120b07"/><path d="M262 84L290 74M290 74L304 84M268 52L290 74M258 80C240 96 214 104 184 100" stroke="#2c1a10" stroke-width="3" fill="none"/>${leg(112, 152, "#6a3b20", -0.02)}${leg(218, 150, "#6a3b20", -0.24)}<g class="rider4"><path d="M136 100C140 88 176 86 182 98L176 112H142Z" fill="#3a2114"/><path d="M150 102C158 122 164 132 160 150L174 154L180 148C180 126 174 110 168 98Z" fill="#3f5a86"/><path d="M158 148H182L188 160H160Z" fill="#2a1710"/><path d="M144 100C140 72 146 54 160 50C176 50 180 66 176 100Z" style="fill:var(--a)"/><path d="M168 62C184 72 196 84 206 92" stroke="#e8b48c" stroke-width="8" stroke-linecap="round" fill="none"/><path d="M160 58C172 66 182 74 192 82" style="stroke:var(--a)" stroke-width="12" stroke-linecap="round" fill="none"/><circle cx="162" cy="36" r="12" fill="#e8b48c"/><path d="M136 32C148 38 178 38 192 28C186 24 180 26 176 26L172 12C166 8 154 8 150 14L148 28C144 28 140 28 136 32Z" fill="#8a5a2c"/><path d="M148 27C156 31 168 30 176 25L175 21C168 26 156 27 149 23Z" fill="#3a2114"/><path class="scarf" d="M154 50C142 52 130 48 118 54C130 60 146 60 160 56Z" style="fill:var(--b)"/></g></svg>`;
  },
  sail: () =>
    `<svg viewBox="0 0 270 320"><defs><linearGradient id="sailg" x1="0" x2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#d5dbe8"/></linearGradient></defs><path d="M138 18V252" stroke="#6b4a2e" stroke-width="7" stroke-linecap="round"/><path class="sailc" d="M130 30C74 96 52 160 40 226C72 236 104 236 130 230Z" fill="url(#sailg)"/><path class="sailc" d="M130 96C96 100 72 118 60 160C52 184 46 206 40 226C72 236 104 236 130 230Z" style="fill:var(--a)" opacity=".82"/><path class="sailc" d="M146 44C186 92 212 152 226 214C200 226 170 228 146 224Z" fill="url(#sailg)"/><path d="M138 18C152 14 162 24 176 18V32C162 38 152 28 138 32Z" style="fill:var(--b)" class="flag4"/><path d="M14 250H254C246 284 222 300 190 302H72C40 298 20 280 14 250Z" fill="#7b4a2a"/><path d="M14 250H254L250 264H18Z" fill="#f1e2c8"/><path d="M26 276H242M40 290H224" stroke="#000" stroke-opacity=".22" stroke-width="3"/><circle cx="238" cy="238" r="7" fill="#ffdf8a"/><circle cx="238" cy="238" r="20" fill="#ffdf8a" opacity=".25" class="tw"/><path d="M238 250V244" stroke="#4a2c18" stroke-width="4"/></svg>`,
  starship: () => {
    let u = "vb" + ++artId;
    return `<svg viewBox="0 0 470 170">${paint(u)}<path class="jetf" d="M52 74Q-60 66 -92 80Q-60 92 52 88Z" style="fill:var(--b)"/><path class="jetf" d="M52 78Q-20 74 -40 81Q-20 87 52 85Z" fill="#fff"/><path class="jetf" d="M60 106Q-20 102 -44 110Q-20 118 60 116Z" style="fill:var(--b)"/><path d="M96 72L38 20H86L176 66Z" style="fill:var(--a)"/><path d="M38 20H86L92 25H44Z" fill="#fff" opacity=".4"/>${shell(u, "M44 66H92C160 52 246 46 320 58C380 68 430 82 458 98C424 112 372 120 316 122H92L44 124C52 104 52 86 44 66Z", "#dfe5f0")}<path d="M300 60C350 66 392 78 420 90C384 92 340 92 304 88C296 78 296 68 300 60Z" fill="url(#${u}g)"/><path d="M312 66C340 70 366 76 384 82" stroke="#fff" stroke-width="3" opacity=".6" fill="none"/><path d="M92 122L36 158H102L216 122Z" style="fill:var(--a)"/><path d="M36 158H102L112 154H46Z" fill="#000" opacity=".25"/><path d="M60 92C160 84 290 96 446 99" style="stroke:var(--a)" stroke-width="5" fill="none"/><rect x="34" y="66" width="24" height="24" rx="6" fill="#4b5261"/><rect x="40" y="100" width="22" height="22" rx="6" fill="#4b5261"/><g style="fill:var(--c)"><circle cx="140" cy="76" r="4"/><circle cx="166" cy="73" r="4"/><circle cx="192" cy="71" r="4"/><circle cx="218" cy="70" r="4"/></g></svg>`;
  },
  dragon: () =>
    `<svg viewBox="0 0 520 300"><g class="firebr"><path d="M470 118C520 96 600 90 660 112C600 116 560 134 474 132Z" fill="#ff6a1f"/><path d="M470 121C510 108 560 106 604 114C560 120 520 128 474 130Z" fill="#ffd25a"/></g><path class="wingd far" d="M236 132C232 70 262 26 330 4C318 30 322 44 330 58C304 60 296 74 298 92C276 92 262 106 262 132Z" style="fill:${inkMix("a", 45, "#12060c")}"/><path class="tail4" d="M10 196C48 214 82 208 112 184C140 160 174 146 214 146L222 176C184 176 160 186 134 206C96 234 48 232 10 196Z M10 196L-14 176L-6 200L-20 216Z" style="fill:${inkMix("a", 58, "#1a070d")}"/><path d="M190 150C226 122 282 118 326 128C352 134 374 122 392 104C402 92 418 84 436 86C458 90 478 104 484 118L470 122L478 130C462 138 440 138 424 132C404 160 368 184 322 188C268 194 214 190 190 170Z" style="fill:${inkMix("a", 66, "#1c0810")}"/><path d="M206 178C250 194 330 192 372 164C392 152 410 140 424 132C400 130 380 146 352 158C310 174 250 172 206 166Z" style="fill:${inkMix("c", 55, "#6a3a20")}"/><path d="M410 88L394 56L426 82Z M428 85L426 52L444 86Z" fill="#e9dcc0"/><circle cx="446" cy="100" r="5" fill="#ffe14a"/><path d="M446 95V105" stroke="#200" stroke-width="2.4"/><g fill="#2a0c12"><path d="M224 128L236 108L246 124ZM258 121L270 100L280 120ZM292 121L306 102L314 124ZM326 126L340 108L348 128ZM360 122L372 102L382 114Z"/></g><path class="wingd" d="M262 144C236 84 250 34 306 -8C304 18 312 36 326 48C304 58 300 74 306 92C286 98 282 112 288 132C280 142 270 146 262 144Z" style="fill:${inkMix("a", 78, "#2a0c14")}"/><path class="wingd" d="M262 144C248 90 262 40 306 -8M268 132C280 96 300 68 326 48M272 138C282 118 294 104 306 92" fill="none" stroke="#1a060b" stroke-width="4"/><g style="fill:${inkMix("a", 50, "#12060c")}"><path d="M246 182L232 212L216 214L220 222L238 222L258 188Z"/><path d="M322 184L314 212L298 216L302 224L322 222L338 184Z"/></g></svg>`,
  skater: () =>
    `<svg viewBox="0 0 190 210"><g class="olly"><path d="M22 178C32 186 50 188 60 188H134C146 188 160 186 170 176" style="stroke:var(--b)" stroke-width="8" fill="none" stroke-linecap="round"/>${wheelArt(58, 198, 8, "#fff", 3)}${wheelArt(134, 198, 8, "#fff", 3)}<path d="M62 182L74 148L58 118M130 182L120 146L92 120" stroke="#2b3550" stroke-width="17" stroke-linecap="round" stroke-linejoin="round" fill="none"/><path d="M50 184H78L76 174H56Z M120 184H148L142 174H122Z" fill="#fff"/><path d="M50 116C46 92 56 70 78 62L104 72C108 92 104 110 98 126Z" style="fill:var(--a)"/><path d="M58 78C42 86 28 84 12 72M98 82C116 92 132 88 152 74" style="stroke:var(--a)" stroke-width="14" stroke-linecap="round" fill="none"/><circle cx="10" cy="70" r="7" fill="#e6b08a"/><circle cx="154" cy="72" r="7" fill="#e6b08a"/><circle cx="96" cy="44" r="17" fill="#e6b08a"/><path d="M76 42C76 22 92 16 106 22C114 26 116 34 114 40L130 44L128 50L78 48Z" fill="#15161d"/><path class="scarf" d="M76 60C60 58 48 48 36 50C46 62 60 72 78 72Z" style="fill:var(--a)" opacity=".8"/></g></svg>`,
  whale: () =>
    `<svg viewBox="0 0 470 220"><g class="fluke"><path d="M66 104C40 92 18 66 14 36C34 46 52 50 66 66C76 46 96 36 118 34C112 66 100 92 84 108Z" style="fill:${inkMix("b", 50, "#1a2b52")}"/></g><path d="M66 100C116 74 190 34 286 34C374 34 440 76 452 124C454 156 410 178 336 184C236 192 140 168 66 100Z" style="fill:${inkMix("b", 55, "#1c2f5c")}"/><path d="M118 128C200 158 330 160 452 124C454 156 410 178 336 184C254 190 172 174 118 128Z" fill="#e6eefc"/><path d="M190 158C270 172 366 168 440 146M230 170C296 180 372 176 424 162M170 148C260 162 370 158 448 134" stroke="#9fb0d6" stroke-width="3" fill="none"/><circle cx="394" cy="112" r="6" fill="#0a1024"/><circle cx="396" cy="110" r="2" fill="#fff"/><path d="M408 134C420 138 434 136 446 130" stroke="#0a1024" stroke-width="3" fill="none" stroke-linecap="round"/><path class="fin4" d="M300 146C284 176 252 202 214 210C224 182 244 156 268 142Z" style="fill:${inkMix("b", 44, "#16264a")}"/><g fill="#fff" class="tw"><circle cx="180" cy="84" r="2.6"/><circle cx="232" cy="62" r="3.2"/><circle cx="286" cy="56" r="2.2"/><circle cx="330" cy="72" r="3"/><circle cx="262" cy="92" r="2.4"/><circle cx="206" cy="108" r="2.2"/><circle cx="350" cy="100" r="2.2"/></g><g class="spout" stroke="#dff0ff" stroke-width="5" fill="none" stroke-linecap="round"><path d="M322 30C320 12 308 4 294 6M324 30C326 10 338 2 352 4M323 30V-2"/></g></svg>`,
  paperboat: () =>
    `<svg viewBox="0 0 230 150"><path d="M8 74L60 128H172L222 74L150 92L115 20L80 92Z" fill="#fff"/><path d="M115 20L80 92L115 100L150 92Z" fill="#eceff6"/><path d="M115 20V100L150 92Z" fill="#cfd6e4"/><path d="M8 74L80 92L115 100L150 92L222 74L172 128H60Z" fill="#f7f8fc"/><path d="M115 100L150 92L222 74L172 128H115Z" fill="#dbe1ec"/><path d="M60 128L80 92M172 128L150 92" stroke="#b7c0d2" stroke-width="2"/><path d="M34 88L70 97M40 96L74 104M48 104L78 111M156 104L194 94M154 111L186 103" style="stroke:var(--a)" stroke-width="3.4" opacity=".7"/><path d="M100 46L112 74M106 38L113 54" stroke="#aab4c8" stroke-width="2"/></svg>`,
  vespa: () => {
    let u = "vb" + ++artId;
    return `<svg viewBox="0 0 290 250">${paint(u)}<ellipse cx="142" cy="240" rx="112" ry="6" fill="#000" opacity=".35"/><polygon class="beam" points="222,122 430,92 430,180 222,136" fill="url(#${u}b)"/>${wheelArt(70, 212, 26, "#eef1f5", 6)}${wheelArt(220, 212, 26, "#eef1f5", 6)}<path d="M196 122L212 206" stroke="#b9c0cc" stroke-width="10" stroke-linecap="round"/>${shell(u, "M28 180C34 150 66 138 104 140L128 176L168 178L188 116C194 108 206 110 208 120L198 188C194 200 180 204 164 204H108A38 38 0 0 0 34 204C26 200 25 190 28 180Z", "var(--b)")}<path d="M56 140H134C140 132 130 126 120 126H66C54 128 50 136 56 140Z" fill="#5a3522"/><path d="M186 118C196 104 214 100 222 108L214 124Z" fill="#eef1f5"/><circle cx="218" cy="122" r="9" fill="#fff6cf" stroke="#cfd5de" stroke-width="3"/><path d="M182 104L206 98" stroke="#2a2d36" stroke-width="6" stroke-linecap="round"/><path d="M84 132C88 150 104 164 124 178M116 130C130 146 150 156 162 176" stroke="#3d4b6e" stroke-width="15" stroke-linecap="round" fill="none"/><path d="M60 128C54 98 62 74 80 70C96 72 100 96 96 130Z" style="fill:var(--c)"/><path d="M104 130C98 98 108 72 126 70C144 72 148 98 140 130Z" style="fill:var(--a)"/><path d="M132 84C150 98 168 104 188 102" style="stroke:var(--a)" stroke-width="13" stroke-linecap="round" fill="none"/><path d="M84 90C98 104 114 108 132 104" stroke="#e8b48c" stroke-width="9" stroke-linecap="round" fill="none"/><circle cx="130" cy="50" r="16" fill="#e8b48c"/><path d="M112 50C110 30 126 24 140 28C150 32 152 42 150 48L112 52Z" fill="#f4f1ea"/><path d="M146 44H152V54H146Z" fill="#1b2233"/><circle cx="82" cy="50" r="15" fill="#d99c74"/><path d="M94 40C78 28 62 36 60 56C54 66 44 70 34 68C46 80 66 78 72 62C80 60 88 52 94 40Z" fill="#4a2a1a"/><path class="scarf" d="M76 66C60 64 46 72 28 66C40 82 62 82 80 76Z" style="fill:var(--a)"/></svg>`;
  },
  fighter: () => {
    let u = "vb" + ++artId;
    return `<svg viewBox="0 0 500 150">${paint(u)}<path class="jetf" d="M34 78Q-90 66 -130 82Q-90 98 34 92Z" fill="#ff8a2a"/><path class="jetf" d="M34 81Q-40 76 -64 84Q-40 92 34 89Z" fill="#fff1c0"/><path d="M96 72L52 8H104L196 66Z" fill="#7d8796"/><path d="M52 8H104L114 16H60Z" style="fill:var(--a)"/>${shell(u, "M28 72C110 62 220 58 300 62C370 64 440 76 494 92C440 102 372 108 300 108C200 110 100 106 28 98Z", "#a7b1c0")}<path d="M296 62C318 44 360 44 392 76C360 74 326 70 296 62Z" fill="url(#${u}g)"/><path d="M306 60C324 50 348 50 368 62" stroke="#fff" stroke-width="3" opacity=".6" fill="none"/><path d="M120 92L70 136H150L300 98Z" fill="#8f99a8"/><path d="M70 136H150L166 130H80Z" fill="#000" opacity=".25"/><path d="M40 96L16 118H60L104 98Z" fill="#7d8796"/><rect x="18" y="72" width="20" height="26" rx="5" fill="#3a404c"/><path d="M150 84H270" style="stroke:var(--a)" stroke-width="7"/><path d="M280 80L292 84L280 88Z" style="fill:var(--a)"/><path d="M200 72V104M340 74V104" stroke="#000" stroke-opacity=".18" stroke-width="2"/></svg>`;
  },
  motorider: () =>
    Art.moto().replace(
      "</svg>",
      `<g class="rider4"><path d="M112 96C128 104 140 118 150 140L136 150C124 132 108 120 96 110Z" fill="#23262f"/><path d="M134 144H162L164 154H132Z" fill="#101116"/><path d="M92 104C88 70 108 48 134 46L150 60C146 78 134 90 124 104Z" style="fill:var(--a)"/><path d="M136 54C156 66 170 70 186 72" style="stroke:var(--a)" stroke-width="13" stroke-linecap="round" fill="none"/><circle cx="190" cy="73" r="7" fill="#15161d"/><path d="M96 76L112 58L118 62L102 84Z" fill="#fff" opacity=".25"/><circle cx="148" cy="32" r="19" fill="#15161d"/><path d="M150 24H168C168 34 164 40 156 42L148 40Z" style="fill:var(--b)"/><path d="M134 22C140 14 152 12 160 16" stroke="#fff" stroke-width="3" opacity=".5" fill="none" stroke-linecap="round"/></g></svg>`,
    ),
};
// where each ride goes, what it needs and which songs it suits.
// y: the path; k: [lead, height offset, width, height] in letter sizes; box: words sit in boxes; deco: ground
var roadArt = (g, c, o) =>
  svgPath(g(0), "none", `stroke="${o.edge || "rgba(255,255,255,.2)"}" stroke-width="${c * 1.75 + 10}" stroke-linejoin="round"`) +
  svgPath(g(0), "none", `stroke="${o.base}" stroke-width="${c * 1.75}" stroke-linejoin="round"`) +
  (o.dash
    ? svgPath(
        g(c * 0.62),
        "none",
        `stroke="${o.dash}" stroke-opacity="${o.op || 0.6}" stroke-width="${o.w || 4}" stroke-dasharray="${o.d || "34 26"}"`,
      )
    : "") +
  (o.more || "");
var waterArt = (g, c, h, top, deep, foam) =>
  `<defs><linearGradient id="wt${top.slice(1)}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${top}" stop-opacity=".9"/><stop offset=".5" stop-color="${deep}" stop-opacity=".75"/><stop offset="1" stop-color="${deep}" stop-opacity="0"/></linearGradient></defs>` +
  svgPath(`${g(c * 0.78)}V${h + 500}H0Z`, `url(#wt${top.slice(1)})`) +
  svgPath(g(c * 0.78), "none", `stroke="${foam}" stroke-width="5" stroke-linecap="round" opacity=".85"`) +
  svgPath(g(c * 1.1), "none", `stroke="${foam}" stroke-width="3" stroke-dasharray="60 40 20 70" opacity=".45"`) +
  svgPath(g(c * 1.65), "none", `stroke="${foam}" stroke-width="2" stroke-dasharray="30 90" opacity=".3"`);
var Rides = {
  race: {
    n: "Street race",
    land: "raceway",
    g: "hiphop edm bass rock synth metal",
    m: "fierce hyper flex rage party storm",
    e: [0.55, 1],
    art: () =>
      `<div class="rival">${Art.carF().replace(/var\(--car\)|var\(--car, var\(--a\)\)/g, "var(--b)")}</div>` +
      Art.carF().replace(/var\(--car\)/g, "var(--car, var(--a))"),
    y: (o) => (v) => o * 0.67 + Math.sin(v / 900) * o * 0.035,
    k: [3.6, 0.72, 7.4, 2.05],
    deco: (g, c) =>
      roadArt(g, c * 1.25, {
        base: "#12131c",
        edge: "#e63946",
        dash: "#f4f4f4",
        op: 0.75,
        w: 6,
        d: "70 60",
        more:
          svgPath(g(-c * 1.02), "none", 'stroke="#fff" stroke-width="10" stroke-dasharray="26 26" opacity=".85"') +
          svgPath(g(c * 1.4), "none", 'style="stroke:var(--b)" stroke-width="3" opacity=".7"'),
      }),
  },
  bike: {
    n: "Night rider",
    land: "mesas",
    g: "rock metal punk country hiphop",
    m: "fierce anthem midnight dark storm lonely",
    e: [0.4, 1],
    no: "kids lofi classic",
    art: () => RideArt.motorider(),
    y: (o) => (v) => o * 0.64 + Math.sin(v / 520) * o * 0.05,
    k: [2.3, 0.66, 3.9, 2.8],
    deco: (g, c) => roadArt(g, c, { base: "#1b1a20", edge: "#5a3a2a", dash: "#ffd54a", op: 0.7 }),
  },
  lowrider: {
    n: "Lowrider",
    land: "brickblock",
    g: "hiphop latin rnb soul reggae",
    m: "chill party summer sensual midnight groove flex",
    e: [0.15, 0.8],
    art: () => RideArt.lowrider(),
    y: (o) => () => o * 0.66,
    k: [3.3, 0.66, 6.6, 2.3],
    deco: (g, c) => roadArt(g, c * 1.1, { base: "#17161f", edge: "#6a6570", dash: "#ffe9b0", op: 0.5, d: "60 50" }),
  },
  metro: {
    n: "Graffiti train",
    land: "brickblock",
    box: 1,
    g: "hiphop punk edm jazz bass",
    m: "fierce midnight party lonely moody dark",
    e: [0.3, 0.95],
    no: "country classic gospel",
    art: () => RideArt.metro(),
    y: (o) => () => o * 0.6,
    k: [3.1, 0.98, 6.2, 2.4],
    deco: (g, c) =>
      svgPath(g(c * 1.02), "none", 'stroke="#3a3540" stroke-width="16" stroke-dasharray="7 20"') +
      svgPath(g(c * 0.94), "none", 'stroke="#c4cad4" stroke-width="4"') +
      svgPath(g(c * 1.1), "none", 'stroke="#8f98a8" stroke-width="4"') +
      svgPath(g(c * 1.3), "none", 'stroke="#211d28" stroke-width="22"'),
  },
  chopper: {
    n: "Helicopter",
    land: "rooftops",
    g: "hiphop metal bass rock",
    m: "fierce dark storm rage",
    e: [0.6, 1],
    art: () => `<div class="lamp4"></div>` + Art.heli(),
    y: (o) => (v) => o * 0.38 + Math.sin(v / 620) * o * 0.1,
    k: [2.5, 0.5, 5.2, 2.5],
  },
  pickup: {
    n: "Pickup truck",
    land: "farm",
    g: "country folk",
    m: "nostalgic chill summer uplifting romantic",
    e: [0.1, 0.8],
    no: "edm bass metal hiphop kpop synth",
    art: () => RideArt.pickup(),
    y: (o) => (v) => o * 0.65 + Math.sin(v / 480) * o * 0.035 + Math.sin(v / 130) * o * 0.006,
    k: [2.9, 0.66, 5.4, 2.4],
    deco: (g, c) =>
      roadArt(g, c, {
        base: "#8a5a34",
        edge: "#5c4a22",
        dash: "#6e4526",
        op: 0.9,
        w: 9,
        d: "46 30 12 40",
        more: svgPath(g(-c * 0.5), "none", 'stroke="#a8744a" stroke-width="7" stroke-dasharray="90 60 30 80" opacity=".7"'),
      }),
  },
  horse: {
    n: "On horseback",
    land: "mesas",
    g: "country folk latin classic rock",
    m: "nostalgic anthem lonely storm uplifting",
    e: [0.25, 0.95],
    no: "edm bass kpop synth hiphop lofi",
    art: () => RideArt.horse(),
    y: (o) => (v) => o * 0.63 + Math.sin(v / 380) * o * 0.05 + Math.sin(v / 170) * o * 0.012,
    k: [2.4, 0.75, 4.4, 3.4],
    deco: (g, c, h) =>
      svgPath(`${g(c * 0.72)}V${h + 700}H0Z`, "#5a2f20") +
      svgPath(g(c * 0.72), "none", 'stroke="#c9824e" stroke-width="7" stroke-linecap="round"') +
      svgPath(g(c * 1.05), "none", 'stroke="#7d4730" stroke-width="5" stroke-dasharray="50 70 20 90"'),
  },
  sail: {
    n: "Night sail",
    land: "moonbay",
    g: "folk lofi classic rnb jazz reggae indie",
    m: "chill dreamy romantic lonely melancholy serene moody",
    e: [0, 0.55],
    art: () => RideArt.sail(),
    y: (o) => (v) => o * 0.58 + Math.sin(v / 300) * o * 0.03 + Math.sin(v / 120) * o * 0.008,
    k: [2.2, 0.98, 4, 4.7],
    deco: (g, c, h) => waterArt(g, c, h, "#5b86d6", "#0c1d4a", "#dfe9ff"),
  },
  starship: {
    n: "Starship",
    land: "deepspace",
    g: "edm synth kpop bass indie",
    m: "cosmic euphoric hyper midnight",
    e: [0.35, 1],
    no: "country folk",
    art: () => RideArt.starship(),
    y: (o) => (v) => o * 0.45 + Math.sin(v / 640) * o * 0.15,
    k: [3.4, 0.52, 6.6, 2.4],
    deco: (g) => svgPath(g(0), "none", 'stroke="rgba(255,255,255,.22)" stroke-width="2" stroke-dasharray="2 16"'),
  },
  dragon: {
    n: "Dragon flight",
    land: "ruins",
    g: "metal rock classic",
    m: "fierce rage storm anthem dark",
    e: [0.45, 1],
    no: "kids country lofi pop",
    art: () => RideArt.dragon(),
    y: (o) => (v) => o * 0.45 + Math.sin(v / 430) * o * 0.13,
    k: [3.4, 0.62, 7, 4.2],
  },
  skater: {
    n: "Skateboard",
    land: "skatepark",
    g: "punk rock hiphop indie pop",
    m: "party hyper summer uplifting groove",
    e: [0.4, 1],
    no: "classic gospel jazz metal",
    art: () => RideArt.skater(),
    y: (o) => (v) => o * 0.6 + Math.sin(v / 260) * o * 0.13,
    k: [1.5, 0.8, 3.2, 3.6],
    deco: (g, c, h) =>
      svgPath(`${g(c * 0.76)}V${h + 700}H0Z`, "#5c5576") +
      svgPath(g(c * 0.76), "none", 'stroke="#f0ecfa" stroke-width="7" stroke-linecap="round"') +
      svgPath(g(c * 1.1), "none", 'stroke="#787093" stroke-width="4" stroke-dasharray="120 40"'),
  },
  whale: {
    n: "Sky whale",
    land: "cloudsea",
    g: "lofi indie classic folk kpop rnb",
    m: "dreamy ethereal serene lonely cosmic",
    e: [0, 0.5],
    no: "metal punk",
    art: () => RideArt.whale(),
    y: (o) => (v) => o * 0.44 + Math.sin(v / 700) * o * 0.13,
    k: [3, 0.62, 6.4, 3],
  },
  paperboat: {
    n: "Paper boat",
    land: "rainstreet",
    g: "lofi indie folk kpop classic rnb",
    m: "rainy melancholy lonely heartbreak lofi sweet",
    e: [0, 0.5],
    no: "metal",
    art: () => RideArt.paperboat(),
    y: (o) => (v) => o * 0.62 + Math.sin(v / 210) * o * 0.028 + Math.sin(v / 95) * o * 0.007,
    k: [1.9, 0.92, 3.7, 2.4],
    deco: (g, c, h) => waterArt(g, c, h, "#7f9cc0", "#16233c", "#e4eefc"),
  },
  vespa: {
    n: "Scooter for two",
    land: "riviera",
    g: "pop latin jazz soul indie reggae",
    m: "romantic summer sweet nostalgic groove",
    e: [0.1, 0.75],
    no: "metal bass",
    art: () => RideArt.vespa(),
    y: (o) => (v) => o * 0.63 + Math.sin(v / 560) * o * 0.05,
    k: [2.2, 0.68, 4, 3.45],
    deco: (g, c) =>
      roadArt(g, c, {
        base: "#a08a80",
        edge: "#e8dcc8",
        dash: "#8a7468",
        op: 0.9,
        w: 6,
        d: "16 14",
        more:
          svgPath(g(-c * 0.35), "none", 'stroke="#8a7468" stroke-width="6" stroke-dasharray="16 14" opacity=".8"') +
          svgPath(g(c * 0.2), "none", 'stroke="#8a7468" stroke-width="6" stroke-dasharray="16 14" stroke-dashoffset="15" opacity=".8"'),
      }),
  },
  fighter: {
    n: "Fighter jet",
    land: "highclouds",
    g: "rock metal edm hiphop classic",
    m: "anthem hyper fierce euphoric rage",
    e: [0.65, 1],
    no: "country folk lofi",
    art: () => RideArt.fighter(),
    y: (o) => (v) => o * 0.46 + Math.sin(v / 520) * o * 0.18,
    k: [3.5, 0.5, 7.2, 2.2],
  },
};
// the rides that were already there, now with the songs they suit
var RideTag = Object.assign(
  {
    stairs: {
      n: "Stairs",
      g: "pop kids kpop indie soul",
      m: "uplifting sweet summer party groove",
      e: [0.3, 0.8],
      no: "metal hiphop bass punk fierce dark heartbreak storm rage lonely moody",
    },
    car: {
      n: "Road trip",
      g: "pop country indie rock soul synth latin",
      m: "summer uplifting midnight nostalgic chill",
      e: [0.15, 0.8],
      no: "metal classic",
    },
    plane: {
      n: "Skywriter",
      g: "indie folk pop classic",
      m: "dreamy nostalgic uplifting romantic",
      e: [0.1, 0.7],
      no: "metal hiphop bass punk fierce dark rage storm",
    },
    train: { n: "Night train", g: "country folk jazz indie", m: "nostalgic melancholy lonely chill", e: [0.1, 0.7], no: "bass edm kpop" },
    balloons: {
      n: "Balloons",
      g: "kids pop kpop",
      m: "sweet romantic uplifting dreamy",
      e: [0.2, 0.75],
      no: "metal hiphop rock bass punk country jazz fierce dark rage storm heartbreak moody lonely",
    },
    comet: { n: "Comet", g: "edm synth kpop indie", m: "cosmic dreamy euphoric ethereal", e: [0.2, 0.9], no: "country" },
    sleigh: { n: "Sleigh", only: "christmas cozyxmas", w: 1 },
    witch: { n: "Witch", only: "halloween eerie", w: 1 },
    coaster: {
      n: "Rollercoaster",
      g: "kids pop kpop",
      m: "euphoric summer",
      e: [0.6, 1],
      no: "hiphop metal rnb jazz classic rock punk country folk lofi gospel bass fierce dark rage storm heartbreak moody lonely melancholy",
    },
    surf: {
      n: "Surf",
      g: "pop reggae latin indie",
      m: "summer chill uplifting",
      e: [0.25, 0.9],
      no: "metal bass classic hiphop dark fierce rage heartbreak moody",
    },
  },
  Rides,
);
// which landscape stands behind an old ride
var RideLand = {
  car: ["farm", "riviera", "raceway"],
  comet: ["deepspace"],
  surf: ["riviera"],
  train: ["farm", "mesas"],
  plane: ["highclouds", "farm"],
};
