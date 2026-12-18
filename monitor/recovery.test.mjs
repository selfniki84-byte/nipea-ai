import test from 'node:test';
import assert from 'node:assert/strict';
import { assess } from './recovery.mjs';
import { sources } from './sources.ts';

const iso = minutes => new Date(Date.UTC(2026,11,18,0,23) + minutes*60000).toISOString();
const records = Array.from({length:6},(_,i)=>({round:461-i,date:'2026-12-17',
  category:'Example',invitations:10,score:500,tie:'2026-10-01T00:00:00Z'}));

function fixture(times, end, mutate = () => {}) {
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
  return assess(history,iso(end),(id,n)=>files[id+n-2]);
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
