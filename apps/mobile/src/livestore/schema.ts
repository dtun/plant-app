import { Events, makeSchema, Schema, sql, State } from "@livestore/livestore";

let userCreated = Events.synced({
  name: "v1.UserCreated",
  schema: Schema.Struct({
    id: Schema.String,
    tier: Schema.String,
    email: Schema.optional(Schema.String),
    subscriptionId: Schema.optional(Schema.String),
    syncEnabled: Schema.Boolean,
    createdAt: Schema.Number,
  }),
});

let userUpdated = Events.synced({
  name: "v1.UserUpdated",
  schema: Schema.Struct({
    id: Schema.String,
    tier: Schema.optional(Schema.String),
    email: Schema.optional(Schema.String),
    subscriptionId: Schema.optional(Schema.String),
    syncEnabled: Schema.optional(Schema.Boolean),
  }),
});

let usageRecorded = Events.synced({
  name: "v1.UsageRecorded",
  schema: Schema.Struct({
    id: Schema.String,
    userId: Schema.String,
    month: Schema.String,
    count: Schema.Number,
    createdAt: Schema.Number,
  }),
});

let plantCreated = Events.synced({
  name: "v1.PlantCreated",
  schema: Schema.Struct({
    id: Schema.String,
    userId: Schema.String,
    name: Schema.String,
    description: Schema.optional(Schema.String),
    size: Schema.optional(Schema.String),
    photoUri: Schema.optional(Schema.String),
    aiAnalysis: Schema.optional(Schema.String),
    createdAt: Schema.Number,
    updatedAt: Schema.Number,
    syncedAt: Schema.optional(Schema.Number),
  }),
});

let plantUpdated = Events.synced({
  name: "v1.PlantUpdated",
  schema: Schema.Struct({
    id: Schema.String,
    name: Schema.optional(Schema.String),
    description: Schema.optional(Schema.String),
    size: Schema.optional(Schema.String),
    photoUri: Schema.optional(Schema.String),
    aiAnalysis: Schema.optional(Schema.String),
    updatedAt: Schema.Number,
    syncedAt: Schema.optional(Schema.Number),
  }),
});

let plantDeleted = Events.synced({
  name: "v1.PlantDeleted",
  schema: Schema.Struct({
    id: Schema.String,
    deletedAt: Schema.Number,
  }),
});

let messageCreated = Events.synced({
  name: "v1.MessageCreated",
  schema: Schema.Struct({
    id: Schema.String,
    plantId: Schema.String,
    userId: Schema.String,
    role: Schema.String,
    content: Schema.String,
    imageUri: Schema.optional(Schema.String),
    createdAt: Schema.Number,
    syncedAt: Schema.optional(Schema.Number),
  }),
});

let messageDeleted = Events.synced({
  name: "v1.MessageDeleted",
  schema: Schema.Struct({
    id: Schema.String,
    deletedAt: Schema.Number,
  }),
});

let chatCleared = Events.synced({
  name: "v1.ChatCleared",
  schema: Schema.Struct({
    plantId: Schema.String,
    deletedAt: Schema.Number,
  }),
});

export let events = {
  userCreated,
  userUpdated,
  usageRecorded,
  plantCreated,
  plantUpdated,
  plantDeleted,
  messageCreated,
  messageDeleted,
  chatCleared,
};

let userTable = State.SQLite.table({
  name: "user",
  columns: {
    id: State.SQLite.text({ primaryKey: true }),
    tier: State.SQLite.text({ default: "free" }),
    email: State.SQLite.text({ nullable: true }),
    subscriptionId: State.SQLite.text({ nullable: true }),
    syncEnabled: State.SQLite.boolean({ default: false }),
    createdAt: State.SQLite.integer(),
  },
});

let usageTable = State.SQLite.table({
  name: "usage",
  columns: {
    id: State.SQLite.text({ primaryKey: true }),
    userId: State.SQLite.text(),
    month: State.SQLite.text(),
    count: State.SQLite.integer({ default: 0 }),
    createdAt: State.SQLite.integer(),
  },
});

let plantsTable = State.SQLite.table({
  name: "plants",
  columns: {
    id: State.SQLite.text({ primaryKey: true }),
    userId: State.SQLite.text(),
    name: State.SQLite.text(),
    description: State.SQLite.text({ nullable: true }),
    size: State.SQLite.text({ nullable: true }),
    photoUri: State.SQLite.text({ nullable: true }),
    aiAnalysis: State.SQLite.text({ nullable: true }),
    createdAt: State.SQLite.integer(),
    updatedAt: State.SQLite.integer(),
    syncedAt: State.SQLite.integer({ nullable: true }),
    deletedAt: State.SQLite.integer({ nullable: true }),
  },
});

