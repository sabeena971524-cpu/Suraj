import express from "express";
import fs from "node:fs";
import path from "node:path";
const app=express(), PORT=process.env.PORT||3000;
const API_URL=process.env.RESULTS_API_URL||"https://draw.ar-lottery01.com/WinGo/WinGo_1M/GetHistoryIssuePage.json";
const POLL_MS=Math.max(5000,Number(process.env.POLL_MS||3000));
const DATA_DIR=process.env.DATA_DIR||"./data", FILE=path.join(DATA_DIR,"records.json");
fs.mkdirSync(DATA_DIR,{recursive:true});
let records=[]; try{records=JSON.parse(fs.readFileSync(FILE,"utf8"))}catch{}
const BIG=[5,6,7,8,9], SMALL=[0,1,2,3,4];
const size=n=>Number(n)>=5?"BIG":"SMALL";
function save(){fs.writeFileSync(FILE,JSON.stringify(records,null,2))}
function makePrediction(history,issue){
 const trend=history.slice(0,3).map(x=>size(x.number));
 if(trend.length<3)return null;
 const prediction=trend.filter(x=>x==="BIG").length>=2?"BIG":"SMALL";
 const opposite=prediction==="BIG"?SMALL:BIG;
 const predNumber=opposite[Math.floor(Math.random()*5)];
 return {issue:String(issue),prediction,predNumber,trend,createdAt:new Date().toISOString(),result:null,actualSize:null,status:"PENDING"};
}
async function poll(){
 try{
  const r=await fetch(API_URL); if(!r.ok)throw Error("API HTTP "+r.status);
  const j=await r.json(), list=j?.data?.list;
  if(!Array.isArray(list)||!list.length)throw Error("Unexpected API response");
  // settle stored predictions when matching issue appears in results feed
  for(const item of list){
   const issue=String(item.issueNumber), n=Number(item.number);
   const row=records.find(x=>x.issue===issue&&x.result===null);
   if(row&&Number.isInteger(n)&&n>=0&&n<=9){
    row.result=n; row.actualSize=size(n);
    row.status=n===row.predNumber?"JACKPOT":row.actualSize===row.prediction?"WIN":"LOSS";
    row.settledAt=new Date().toISOString();
   }
  }
  const latest=list[0], next=(BigInt(latest.issueNumber)+1n).toString();
  if(!records.some(x=>x.issue===next)){
   const p=makePrediction(list,next); if(p)records.unshift(p);
  }
  records=records.slice(0,5000); save();
  console.log("API poll OK; records:",records.length);
 }catch(e){console.error("Polling error:",e.message)}
}
app.use(express.static("public"));
app.get("/api/current",(_q,res)=>res.json(records[0]||null));
app.get("/api/history",(q,res)=>res.json(records.slice(0,Math.min(500,Number(q.query.limit||100)))));
app.get("/api/stats",(_q,res)=>{const done=records.filter(x=>x.result!==null);res.json({total:records.length,settled:done.length,wins:done.filter(x=>x.status==="WIN").length,losses:done.filter(x=>x.status==="LOSS").length,jackpots:done.filter(x=>x.status==="JACKPOT").length})});
app.get("/api/status",(_q,res)=>res.json({ok:true,pollMs:POLL_MS,records:records.length}));
app.listen(PORT,()=>{console.log("Always-on predictor backend listening on "+PORT);poll();setInterval(poll,POLL_MS)});
