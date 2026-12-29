// Ghi dàn 10 số của bộ tự học cho kỳ quay kế tiếp vào docs/so-theo-doi.csv, TRƯỚC giờ quay.
// Chạy: node tools/ghi-du-doan.js   (dùng dữ liệu docs/xsmb.csv, logic lấy thẳng từ docs/index.html)
const fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..'),html=fs.readFileSync(path.join(root,'docs/index.html'),'utf8');
const rows=fs.readFileSync(path.join(root,'docs/xsmb.csv'),'utf8').trim().split('\n').filter(l=>/^\d{8},\d{107}$/.test(l)).map(l=>l.split(',')).sort((a,b)=>a[0]<b[0]?-1:1);
const L=[5,5,5,5,5,5,5,5,5,5,4,4,4,4,4,4,4,4,4,4,3,3,3,2,2,2,2];
const toDate=d=>new Date(Date.UTC(+d.slice(0,4),+d.slice(4,6)-1,+d.slice(6)));
const addDays=(d,k)=>{const t=toDate(d);t.setUTCDate(t.getUTCDate()+k);return t.toISOString().slice(0,10).replace(/-/g,'')};
const D=rows.map(([d,s])=>{let p=0;const lo=[],n=[];for(const l of L){n.push(s.slice(p,p+l));lo.push(+s.slice(p+l-2,p+l));p+=l}return{d,n,lo,wd:toDate(d).getUTCDay()}});
const N=D.length,AP=new Uint8Array(N*100);D.forEach((r,i)=>r.lo.forEach(x=>AP[i*100+x]=1));
const CUM=new Int32Array((N+1)*100);for(let i=0;i<N;i++)for(let x=0;x<100;x++)CUM[(i+1)*100+x]=CUM[i*100+x]+AP[i*100+x];
const a=html.indexOf('/* ===== Phòng thí nghiệm'),b=html.indexOf('function cycOf(',a); // chỉ lấy phần tính toán, không lấy phần giao diện
if(a<0||b<0)throw new Error('Không tìm thấy phần Phòng thí nghiệm trong index.html');
const t0=html.indexOf('/* T5:'),t1=html.indexOf('/* T5 hết */');if(t0<0||t1<t0)throw new Error('Không tìm thấy phần điểm chung 5 lô nóng trong index.html');
const seg=html.slice(t0,t1)+html.slice(a,b);
const $=()=>null,ls={get:()=>null,set(){}},fmt=d=>d,pad=x=>String(x).padStart(2,'0'),esc=String,vn=String;
// dùng Function thay cho eval: biến không phải tra cứu động nên chạy nhanh hơn nhiều
const __run=new Function('D','N','AP','CUM','addDays','toDate','$','ls','fmt','pad','esc','vn',seg+';return labRun;')(D,N,AP,CUM,addDays,toDate,$,ls,fmt,pad,esc,vn);

function appDan(next){
  const i0=html.indexOf('const L=[5,5,5,5,5'),i1=html.indexOf('function deScores');
  const el={textContent:'',innerHTML:'',value:''},$=()=>el;
  const code=html.slice(i0,i1)+`;base_fill();build();learn();const w=toDate("${next}").getUTCDay();const sc=scores(N,w,0,GAN.last);return rank(sc).slice(0,10);`;
  const rowsTxt=rows;
  const f=new Function('$','rowsTxt','document','location','localStorage',code.replace('const base={},extra={};','const base={},extra={};function base_fill(){for(const[d,v]of rowsTxt)base[d]=v}'));
  return f($,rowsTxt,{},{protocol:'http:'},null);
}
const next=addDays(D[N-1].d,1),out=path.join(root,'docs/so-theo-doi.csv');
let csv=fs.existsSync(out)?fs.readFileSync(out,'utf8'):'ngay,du_doan,boc_bua,du_lieu_den,ghi_luc,du_doan_app\n';
csv=csv.replace(/^ngay,du_doan,boc_bua,du_lieu_den,ghi_luc\n/,'ngay,du_doan,boc_bua,du_lieu_den,ghi_luc,du_doan_app\n');
const APP=appDan(next).map(pad).join(' ');
{const ls=csv.split('\n'),k=ls.findIndex(l=>l.startsWith(next+','));
 if(k>=0){const c=ls[k].split(',');if(c.length<6||!c[5]){c[5]=APP;ls[k]=c.join(',');fs.writeFileSync(out,ls.join('\n'));console.log('Bổ sung dàn Dự đoán cho',next,APP)}else console.log('Đã có dòng cho',next);csv=null}}
// số bốc bừa: cố định theo ngày, để so sánh công bằng
let h=0;for(const c of next)h=(h*131+c.charCodeAt(0))>>>0;const rnd=()=>(h=(h*1664525+1013904223)>>>0)/4294967296;
const pool=[...Array(100).keys()];for(let i=99;i>0;i--){const j=Math.floor(rnd()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]]}
// kết quả Tự học tính sẵn cho app, để điện thoại không phải tự tính (khoảng 1–2 phút trên máy chủ)
const js=path.join(root,'docs/tu-hoc.json'),key=N+':'+D[N-1].d;let old=null;try{old=JSON.parse(fs.readFileSync(js,'utf8'))}catch(e){}
if(csv===null&&old&&old.key===key&&old.v===9){console.log('tu-hoc.json đã đúng',key);process.exit(0)}
__run(R=>{
  fs.writeFileSync(js,JSON.stringify({key,v:9,R}));console.log('Đã ghi tu-hoc.json',key);if(csv===null)return;
  const line=[next,R.top.map(pad).join(' '),pool.slice(0,10).sort((x,y)=>x-y).map(pad).join(' '),D[N-1].d,new Date().toISOString(),APP].join(',');
  if(!csv.endsWith('\n'))csv+='\n';fs.writeFileSync(out,csv+line+'\n');console.log('Đã ghi',line);
});
