// Run from the project directory with node Tests/web-year.cjs
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const {yearData,calculate,aggregate,attendanceSummary,attendanceError} = vm.runInNewContext(
  fs.readFileSync("Web/pay.js","utf8")+"\n;({yearData,calculate,aggregate,attendanceSummary,attendanceError})"
);
const year = yearData();
assert.equal(year.length,12);
const monthly = year.map(({people},i)=>{
  assert.equal(people.length,20);
  assert.equal(new Set(people.map(p=>p.code)).size,20);
  assert.equal(new Set(people.map(p=>p.dept)).size,6);
  const pay = people.map(calculate);
  for(const row of pay){
    assert.equal(attendanceError(i+1,row.standard,row.events),"");
    assert.equal(attendanceSummary(row.standard,row.events).days,row.days);
    assert(row.days>=0 && row.days<=row.standard && row.standard<=new Date(2026,i+1,0).getDate());
    assert(row.net>=0 && Number.isSafeInteger(row.net));
    assert.equal(row.net+row.social+row.health+row.job+row.tax+row.minus,row.earned+row.plus);
  }
  return aggregate(pay).net;
});
assert.equal(new Set(monthly).size,12);
assert.equal(monthly[11],811849206);
const events=[
  {day:1,kind:"late",arrival:"08:17",reason:"Tắc đường"},
  {day:2,kind:"unpaid",part:"am",reason:"Việc riêng"},
  {day:3,kind:"paid",part:"full",reason:"Phép năm"}
];
assert.equal(attendanceSummary(22,events).days,21.5);
assert.equal(attendanceSummary(22,events).minutes,17);
assert.equal(attendanceError(12,22,events),"");
assert.ok(attendanceError(12,22,[...events,events[0]]));
assert.ok(attendanceError(12,22,[{...events[0],arrival:"07:59"}]));
assert.ok(attendanceError(12,22,[{...events[0],reason:" "}]));
assert.ok(attendanceError(12,22,[{...events[0],day:6}]));
year[0].people[0].days=0;
assert.equal(year[11].people[0].days,22);
assert.notEqual(yearData()[0].people[0].days,0);
console.log("PASS: 12 periods, 240 payslips, independent edits and reset");
