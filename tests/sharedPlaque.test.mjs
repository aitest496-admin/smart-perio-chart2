import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import ts from 'typescript';
const source = await fs.readFile(new URL('../utils/sharedPlaque.ts', import.meta.url), 'utf8');
const compiled = ts.transpileModule(source, { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ES2022 } }).outputText;
const m = await import('data:text/javascript;base64,' + Buffer.from(compiled).toString('base64'));
const tooth = id => ({ id, plaque: m.emptyPlaque(), mobility: 0, bleeding: {buccal:[false,false,false],lingual:[false,false,false]},pus:{buccal:[false,false,false],lingual:[false,false,false]},pocketDepth:{buccal:[null,null,null],lingual:[null,null,null]} });
const data = () => Object.fromEntries(m.methods.map(method => [method,Object.fromEntries(m.quadrants.map(q => [q,[tooth(1),tooth(2)]]))]));
const original=data(); original['1-point'].UL[0].pocketDepth.buccal[1]=5;
const shared=m.createSharedPlaque(); shared.UL[1].buccal=true;
const projected=m.withSharedPlaque(original,shared);
for(const method of m.methods) assert.equal(projected[method].UL[0].plaque.buccal,true);
assert.equal(projected['1-point'].UL[0].pocketDepth.buccal[1],5);
assert.equal(projected['6-point'].UL[0].pocketDepth.buccal[1],null);
assert.equal(original['1-point'].UL[0].plaque.buccal,false);
const stored=m.serializeSharedRecord({date:'2026-12-08',data:projected,sharedPlaque:shared,schemaVersion:2});
for(const method of m.methods) assert.equal('plaque' in stored.data[method].UL[0],false);
const loaded=m.hydrateSharedRecord(JSON.parse(JSON.stringify(stored)));
for(const method of m.methods) assert.equal(loaded.data[method].UL[0].plaque.buccal,true);
assert.equal(loaded.data['1-point'].UL[0].pocketDepth.buccal[1],5);
// Editing from another method updates the same common data in both directions.
const edited=m.extractPlaque(loaded.data['6-point']);
edited.UL[1].buccal=false; edited.UR[2].distal=true;
const switched=m.withSharedPlaque(loaded.data,edited);
for(const method of m.methods) {
    assert.equal(switched[method].UL[0].plaque.buccal,false);
    assert.equal(switched[method].UR[1].plaque.distal,true);
}
assert.equal(loaded.sharedPlaque.UL[1].buccal,true);
const another=m.withSharedPlaque(data(),m.createSharedPlaque());assert.equal(another['6-point'].UL[0].plaque.buccal,false);
console.log('Shared plaque: method switching, independent pockets, single-copy storage, reload, immutable updates, exam isolation passed.');
