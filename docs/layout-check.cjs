const fs=require('fs'),os=require('os'),path=require('path'),profile=fs.mkdtempSync(path.join(os.tmpdir(),'uni-layout-'))
const c=require('child_process').spawn('C:/Program Files/Google/Chrome/Application/chrome.exe',['--headless=new','--remote-debugging-pipe','--user-data-dir='+profile,'--no-first-run','--disable-background-networking','--disable-sync','--no-default-browser-check','about:blank'],{windowsHide:true,stdio:['ignore','ignore','ignore','pipe','pipe']})
let buffer='',id=0,sessionId,callbacks={}
c.stdio[4].setEncoding('utf8').on('data',d=>{buffer+=d;let chunks=buffer.split('\0');buffer=chunks.pop();for(let s of chunks){let m=JSON.parse(s);callbacks[m.id]?.(m.result||m.error);delete callbacks[m.id]}})
const cmd=(method,params={})=>new Promise(r=>{callbacks[++id]=r;c.stdio[3].write(JSON.stringify({id,method,params,sessionId})+'\0')})
const sleep=ms=>new Promise(r=>setTimeout(r,ms)),ev=async expression=>(await cmd('Runtime.evaluate',{expression,returnByValue:true})).result?.value
async function main(){
let {targetId}=await cmd('Target.createTarget',{url:'about:blank'})
sessionId=(await cmd('Target.attachToTarget',{targetId,flatten:true})).sessionId
await cmd('Page.enable')

await cmd('Page.addScriptToEvaluateOnNewDocument',{source:`
sessionStorage.setItem('uniShareLoaderShown','1')
const nativeFetch=window.fetch
window.fetch=(url,opts)=>{
 const path=new URL(url.url||url,location.href).pathname
 if(['/auth/login','/auth/register','/auth/me'].some(p=>path.endsWith(p))){
 const user=path.endsWith('/me') && !location.search.includes('auth=success')?null:{id:1,name:'Test User',email:'test@example.invalid'}
 return Promise.resolve(Response.json({success:true,user}))
 }
 return nativeFetch(url,opts)
}`})
const wait=async exp=>{for(let i=0;i<60;i++){await sleep(200);if(await ev(exp))return true}console.log('timeout',exp,await ev('document.body.innerText.slice(0,350)'))}
const go=async path=>{await cmd('Page.navigate',{url:'http://localhost:3000'+path});await sleep(500)}
const read=async()=>console.log(await ev(`[location.href,...[...document.querySelectorAll('input')].map(i=>[i.id,i.value]),document.body.innerText.slice(0,355)]`))
const post='/share-ride/postride?from=LPU+Gate&to=Delhi+%26+NCR&date=2032-03-14&time=17%3A35&seats=3'
for(const mode of process.argv.slice(2)){
await cmd('Emulation.setDeviceMetricsOverride',{width:mode==='signup'?390:1440,height:900,deviceScaleFactor:1,mobile:false})
if(mode==='google'){
 await ev("sessionStorage.setItem('oauth_redirect',"+JSON.stringify(post)+")")
 await go('/?auth=success')
}else{
 await go(mode==='landing'?'/share-ride':post)
 if(mode==='landing'){
 await wait("document.querySelector('#rs-hero-from')")
 await ev(`[...document.querySelectorAll('button')].find(b=>b.innerText==='Have seats')?.click()`)
 await sleep(300)
 await ev(`for(const [id,v] of [['from','LPU'],['to','Delhi']]){const i=document.getElementById('rs-hero-'+id);Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(i,v);i.dispatchEvent(new Event('input',{bubbles:true}))}`)
 await sleep(300)
 await ev(`document.querySelector("header a[href^='/login']").click()`)
 }else{
 await wait("document.querySelector('section[class*=SignInPrompt] a')")
 await ev(`document.querySelector('section[class*=SignInPrompt] a${mode==='signup'?'[href*=signup]':''}').click()`)
 }
 await wait("document.querySelector('input[name=email]')")
 await ev(`for(const [name,v] of Object.entries({firstName:'Demo',lastName:'Person',email:'test@example.invalid',password:'Example123!',confirmPassword:'Example123!'})){const i=document.querySelector('input[name='+name+']');if(i){Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(i,v);i.dispatchEvent(new Event('input',{bubbles:true}))}}document.querySelector('input[type=checkbox]')?.click()`)
 await sleep(300)
 await ev("document.querySelector('input[name=email]').form.requestSubmit()")
}
await wait("location.pathname.startsWith('/share-ride') && document.querySelector('#rs-hero-from,#rs-hero-from-row')")
await sleep(600)
await read()
}
}
main().catch(console.error).finally(()=>{sessionId=undefined;cmd('Browser.close');setTimeout(()=>process.exit(),1300)})
