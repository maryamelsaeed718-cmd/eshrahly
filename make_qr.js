const QR=require('qrcode'),fs=require('fs');
const BASE_URL=process.env.BASE_URL||'https://example.com/lessons/';
const lessons=JSON.parse(fs.readFileSync('lessons.json','utf8'));
(async()=>{for(const l of lessons){const url=BASE_URL+'?lesson='+encodeURIComponent(l.id);
await QR.toFile('qr/qr_'+l.id+'.png',url,{width:600,margin:2,errorCorrectionLevel:'M'});console.log(l.id,'->',url);}})();
