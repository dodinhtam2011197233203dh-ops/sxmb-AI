// Ghi dàn 10 số của bộ tự học cho kỳ quay kế tiếp vào docs/so-theo-doi.csv, TRƯỚC giờ quay.
// Chạy: node tools/ghi-du-doan.js   (dùng dữ liệu docs/xsmb.csv, logic lấy thẳng từ docs/index.html)
const fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..'),html=fs.readFileSync(path.join(root,'docs/index.html'),'utf8');
const rows=fs.readFileSync(path.join(root,'docs/xsmb.csv'),'utf8').trim().split('\n').filter(l=>/^\d{8},\d{107}$/.test(l)).map(l=>l.split(',')).sort((a,b)=>a[0]<b[0]?-1:1);
const L=[5,5,5,5,5,5,5,5,5,5,4,4,4,4,4,4,4,4,4,4,3,3,3,2,2,2,2];
const toDate=d=>new Date(Date.UTC(+d.slice(0,4),+d.slice(4,6)-1,+d.slice(6)));
const addDays=(d,k)=>{const t=toDate(d);t.setUTCDate(t.getUTCDate()+k);return t.toISOString().slice(0,10).replace(/-/g,'')};
const D=rows.map(([d,s])=>{let p=0;const lo=[];for(const l of L){lo.push(+s.slice(p+l-2,p+l));p+=l}return{d,lo,wd:toDate(d).getUTCDay()}});
const N=D.length,AP=new Uint8Array(N*100);D.forEach((r,i)=>r.lo.forEach(x=>AP[i*100+x]=1));
const CUM=new Int32Array((N+1)*100);for(let i=0;i<N;i++)for(let x=0;x<100;x++)CUM[(i+1)*100+x]=CUM[i*100+x]+AP[i*100+x];
const a=html.indexOf('/* ===== Phòng thí nghiệm'),b=html.indexOf("const R={'lich-su'");
const seg=html.slice(a,b);
const $=()=>null,ls={get:()=>null,set(){}},fmt=d=>d,pad=x=>String(x).padStart(2,'0'),esc=String,vn=String;
eval(seg+';globalThis.__run=labRun;');
const next=addDays(D[N-1].d,1),out=path.join(root,'docs/so-theo-doi.csv');
let csv=fs.existsSync(out)?fs.readFileSync(out,'utf8'):'ngay,du_doan,boc_bua,du_lieu_den,ghi_luc\n';
if(csv.split('\n').some(l=>l.startsWith(next+','))){console.log('Đã có dòng cho',next);process.exit(0)}
// số bốc bừa: cố định theo ngày, để so sánh công bằng
let h=0;for(const c of next)h=(h*131+c.charCodeAt(0))>>>0;const rnd=()=>(h=(h*1664525+1013904223)>>>0)/4294967296;
const pool=[...Array(100).keys()];for(let i=99;i>0;i--){const j=Math.floor(rnd()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]]}
__run(R=>{
  const line=[next,R.top.map(pad).join(' '),pool.slice(0,10).sort((x,y)=>x-y).map(pad).join(' '),D[N-1].d,new Date().toISOString()].join(',');
  if(!csv.endsWith('\n'))csv+='\n';fs.writeFileSync(out,csv+line+'\n');console.log('Đã ghi',line);
});
