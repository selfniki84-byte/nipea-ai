import test from 'node:test';
import assert from 'node:assert/strict';
import { assess } from './recovery.mjs';
import { sources } from './sources.ts';

const iso = minutes => new Date(Date.UTC(2026,11,18,0,23) + minutes*60000).toISOString();
const records = Array.from({length:6},(_,i)=>({round:461-i,date:'2026-12-17',
  category:'Example',invitations:10,score:500,tie:'2026-10-01T00:00:00Z'}));

function fixture(times, end, mutate = () => {}, cutoff = end) {
  const runs = [], files = [];
  let scheduled, success, failures;
  for (const [i,item] of times.entries()) {
    const [time,kind] = Array.isArray(item) ? item : [item];
    const manual = kind === 'manual';
    const retry = kind === 'retry';
    const checked = iso(time);
    const missed = scheduled ? Math.max(0,Math.floor((Date.parse(checked)-Date.parse(scheduled))/3600000-.5)) : 0;
    const delayedBeforeCheck = missed + (failures ?? 0) >= 2;
    if (!manual) {
      scheduled = checked;
      failures = kind === 'fail' ? (failures ?? 0)+missed+1 : 0;
    }
    if (kind !== 'fail') success = checked;
    const outcome = kind === 'fail' ? 'source unavailable' : kind === 'edit' ? 'editorial review required' : 'unchanged';
    runs.push({id:retry ? i : i+1,run_attempt:retry ? 2 : 1,event:manual?'workflow_dispatch':'schedule',
      created_at:retry ? runs[i-1].created_at : checked,run_started_at:checked,
      conclusion:delayedBeforeCheck || outcome !== 'unchanged'?'failure':'success'});
    files.push({state:{checked,success,scheduled,failures,records,sha256:'a'.repeat(64)},
      report:{sources,checked,success,missed,outcome,...(kind==='fail'?{reason:'timeout'}:
        {changes:kind==='edit'?[{kind:'new record',after:records[0]}]:[],observed:[],delayedBeforeCheck})}});
  }
  const history={from:'2026-12-18T00:00:00Z',through:iso(end),total:new Set(runs.map(r=>r.id)).size,runs};
  mutate(history,files);
  return assess(history,iso(cutoff),(id,n)=>files[id+n-2]);
}

for (const [name,times,end,streak] of [
  ['red recovery',[0,390],390,0],['one',[0,390,450],450,1],
  ['two with manual and review',[0,390,[410,'manual'],450,[510,'edit']],510,2],
  ['below tolerance',[0,60,149.999],150,2],['at tolerance',[0,60,150],150,0],
  ['delay threshold',[0,150],150,0],['retry',[0,60,[120,'retry']],120,1],
  ['retry cannot mask silence',[0,60,120,[180,'retry']],210,0],
  ['trailing',[0,60,120],210,0],['failure',[0,60,120,[180,'fail']],180,0],
]) test(name,()=>{
  const result=fixture(times,end);
  assert.equal(result.technical,streak>=2?'met':'unmet',result.reason);
  assert.equal(result.streak,streak);
  if(name==='delay threshold') assert.equal(result.attempts.at(-1).delayed,true);
});

for (const [name,mutate] of Object.entries({
  partial:h=>h.total++, duplicate:h=>h.runs.push(h.runs[0]),
  missing:(_,f)=>f.pop(), mismatch:(_,f)=>f[1].state.success=iso(0),
  corrupt:(_,f)=>f[1].state.records=[], counter:(_,f)=>f[1].report.missed++,
  manual:(_,f)=>f[1].state.scheduled=iso(30),
  retry:h=>h.runs[2].run_attempt++,
})) test(name+' evidence',()=>assert.equal(fixture([0,[30,'manual'],60,120],120,mutate).technical,'insufficient'));

const extra = {...records[0], round:462};
const missing = {kind:'missing record', before:extra};
const added = {kind:'new record', after:extra};
const correction = {kind:'corrected record', before:records[0], after:{...records[0],score:501}};

function expectRecovery(result, technical, streak) {
  assert.equal(result.technical, technical, result.reason);
  assert.equal(result.streak, streak);
}

test('previously observed round disappears',()=>{
  expectRecovery(fixture([0,[60,'edit'],120],120,(_,f)=>{
    f[0].state.records=[extra,...records];
    Object.assign(f[1].report,{changes:[],observed:[missing]});
  }),'insufficient',0);
});

for (const [name,diff] of Object.entries({
  'missing published round':missing, 'null difference':null,
  'unknown kind':{kind:'updated',after:records[0]},
  'wrong identity':{...correction,after:records[1]},
  'no correction':{...correction,after:records[0]},
  'invalid prior score':{...correction,before:{...records[0],score:[499]},after:records[0]},
  'wrong current value':correction,
  'extra before':{kind:'new record',before:records[0],after:records[0]},
})) test(name,()=>expectRecovery(fixture([0,60,[120,'edit']],120,(_,f)=>{
  f[2].report.changes=[diff];
}),'insufficient',0));

test('array digest',()=>expectRecovery(fixture([0,60,120],120,(_,f)=>{
  f[1].state.sha256=['a'.repeat(64)];
}),'insufficient',0));

for (const diff of [added,correction]) test(diff.kind,()=>{
  expectRecovery(fixture([0,60,[120,'edit']],120,(_,f)=>{
    f[2].state.records=diff===added?[extra,...records]:[diff.after,...records.slice(1)];
    Object.assign(f[2].report,{changes:[diff],observed:[diff]});
  }),'met',2);
});

for (const cutoff of [125,190]) test('retry replay at '+cutoff,()=>{
  const result=fixture([0,60,120,[180,'retry']],190,undefined,cutoff);
  expectRecovery(result,'met',2);
  assert.equal(result.attempts.length,cutoff===125?3:4);
});

test('unknown retry start remains ambiguous',()=>expectRecovery(
  fixture([0,60,120,[180,'retry']],190,h=>h.runs[3].run_started_at=null,125),'insufficient',0));

test('failed validation preserves prior snapshot and breaks recovery',()=>{
  const replay=cutoff=>fixture([0,60,120,[180,'fail']],190,(_,f)=>{
    Object.assign(f[3].report,{outcome:'validation failure',reason:'Incomplete or stale feed',
      changes:[],observed:[{kind:'missing record',before:records[0]}],absentDates:[]});
  },cutoff);
  expectRecovery(replay(125),'met',2);
  expectRecovery(replay(190),'unmet',0);
});

test('two timely checks after delayed retrieval',()=>expectRecovery(
  fixture([0,[60,'fail'],240,300,360],360),'met',2));

test('future retry cannot conceal missing original attempt',()=>expectRecovery(
  fixture([0,60,120,[180,'retry']],190,h=>h.runs.splice(2,1),125),'insufficient',0));

test('incomplete retry matters only once started',()=>{
  const replay=cutoff=>fixture([0,60,120,[180,'retry']],190,h=>h.runs[3].conclusion=null,cutoff);
  expectRecovery(replay(125),'met',2);
  expectRecovery(replay(190),'insufficient',0);
});

test('original editorial observation must match historical Git comparison',()=>{
  expectRecovery(fixture([[0,'edit'],60,120],120),'insufficient',0);
  expectRecovery(fixture([[0,'edit'],60,120],120,(_,f)=>{
    f[0].report.observed=f[0].report.changes;
  }),'met',2);
});
