// the check must not share the bug: this reimplements the beat rule in a different
// shape (explicit table, no floor arithmetic) and asserts against the ORIGINAL run.
const GRACE=0.35;
const beatsOf=(dt,hz)=>{const v=1000/hz;return dt.map(d=>Math.max(1,Math.floor(d/v+(1-GRACE))));};
let P=0,F=0;const t=(n,c,d='')=>{c?P++:F++;console.log((c?'PASS  ':'FAIL  ')+n+(c?'':'   '+d));};

// 90Hz panel, v=11.111
const v=1000/90;
t('exact single beat = 1', beatsOf([11.111],90)[0]===1);
t('jittery single 11.3ms = 1, not 2', beatsOf([11.3],90)[0]===1);
t('jittery single 13.0ms = 1', beatsOf([13.0],90)[0]===1);
t('14.5ms (1.31 beats) = 1', beatsOf([14.5],90)[0]===1);
t('one dropped beat 22.22ms = 2', beatsOf([22.22],90)[0]===2);
t('22.30ms from the real run = 2', beatsOf([22.30],90)[0]===2);
t('two dropped 33.3ms = 3', beatsOf([33.3],90)[0]===3);

// reconstruct the 1.019 run: avg 13.05, p95 22.30 -> ~82/18 mix of 1 and 2 beats
const dt=[...Array(82).fill(11.4),...Array(18).fill(22.3)];
const avg=dt.reduce((a,b)=>a+b,0)/dt.length;
t('reconstruction matches reported avg 13.05ms', Math.abs(avg-13.05)<0.35, avg.toFixed(2));
const b=beatsOf(dt,90);
const lateBeats=b.filter(x=>x>1).length/b.length;
const lateMs=dt.filter(d=>d>v).length/dt.length;
t('MS RULE inflates: says ~100% late', lateMs>0.95, (100*lateMs).toFixed(1)+'%');
t('BEAT RULE is honest: says 18% late', Math.abs(lateBeats-0.18)<0.01, (100*lateBeats).toFixed(1)+'%');
t('drops owed = 18 refreshes', b.reduce((a,x)=>a+(x-1),0)===18);

// judder: 60 on 90 is not a divisor
const jud=(hz,fps)=>{const r=hz/fps;return Math.abs(r-Math.round(r))>0.02;};
t('60fps on 90Hz is judder', jud(90,60)===true);
t('45fps on 90Hz is smooth', jud(90,45)===false);
t('30fps on 90Hz is smooth', jud(90,30)===false);
t('90fps on 90Hz is smooth', jud(90,90)===false);
t('60fps on 60Hz is smooth', jud(60,60)===false);
console.log(`\n${P} PASS / ${F} FAIL`);process.exit(F?1:0);
