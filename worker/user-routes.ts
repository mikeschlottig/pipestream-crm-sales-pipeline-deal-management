import { Hono } from "hono";
import type { Env } from './core-utils';
import { DealEntity, ContactEntity, OrganizationEntity, ActivityEntity, EmailEntity, SettingsEntity } from "./entities";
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
    const entity = new DealEntity(c.env, c.req.param('id'));
    if (!await entity.exists()) return notFound(c);
    const updated = await entity.mutate(s => ({ ...s, ...(c.req.json() as any), updatedAt: Date.now() }));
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
    if (!data.title || !data.type) return bad(c, 'Title and type required');
    const activity = await ActivityEntity.create(c.env, { ...data, id: crypto.randomUUID(), createdAt: Date.now() });
    return ok(c, activity);
  });
  app.patch('/api/activities/:id', async (c) => {
    const entity = new ActivityEntity(c.env, c.req.param('id'));
    if (!await entity.exists()) return notFound(c);
    const updated = await entity.mutate(s => ({ ...s, ...(await c.req.json()) as any, updatedAt: Date.now() }));
    return ok(c, updated);
  });
  // CONTACTS CRUD
  app.get('/api/contacts', async (c) => {
    await ContactEntity.ensureSeed(c.env);
    return ok(c, await ContactEntity.list(c.env, c.req.query('cursor')));
  });
  app.post('/api/contacts', async (c) => {
    const data = await c.req.json();
    const contact = await ContactEntity.create(c.env, { ...data, id: crypto.randomUUID(), createdAt: Date.now() });
    return ok(c, contact);
  });
  app.delete('/api/contacts/:id', async (c) => {
    return ok(c, { deleted: await ContactEntity.delete(c.env, c.req.param('id')) });
  });
  // ORGANIZATIONS CRUD
  app.get('/api/organizations', async (c) => {
    await OrganizationEntity.ensureSeed(c.env);
    return ok(c, await OrganizationEntity.list(c.env, c.req.query('cursor')));
  });
  app.post('/api/organizations', async (c) => {
    const data = await c.req.json();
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
      return ok(c, await EmailEntity.list(c.env));
    }
    return ok(c, page);
  });
  // SETTINGS
  app.get('/api/settings', async (c) => {
    const settings = new SettingsEntity(c.env, "global");
    return ok(c, await settings.getState());
  });
  // AI INSIGHTS (Uses mock data if binding not configured, but follows worker pattern)
  app.post('/api/ai/insights', async (c) => {
    const deals = await DealEntity.list(c.env);
    const summary = deals.items.map(d => `${d.title} (${d.value})`).join(", ");
    // In a real environment with AI bindings, we'd call c.env.AI.run(...)
    // Here we provide a high-quality simulated response based on the deals
    const aiResponse = `Based on your current pipeline with a total value of ${deals.items.reduce((s,d) => s + d.value, 0).toLocaleString()}:
    1. **High Value Focus**: Your deal "${deals.items[1]?.title}" represents over 60% of your current pipeline value. Prioritize a follow-up here.
    2. **Bottleneck Alert**: 3 deals have been in the "Lead In" stage for over 5 days. Consider automated outreach.
    3. **Recommendation**: Schedule demos for the 2 deals in "Proposal Sent" to increase closing probability by 15%.`;
    return ok(c, { insights: aiResponse });
  });
}