import test from 'node:test';
import assert from 'node:assert/strict';
import {look, pageSpread} from './bench-look.mjs';
test('notebook uses two separate solid page meshes with a visible binding gap',()=>{
 const {width,depth,thickness,centreX,baseTop,centreY}=pageSpread;
 assert.ok(Math.abs(2*centreX-width-.018) < 1e-8);
 assert.ok(centreY-thickness/2>=baseTop-1e-7);
 assert.ok(depth<.63);
});
test('desk key is substantially dimmer and more amber than the previous revision',()=>{
 assert.ok(look.exposure<1.10);
 assert.ok(look.keyPower<=40);
 const g=(look.keyColour>>8)&255,b=look.keyColour&255;
 assert.ok(255-g>=65&&g-b>=55);
 assert.ok(look.closeFlashGain<=18);
});
