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
  // SEARCH ENDPOINTS
  app.get('/api/organizations/search', async (c) => {
    const rawQ = c.req.query('q') || '';
    const q = rawQ.trim().toLowerCase();
    if (q === '') return ok(c, []);
    await OrganizationEntity.ensureSeed(c.env);
    const all = await OrganizationEntity.list(c.env, null, 100);
    const results = all.items.filter(item => item.name.toLowerCase().includes(q)).slice(0, 10);
    return ok(c, results);
  });
  app.get('/api/contacts/search', async (c) => {
    const rawQ = c.req.query('q') || '';
    const q = rawQ.trim().toLowerCase();
    if (q === '') return ok(c, []);
    await ContactEntity.ensureSeed(c.env);
    const all = await ContactEntity.list(c.env, null, 100);
    const results = all.items.filter(item => item.name.toLowerCase().includes(q)).slice(0, 10);
    return ok(c, results);
  });
  // BULK OPERATIONS
  app.post('/api/contacts/bulk', async (c) => {
    const { contacts } = await c.req.json();
    if (!Array.isArray(contacts)) return bad(c, 'Expected array of contacts');
    const results = [];
    for (const data of contacts) {
      if (!data.name || !data.email) continue;
      const contact = await ContactEntity.create(c.env, {
        ...data,
        id: crypto.randomUUID(),
        createdAt: Date.now()
      });
      results.push(contact);
    }
    return ok(c, { count: results.length });
  });
  app.post('/api/organizations/bulk', async (c) => {
    const { organizations } = await c.req.json();
    if (!Array.isArray(organizations)) return bad(c, 'Expected array of organizations');
    const results = [];
    for (const data of organizations) {
      if (!data.name) continue;
      const org = await OrganizationEntity.create(c.env, {
        ...data,
        id: crypto.randomUUID(),
        createdAt: Date.now()
      });
      results.push(org);
    }
    return ok(c, { count: results.length });
  });
  // AI CHAT
  app.post('/api/ai/chat', async (c) => {
    const { message, context } = await c.req.json();
    const dealCount = context?.deals?.length || 0;
    const totalValue = context?.deals?.reduce((sum: number, d: any) => sum + (d.value || 0), 0) || 0;
    const responses = [
      `Analyzing your pipeline of ${dealCount} deals (Total: ${totalValue.toLocaleString()}). I suggest focusing on the proposal stages where momentum usually slows.`,
      `You have several deals over $10k in negotiation. Ensure you follow up with the primary stakeholders at these accounts today.`,
      `Based on your activity history, Tuesday mornings are your most productive time for discovery calls. Consider shifting your outbound efforts to that window.`,
      `I've identified 3 deals that haven't had activity in 7 days. These are currently at risk. Shall I draft a follow-up email for you?`
    ];
    const randomResponse = responses[Math.floor(Math.random() * responses.length)];
    return ok(c, { message: randomResponse });
  });
  // ACTIVITIES CRUD
  app.get('/api/activities', async (c) => {
    await ActivityEntity.ensureSeed(c.env);
    return ok(c, await ActivityEntity.list(c.env, c.req.query('cursor') || null, 100));
  });
  app.post('/api/activities', async (c) => {
    const data = await c.req.json();
    if (!data.title || !data.type || !data.dueDate) return bad(c, 'Title, type, dueDate required');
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
    return ok(c, await WorkflowEntity.list(c.env, c.req.query('cursor') || null, 100));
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
    return ok(c, await IntegrationEntity.list(c.env, c.req.query('cursor') || null, 100));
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
    if (!data.name?.trim() || !data.email) return bad(c, 'Name and email required');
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
    await EmailEntity.ensureSeed(c.env);
    const page = await EmailEntity.list(c.env, c.req.query('cursor'), 100);
    return ok(c, page);
  });
  // SETTINGS
  app.get('/api/settings', async (c) => {
    const settings = new SettingsEntity(c.env, "global");
    return ok(c, await settings.getState() || {});
  });
  // AI INSIGHTS
  app.post('/api/ai/insights', async (c) => {
    const deals = await DealEntity.list(c.env, null, 100);
    const total = deals.items?.reduce((s,d) => s + (d.value || 0), 0) || 0;
    const aiResponse = `Based on your current pipeline with a total value of ${total.toLocaleString()}:
1. **High Value Focus**: Your enterprise deals are concentrated in "Proposal Sent".
2. **Recommendation**: Automate follow-ups for deals stagnant for >3 days in "Lead In".
3. **Forecast**: You are on track to exceed Q4 targets by 12% if win rate remains at 40%.`;
    return ok(c, { insights: aiResponse });
  });
}