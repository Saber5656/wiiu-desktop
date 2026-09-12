import {fileURLToPath} from 'node:url';import {makeServer,json,body,launch,isMain} from './http.mjs';import {profile,defaults,config,pointer,summary} from './model.mjs';
export function createServer({token,tls}){let current={...defaults};return makeServer({root:fileURLToPath(new URL('../public',import.meta.url)),token,tls,route:async({req,res,url})=>{
if(url.pathname==='/api/profile'){if(req.method==='POST')current=profile(await body(req));json(res,{profile:current,config:config(current),hardware:'UNTESTED'});return true;}
if(url.pathname==='/api/pointer'&&req.method==='POST'){json(res,pointer(await body(req)));return true;}
if(url.pathname==='/api/ping'&&req.method==='POST'){json(res,{serverTime:Date.now()});return true;}
if(url.pathname==='/api/summary'&&req.method==='POST'){json(res,summary((await body(req)).samples));return true;}
}});}
if(isMain(import.meta.url))await launch(createServer,4101);
