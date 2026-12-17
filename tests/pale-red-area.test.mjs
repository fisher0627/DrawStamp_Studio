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
  assert.equal(result[18*width+12],1)
  assert.equal(result[14*width+12],0)
  assert.equal(result[18*width+33],0)
  assert.equal(result[18*width+21],0)
  assert.equal(result[21*width+8],0)
  assert.equal(result[18*width+10],0)
  assert.equal(base.reduce((n,x)=>n+x,0),1)
})
