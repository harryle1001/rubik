const fs = require('fs'), vm = require('vm'), assert = require('assert');
const src = fs.readFileSync('js/ext/v26-performance.js', 'utf8');
const code = src.slice(src.indexOf('function v26LandmarkName('), src.indexOf('function v26AreaName('));
const ctx = {V46:{on:true}, PLAYER:{x:10,y:20,_z:'zone'}, v46ToNew:(x,y,z)=>{assert.equal(z,'zone');return [x+1000,y+2000]}, v52wAreaAt:(x,y)=> x===1010 && y===2020 ? {name:'TTTM Cầu Vồng'} : null};
vm.createContext(ctx); vm.runInContext(code, ctx);
assert.equal(ctx.v26LandmarkName(10,20),'TTTM Cầu Vồng');
console.log('PASS: chuyển tọa độ cũ sang tọa độ vùng thực trước khi dò TTTM');
