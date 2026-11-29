#!/usr/bin/env node
/**
 * Bundle the pinned OpenSheetMusicDisplay browser renderer locally at build time.
 * This keeps the MusicXML examples available in the installable/offline PWA.
 * npm ci (from package-lock) runs before this script in CI; npm pack fetches
 * only the published package archive and doesn't alter dependencies.
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
const VERSION='1.9.4';
const destination=path.resolve('public/vendor/opensheetmusicdisplay.min.js');
const run=(command,args)=>{
 const p=spawnSync(command,args,{encoding:'utf8',timeout:120000});
 if(p.status!==0)throw new Error(command+' '+args.join(' ')+' failed: '+(p.stderr||p.stdout));
 return (p.stdout||'').trim();
};
if(fs.existsSync(destination)&&fs.statSync(destination).size>100_000){
 console.log('OSMD already vendored:',destination);
 process.exit(0);
}
const temp=fs.mkdtempSync(path.join(os.tmpdir(),'osmd-vendor-'));
try{
 const npm=process.platform==='win32'?'npm.cmd':'npm';
 const tarName=run(npm,['pack','opensheetmusicdisplay@'+VERSION,'--ignore-scripts','--silent','--pack-destination',temp])
  .split(/\r?\n/).at(-1)?.trim();
 if(!tarName||!tarName.endsWith('.tgz'))throw new Error('npm pack did not return an archive');
 run('tar',['-xzf',path.join(temp,tarName),'-C',temp]);
 const source=path.join(temp,'package/build/opensheetmusicdisplay.min.js');
 if(!fs.existsSync(source)||fs.statSync(source).size<100_000)throw new Error('OpenSheetMusicDisplay browser bundle missing from pinned npm archive');
 fs.mkdirSync(path.dirname(destination),{recursive:true});
 fs.copyFileSync(source,destination);
 console.log('Vendored OpenSheetMusicDisplay',VERSION,fs.statSync(destination).size+' bytes');
}finally{
 fs.rmSync(temp,{recursive:true,force:true});
}
