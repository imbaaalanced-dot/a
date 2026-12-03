/* Screenshots are required evidence. Retry only a compositor timeout, never skip. */
'use strict';
const assert=require('node:assert/strict');
async function captureScreenshot(page,file,warn=console.warn){
 let retried=false,bytes;
 try{bytes=await page.screenshot({path:file,animations:'disabled',timeout:15000});}
 catch(error){
  if(error.name!=='TimeoutError')throw error;
  retried=true;warn('SCREENSHOT_RETRY '+file+' '+error.message.split('\n')[0]);
  bytes=await page.screenshot({path:file,animations:'disabled',timeout:30000});
 }
 assert.ok(Buffer.isBuffer(bytes)&&bytes.subarray(0,8).equals(Buffer.from('89504e470d0a1a0a','hex')),'Screenshot must return PNG bytes: '+file);
 return {file,retried};
}
module.exports={captureScreenshot};
