import { Hono } from "hono";
import type { Env } from './core-utils';
import { DealEntity, ContactEntity, OrganizationEntity, ActivityEntity } from "./entities";
import { ok, bad, notFound } from './core-utils';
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
      currency: data.currency || 'USD',
      status: 'open',
      createdAt: Date.now(),
      updatedAt: Date.now()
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
  // ACTIVITIES
  app.get('/api/activities', async (c) => {
    const page = await ActivityEntity.list(c.env, c.req.query('cursor'), 100);
    return ok(c, page);
  });
  app.post('/api/activities', async (c) => {
    const data = await c.req.json();
    if (!data.title) return bad(c, 'Title required');
    const activity = await ActivityEntity.create(c.env, {
      ...data,
      id: crypto.randomUUID(),
      completed: false,
      createdAt: Date.now()
    });
    return ok(c, activity);
  });
  app.patch('/api/activities/:id', async (c) => {
    const id = c.req.param('id');
    const data = await c.req.json();
    const entity = new ActivityEntity(c.env, id);
    if (!await entity.exists()) return notFound(c);
    const updated = await entity.mutate(s => ({ ...s, ...data }));
    return ok(c, updated);
  });
  app.delete('/api/activities/:id', async (c) => {
    return ok(c, { deleted: await ActivityEntity.delete(c.env, c.req.param('id')) });
  });
  // CONTACTS
  app.get('/api/contacts', async (c) => {
    await ContactEntity.ensureSeed(c.env);
    return ok(c, await ContactEntity.list(c.env, c.req.query('cursor')));
  });
  // ORGANIZATIONS
  app.get('/api/organizations', async (c) => {
    await OrganizationEntity.ensureSeed(c.env);
    return ok(c, await OrganizationEntity.list(c.env, c.req.query('cursor')));
  });
}