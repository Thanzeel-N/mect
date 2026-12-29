const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
async function main() {
 const source=fs.readFileSync(path.join(root,'dist/app.js'),'utf8');
 const data=vm.runInNewContext(source.slice(source.indexOf('const photo ='),source.indexOf('const departments ='))+';seed.map(c=>({...c,image:c.image||pictures[c.department]}))');
 const departments=[{id:'Technical',name:'Technology & Trades',description:'Build skills that power the everyday.'},{id:'Computing',name:'Computer & Digital',description:'Discover possibilities in a digital world.'},{id:'Creative',name:'Design & Creative',description:'Give your imagination a new language.'},{id:'Business',name:'Business & Office',description:'Turn practical thinking into progress.'},{id:'Education',name:'Teacher Education',description:'Inspire the next generation of learners.'}];
 fs.mkdirSync(path.join(root,'lib'),{recursive:true});
 fs.writeFileSync(path.join(root,'lib/courses.js'),'export const courses = '+JSON.stringify(data.map(c=>({...c,image:'/images/'+c.id+'.jpg'})),null,2)+';\nexport const departments = '+JSON.stringify(departments,null,2)+';\n');
 const images=[...data.map(c=>({file:c.id,url:c.image})),{file:'campus',url:'https://images.unsplash.com/photo-1498243691581-b145c3f54a5a?auto=format&fit=crop&w=2000&q=85'},{file:'students',url:'https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1200&q=85'},{file:'preschool',url:'https://images.unsplash.com/photo-1587654780291-39c9404d746b?auto=format&fit=crop&w=1000&q=85'}];
 fs.writeFileSync(path.join(root,'lib/image-sources.json'),JSON.stringify(images,null,2));
 fs.mkdirSync(path.join(root,'public/images'),{recursive:true});
 for(const image of images){const target=path.join(root,'public/images',image.file+'.jpg');if(fs.existsSync(target))continue;const response=await fetch(image.url);if(!response.ok)throw new Error(image.file+': '+response.status);fs.writeFileSync(target,Buffer.from(await response.arrayBuffer()));console.log('Saved '+image.file);}
}
main().catch(e=>{console.error(e);process.exitCode=1});
