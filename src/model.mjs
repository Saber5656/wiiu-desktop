import {object,text,integer,number,choice} from './validation.mjs';
import {HttpError} from './http.mjs';
export const defaults={host:'192.168.1.10',app:'Desktop',width:854,height:480,fps:30,bitrate:1500,mouse_mode:'absolute'};
export function profile(raw){object(raw);const host=text(raw.host,'host',7,15);const parts=host.split('.');if(parts.length!==4||parts.some(x=>!/^\d{1,3}$/.test(x)||Number(x)>255)||parts[0]==='0'||Number(parts[0])>=224)throw new HttpError(400,'通常のユニキャストIPv4を指定してください');const app=text(raw.app,'app',1,100);if(/[\r\n=#]/.test(app))throw new HttpError(400,'appに改行・=・#は使えません');const width=integer(raw.width,'width',1,1920),height=integer(raw.height,'height',1,1080);if(![[854,480],[1280,720]].some(([w,h])=>w===width&&h===height))throw new HttpError(400,'未検証の解像度です');return {host,app,width,height,fps:choice(raw.fps,'fps',[30,60]),bitrate:integer(raw.bitrate,'bitrate',500,20000),mouse_mode:choice(raw.mouse_mode,'mouse_mode',['absolute','relative'])};}
// Moonlight-WiiU config_file_parse() (src/config.c, upstream commit
// 760e776193f942b7d407028a8389a4f30a9331f2) only special-cases the "address"
// and "sops" keys and otherwise matches long_options[] by exact name; any
// other key (e.g. "host") is silently ignored, so the IP must be written as
// "address".
const UPSTREAM_KEY={host:'address'};
export function config(p){p=profile(p);return '# Saber Desktop Lab — generated, hardware unverified\n'+Object.entries(p).map(([k,v])=>`${UPSTREAM_KEY[k]??k} = ${v}`).join('\n')+'\n';}
export function pointer(raw){object(raw);const x=number(raw.x,'x',0,1),y=number(raw.y,'y',0,1);return {x:Math.round(x*1919),y:Math.round(y*1079),normalized:{x,y},space:'1920x1080',backend:'browser-test-only'};}
export function summary(samples){if(!Array.isArray(samples)||samples.length>1000)throw new HttpError(400,'samplesが不正です');const a=samples.map(v=>number(v,'rttMs',0,60000)).sort((a,b)=>a-b);return {label:'HTTP round-trip; NOT video/input latency',count:a.length,median:a.length?(a[Math.floor((a.length-1)/2)]+a[Math.ceil((a.length-1)/2)])/2:null,p95:a.length?a[Math.ceil(a.length*.95)-1]:null,min:a[0]??null,max:a.at(-1)??null};}
