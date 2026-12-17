// Package the production page for sharing offline.
const fs = require('node:fs');
const path = require('node:path');
const read = file => fs.readFileSync(path.resolve('build',file),'utf8');
let js;
let html = read('index.html')
  .replace(/<script [^>]*src="([^"]+)"><\/script>/, (_,file)=>{
    js = read(file).replace(/<\/script/gi,'<\\/script');
    return '';
  })
  .replace(/<link href="([^"]+\.css)" rel="stylesheet">/,(_,file)=>{
    const css=read(file).replace(/url\(([^)]+\.woff2?)\)/g,(_,url)=>{
      const data=fs.readFileSync(path.resolve('build',path.dirname(file),url));
      return 'url(data:font/'+path.extname(url).slice(1)+';base64,'+data.toString('base64')+')';
    });
    return '<style>'+css+'</style>';
  });
if (!js || !html.includes('data:font/')) throw Error('Run a relative production build first');
const page = html.replace('</body>',()=>'<script>'+js+'\n</script></body>');
fs.writeFileSync('index.html', page);
fs.writeFileSync('../For Sophal.html', page);
