import assert from 'node:assert/strict';
process.loadEnvFile('.env.local');
const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
async function read(path, keyName) {
 const response = await fetch(new URL(`/rest/v1/${path}`,base), {headers:{apikey:process.env[keyName]},signal:AbortSignal.timeout(20000)});
 return {status:response.status,body:await response.json()};
}
const anon='NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY', admin='SUPABASE_SECRET_KEY';
const retail=await read('products?select=id,slug,name,retail,description,brewing',anon);
assert.equal(retail.status,200);assert.equal(retail.body.length,61);assert.ok(retail.body.every(p=>p.retail));
const all=await read('products?select=id,slug,retail',admin);assert.equal(all.body.length,76);
const wholesale=await read('products?retail=eq.false&select=id',anon);assert.deepEqual(wholesale.body,[]);
const metadata=await read('product_import_metadata?select=product_id',anon);assert.ok([401,403].includes(metadata.status));
const audit=await read('product_import_metadata?select=product_id,sources,review_flags',admin);assert.equal(audit.body.length,76);
console.log(JSON.stringify({total:all.body.length,retail:retail.body.length,wholesale:all.body.length-retail.body.length,privateMetadataRows:audit.body.length,publicMetadataStatus:metadata.status,externalSources:audit.body.filter(p=>p.sources.length).length,missingBrewing:retail.body.filter(p=>!p.brewing).length}));
