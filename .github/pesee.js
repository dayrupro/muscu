const wp=require('web-push');
const PUB='BADjJMaZk00yaD3wPRT80sbzIbmrjrpXOy7Z6pR5vz12T-T2QmYWzt-HR2oKbNGfwZl78z8usqa8kMjuNSqAWaw';
const raw=process.env.PUSH_CONFIG;
if(!raw){console.log('Pas encore de code');process.exit(0);}
const cfg=JSON.parse(Buffer.from(raw.trim(),'base64').toString());
const day=new Date(new Date().toLocaleString('en-US',{timeZone:'Europe/Paris'})).getDay();
if(process.env.FORCE!=='true'&&!cfg.d.includes(day)){console.log('Pas de pesée aujourd\'hui');process.exit(0);}
wp.setVapidDetails('https://dayrupro.github.io/muscu/',PUB,process.env.VAPID_PRIVATE);
wp.sendNotification(cfg.s,JSON.stringify({title:'Pesée du matin',body:'À jeun, avant de manger.'}),{TTL:6*3600,urgency:'high'})
  .then(r=>console.log('Envoyée',r.statusCode))
  .catch(e=>{console.error('Échec',e.statusCode,e.body);process.exit(1);});
