let DATA={terms:[],verbs:[]}, level="Todos", stream=null, image=null;
const $=id=>document.getElementById(id);
fetch("dictionary.json").then(r=>r.json()).then(d=>{DATA=d;render();}).catch(()=>{$("results").textContent="No se pudo cargar el diccionario local.";});
if("serviceWorker" in navigator) window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").then(()=>setNet()).catch(()=>setNet()));
function setNet(){ $("netState").textContent=navigator.onLine?"● Disponible":"● Sin conexión"; }
window.addEventListener("online",setNet);window.addEventListener("offline",setNet);
document.querySelectorAll(".tab").forEach(b=>b.addEventListener("click",()=>{document.querySelectorAll(".tab,.panel").forEach(x=>x.classList.remove("active"));b.classList.add("active");$(b.dataset.tab).classList.add("active");}));
document.querySelectorAll(".filter").forEach(b=>b.addEventListener("click",()=>{level=b.dataset.level;document.querySelectorAll(".filter").forEach(x=>x.classList.toggle("active",x===b));render();}));
$("search").addEventListener("input",render);$("clearSearch").onclick=()=>{$("search").value="";render();$("detail").classList.add("hidden");};
function render(){if(!DATA.terms.length)return;let q=$("search").value.trim().toLowerCase();let found=DATA.terms.filter(t=>(level==="Todos"||t.level===level)&&(!q||[t.en,t.es,t.definition,t.example].join(" ").toLowerCase().includes(q))).sort((a,b)=>a.en.localeCompare(b.en));$("results").innerHTML=found.length?found.map((t,i)=>`<button class="term" data-term="${encodeURIComponent(t.en)}"><span class="tag">${t.level}</span><strong>${esc(t.en)}</strong><span>${esc(t.es)}</span></button>`).join(""):"<p>No se encontraron resultados. Prueba otra palabra.</p>";document.querySelectorAll(".term").forEach(b=>b.onclick=()=>showTerm(decodeURIComponent(b.dataset.term)));}
function esc(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function showTerm(key){let t=DATA.terms.find(x=>x.en===key);if(!t)return;let v=DATA.verbs.find(x=>x.base===key);$("detail").classList.remove("hidden");$("detail").innerHTML=`<span class="tag">${t.level}</span><h3>${esc(t.en)}</h3><p><b>Traducción:</b> ${esc(t.es)}</p><h4>Definición técnica</h4><p>${esc(t.definition)}</p><h4>Ejemplo en redes Cisco</h4><p>${esc(t.example)}</p><h4>Comando relacionado</h4><p><code>${esc(t.command)}</code></p>${v?verbHTML(v):`<p><b>Tiempos verbales:</b> No aplica como sustantivo o sigla técnica. Si buscas un verbo, escribe su forma base (por ejemplo, <i>configure</i>, <i>send</i> o <i>route</i>).</p>`}<button class="secondary" id="closeDetail">Cerrar ficha</button>`;$("closeDetail").onclick=()=>$("detail").classList.add("hidden");}
function verbHTML(v){let b=v.base,p=v.past,pp=v.participle,th=v.third,ing=v.ing;let rows=[
["Present simple","I/you/we/they "+b+"; he/she/it "+th,"I configure the router."],
["Present continuous","am/is/are + "+ing,"The router is forwarding packets."],
["Present perfect","have/has + "+pp,"The device has received an address."],
["Present perfect continuous","have/has been + "+ing,"The team has been monitoring the link."],
["Past simple",p,"The router "+p+" the packet."],
["Past continuous","was/were + "+ing,"The interface was running."],
["Past perfect","had + "+pp,"The switch had learned the MAC address."],
["Past perfect continuous","had been + "+ing,"They had been testing the connection."],
["Future simple","will + "+b,"We will configure OSPF."],
["Future continuous","will be + "+ing,"The router will be sending updates."],
["Future perfect","will have + "+pp,"The team will have completed the test."],
["Future perfect continuous","will have been + "+ing,"We will have been monitoring the network."]
];return `<h4>Formas del verbo</h4><p><b>Significado:</b> ${esc(v.meaning)} · <b>Base:</b> ${esc(b)} · <b>Pasado:</b> ${esc(p)} · <b>Participio:</b> ${esc(pp)} · <b>-ing:</b> ${esc(ing)}</p><h4>Los 12 tiempos verbales en inglés</h4><table class="verbtable"><thead><tr><th>Tiempo verbal</th><th>Estructura</th><th>Ejemplo técnico</th></tr></thead><tbody>${rows.map(r=>`<tr><td><b>${r[0]}</b></td><td>${esc(r[1])}</td><td>${esc(r[2])}</td></tr>`).join("")}</tbody></table><p class="smallnote">Las oraciones son ejemplos didácticos; algunas formas pueden requerir ajustes según el sujeto y el contexto.</p>`;}
$("openCamera").onclick=async()=>{try{stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:"environment"},audio:false});$("video").srcObject=stream;$("video").classList.remove("hidden");$("captureRow").classList.remove("hidden");$("cameraStatus").textContent="Cámara activa. Encuadra la imagen y toma la fotografía.";}catch(e){$("cameraStatus").textContent="No se pudo abrir la cámara. Revisa el permiso del navegador o selecciona una foto."; }};
function stopCam(){if(stream){stream.getTracks().forEach(t=>t.stop());stream=null;}$("video").classList.add("hidden");$("captureRow").classList.add("hidden");}
$("stopCamera").onclick=stopCam;
$("capture").onclick=()=>{let v=$("video"),c=document.createElement("canvas");c.width=v.videoWidth;c.height=v.videoHeight;c.getContext("2d").drawImage(v,0,0);loadImage(c.toDataURL("image/jpeg",.95));stopCam();};
$("fileInput").onchange=e=>{let f=e.target.files[0];if(f){let u=URL.createObjectURL(f);let im=new Image();im.onload=()=>{loadImage(im);URL.revokeObjectURL(u)};im.src=u;}};
function loadImage(src){let im=src instanceof HTMLImageElement?src:new Image();if(!(src instanceof HTMLImageElement)){im.onload=()=>setCanvases(im);im.src=src;}else setCanvases(im);}
function setCanvases(im){image=im;let c=$("originalCanvas"),ctx=c.getContext("2d");c.width=im.width;c.height=im.height;ctx.drawImage(im,0,0);$("imageArea").classList.remove("hidden");enhance();}
$("enhance").onclick=enhance;
function enhance(){if(!image)return;let scale=Number($("scale").value),sharp=Number($("sharpness").value)/100;let src=$("originalCanvas"),out=$("enhancedCanvas"),w=Math.min(3000,Math.round(src.width*scale)),h=Math.min(3000,Math.round(src.height*scale));let factor=Math.min(w/src.width,h/src.height);w=Math.round(src.width*factor);h=Math.round(src.height*factor);out.width=w;out.height=h;let ctx=out.getContext("2d",{willReadFrequently:true});ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality="high";ctx.drawImage(src,0,0,w,h);if(sharp>0){let im=ctx.getImageData(0,0,w,h),d=im.data,copy=new Uint8ClampedArray(d),amount=sharp*.75;for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){let i=(y*w+x)*4;for(let ch=0;ch<3;ch++){let blur=(copy[i-4+ch]+copy[i+4+ch]+copy[i-w*4+ch]+copy[i+w*4+ch])/4;d[i+ch]=Math.max(0,Math.min(255,copy[i+ch]+(copy[i+ch]-blur)*amount*2));}}ctx.putImageData(im,0,0);}}
$("download").onclick=()=>{if(!$("enhancedCanvas").width)return;let a=document.createElement("a");a.download="foto-mejorada.jpg";a.href=$("enhancedCanvas").toDataURL("image/jpeg",.94);a.click();};