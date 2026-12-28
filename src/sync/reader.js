// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// Hears which word is being sung
// ---- Auto sync: the Mac listens to the song, finds every word that is sung and moves the lyrics onto the singing.
// Everything stays on the computer. sync/lyricsync (see lyricsync.c) does the listening; this part turns lyrics into sounds,
// keeps track of where the song was at every moment, and puts the found times on the lines.
const reader = (() => {
  const IX = {};
  SAY.ph.forEach((p, i) => (IX[p] = i));
  const SOME = 73, // some vowel, for writing that does not say how it sounds
    code = "0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[]^_`abcdefghijklmnopqrstuvwxyz{|}~",
    T = (s) => {
      const o = {};
      s.split(" ").forEach((e) => {
        const [k, v] = e.split(":");
        for (const c of k.split(",")) o[c] = v ? v.split(".").map((p) => (p === "?" ? SOME : IX[p])) : [];
      });
      return o;
    };
  const LETTERS = {
    cyr: T(
      "а:a б:b в:v г,ґ:ɡ д:d е,є:j.e ё:j.o ж:ʒ з:z и,і:i й,ј:j к:k л:l м:m н:n о:o п:p р:r с:s т:t у:u ф:f х:x ц:ts ч,ћ:tʃ ш,щ:ʃ ъ,ь: ы:ɪ э:e ю:j.u я:j.a ї:j.i ђ,џ:dʒ љ:l њ:ɲ ў:w",
    ),
    grk: T("α:a β:v γ:ɣ δ:ð ε,η,ι,υ:i ζ:z θ:θ κ:k λ:l μ:m ν:n ξ:k.s ο,ω:o π:p ρ:r σ,ς:s τ:t φ:f χ:x ψ:p.s"),
    ara: T(
      "ا,أ,آ,ى,ة:a إ,ي,ئ:i و,ؤ:u ب,پ:b ت,ط:t ث:θ ج,چ:dʒ ح,ه:h خ:x د,ض:d ذ:ð ر:r ز,ظ:z س,ص:s ش:ʃ ع:? غ:ɣ ف:f ق,ك,ک:k گ:ɡ ل:l م:m ن:n ی:i ء:",
    ),
    heb: T("א,ע:? ב:v ג:ɡ ד:d ה:h ו:? ז:z ח:x ט,ת:t י:i כ,ך:x ל:l מ,ם:m נ,ן:n ס:s פ,ף:f צ,ץ:ts ק:k ר:ʁ ש:ʃ"),
    dev: T(
      "क,ख:k ग,घ:ɡ ङ:ŋ च,छ:tʃ ज,झ:dʒ ञ:ɲ ट,ठ,त,थ:t ड,ढ,द,ध:d ण,न:n प,फ:p ब,भ:b म:m य:j र:r ल,ळ:l व:v श,ष:ʃ स:s ह:h अ:ə आ,ा:a इ,ई,ि,ी:i उ,ऊ,ु,ू:u ए,े:e ऐ,ै:ɛ ओ,ो:o औ,ौ:ɔ ऋ,ृ:r.i ं,ँ:n ः:h",
    ),
  };
  LETTERS.grk["ε"] = [IX.e];
  const GR2 = T("ου:u αι:e ει,οι,υι:i μπ:b ντ:d γκ,γγ:ɡ τσ:ts τζ:dʒ αυ:a.v ευ:e.v"),
    HI = "ɡ|k|n|d|t|ɾ|m|b|p|s|s||dʒ|tʃ|tʃ|k|t|p|h".split("|"),
    HV = "a|ɛ|j.a|j.ɛ|ʌ|e|j.ʌ|j.e|o|w.a|w.ɛ|w.e|j.o|u|w.ʌ|w.e|w.i|j.u|ɪ|i|i".split("|"),
    HF = "|k|k|k|n|n|n|t|l|k|m|l|l|l|p|l|m|p|p|t|t|ŋ|t|t|k|t|p|".split("|"),
    // a final sound moves over to a next syllable that starts with a vowel
    HL = "|ɡ|k|s|n|dʒ|n|d|ɾ|ɡ|m|b|s|t|p|ɾ|m|b|s|s|s|ŋ|dʒ|tʃ|k|t|p|".split("|");
  const hangul = (w) => {
    const o = [],
      s = [...w].map((c) => c.charCodeAt(0) - 0xac00);
    let carry = "";
    s.forEach((c, i) => {
      if (!(c >= 0 && c < 11172)) return;
      const a = Math.floor(c / 588),
        v = Math.floor((c % 588) / 28),
        f = c % 28,
        nx = s[i + 1],
        open = nx >= 0 && nx < 11172 && Math.floor(nx / 588) === 11 && f && f !== 21;
      const st = a === 11 ? carry : HI[a];
      st && o.push(IX[st]);
      HV[v].split(".").forEach((p) => o.push(IX[p]));
      carry = open ? HL[f] : "";
      !open && HF[f] && o.push(IX[HF[f]]);
    });
    return o;
  };
  const KANA = {};
  "あいうえお| かきくけこ|k がぎぐげご|ɡ さ_すせそ|s ざ_ずぜぞ|z た__てと|t だ__でど|d なにぬねの|n はひ_へほ|h ばびぶべぼ|b ぱぴぷぺぽ|p まみむめも|m や_ゆ_よ|j らりるれろ|ɾ わゐ_ゑを|w"
    .split(" ")
    .forEach((g) => {
      const [k, c] = g.split("|");
      [...k].forEach((h, i) => h !== "_" && (KANA[h] = (c ? [IX[c]] : []).concat(IX["aiueo"[i]])));
    });
  Object.assign(KANA, T("し:ʃ.i じ,ぢ:dʒ.i ち:tʃ.i つ:ts.u づ:z.u ふ:f.u ん:n っ: ー: ゔ:v.u ぁ:a ぃ:i ぅ:u ぇ:e ぉ:o"));
  const kana = (w, o) => {
    for (const c0 of w) {
      const c = c0 >= "ァ" && c0 <= "ヴ" ? String.fromCharCode(c0.charCodeAt(0) - 96) : c0,
        y = "ゃゅょ".indexOf(c);
      if (y >= 0) {
        o.pop();
        [IX["ʃ"], IX["tʃ"], IX["dʒ"]].includes(o[o.length - 1]) || o.push(IX.j);
        o.push(IX["auo"[y]]);
      } else if ("ぁぃぅぇぉ".includes(c) && o.length) (o.pop(), o.push(...KANA[c]));
      else if (KANA[c]) o.push(...KANA[c]);
      else if (/[\u3400-\u9fff]/.test(c)) o.push(SOME, SOME); // two beats is the usual length of a kanji
    }
    return o;
  };
  const PI = T("b:b p:p m:m f:f d:d t:t n:n l:l g:ɡ k:k h:h j,zh:dʒ q,ch:tʃ x,sh:ʃ r:ɹ z,c:ts s:s"),
    PF = T(
      "a:a o:w.ɔ e:ə i:i u:u v:y ai:aɪ ei:eɪ ui:w.eɪ ao:aʊ ou:oʊ iu:j.oʊ ie:j.ɛ ue,ve:y.ɛ er:ɚ an:a.n en:ə.n in:i.n un:w.ə.n vn:y.n ang:a.ŋ eng:ə.ŋ ing:i.ŋ ong:ʊ.ŋ ia:j.a iao:j.aʊ ian:j.ɛ.n iang:j.a.ŋ iong:j.ʊ.ŋ ua:w.a uo:w.ɔ uai:w.aɪ uan:w.a.n uang:w.a.ŋ",
    );
  const pin = {},
    pinyin = (s) => {
      if (pin[s]) return pin[s];
      let t = s
        .replace(/^yu/, "v")
        .replace(/^yi/, "i")
        .replace(/^y(?=[aeo])/, "i")
        .replace(/^wu/, "u")
        .replace(/^w/, "u")
        .replace(/^([jqx])u/, "$1v");
      const m = t.match(/^(zh|ch|sh|[bpmfdtnlgkhjqxrzcs])?(.*)$/),
        f = m[2];
      if (/^(zh|ch|sh|r|z|c|s)$/.test(m[1] || "") && f === "i") return (pin[s] = [...PI[m[1]], IX["ɪ"]]);
      return (pin[s] = [
        ...(m[1] ? PI[m[1]] : []),
        ...(PF[f] || PF[f.replace("v", "u")] || PF[{ iou: "iu", uei: "ui", uen: "un" }[f]] || [SOME]),
      ]);
    };
  let syl = null;
  const A64 = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz_~",
    han = (w) => {
      syl = syl || SAY.han.syl.split(" ");
      const o = [];
      for (const c of w) {
        const i = (c.charCodeAt(0) - 0x4e00) * 2;
        if (i < 0 || i >= SAY.han.map.length) continue;
        const s = syl[A64.indexOf(SAY.han.map[i]) * 64 + A64.indexOf(SAY.han.map[i + 1])];
        o.push(...(s === "?" ? [SOME] : pinyin(s)));
      }
      return o;
    };
  // ---- Latin letters: a small tree per letter that looks at its neighbours
  const tree = {},
    ORD = [1, -1, 2, -2, 3, -3, 4, -4, 5],
    load = (l) => {
      if (tree[l]) return tree[l];
      const d = JSON.parse(SAY.rules[l]),
        out = {};
      for (const c in d.r) {
        const s = d.r[c];
        let i = 0;
        const node = () => {
          let v = "";
          for (; i < s.length && !"(/)".includes(s[i]);) v += s[i++];
          const n = [v === "" ? null : v === "-" ? [] : [...v].map((x) => code.indexOf(x)), {}];
          if (s[i] === "(") {
            for (i++; s[i] === "/";) {
              const k = s[i + 1];
              i += 2;
              n[1][k] = node();
            }
            i++;
          }
          return n;
        };
        out[c] = node();
      }
      return (tree[l] = { r: out, x: d.x });
    };
  const latin = (w, l) => {
    const t = load(l),
      got = (s) => t.x[s] && [...t.x[s]].map((c) => code.indexOf(c));
    if (got(w)) return got(w);
    const o = [],
      z = "     " + w + "     ";
    [...w].forEach((c, i) => {
      if (c === "*") return void o.push(SOME);
      let n = t.r[c];
      if (!n) return;
      let v = n[0];
      for (const q of ORD) {
        n = n[1][z[i + 5 + q]];
        if (!n) break;
        n[0] && (v = n[0]);
      }
      o.push(...(v || []));
    });
    return o;
  };
  const plain = (w, l) => {
    // letters this language does not use lose their accents
    const t = load(l).r;
    return [...w]
      .map((c) =>
        t[c] || c === "*" ? c : { ß: "ss", æ: "ae", œ: "oe", ø: "o", đ: "d", ł: "l", ð: "d", þ: "th" }[c] || c.normalize("NFD")[0],
      )
      .join("");
  };
  // ---- words that are only sounds, and words that are written the way they are said. The trees above learned from ordinary words and
  // spell these out letter by letter, which nobody sings
  const NOISE = T(
      "nuh:n.ʌ br,brr,burr,brrah:b.ɜː prr,pr,purr:p.ɜː gr,grr,grrt:ɡ.ɜː grah,grrah,gra,graah:ɡ.ɹ.ɑː rah,raah,rahh,rra,rrah:ɹ.ɑː skrt,skrrt,skrr,skr,skurt,skurr,skirt,scurr:s.k.ɜː.t sh,shh,sssh:ʃ s,ss:s pst,psst:p.s.t pft,pfft,pff:p.f tsk:t.s.k z,zz:z.z " +
        "m,mm,mhmm:m.m mhm,mmhm,mmhmm,hmhm:m.h.m hm,hmm:h.m uh,uhh,uhm,um,umm:ʌ uhuh,uhhuh:ʌ.h.ʌ huh,huhh,hah,hunh:h.ʌ ugh,uhg:ʌ.ɡ eh,ehh,ey,eyy,ay,ayy,aye,ayee,eyo:eɪ ayo:eɪ.oʊ yuh,yuhh,yuhuh,yuck:j.ʌ yah,yahh,ya,yaa:j.ɑː yeh,yehh,yea:j.ɛ yeah,yeahh:j.ɛ.h yee:j.iː yeet:j.iː.t " +
        "ah,ahh,aah,aahh,aa,ahah:ɑː oh,ohh,o,ohoh:oʊ ooh,oohh,oo,ouh,uu,ooo:uː oooh:uː aw,aww,awh:ɔː ow,oww,ouch:aʊ yo,yoo,yow:j.oʊ woah,whoa,whoah,wooah,woahh,wo,woa:w.oʊ woo,whoo,wooh,wuu,woop,whoop:w.uː wee,whee:w.iː hey,heyy,hei:h.eɪ hoo,hooh:h.uː " +
        "la,laa,lah:l.æ lala,lalaa:l.æ.l.æ na,naa,nah,nahh:n.ɑː nana:n.ɑː.n.ɑː da,daa,dah,duh:d.ɑː dada:d.ɑː.d.ɑː ba,baa,bah:b.ɑː sha,shaa:ʃ.ɑː doo,du,dooo:d.uː dum,doom:d.ʌ.m dee:d.iː lo,loo:l.uː pa,pah:p.ɑː ha,haha,hahaha,hahah:h.ɑː.h.ɑː heh,hehe:h.ɛ tra:t.ɹ.ɑː bam:b.æ.m " +
        "brap,brrap,brrt,brt,brat:b.ɹ.æ.t blat,blatt,blaow,blaw:b.l.aʊ baow,bow,boaw:b.aʊ pow:p.aʊ grrat:ɡ.ɹ.æ.t boom:b.uː.m bop:b.ɑː.p wop,wap:w.ɑː.p vroom,vrm:v.ɹ.uː.m doot,toot:d.uː.t ooga:uː.ɡ.ə chk:tʃ.k ch:tʃ",
    ),
    // slang and stylised spelling: how it would be written otherwise
    SLANG = Object.fromEntries(
      (
        "u:you ur:your urself:yourself urs:yours yo'self:yourself r:are n:and nd:and y:why da:the tha:the dat:that dis:this dem:them dey:they dere:there den:then dese:these dose:those wit:with wiv:with wid:with wif:with w:with thx:thanks thnx:thanks tnx:thanks tx:thanks pls:please plz:please plzz:please pleez:please ppl:people peeps:peeps " +
        "cuz:cause coz:cause cus:cause cos:cause bcuz:because becuz:because bc:because cuh:cuz lil:lill lyk:like lik:like kno:know kn0w:know tho:though doe:though thru:through altho:although gurl:girl gworl:girl grl:girl gorl:girl gurls:girls gworls:girls boi:boy boii:boy bois:boys bb:baby bby:baby babi:baby bbg:baby+girl bae:bay " +
        "wat:what wut:what wot:what wen:when wuz:was woz:was gud:good gewd:good luv:love lub:love luvs:loves nite:night nites:nights rite:right lite:light sux:sucks tyme:time lyfe:life lief:life sum:some cum:come skool:school kool:cool kewl:cool krazy:crazy krew:crew kash:cash kiddin:kidding " +
        "ima:i'm+uh imma:i'm+uh i'ma:i'm+uh i'mma:i'm+uh ama:i'm+uh ahma:i'm+uh ion:i+own iont:i+don't iono:i+don't+know ina:in+uh inna:in+uh onna:on+uh mah:my tryna:try+nuh trynna:try+nuh finna:finna fina:finna boutta:about+uh bouta:about+uh bouda:about+uh bout:bout 'bout:bout outta:out+uh outa:out+uh gon:gone gunna:gonna gona:gonna gotta:gotta gota:gotta hafta:have+to wana:wanna wonna:wanna " +
        "lemmi:lemme gimmi:gimme whatcha:watcha watcha:watcha whachu:what+you watchu:what+you whatchu:what+you wuchu:what+you betcha:bet+cha doncha:don't+cha dontcha:don't+cha donno:dunno dno:dunno kinda:kinda sorta:sorta " +
        "yall:yawl y'all:yawl yaw:yawl ya'll:yawl aint:ain't ain:ain't dont:don't wont:won't cant:can't didnt:didn't doesnt:doesn't isnt:isn't wasnt:wasn't wouldnt:wouldn't couldnt:couldn't shouldnt:shouldn't havent:haven't im:i'm ive:i've youre:you're theyre:they're thats:that's whats:what's hes:he's shes:she's " +
        "bruh:bruh brah:bruh broski:bro+ski hoe:ho hoes:hose bih:bitch bish:bitch biatch:bitch xans:zans xan:zan perc:perk percs:perks rax:racks thicc:thick thic:thick phat:fat phuck:fuck fuk:fuck fck:fuck fuq:fuck fk:fuck fkn:fucking fuckin:fuckin fckin:fuckin fukin:fuckin shi:shit shii:shit shiii:shit sht:shit btch:bitch dawg:dog dogg:dog playa:player hatas:haters hata:hater gangsta:gangsta gangstas:gangstas " +
        "gr8:great m8:mate l8:late l8r:later h8:hate h8er:hater h8ers:haters w8:wait str8:straight sk8:skate sk8er:skater sk8r:skater sk8s:skates b4:before 2nite:tonight 2night:tonight 2day:today 2morrow:tomorrow 2moro:tomorrow tmrw:tomorrow tmr:tomorrow 4ever:forever 4eva:forever 4evr:forever 5ever:fivever 4u:for+you 2u:to+you 4me:for+me 2me:to+me 4real:for+real 4life:for+life any1:anyone some1:someone sum1:someone every1:everyone no1:no+one 1ne:one 0h:oh n0:no " +
        "911:nine+one+one 808:eight+oh+eight 808s:eight+oh+eights 247:twenty+four+seven 420:four+twenty 187:one+eight+seven 1st:first 2nd:second 3rd:third 5th:fifth 8th:eighth 9th:ninth 12th:twelfth rn:right+now fr:for+real lol:loll ily:i+love+you nvm:nevermind msg:message txt:text sec:sec vs:versus mr:mister mrs:misses dr:doctor feat:featuring ft:featuring"
      )
        .split(" ")
        .map((e) => [e.slice(0, e.indexOf(":")), e.slice(e.indexOf(":") + 1).replace(/\+/g, " ")]),
    ),
    // said letter by letter
    ABC = T(
      "a:eɪ b:b.iː c:s.iː d:d.iː e:iː f:ɛ.f g:dʒ.iː h:eɪ.tʃ i:aɪ j:dʒ.eɪ k:k.eɪ l:ɛ.l m:ɛ.m n:ɛ.n o:oʊ p:p.iː q:k.j.uː r:ɑːɹ s:ɛ.s t:t.iː u:j.uː v:v.iː w:d.ʌ.b.j.uː x:ɛ.k.s y:w.aɪ z:z.iː",
    ),
    SPELL = new Set(
      "tv dj mc og ak xo idk omg ngl wya icl tbh smh wtf stfu af asf rip nyc usa uk ufo vip bmw gps atm cd dvd mvp ceo dna fbi cia nba nfl hd pc ps lsd mdma thc dm dms ig fyp gg ez abc lv ysl bff btw jk ttyl cya abg xoxo".split(
        " ",
      ),
    ),
    // words with one e or o that singers like to stretch (stretched ones that are not known are thought to have two: freeee, coool)
    SHORT = new Set(
      "so no go oh to do love home long low know down now on gone of or for from more some come done one stop hot not got lost roll soul old cold hold gold told road alone bone stone phone hope rope dope don slow show throw flow glow grow blow over open only both most ghost close rose nose those whole hole sorry story glory world word work boy toy joy more score floor-less me we he she be the hey they them then when well tell hell yes yeah end send friend never ever every her bed red let get wet bet set dead head bread beat eat heat please dream here where there new few dress mess stress less best rest test west never heaven seven sex next left step pretty very mercy eyes are fire gonna baby body money honey monkey donkey".split(
        " ",
      ),
    ),
    sq = (w, k) => w.replace(/(.)\1+/gu, (m, c) => c.repeat(Math.min(m.length, k))),
    odd = (w, l) => {
      const k = w.replace(/'/g, ""),
        mine = (" " + (SAY.com[l] || "") + " ").includes(" " + k + " ");
      const slang = (q) => SLANG[q] && SLANG[q].split(" ").flatMap((x) => latin(x, l));
      if (l === "en" && (SLANG[w] || SLANG[k])) return slang(SLANG[w] ? w : k);
      // (la and da are words in some languages)
      if (l !== "en" && mine) return null;
      for (const q of [k, sq(k, 2), sq(k, 1)]) {
        if (NOISE[q] && (q === k || /(.)\1/u.test(k))) return NOISE[q];
        if (l === "en" && q !== k && /(.)\1\1/u.test(k) && SLANG[q]) return slang(q);
      }
      // the same sound over and over: lalalala, nanana, ohohoh
      const m = k.match(/^(.{2,3}?)\1+(.?)$/u);
      if (m && NOISE[m[1]] && m[1][0] !== "s" && (!m[2] || m[1].startsWith(m[2])))
        return [].concat(...Array(Math.round(k.length / m[1].length)).fill(NOISE[m[1]]));
      return null;
    },
    // sooo, babyyy, freeee
    calm = (w, l) => {
      if (!/([^\d])\1\1/u.test(w)) return w;
      const a = w.replace(/([^\d])\1\1+/gu, "$1"),
        b = w.replace(/([^\d])\1\1+/gu, "$1$1"),
        com_ = " " + (SAY.com[l] || "") + " ";
      if (com_.includes(" " + b + " ") && /(oo|ee)/.test(b)) return b;
      return l !== "en" || SHORT.has(a) || com_.includes(" " + a + " ") || !/([eo])\1\1/.test(w) ? a : b;
    },
    // letters nobody could say in one go: no vowel at all
    stuck = (w) => w.length > 1 && !/[aeiouy\u00c0-\u024f*']/u.test(w);
  const say = (word, l, ja) => {
    let w = word
        .replace(/[\u200b-\u200f\u2060\ufeff\u00ad]/g, "")
        .normalize("NFKC") // (fancy letters are letters)
        .toLowerCase()
        .replace(/(\p{L})\$|\$(?=\p{L})/gu, "$1s") // ca$h
        .replace(/(\p{L})!(?=\p{L})/gu, "$1i")
        .replace(/^(\W*)w\/(?=\W*$)/, "$1with")
        .replace(/%/g, " percent ")
        .replace(/[\u2018\u2019\u02bc`\u00b4]/g, "'")
        .replace(/&/g, " and ")
        .replace(/(\d)[.,](?=\d{3})/g, "$1"),
      o = [];
    if (/^\W*x?\d+x?\W*$/.test(w) && /x/.test(w)) return o; // x2 is a note, not a lyric
    const whole = w.replace(/^[^\p{L}\d]+|[^\p{L}\d]+$/gu, "");
    // (letters and digits in one word)
    if (l === "en" && /\d/.test(whole)) {
      if (SLANG[whole]) return say(SLANG[whole], l, ja);
      const s = whole.match(/^(\d+)('?s|th)$/);
      if (s) return [...say(s[1], l, ja), IX[s[2] === "th" ? "θ" : "z"]];
      if (/\p{L}/u.test(whole) && !/-/.test(whole))
        w = w
          .replace(/8(?=\p{L})/gu, "at")
          .replace(/8/g, "ate")
          .replace(/^(\P{L}*)4(?=\p{L})/u, "$1for")
          .replace(/^(\P{L}*)2(?=\p{L})/u, "$1to");
    }
    // r.i.p. and tv are said letter by letter
    const dots = whole.match(/^(?:\p{L}\.)+\p{L}$/u) ? whole.replace(/\./g, "") : "";
    if (l === "en" && /^[a-z]+$/.test(dots || whole) && (dots || SPELL.has(whole))) return [...(dots || whole)].flatMap((c) => ABC[c]);
    const all = w.match(/[\p{L}\p{M}'*]+|\d+/gu) || [];
    let k = -1;
    for (let p of all) {
      k++;
      if (/\d/.test(p)) {
        const x = load(l).x;
        o.push(...(x[p] ? latin(p, l) : [...p].flatMap((d) => latin(d, l))));
        continue;
      }
      if (/[\uac00-\ud7a3]/.test(p)) o.push(...hangul(p));
      else if (/[\u3040-\u30ff]/.test(p) || (ja && /[\u3400-\u9fff]/.test(p))) o.push(...kana(p, []));
      else if (/[\u3400-\u9fff]/.test(p)) o.push(...han(p));
      else if (/[a-z\u00c0-\u024f*]/.test(p)) {
        p = p.replace(/^'+|'+$/g, "");
        // b-b-baby: only the start of the word that comes
        const nx = all[k + 1];
        if (
          p.length < 3 &&
          nx &&
          all.length > 1 &&
          /-/.test(w) &&
          !/[aeiouy]/.test(p) &&
          all.slice(k + 1).some((q) => q.length > p.length && q.startsWith(p))
        ) {
          const f = say(
            all.slice(k + 1).find((q) => q.length > p.length && q.startsWith(p)),
            l,
            ja,
          )[0];
          f != null && o.push(f);
          continue;
        }
        // f**k: one sound is hidden, not two
        p = p
          .replace(/^f\*+(ck|k)/, "fuck")
          .replace(/^s\*+t/, "shit")
          .replace(/^sh\*+(?=t|$)/, "shi")
          .replace(/^b\*+(tch|ch|h)/, "bitch")
          .replace(/^n\*+([as])/, "nigg$1")
          .replace(/^p\*+(ssy|sy|y)/, "pussy")
          .replace(/^d\*+(ck|k)/, "dick")
          .replace(/^a\*+s?$/, "ass")
          .replace(/^h\*+l/, "hel")
          .replace(/^d\*+mn/, "damn")
          .replace(/\*+/g, "*");
        const x = odd(p, l);
        if (x) {
          o.push(...x);
          continue;
        }
        p = plain(calm(p, l), l);
        if (l === "en" && stuck(p) && !load(l).x[p]) o.push(...[...p].flatMap((c) => ABC[c] || []));
        else p && o.push(...latin(p, l));
      } else {
        const s = p
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .normalize("NFC"),
          t = /[\u0400-\u04ff]/.test(s)
            ? "cyr"
            : /[\u0370-\u03ff]/.test(s)
              ? "grk"
              : /[\u0600-\u06ff]/.test(s)
                ? "ara"
                : /[\u0590-\u05ff]/.test(s)
                  ? "heb"
                  : /[\u0900-\u097f]/.test(s)
                    ? "dev"
                    : "";
        if (!t) {
          // some other writing: about one vowel for every two letters
          const n = (s.match(/\p{L}/gu) || []).length;
          for (let i = 0; i < Math.ceil(n / 2); i++) o.push(SOME);
          continue;
        }
        const m = LETTERS[t],
          u = t === "cyr" ? p : s;
        let cons = !1;
        for (let i = 0; i < u.length; i++) {
          const two = t === "grk" && GR2[u.substr(i, 2)];
          if (two) (o.push(...two), i++);
          else if (t === "dev") {
            // a consonant carries an "a" unless something else follows
            const c = u[i],
              n = u[i + 1];
            if (!m[c]) continue;
            o.push(...m[c]);
            c >= "क" && c <= "ह" && n && !/[\u093e-\u094d]/.test(n) && o.push(IX["ə"]);
          } else if (m[u[i]]) {
            const x = m[u[i]],
              k = (t === "ara" || t === "heb") && x.length && x[0] !== SOME && !["a", "i", "u"].some((v) => x[0] === IX[v]);
            // short vowels are not written: there is one between two consonants
            k && cons && o.push(SOME);
            o.push(...(t === "cyr" && x[0] === IX.j && x.length > 1 && i && !/[аеёиоуыэюяіїєьъ]/.test(u[i - 1]) ? x.slice(1) : x));
            cons = k;
          }
        }
      }
    }
    return o.filter((x) => x != null && x >= 0);
  };
  // which language: count the little words everybody uses
  let com = null;
  const lang = (text) => {
    if (!com) {
      com = {};
      for (const l in SAY.com) SAY.com[l].split(" ").forEach((w) => (com[w] = com[w] || []).push(l));
    }
    const s = {},
      ws = text.toLowerCase().match(/[\p{L}']+/gu) || [];
    let n = 0;
    ws.forEach((w) => {
      if (!/[a-z]/.test(w)) return;
      const k = w.replace(/'/g, "");
      if (NOISE[k] || NOISE[sq(k, 2)] || NOISE[sq(k, 1)]) return; // (everybody sings oh and la)
      n++;
      if (k.length > 1 && SLANG[k] && !com[k]) return void (s.en = (s.en || 0) + 1);
      (com[w.replace(/'.*/, "")] || com[w] || []).forEach((l, _, a) => (s[l] = (s[l] || 0) + 1 / a.length));
    });
    const [l, v] = Object.entries(s).sort((a, b) => b[1] - a[1])[0] || ["", 0];
    return { l, v, n, s };
  };
  const NOTE =
    /^\W*((pre-?|post-?)?chorus|verse|bridge|intro|outro|refrain|interlude|instrumental|guitar solo|skit)\b[\s\d:.x()-]*\W*$|^\W*(hook|drop|break|solo|repeat|ad-?libs?)\s*\d*\s*:\W*$|^\s*[*\u266a\u266b~-][^*]*[*\u266a\u266b~-]\s*$/i;
  // lines: ["text", ...] -> for each line its words: { s, main, opt, ids }
  const read = (lines) => {
    const all = lang(lines.join(" ")),
      // (nothing but sounds and names, or only a few words: those are nearly always English)
      song = all.n && all.v / all.n > 0.08 ? all.l : all.n > 24 ? "id" : "en",
      ja = lines.some((t) => /[\u3040-\u30ff]/.test(t));
    const per = lines.map((t) => {
      const g = lang(t);
      // a line in another language needs clear signs of it
      return g.l && g.l !== song && g.v >= 1.5 && g.v > 2.2 * (g.s[song] || 0) ? g.l : song;
    });
    return {
      lang: song,
      lines: lines.map((t, i) => {
        const rest = t.replace(/\(([^)]*)\)/g, " ").trim(),
          o = [];
        if (/^\s*[[{].*[\]}]\s*$/.test(t) || NOTE.test(t)) return o; // [Chorus] is a note, not a lyric
        if (!rest) {
          t.replace(/[()]/g, "")
            .split(/\s+/)
            .filter(Boolean)
            .forEach((s) => o.push({ s, main: !0, opt: 1, ids: say(s, per[i], ja) }));
          return o;
        }
        let mute = !1; // [laughs] in the middle of a line
        t.split(/(\([^)]*\))/).forEach((p) => {
          const b = /^\([^)]*\)$/.test(p);
          (b ? p.slice(1, -1) : p)
            .split(/\s+/)
            .filter(Boolean)
            .forEach((s) => {
              /^[[{]/.test(s) && (mute = !0);
              o.push({ s, main: !b, opt: b ? 1 : 0, ids: mute ? [] : say(s, per[i], ja) });
              /[\]}]\W*$/.test(s) && (mute = !1);
            });
        });
        return o;
      }),
    };
  };
  return { read, say, lang };
})();
