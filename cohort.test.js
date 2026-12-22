const test=require('node:test'),a=require('node:assert/strict'),sum=require('./cohort'),rows=require('./sample.json');
test('Mature windows, reverse order, exact boundary',()=>a.deepEqual(sum(rows),{A:{n7:2,activated:1,n30:1,paid:0},B:{n7:1,activated:1,n30:1,paid:1}}));
test('No duplicate assignment',()=>a.throws(()=>sum([...rows,rows[0]])));
test('Disconnected before receipt',()=>a.equal(sum([{...rows[2],events:[[10,'bank_disconnected'],...rows[2].events]}]).B.activated,0));
