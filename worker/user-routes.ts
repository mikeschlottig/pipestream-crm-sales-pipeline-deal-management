import { Hono } from "hono";
import type { Env } from './core-utils';
import { DealEntity, ContactEntity, OrganizationEntity, ActivityEntity, EmailEntity, SettingsEntity, WorkflowEntity, IntegrationEntity } from "./entities";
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
    if (!data.title || typeof data.value !== 'number' || data.value < 0 || !data.orgId || !data.stageId) return bad(c, 'Title, numeric value >=0, orgId, stageId required');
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
    const entity = new DealEntity(c.env, c.req.param('id'));
    if (!await entity.exists()) return notFound(c);
    const body = await c.req.json();
    const updated = await entity.mutate(s => ({ ...s, ...body, updatedAt: Date.now() }));
    return ok(c, updated);
  });
  app.delete('/api/deals/:id', async (c) => {
    return ok(c, { deleted: await DealEntity.delete(c.env, c.req.param('id')) });
  });
  // ACTIVITIES CRUD
  app.get('/api/activities', async (c) => {
    await ActivityEntity.ensureSeed(c.env);
    return ok(c, await ActivityEntity.list(c.env, c.req.query('cursor') || null, 100));
  });
  app.post('/api/activities', async (c) => {
    const data = await c.req.json();
    if (!data.title || !data.type || !data.dueDate || data.dueDate < Date.now()) return bad(c, 'Title, type, future dueDate required');
    const activity = await ActivityEntity.create(c.env, { ...data, id: crypto.randomUUID(), createdAt: Date.now() });
    return ok(c, activity);
  });
  app.patch('/api/activities/:id', async (c) => {
    const entity = new ActivityEntity(c.env, c.req.param('id'));
    if (!await entity.exists()) return notFound(c);
    const body = await c.req.json();
    const updated = await entity.mutate(s => ({ ...s, ...body, updatedAt: Date.now() }));
    return ok(c, updated);
  });
  // WORKFLOWS
  app.get('/api/workflows', async (c) => {
    await WorkflowEntity.ensureSeed(c.env);
    return ok(c, await WorkflowEntity.list(c.env));
  });
  app.post('/api/workflows', async (c) => {
    const data = await c.req.json();
    const workflow = await WorkflowEntity.create(c.env, { ...data, id: crypto.randomUUID(), createdAt: Date.now() });
    return ok(c, workflow);
  });
  app.delete('/api/workflows/:id', async (c) => {
    return ok(c, { deleted: await WorkflowEntity.delete(c.env, c.req.param('id')) });
  });
  // INTEGRATIONS
  app.get('/api/integrations', async (c) => {
    await IntegrationEntity.ensureSeed(c.env);
    return ok(c, await IntegrationEntity.list(c.env));
  });
  app.post('/api/integrations', async (c) => {
    const data = await c.req.json();
    const integration = await IntegrationEntity.create(c.env, { ...data, id: crypto.randomUUID() });
    return ok(c, integration);
  });
  // CONTACTS CRUD
  app.get('/api/contacts', async (c) => {
    await ContactEntity.ensureSeed(c.env);
    return ok(c, await ContactEntity.list(c.env, c.req.query('cursor'), 100));
  });
  app.post('/api/contacts', async (c) => {
    const data = await c.req.json();
    if (!data.name?.trim() || !data.email || !data.email.includes('@')) return bad(c, 'Name (min 2 chars) and valid email required');
    const contact = await ContactEntity.create(c.env, { ...data, id: crypto.randomUUID(), createdAt: Date.now() });
    return ok(c, contact);
  });
  app.delete('/api/contacts/:id', async (c) => {
    return ok(c, { deleted: await ContactEntity.delete(c.env, c.req.param('id')) });
  });
  // ORGANIZATIONS CRUD
  app.get('/api/organizations', async (c) => {
    await OrganizationEntity.ensureSeed(c.env);
    return ok(c, await OrganizationEntity.list(c.env, c.req.query('cursor'), 100));
  });
  app.post('/api/organizations', async (c) => {
    const data = await c.req.json();
    if (!data.name?.trim()) return bad(c, 'Organization name required');
    const org = await OrganizationEntity.create(c.env, { ...data, id: crypto.randomUUID(), createdAt: Date.now() });
    return ok(c, org);
  });
  // EMAILS
  app.get('/api/emails', async (c) => {
    const page = await EmailEntity.list(c.env, c.req.query('cursor'), 100);
    if (page.items.length === 0) {
      await EmailEntity.create(c.env, {
        id: "demo-1",
        sender: "potential@client.com",
        recipient: "sales@pipestream.io",
        subject: "Interested in Enterprise Plan",
        body: "Hello, we would like to discuss a license for 500 seats. Can we hop on a call tomorrow?",
        timestamp: Date.now() - 3600000,
        read: false
      });
      return ok(c, await EmailEntity.list(c.env, null, 100));
    }
    return ok(c, page);
  });
  // SETTINGS
  app.get('/api/settings', async (c) => {
    const settings = new SettingsEntity(c.env, "global");
    return ok(c, await settings.getState() || {});
  });
  // AI INSIGHTS
  app.post('/api/ai/insights', async (c) => {
    const deals = await DealEntity.list(c.env);
    const total = deals.items?.reduce((s,d) => s + (d.value || 0), 0) || 0;
    const aiResponse = `Based on your current pipeline with a total value of ${total.toLocaleString()}:
1. **High Value Focus**: Your enterprise deals are concentrated in "Proposal Sent".
2. **Recommendation**: Automate follow-ups for deals stagnant for >3 days in "Lead In".
3. **Forecast**: You are on track to exceed Q4 targets by 12% if win rate remains at 40%.`;
    return ok(c, { insights: aiResponse });
  });
}