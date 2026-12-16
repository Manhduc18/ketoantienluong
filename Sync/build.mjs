import {mkdir,copyFile,readFile,writeFile,readdir} from "node:fs/promises";
const assets={};
for(const f of await readdir("web"))if(/\.(js|html|css)$/.test(f))assets[f]=await readFile("web/"+f,"utf8");
for(const d of ["server",".openai","drizzle"])await mkdir("dist/"+d,{recursive:true});
await copyFile(".openai/hosting.json","dist/.openai/hosting.json");
await copyFile("drizzle/0000_rooms.sql","dist/drizzle/0000_rooms.sql");
await writeFile("dist/server/index.js",assets["pay.js"]+"\nconst assets="+JSON.stringify(assets)+";\n"+await readFile("service.mjs","utf8"));
