/* Offline route test using real handlers, validators and document schemas.
   Persistence is isolated in memory. No SMTP, Mongo or sockets are needed. */
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
process.env.JWT_SECRET=require('node:crypto').randomBytes(36).toString('hex');
process.env.EMAIL_HOST='';
const {app,io}=require('./server');
const User=require('./models/User'), Report=require('./models/Report');
const bcrypt=require('bcryptjs');
const auth=require('./routes/auth'), reports=require('./routes/reports');
const data=[];
User.findOne=async()=>admin;
User.findById=async id=>String(id)===String(admin._id)?admin:null;
Report.prototype.save=async function(){await this.validate();if(!data.includes(this))data.unshift(this);return this};
Report.findById=async id=>data.find(r=>String(r._id)===String(id));
Report.find=()=>({sort:()=>({limit:n=>data.slice(0,n)})});
let admin;
function call(router,method,url,body={},token="",params={}){
  return new Promise((resolve,reject)=>{
    const route=router.stack.find(r=>r.route?.path===url&&r.route.methods[method]).route;
    const req={body,headers:{authorization:token?'Bearer '+token:''},params,query:{},app,method:method.toUpperCase(),is:()=>false};
    const res={code:200,status(n){this.code=n;return this},sendStatus(n){resolve([n])},json(v){resolve([this.code,v])}};
    let pos=0;
    function next(error){
      if(error)return reject(error);
      try{Promise.resolve(route.stack[pos++].handle(req,res,next)).catch(reject)}catch(e){reject(e)}
    }
    next()
  })
}
async function run(){
  const password=require('node:crypto').randomBytes(14).toString('hex');
  admin=new User({email:'reviewer@example.org',password:await bcrypt.hash(password,10),role:'admin'});
  const [code,session]=await call(auth,'post','/login',{email:admin.email,password});
  assert.equal(code,200);
  const token=session.token;
  assert.equal((await call(reports,'get','/'))[0],401);
  const sample=[['traffic',16.51,80.64,'resolved'],['waste',16.498,80.647,'open'],['streetlight',16.506,80.638,'in_progress'],['pothole',16.519,80.655,'open']];
  for(const [category,lat,lng,status] of sample){
    const [created,entry]=await call(reports,'post','/',{title:category,category,description:'Demo report',reporterName:'Example',reporterEmail:'resident@example.org',lat,lng});
    assert.equal(created,201);
    assert.deepEqual(Array.from(entry.location.coordinates),[lng,lat]);
    if(status!=='open'){
      const [updated,row]=await call(reports,'put','/:id/status',{status},token,{id:entry.id});
      assert.equal(updated,200);assert.equal(row.status,status);
    }
  }
  const [ok,rows]=await call(reports,'get','/',{},token);
  assert.equal(ok,200);assert.equal(rows.length,4);
  assert.equal((await call(reports,'put','/:id/status',{status:'unknown'},token,{id:rows[0].id}))[0],400);
  const {summary}=await import('../frontend/src/lib/summary.mjs');
  const svg=summary(rows,true);
  assert(!svg.includes('@'));assert(svg.includes('Streetlight'));
  fs.mkdirSync(path.join(__dirname,'../docs'),{recursive:true});
  fs.writeFileSync(path.join(__dirname,'../docs/demo.svg'),svg);
  console.log('PASS: login, access control, four submissions, coordinates, status updates, list and SVG output');
}
run().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>io.close());
