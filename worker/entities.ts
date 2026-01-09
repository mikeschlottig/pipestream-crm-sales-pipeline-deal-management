import { IndexedEntity } from "./core-utils";
import type { Deal, Contact, Organization, Activity } from "@shared/types";
export interface Email {
  id: string;
  sender: string;
  recipient: string;
  subject: string;
  body: string;
  timestamp: number;
  read: boolean;
  dealId?: string;
}
export interface UserSettings {
  id: string; // userId
  connectedEmails: string[];
}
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