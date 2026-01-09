import { Hono } from "hono";
import type { Env } from './core-utils';
import { DealEntity, ContactEntity, OrganizationEntity } from "./entities";
import { ok, bad, notFound, isStr } from './core-utils';
export function userRoutes(app: Hono<{ Bindings: Env }>) {
  // DEALS
  app.get('/api/deals', async (c) => {
    await DealEntity.ensureSeed(c.env);
    const page = await DealEntity.list(c.env, c.req.query('cursor'), 100);
    return ok(c, page);
  });
  app.post('/api/deals', async (c) => {
    const data = await c.req.json();
    if (!data.title) return bad(c, 'Title required');
    const deal = await DealEntity.create(c.env, { 
      ...data, 
      id: crypto.randomUUID(), 
      createdAt: Date.now(), 
      updatedAt: Date.now(),
      status: 'open'
    });
    return ok(c, deal);
  });
  app.patch('/api/deals/:id', async (c) => {
    const id = c.req.param('id');
    const data = await c.req.json();
    const entity = new DealEntity(c.env, id);
    if (!await entity.exists()) return notFound(c);
    const updated = await entity.mutate(s => ({ ...s, ...data, updatedAt: Date.now() }));
    return ok(c, updated);
  });
  app.delete('/api/deals/:id', async (c) => {
    return ok(c, { deleted: await DealEntity.delete(c.env, c.req.param('id')) });
  });
  // CONTACTS
  app.get('/api/contacts', async (c) => {
    await ContactEntity.ensureSeed(c.env);
    return ok(c, await ContactEntity.list(c.env, c.req.query('cursor')));
  });
  app.post('/api/contacts', async (c) => {
    const data = await c.req.json();
    if (!data.name || !data.email) return bad(c, 'Name and Email required');
    const contact = await ContactEntity.create(c.env, { ...data, id: crypto.randomUUID(), createdAt: Date.now() });
    return ok(c, contact);
  });
  // ORGANIZATIONS
  app.get('/api/organizations', async (c) => {
    await OrganizationEntity.ensureSeed(c.env);
    return ok(c, await OrganizationEntity.list(c.env, c.req.query('cursor')));
  });
  app.post('/api/organizations', async (c) => {
    const data = await c.req.json();
    if (!data.name) return bad(c, 'Name required');
    const org = await OrganizationEntity.create(c.env, { ...data, id: crypto.randomUUID(), createdAt: Date.now() });
    return ok(c, org);
  });
}