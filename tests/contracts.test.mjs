import {test} from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
const root=new URL("../",import.meta.url);
const read=f=>readFile(new URL(f,root),"utf8");
test("gallery and isolated route use a shared browser module",async()=>{
  const [gallery,demo]=await Promise.all(["index.html","target-reel/index.html"].map(read));
  assert.match(gallery,/src="\.\/target-reel\/target-reel\.js"/);
  assert.match(demo,/src="\.\/target-reel\.js"/);
  for(const html of [gallery,demo]){
    assert.match(html,/<garnet-target-reel\b/);
    assert.doesNotMatch(html,/<(?:script|link)[^>]+(?:src|href)="https?:/i);
  }
});
test("umbrella and isolated exports are packaged without dependencies",async()=>{
  for(const dir of ["","target-reel/"]){
    const p=JSON.parse(await read(dir+"package.json"));
    assert.equal(p.dependencies,undefined);
    assert.ok(p.files.includes(p.exports["."].slice(2)));
    assert.match(await read(dir+p.exports["."]),/export class TargetReel/);
    assert.equal(await read(dir+"LICENSE"),await read("LICENSE"));
  }
});
