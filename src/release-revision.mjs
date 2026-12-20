import {readFileSync} from 'node:fs';

const normalize=value=>typeof value==='string'&&/^[0-9a-f]{40}$/i.test(value)?value.toLowerCase():null;

export function readImageRevision(){
 try{return readFileSync(new URL('../release-sha',import.meta.url),'utf8');}
 catch{return null;}
}

// Never infer production provenance from runtime-only metadata. A valid
// baked marker is required, and a supplied runtime revision must agree.
export function resolveReleaseSha({production=false,buildRevision,runtimeRevision}={}){
 const runtime=normalize(runtimeRevision);
 if(!production)return runtime;
 const built=normalize(buildRevision);
 if(!built)return null;
 if(runtimeRevision!==undefined&&runtime!==built)return null;
 return built;
}
