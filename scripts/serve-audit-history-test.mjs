import http from 'node:http';
import {createHmac} from 'node:crypto';
import {createStore} from '../src/store.mjs';
import {dispatch} from '../src/app.mjs';

const gateway=process.env.SEO_CI_GATEWAY;
const key=process.env.SEO_CI_JWT_SECRET;
if(gateway!=='http://127.0.0.1:3000'||key!=='only-disposable-seo-ci-jwt-key-000000000000000000'){
 throw new Error('Inter-repo server accepts only the fixed disposable CI gateway and signing key');
}
const baseUrl='https://seo-ci.invalid';
const encode=value=>Buffer.from(JSON.stringify(value)).toString('base64url');
const unsigned=encode({alg:'HS256',typ:'JWT'})+'.'+encode({role:'service_role',exp:Math.floor(Date.now()/1000)+300});
const serviceKey=unsigned+'.'+createHmac('sha256',key).update(unsigned).digest('base64url');
const fetchImpl=async(input,init)=>{
 const source=new URL(input.toString());
 if(source.origin!==baseUrl||!source.pathname.startsWith('/rest/v1/')){
  throw new Error('Unexpected PostgREST destination in synthetic server');
 }
 return fetch(new URL(source.pathname.slice('/rest/v1'.length)+source.search,gateway),init);
};
const store=createStore({baseUrl,serviceKey,fetchImpl,auditHistoryEnabled:true});
const port=Number(process.env.PORT||3001);
if(port!==3001)throw new Error('Synthetic HTTP server must use port 3001');
const server=http.createServer(async(req,res)=>{
 const controller=new AbortController();
 req.on('aborted',()=>controller.abort());
 res.on('close',()=>{if(!res.writableEnded)controller.abort();});
 let url;
 try{url=new URL(req.url||'/', 'http://127.0.0.1:'+port);}
 catch{res.writeHead(400).end();return;}
 if(req.method==='GET'&&url.pathname==='/health'){
  res.writeHead(200,{'Content-Type':'application/json'}).end(JSON.stringify({ok:true,synthetic:true}));
  return;
 }
 if(req.method==='GET'&&url.searchParams.get('ci_redirect')==='1'&&
   /^\/v1\/sites\/[0-9a-f-]{36}\/audit\/history(?:\/[0-9a-f-]{36}\/export)?$/i.test(url.pathname)){
  res.writeHead(302,{Location:'https://redirect-test.invalid/should-not-follow','Cache-Control':'no-store'}).end();
  return;
 }
 let body;
 if(['POST','PATCH','DELETE'].includes(req.method||'')){
  const chunks=[];let total=0;
  try{
   for await(const part of req){
    total+=part.byteLength;
    if(total>65536){controller.abort();res.writeHead(413).end();return;}
    chunks.push(part);
   }
   body=JSON.parse(Buffer.concat(chunks).toString('utf8'));
  }catch{res.writeHead(400).end();return;}
 }
 try{
  const response=await dispatch({
   method:req.method,path:url.pathname,query:Object.fromEntries(url.searchParams),
   authorization:req.headers.authorization,body,signal:controller.signal
  },{store,signingKey:key});
  if(response.headers)for(const [name,value]of Object.entries(response.headers))res.setHeader(name,value);
  if(typeof response.raw==='string'){
   res.setHeader('Content-Type',response.contentType);
   res.setHeader('Content-Disposition','attachment; filename="'+response.fileName+'"');
   res.writeHead(response.code).end(response.raw);
  }else{
   res.writeHead(response.code).end(JSON.stringify(response.result));
  }
 }catch{
  if(!res.headersSent)res.writeHead(503).end(JSON.stringify({ok:false,error:'service_unavailable'}));
  else res.end();
 }
});
server.listen(port,'0.0.0.0',()=>process.stdout.write('synthetic SEO HTTP server ready\n'));
process.on('SIGTERM',()=>server.close(()=>process.exit(0)));
