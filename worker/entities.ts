import { IndexedEntity } from "./core-utils";
import type { Deal, Contact, Organization, Activity, Email, UserSettings, WorkflowRule, IntegrationLink } from "@shared/types";
export class EmailEntity extends IndexedEntity<Email> {
  static readonly entityName = "email";
  static readonly indexName = "emails";
  static readonly initialState: Email = { id: "", sender: "", recipient: "", subject: "", body: "", timestamp: Date.now(), read: false };
}
export class SettingsEntity extends IndexedEntity<UserSettings> {
  static readonly entityName = "settings";
  static readonly indexName = "user_settings";
  static readonly initialState: UserSettings = { id: "global", connectedEmails: ["sales@pipestream.io"] };
}
export class OrganizationEntity extends IndexedEntity<Organization> {
  static readonly entityName = "organization";
  static readonly indexName = "organizations";
  static readonly initialState: Organization = { id: "", name: "", createdAt: Date.now() };
  static seedData: readonly Organization[] = [
    { id: "org-1", name: "Acme Corp", industry: "Manufacturing", createdAt: Date.now() },
    { id: "org-2", name: "Globex Corporation", industry: "Software", createdAt: Date.now() }
  ];
}
export class ContactEntity extends IndexedEntity<Contact> {
  static readonly entityName = "contact";
  static readonly indexName = "contacts";
  static readonly initialState: Contact = { id: "", name: "", email: "", createdAt: Date.now() };
  static seedData: readonly Contact[] = [
    { id: "con-1", name: "John Doe", email: "john@acme.com", orgId: "org-1", createdAt: Date.now() },
    { id: "con-2", name: "Hank Scorpio", email: "hank@globex.com", orgId: "org-2", createdAt: Date.now() }
  ];
}
export class ActivityEntity extends IndexedEntity<Activity> {
  static readonly entityName = "activity";
  static readonly indexName = "activities";
  static readonly initialState: Activity = {
    id: "",
    dealId: "",
    title: "",
    type: "task",
    dueDate: Date.now(),
    completed: false,
    createdAt: Date.now()
  };
}
export class DealEntity extends IndexedEntity<Deal> {
  static readonly entityName = "deal";
  static readonly indexName = "deals";
  static readonly initialState: Deal = {
    id: "",
    title: "",
    value: 0,
    currency: "USD",
    stageId: "lead-in",
    status: "open",
    createdAt: Date.now(),
    updatedAt: Date.now()
  };
  static seedData: readonly Deal[] = [
    {
      id: "deal-1",
      title: "Enterprise CRM Expansion",
      value: 50000,
      currency: "USD",
      stageId: "lead-in",
      orgId: "org-1",
      contactId: "con-1",
      status: "open",
      createdAt: Date.now(),
      updatedAt: Date.now()
    },
    {
      id: "deal-2",
      title: "Global Licensing Deal",
      value: 125000,
      currency: "USD",
      stageId: "demo-scheduled",
      orgId: "org-2",
      contactId: "con-2",
      status: "open",
      createdAt: Date.now(),
      updatedAt: Date.now()
    }
  ];
}
export class WorkflowEntity extends IndexedEntity<WorkflowRule> {
  static readonly entityName = "workflow";
  static readonly indexName = "workflows";
  static readonly initialState: WorkflowRule = {
    id: "",
    name: "",
    trigger: "STAGE_CHANGE",
    actions: [],
    active: true,
    createdAt: Date.now()
  };
  static seedData: readonly WorkflowRule[] = [
    {
      id: "wf-1",
      name: "Slack Notify on Win",
      trigger: "STAGE_CHANGE",
      conditions: { status: "won" },
      actions: [{ type: "SLACK_NOTIFY", params: { channel: "#sales-wins" } }],
      active: true,
      createdAt: Date.now()
    }
  ];
}
export class IntegrationEntity extends IndexedEntity<IntegrationLink> {
  static readonly entityName = "integration";
  static readonly indexName = "integrations";
  static readonly initialState: IntegrationLink = {
    id: "",
    provider: "slack",
    status: "DISCONNECTED",
    config: {}
  };
  static seedData: readonly IntegrationLink[] = [
    { id: "int-slack", provider: "slack", status: "CONNECTED", config: { webhook: "https://hooks.slack.com/..." }, lastSyncedAt: Date.now() }
  ];
}