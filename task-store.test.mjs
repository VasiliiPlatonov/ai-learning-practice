import { test } from 'node:test';
import assert from 'node:assert/strict';
import {createTaskStore, fetchTasks} from './task-store.mjs';
test('add, toggle, edit, remove, no repeated ids', () => {
  const s=createTaskStore();
  assert.equal(s.add(' '),false);
  s.add('one');s.add('two');s.toggle(1);
  assert.deepEqual(s.tasks.map(t=>t.completed),[true,false]);
  s.startEditing(2);s.cancel();assert.equal(s.tasks[1].title,'two');
  s.startEditing(2);assert.equal(s.save(' '),false);s.save('updated');
  s.remove(2);s.add('three');assert.deepEqual(s.tasks.map(t=>t.id),[1,3]);
  s.startEditing(1);s.remove(1);assert.equal(s.editing,null);
});
test('fetch errors and success', async()=>{
  await assert.rejects(fetchTasks(async()=>({ok:false,status:500})),/HTTP/);
  await assert.rejects(fetchTasks(async()=>({ok:true,json:async()=>({})})),TypeError);
  const s=await fetchTasks(async()=>({ok:true,json:async()=>[{id:9,title:'x',completed:false}]}));
  s.add('y');assert.equal(s.tasks[1].id,10);
});
