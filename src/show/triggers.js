// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// Which words set off which effect
var EffectWords = {
  hearts:
    "love loved loving lovin lovely lover lovers heart hearts kiss kisses kissed baby babe darling honey crush \uC0AC\uB791 \uC2EC\uC7A5 \uD0A4\uC2A4 \uD558\uD2B8 \u611B \u604B",
  fire: "fire burn burning burnin hot heat flame flames lit \uBD88\uAF43 \uB728\uAC70 \u706B",
  stars: "star stars sky night moon galaxy universe shine shining \uBCC4 \uBCC4\uBE5B \uD558\uB298 \uB2EC\uBE5B \uBC24\uD558\uB298 \u661F",
  rain: "rain raining tears tear cry crying cried \uB208\uBB3C \uBE44\uAC00 \uC6B8\uC5B4 \u6D99 \u96E8",
  snow: "snow ice cold freeze frozen winter \uB208\uAF43 \uCC28\uAC00 \uACA8\uC6B8 \u96EA",
  coins: "money gold rich diamond diamonds cash million \uB2E4\uC774\uC544",
  dance: "dance dancing party move body groove \uCDA4 \u8E0A",
  up: "up high fly flying higher rise jump \uB0A0\uC544 \uB192\uC774 \u98DB",
  fall: "down fall falling drop low \uB5A8\uC5B4",
  bright: "light lights bright sun sunshine glow \uBE5B \uD587\uC0B4 \u5149",
  glitch: "crazy wild insane danger dangerous bad villain monster \uBBF8\uCCD0 \uBBF8\uCE5C \uC704\uD5D8",
  dream: "dream dreams dreaming sleep fantasy \uAFC8 \u5922",
  speed: "run running fast faster speed racing \uB2EC\uB824",
  boom: "boom bang bam pow shot kill killing hit",
  notes: "music song sing singing beat melody \uB178\uB798",
  hey: "hey yeah oh ooh woah ayy ay uh",
  bells: "christmas xmas santa sleigh bell bells jingle mistletoe reindeer merry \uD06C\uB9AC\uC2A4\uB9C8\uC2A4 \uC0B0\uD0C0",
  gift: "gift gifts present presents wish wishes \uC120\uBB3C \uC18C\uC6D0",
  flowers: "flower flowers bloom blooming blossom rose roses spring garden petal petals \uAF43 \uBD04 \uBC9A\uAF43 \u82B1",
  butterfly: "butterfly butterflies \uB098\uBE44",
  ocean: "ocean sea wave waves beach tide surf \uBC14\uB2E4 \uD30C\uB3C4 \u6D77",
  crown: "queen king crown royal throne princess prince \uC5EC\uC655 \uC655\uAD00 \uACF5\uC8FC",
  thunder: "thunder lightning storm electric shock \uBC88\uAC1C \uCC9C\uB465 \uD3ED\uD48D",
  ghost: "ghost ghosts haunted spooky scary boo \uC720\uB839",
  candy: "candy sugar lollipop sweetie cherry strawberry \uC0AC\uD0D5",
  angel: "angel angels heaven halo wings \uCC9C\uC0AC \uB0A0\uAC1C",
  bubbles: "bubble bubbles pop fizzy soda champagne \uAC70\uD488",
  time: "time clock forever tonight tomorrow yesterday minute second \uC2DC\uAC04 \uC601\uC6D0",
  car_fancy:
    "lamborghini lambo lambos ferrari ferraris bugatti mclaren porsche rolls royce bentley maybach aston koenigsegg pagani maserati supercar supercars \uB78C\uBCF4\uB974\uAE30\uB2C8 \uD398\uB77C\uB9AC \uD3EC\uB974\uC250 \uBCA4\uD2C0\uB9AC",
  car_reg:
    "car cars drive driving drove ride riding whip wheels highway honda toyota bmw benz mercedes audi tesla ford chevy jeep lexus nissan \uB4DC\uB77C\uC774\uBE0C \uC790\uB3D9\uCC28",
  car_silly: "minivan van beetle jalopy clunker beep honk honking golfcart tractor scooter bumper \uBE75\uBE75",
  moto: "motorcycle motorbike motorcycles harley ducati kawasaki yamaha wheelie \uC624\uD1A0\uBC14\uC774",
  jet: "jet jets plane planes flight flights airport pilot takeoff \uBE44\uD589\uAE30 \uACF5\uD56D",
  boat: "boat boats yacht yachts ship ships sail sailing cruise \uC694\uD2B8",
  rocket: "rocket rockets launch liftoff spaceship astronaut nasa \uB85C\uCF13 \uC6B0\uC8FC\uC120",
  police: "police cops cop siren sirens sheriff 911 \uACBD\uCC30",
  camera: "camera cameras photo photos picture pictures pose paparazzi selfie flash \uC0AC\uC9C4 \uCE74\uBA54\uB77C",
  fireworks: "firework fireworks celebrate celebration \uBD88\uAF43\uB180\uC774 \uCD95\uC81C",
  heartbreak: "heartbreak heartbroken heartbreaker broken shatter shattered \uAE68\uC9C4 \uC0C1\uCC98",
  phone:
    "phone phones call calling called text texts texting texted message messages dm ring ringing facetime voicemail \uC804\uD654 \uBB38\uC790 \uBA54\uC2DC\uC9C0 \uCE74\uD1A1",
  code: "code coding coder computer program programmer hack hacker hacking system error bug laptop terminal matrix algorithm \uCF54\uB529 \uCEF4\uD4E8\uD130",
  letter: "letter letters write wrote writing written dear sincerely paper pen ink diary \uD3B8\uC9C0 \uC77C\uAE30",
  news: "news breaking headline headlines tv television famous rumors rumor gossip \uB274\uC2A4 \uC18C\uBB38",
  rpg: "game games gaming play player level boss hero quest pixel arcade respawn \uAC8C\uC784 \uB808\uBCA8",
  cinema: "movie movies film scene action director hollywood screen starring \uC601\uD654 \uC8FC\uC778\uACF5",
  board: "remember note notes forget forgot memory memories reminder \uAE30\uC5B5 \uCD94\uC5B5",
  stream: "live stream streaming online chat viral followers likes comments \uB77C\uC774\uBE0C \uB313\uAE00",
};
var EffectOf = {};
// new triggers never steal a word that already does something
var NewWords = {
  train: "train trains railway railroad locomotive station \uae30\ucc28 \uc9c0\ud558\ucca0",
  heli: "helicopter chopper heli \ud5ec\uae30",
  ufo: "ufo alien aliens spaceship abduct abducted martian mars \uc678\uacc4\uc778 \uc6b0\uc8fc\uc120",
  wings: "wings wing bird birds feather feathers eagle dove \ub0a0\uac1c",
  pulse: "heartbeat heartbeats pulse breathe breathing breath alive \uc228",
  hush: "whisper whispers whispering quiet quietly silence silent hush shh secret secrets \uc18d\uc0ad",
  shout: "scream screaming screams shout shouting loud louder yell roar \uc18c\ub9ac\uccd0",
  orbit: "round around circles spin spinning spun dizzy turning \ub3cc\uc544",
  gust: "wind winds windy breeze blow blowing blown blew \ubc14\ub78c",
  mirror: "mirror mirrors reflection reflections shadow shadows \uac70\uc6b8",
};
Object.keys(EffectWords).forEach((e) =>
  EffectWords[e].split(" ").forEach((t) => {
    EffectOf[t] = e;
  }),
);
Object.assign(NewWords, StageWords);
Object.keys(NewWords).forEach((e) =>
  NewWords[e].split(" ").forEach((t) => {
    if (!t) return;
    EffectOf[t] = EffectOf[t] || e;
  }),
);
