// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// Words that say it is Christmas or Halloween
var SeasonText = {
  christmas:
    "christmas xmas santa claus jingle bells sleigh reindeer mistletoe snowman snowflakes holly noel december carol carols merry yuletide \uD06C\uB9AC\uC2A4\uB9C8\uC2A4 \uC0B0\uD0C0 \uB208\uC0AC\uB78C \uCE90\uB864 \u30AF\u30EA\u30B9\u30DE\u30B9",
  halloween:
    "halloween pumpkin pumpkins witch witches ghost ghosts spooky zombie zombies vampire haunted graveyard skeleton boo thriller \uD560\uB85C\uC708 \u30CF\u30ED\u30A6\u30A3\u30F3",
};
var SeasonWords = {};
Object.keys(SeasonText).forEach((e) => {
  SeasonWords[e] = SeasonText[e].split(" ");
});
