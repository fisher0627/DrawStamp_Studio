import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { test } from 'node:test'
import ts from 'typescript'

const source = await readFile(new URL('../src/utils/extractStampImage.ts', import.meta.url), 'utf8')
const { outputText } = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 }
})
const { recoverLocalPaleRed } = await import('data:text/javascript;base64,' + Buffer.from(outputText).toString('base64'))

test('local pale-red recovery adds only selected, coherent strokes and not uniform paper', () => {
  const width = 48, height = 40
  const pixels = new Uint8ClampedArray(width * height * 4)
  const base = new Uint8Array(width * height)
  const put = (x,y,c) => pixels.set([...c,255],(y*width+x)*4)
  for (let y=0;y<height;y++) for(let x=0;x<width;x++) put(x,y,[252,250,250])
  for (let y=10;y<25;y++) {
    put(12,y,[245,226,226])
    put(33,y,[245,226,226])
    for (let x=17;x<26;x++) put(x,y,[248,235,235])
  }
  base[14*width+12]=1
  put(8,21,[245,226,226])
  const result = recoverLocalPaleRed(pixels,base,width,height,{x:5,y:8,width:23,height:21})
  assert.ok(result[18*width+12]>100)
  assert.equal(result[14*width+12],0)
  assert.equal(result[18*width+33],0)
  assert.equal(result[18*width+21],0)
  assert.equal(result[21*width+8],0)
  assert.equal(result[18*width+10],0)
  assert.equal(base.reduce((n,x)=>n+x,0),1)
})

test('recovers connected faint strokes on tinted paper without capturing white gaps or scattered flecks', () => {
  const width = 64, height = 55
  const data = new Uint8ClampedArray(width * height * 4)
  const base = new Uint8Array(width * height)
  const put = (x,y,c) => data.set([...c,255],(y*width+x)*4)
  for(let y=0;y<height;y++) for(let x=0;x<width;x++){
    const tone=Math.floor(x / 12)
    put(x,y,[251-tone,241-tone,241-tone])
  }
  for(let y=10;y<39;y++){
    if(y<22 || y>25) put(18,y,y<16 || y>34 ? [249,226,226] : [250,235,235])
    put(38,y,y<18 ? [249,226,226] : [250,237,237])
    put(52,y,[249,226,226])
  }
  for(const [x,y] of [[12,12],[25,22],[26,30],[32,27],[43,42]]) put(x,y,[248,220,220])
  for(let y=16;y<30;y++) put(30,y,[215,215,215])
  const result = recoverLocalPaleRed(data,base,width,height,{x:7,y:6,width:41,height:42})
  assert.ok(result[14*width+18]>100)
  assert.ok(result[19*width+18]>50)
  assert.ok(result[30*width+38]>50)
  for(const [x,y] of [[18,23],[25,22],[26,30],[32,27],[43,42],[30,20],[52,20],[8,41]]) assert.equal(result[y*width+x],0)
  assert.equal(recoverLocalPaleRed(data,base,width,height,{x:-20,y:-20,width:2,height:2}).some(Boolean),false)
})
