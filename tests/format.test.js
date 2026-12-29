import test from 'node:test'
import assert from 'node:assert/strict'
import {money,number,asArray,flag,toIstInput,fromIstInput,keyName,examName} from '../src/lib/format.js'
test('payment amounts convert from paise to INR',()=>assert.equal(money(29900),'₹299'))
test('IST form dates round-trip with explicit timezone',()=>{assert.equal(toIstInput('2027-01-11T03:30:00.000Z'),'2027-01-11T09:00');assert.equal(fromIstInput('2027-01-11T09:00'),'2027-01-11T03:30:00.000Z')})
test('permission and data fallback formatting',()=>{assert.deepEqual(asArray('["dashboard","students"]'),['dashboard','students']);assert.equal(flag(0),false);assert.equal(flag(1),true);assert.equal(keyName([],8,'Class'),'Class #8');assert.equal(examName([],1),'Exam #1');assert.equal(number(0),'0')})
