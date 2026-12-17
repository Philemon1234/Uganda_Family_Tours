import assert from 'node:assert/strict'
import { onRequestPost } from '../functions/api/website-analytics.js'
assert.equal(onRequestPost().status, 410)
console.log('Legacy event collector is disabled.')
