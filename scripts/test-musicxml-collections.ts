import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {COLLECTION_EXAMPLES} from '../src/data/collectionLessonExamples';
import {COLLECTION_MUSICXML_FILES} from '../src/components/CollectionLessonVisual';

const sourceNames=['biton','triton','tetraton','pentaton','bichord','trichord','pentachord','hexachord',
 'emelkedopentaton','ereszkedopentaton','ugrasospentaton','hullamzopentaton','kerdespentaton'];
const expected:Record<string,string[]> = {
 biton:['G4','E4','G4','E4'],triton:['A4','G4','E4','G4','A4'],
 tetraton:['G4','E4','D4','C4','D4','G4'],pentaton:['C4','D4','E4','G4','A4','G4','E4','D4','C4'],
 bichord:['G4','A4','G4','A4'],trichord:['C4','D4','E4','D4','C4'],
 pentachord:['C4','D4','E4','F4','G4','F4','E4'],
 hexachord:['C4','D4','E4','F4','G4','A4','G4','E4','C4'],
 emelkedopentaton:['C4','D4','E4','G4','A4'],ereszkedopentaton:['A4','G4','E4','D4','C4'],
 ugrasospentaton:['C4','E4','G4','A4','D4','C4'],
 hullamzopentaton:['G4','A4','G4','E4','D4','C4','E4'],
 kerdespentaton:['C4','D4','E4','G4','E4','A4','G4','D4','C4']
};
const byId=Object.values(COLLECTION_EXAMPLES).flat();
test('all 13 uploaded fixed-pitch MusicXML exercises are mapped once',()=>{
 assert.equal(byId.length,13);
 assert.deepEqual(Object.values(COLLECTION_MUSICXML_FILES).sort(),sourceNames.map(x=>x+'.xml').sort());
 for(const item of byId)assert.ok(COLLECTION_MUSICXML_FILES[item.id],item.id);
});
test('all uploaded quarter-note pitches are identical to the expected source examples',()=>{
 for(const name of sourceNames){
  const xml=readFileSync('public/notation/hangkeszletek/'+name+'.xml','utf8');
  assert.match(xml,/<score-partwise version="4.0">/);
  const steps=[...xml.matchAll(/<step>([A-G])<\/step>/g)].map(x=>x[1]);
  const octaves=[...xml.matchAll(/<octave>([0-9])<\/octave>/g)].map(x=>x[1]);
  const notes=steps.map((s,i)=>(s==='B'?'H':s)+octaves[i]);
  assert.deepEqual(notes,expected[name],name);
  assert.equal((xml.match(/<duration>1<\/duration>/g)||[]).length,notes.length,name);
  assert.equal((xml.match(/<stem>up<\/stem>/g)||[]).length,notes.length,name);
 }
});
test('the 9-note question pentatonic exercise matches the source and user-facing lesson data',()=>{
 const example=byId.find(x=>x.id==='penta-felelet')!;
 assert.deepEqual(example.notes,expected.kerdespentaton);
 assert.equal(example.pitchCount,5);
 assert.equal(example.notes.length,9);
 assert.match(example.solfege,/dó–ré–mi–szó–mi–lá–szó–ré–dó/);
});
test('PWA caches every fixed MusicXML score for offline use',()=>{
 const code=readFileSync('scripts/build-pwa.mjs','utf8');
 assert.match(code,/hangkeszletek/);
 for(const name of sourceNames)assert.ok(code.includes("'"+name+"'"),name);
});
test('fixed MusicXML exercises keep interactive notes without transposition or download controls',()=>{
 const code=readFileSync('src/components/CollectionLessonVisual.tsx','utf8');
 assert.match(code,/parseCollectionMusicXml/);
 assert.match(code,/EngravedMusicXmlScore/);
 assert.doesNotMatch(code,/<svg\b/);
 assert.match(code,/onClick=\{\(\)=>play\(index\)\}/);
 assert.doesNotMatch(code,/Transzponálás|SVG mentése|MusicXML mentése|Nyomtatás/);
});

test('all collection notation is truly engraved from MusicXML, not re-drawn as generic SVG',()=>{
 const component=readFileSync('src/components/CollectionLessonVisual.tsx','utf8');
 const renderer=readFileSync('src/components/EngravedMusicXmlScore.tsx','utf8');
 assert.ok(component.includes('<EngravedMusicXmlScore xml={musicXml}'));
 assert.ok(!component.includes('<svg'));
 assert.match(renderer,/\/vendor\/opensheetmusicdisplay\.min\.js/);
 const build=readFileSync('package.json','utf8');
 assert.ok(build.includes('scripts/vendor-osmd.mjs'));
 assert.ok(readFileSync('scripts/build-pwa.mjs','utf8').includes("'/vendor/opensheetmusicdisplay.min.js'"));
 assert.match(renderer,/await osmd\.load\(xml\)/);
 assert.match(renderer,/osmd\.render\(\)/);
 assert.match(renderer,/querySelectorAll\('\.vf-stavenote'\)/);
});
