import {copyFile,mkdir,readFile,rm,writeFile} from 'node:fs/promises';
const controls=['target-reel','exposure-ledger','azimuth-offset'];
const sha=process.env.GITHUB_SHA??null;
if(sha!==null&&!/^[0-9a-f]{40}$/.test(sha))throw new Error('Invalid source revision');
const {version}=JSON.parse(await readFile('package.json','utf8'));
await rm('dist',{recursive:true,force:true});
await mkdir('dist/docs',{recursive:true});
await mkdir('dist/assets');
await mkdir('dist/examples/observing-card',{recursive:true});
for(const f of ['index.html','gallery.css','garnet-console-ui.js','LICENSE','NOTICE.md','README.md','docs/ARCHITECTURE.md','docs/ACCESSIBILITY.md','assets/sidereal-plate.svg','CONTRIBUTING.md','SECURITY.md','CHANGELOG.md','RELEASE.md','llm.txt','llms.txt','AUTHORS.md','MAINTAINERS.md','CODE_OF_CONDUCT.md','SUPPORT.md','COMPATIBILITY.md','PRIVACY.md','DISCLAIMER.md','QUICKSTART.md','docs/README.md','docs/API.md','docs/INTEGRATION.md','docs/DESIGN_SYSTEM.md','docs/OBSERVING-CALCULATIONS.md','docs/ASSET_PIPELINE.md','docs/TROUBLESHOOTING.md','docs/DEPENDENCY_POLICY.md','docs/VERIFICATION.md','docs/PROJECT-CHECKLIST.md','examples/observing-card/index.html'])await copyFile(f,'dist/'+f);
for(const control of controls){
  await mkdir('dist/'+control);
  for(const f of ['index.html',control+'.js','README.md','LICENSE'])await copyFile(control+'/'+f,'dist/'+control+'/'+f);
}
await writeFile('dist/.nojekyll','');
await writeFile('dist/version.json',JSON.stringify({version,sha})+'\n');
