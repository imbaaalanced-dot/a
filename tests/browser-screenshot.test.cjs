'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {captureScreenshot}=require('../tools/browser-screenshot.cjs');
const png=Buffer.from('89504e470d0a1a0a00000000','hex');
const timeout=()=>Object.assign(new Error('compositor did not return pixels'),{name:'TimeoutError'});
test('a transient compositor timeout still requires a successful PNG capture',async()=>{
 let calls=0;const warnings=[];
 const result=await captureScreenshot({screenshot:async()=>{if(++calls===1)throw timeout();return png;}},'/tmp/test.png',m=>warnings.push(m));
 assert.equal(calls,2);assert.equal(result.retried,true);assert.equal(warnings.length,1);
});
test('persistent capture failure remains a failed check',async()=>{
 let calls=0;
 await assert.rejects(captureScreenshot({screenshot:async()=>{calls++;throw timeout();}},'/tmp/test.png',()=>{}),/compositor/);
 assert.equal(calls,2);
});
test('non-timeout failures and invalid captures are not swallowed',async()=>{
 let calls=0;
 await assert.rejects(captureScreenshot({screenshot:async()=>{calls++;throw Error('output permission denied');}},'/tmp/test.png'),/permission denied/);
 assert.equal(calls,1);
 await assert.rejects(captureScreenshot({screenshot:async()=>Buffer.alloc(0)},'/tmp/test.png'),/PNG/);
});
