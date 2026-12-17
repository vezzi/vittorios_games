const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
require("../dist/game.js");
require("../dist/board.js");

const ids = ["pimpa", "tito", "colombina", "olivia", "armando", "rosita"];
const roster = ids.map(id => ({ id, name: "" }));

test("il tavolo statico richiede la stessa versione di regole, pedine e interfaccia", async () => {
  const { gameServer } = await import("../server.mjs");
  const server = gameServer({ local: { close() {} } });
  server.address = () => ({ port: 8776 });
  const [handler] = server.listeners("request");
  const dist = path.resolve(__dirname, "../dist");
  const html = fs.readFileSync(path.join(dist, "index.html"), "utf8");
  const files = ["style.css", "game.js", "board.js", "pawn3d.js", "table3d.js",
    "table-compatible.js", "stories.js", "narrator.js", "app.js"];
  const version = html.match(/src="game\.js(\?v=[\w.-]+)"/)?.[1];
  assert.ok(version, "game.js deve avere un URL diverso dalla versione a quattro pedine");
  for (const file of files) {
    const url = file + version;
    assert.ok(html.includes('="' + url + '"'), url);
    // The local voice server must resolve the same URLs as the static edition.
    const req = { method: "GET", url: "/" + url, headers: { host: "127.0.0.1:8776" } };
    const res = { setHeader() {}, end(data) { this.data = data; } };
    await handler(req, res);
    assert.ok(res.data.equals(fs.readFileSync(path.join(dist, file))), url);
  }
});

test("sei pedine, due alla prima apertura e partite precedenti ancora valide", () => {
  const { newGame, valid, editPlayers, roll, move } = PimpaGame;
  assert.deepEqual(Object.keys(PimpaGame.characters), ids);
  assert.deepEqual(newGame().players.map(p => p.id), ids.slice(0, 2));
  const game = newGame(roster.slice(0, 4));
  game.players[1].name = "Papà";
  game.active = 1;
  game.players[1].position = 15;
  roll(game, 1);
  assert.ok(valid(game));
  editPlayers(game, [...game.players, ...roster.slice(4)]);
  assert.equal(game.players[1].name, "Papà");
  assert.equal(move(game).target, 12);
  assert.deepEqual(game.players.slice(4).map(p => p.name), ["Armando", "Rosita"]);
  const restored = JSON.parse(JSON.stringify(game));
  assert.ok(valid(restored));
  for (const id of ids.slice(2)) {
    assert.equal(restored.players[restored.active].id, id);
    roll(restored, 1);
    move(restored);
  }
  assert.equal(restored.active, 0);
  assert.ok(!valid(newGame([...roster, roster[0]])));
  assert.ok(!valid(newGame([roster[4], roster[4]])));
  assert.ok(!valid(newGame([])));
});

test("da una a sei pedine sulla stessa casella hanno basi separate", () => {
  for (let count = 1; count <= ids.length; count++) {
    const { players } = PimpaGame.newGame(roster.slice(0, count));
    const slots = players.map(p => PimpaBoard.pawnSlot(players, p));
    for (const [i, slot] of slots.entries()) {
      assert.ok(Math.abs(slot.x) < .5 && Math.abs(slot.y) < .5);
      assert.ok(slot.scale > 0 && slot.scale <= 1);
      for (const other of slots.slice(i + 1)) {
        assert.ok(Math.hypot(slot.x - other.x, slot.y - other.y) > .5 * slot.scale);
      }
    }
  }
});

test("le sei sagome 3D sono complete e le texture del Finder corrispondono ai PNG", () => {
  const dist = path.resolve(__dirname, "../dist");
  const context = { window: {} };
  for (const file of ["assets/local-textures.js", "pawn3d.js", "vendor/three.min.js"]) {
    vm.runInNewContext(fs.readFileSync(path.join(dist, file), "utf8"), context);
  }
  const { THREE, window } = context;
  for (const id of ids) {
    const asset = "assets/characters/" + id + ".png";
    const data = window.PimpaLocalTextures[asset];
    assert.ok(data.startsWith("data:image/png,"));
    const bytes = data.split(",")[1].replace(/%([a-f0-9]{2})/gi, (_, hex) => String.fromCharCode(parseInt(hex, 16)));
    assert.ok(Buffer.from(bytes, "latin1").equals(fs.readFileSync(path.join(dist, asset))), id);
    const pawn = window.PimpaPawn.create(THREE, new THREE.Texture(), id);
    const box = new THREE.Box3().setFromObject(pawn);
    assert.ok(box.max.y > 1 && box.max.y < 1.05, id);
    assert.equal(pawn.children.length, 3);
    assert.ok(pawn.children[0].geometry.attributes.uv.array.every(Number.isFinite));
  }
});
