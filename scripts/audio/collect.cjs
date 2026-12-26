// Every Chinese text that a play button on the site can read aloud -> all.json
const fs=require('fs');const WORK=process.env.AUDIO_WORK||'/tmp/tts';const R=require('path').join(__dirname,'../../public/');const L=[];const add=(t,py,src)=>{t=String(t);if(t.trim())L.push({t,py:py||'',src})};
let w={};new Function('window',fs.readFileSync(R+'vocab-data.js','utf8'))(w);
for(const[k,a]of Object.entries(w.VOCAB_DECKS))for(const x of a)add(x.h,x.p,'vault:'+k);
const app=fs.readFileSync(R+'app.js','utf8');for(const m of app.matchAll(/targetSentence: "(.+?)",\s*targetPinyin: "(.+?)"/g))add(m[1],m[2],'studio');
for(const m of fs.readFileSync(R+'../index.html','utf8').matchAll(/speakMandarin\('(.+?)', '(.+?)'\)/g))add(m[1],m[2],'hero');
for(const f of fs.readdirSync(R+'quiz-arena/data')){if(f=='index.json')continue;const d=JSON.parse(fs.readFileSync(R+'quiz-arena/data/'+f));for(const x of d.words)add(x[0],x[1],'quizw:'+d.id);for(const s of d.sentences||[])add(s[0].join('')+s[3],s[1],'quizs:'+d.id)}
for(const id of fs.readdirSync(R+'magic-book/books')){const w={};new Function('window',fs.readFileSync(R+`magic-book/books/${id}/book.js`,'utf8'))(w);const o=w.MAGIC_BOOK.overlays;for(const p in o)for(const b of o[p])add(b.tx,b.py,'book:'+id+':'+p)}
fs.writeFileSync(WORK+'/all.json',JSON.stringify(L));
console.log(L.length,'texts');