let chatMessagesTable = State.SQLite.table({
  name: "chatMessages",
  columns: {
    id: State.SQLite.text({ primaryKey: true }),
    plantId: State.SQLite.text(),
    userId: State.SQLite.text(),
    role: State.SQLite.text(),
    content: State.SQLite.text(),
    imageUri: State.SQLite.text({ nullable: true }),
    createdAt: State.SQLite.integer(),
    syncedAt: State.SQLite.integer({ nullable: true }),
    deletedAt: State.SQLite.integer({ nullable: true }),
  },
});

export let tables = {
  user: userTable,
  usage: usageTable,
  plants: plantsTable,
  chatMessages: chatMessagesTable,
};

let materializers = State.SQLite.materializers(events, {
  "v1.UserCreated": ({
    id,
    tier,
    email,
    subscriptionId,
    syncEnabled,
    createdAt,
  }: {
    id: string;
    tier: string;
    email?: string;
    subscriptionId?: string;
    syncEnabled: boolean;
    createdAt: number;
  }) =>
    tables.user.insert({
      id,
      tier,
      email: email ?? null,
      subscriptionId: subscriptionId ?? null,
      syncEnabled,
      createdAt,
    }),

  "v1.UserUpdated": ({
    id,
    tier,
    email,
    subscriptionId,
    syncEnabled,
  }: {
    id: string;
    tier?: string;
    email?: string;
    subscriptionId?: string;
    syncEnabled?: boolean;
  }) =>
    tables.user.update({
      id,
      ...(tier !== undefined && { tier }),
      ...(email !== undefined && { email }),
      ...(subscriptionId !== undefined && { subscriptionId }),
      ...(syncEnabled !== undefined && { syncEnabled }),
    }),

  "v1.UsageRecorded": ({
    id,
    userId,
    month,
    count,
    createdAt,
  }: {
    id: string;
    userId: string;
    month: string;
    count: number;
    createdAt: number;
  }) =>
    tables.usage.insert({
      id,
      userId,
      month,
      count,
      createdAt,
    }),

  "v1.PlantCreated": ({
    id,
    userId,
    name,
    description,
    size,
    photoUri,
    aiAnalysis,
    createdAt,
    updatedAt,
    syncedAt,
  }: {
    id: string;
    userId: string;
    name: string;
    description?: string;
    size?: string;
    photoUri?: string;
    aiAnalysis?: string;
    createdAt: number;
    updatedAt: number;
    syncedAt?: number;
  }) =>
    tables.plants.insert({
      id,
      userId,
      name,
      description: description ?? null,
      size: size ?? null,
      photoUri: photoUri ?? null,
      aiAnalysis: aiAnalysis ?? null,
      createdAt,
      updatedAt,
      syncedAt: syncedAt ?? null,
      deletedAt: null,
    }),

  "v1.PlantUpdated": ({
    id,
    name,
    description,
    size,
    photoUri,
    aiAnalysis,
    updatedAt,
    syncedAt,
  }: {
    id: string;
    name?: string;
    description?: string;
    size?: string;
    photoUri?: string;
    aiAnalysis?: string;
    updatedAt: number;
    syncedAt?: number;
  }) =>
    tables.plants.update({
      id,
      ...(name !== undefined && { name }),
      ...(description !== undefined && { description }),
      ...(size !== undefined && { size }),
      ...(photoUri !== undefined && { photoUri }),
      ...(aiAnalysis !== undefined && { aiAnalysis }),
      updatedAt,
      ...(syncedAt !== undefined && { syncedAt }),
    }),

  "v1.PlantDeleted": ({ id, deletedAt }: { id: string; deletedAt: number }) =>
    tables.plants.update({
      id,
      deletedAt,
    }),

  "v1.MessageCreated": ({
    id,
    plantId,
    userId,
    role,
    content,
    imageUri,
    createdAt,
    syncedAt,
  }: {
    id: string;
    plantId: string;
    userId: string;
    role: string;
    content: string;
    imageUri?: string;
    createdAt: number;
    syncedAt?: number;
  }) =>
    tables.chatMessages.insert({
      id,
      plantId,
      userId,
      role,
      content,
      imageUri: imageUri ?? null,
      createdAt,
      syncedAt: syncedAt ?? null,
      deletedAt: null,
    }),

  "v1.MessageDeleted": ({ id, deletedAt }: { id: string; deletedAt: number }) =>
    tables.chatMessages.update({
      id,
      deletedAt,
    }),

  "v1.ChatCleared": ({ plantId, deletedAt }: { plantId: string; deletedAt: number }) =>
    sql`UPDATE chatMessages SET deletedAt = ${deletedAt} WHERE plantId = '${plantId}' AND deletedAt IS NULL`,
});

let state = State.SQLite.makeState({ tables, materializers });
export let schema = makeSchema({ events, state });

export type AppSchema = typeof schema;
