// Run from the project directory with node Tests/web-year.cjs
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const {yearData,calculate,aggregate} = vm.runInNewContext(
  fs.readFileSync("Web/pay.js","utf8")+"\n;({yearData,calculate,aggregate})"
);
const year = yearData();
assert.equal(year.length,12);
const monthly = year.map(({people},i)=>{
  assert.equal(people.length,20);
  assert.equal(new Set(people.map(p=>p.code)).size,20);
  assert.equal(new Set(people.map(p=>p.dept)).size,6);
  const pay = people.map(calculate);
  for(const row of pay){
    assert(row.days>=0 && row.days<=row.standard && row.standard<=new Date(2026,i+1,0).getDate());
    assert(row.net>=0 && Number.isSafeInteger(row.net));
    assert.equal(row.net+row.social+row.health+row.job+row.tax+row.minus,row.earned+row.plus);
  }
  return aggregate(pay).net;
});
assert.equal(new Set(monthly).size,12);
assert.equal(monthly[11],811849206);
year[0].people[0].days=0;
assert.equal(year[11].people[0].days,22);
assert.notEqual(yearData()[0].people[0].days,0);
console.log("PASS: 12 periods, 240 payslips, independent edits and reset");
