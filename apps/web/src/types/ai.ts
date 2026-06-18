// ─── Metadata Engine ──────────────────────────────────────────────────────────

export type FieldType =
  | 'string' | 'number' | 'boolean' | 'date' | 'datetime'
  | 'text' | 'email' | 'phone' | 'url' | 'currency' | 'enum' | 'relation'

export type RelationshipType = 'one-to-one' | 'one-to-many' | 'many-to-many'

export interface EntityField {
  id: string
  name: string
  label: string
  type: FieldType
  required: boolean
  defaultValue?: string | number | boolean
  validationRule?: string
  enumValues?: string[]       // if type === 'enum'
  relatedEntity?: string      // if type === 'relation'
  description?: string
}

export interface EntityRelationship {
  id: string
  type: RelationshipType
  fromEntity: string
  toEntity: string
  fieldName: string
  description?: string
}

export interface MetadataEntity {
  id: string
  name: string
  label: string
  description: string
  tableName: string
  fields: EntityField[]
  relationships: EntityRelationship[]
  module?: string
  createdAt: string
  updatedAt: string
}

// ─── Rule Engine ──────────────────────────────────────────────────────────────

export type RuleOperator =
  | 'eq' | 'neq' | 'gt' | 'gte' | 'lt' | 'lte'
  | 'contains' | 'not_contains' | 'in' | 'not_in'

export type RuleActionType =
  | 'require_approval' | 'send_alert' | 'create_record' | 'update_field'
  | 'send_email' | 'block_transaction' | 'auto_approve'

export interface RuleCondition {
  entity: string
  field: string
  operator: RuleOperator
  value: string | number | boolean
}

export interface RuleAction {
  type: RuleActionType
  params: Record<string, string | number | boolean>
}

export interface Rule {
  id: string
  name: string
  description: string
  module: string
  enabled: boolean
  conditions: RuleCondition[]        // AND logic between conditions
  conditionLogic: 'AND' | 'OR'
  actions: RuleAction[]
  priority: number
  createdAt: string
  updatedAt: string
}

// ─── Knowledge Base ───────────────────────────────────────────────────────────

export type KBDocumentStatus = 'uploading' | 'processing' | 'ready' | 'error'
export type KBDocumentType = 'pdf' | 'docx' | 'xlsx' | 'txt'

export interface KBDocument {
  id: string
  filename: string
  type: KBDocumentType
  sizeMb: number
  status: KBDocumentStatus
  chunkCount?: number
  description?: string
  tags: string[]
  uploadedAt: string
  processedAt?: string
}

export interface KBQueryResult {
  answer: string
  sources: Array<{
    documentId: string
    filename: string
    excerpt: string
    score: number
    page?: number
  }>
  tokensUsed: number
}

// ─── AI Studio ────────────────────────────────────────────────────────────────

export type GenerationStatus = 'idle' | 'generating' | 'done' | 'error'
export type GenerationTab = 'schema' | 'forms' | 'workflow' | 'reports' | 'dashboard'

export interface GeneratedSchema {
  entities: Array<{
    name: string
    tableName: string
    fields: EntityField[]
    sql: string
  }>
}

export interface GeneratedForm {
  entityName: string
  formTitle: string
  sections: Array<{
    title: string
    fields: Array<{ field: EntityField; colSpan: 1 | 2 }>
  }>
}

export interface GeneratedWorkflow {
  name: string
  steps: Array<{
    id: string
    name: string
    type: 'form' | 'approval' | 'notification' | 'condition' | 'action'
    config: Record<string, unknown>
    nextSteps: string[]
  }>
}

export interface GeneratedReport {
  name: string
  description: string
  query: string
  columns: Array<{ key: string; label: string; type: string }>
  chartType?: 'bar' | 'line' | 'pie' | 'table'
}

export interface GeneratedDashboardCard {
  title: string
  type: 'stat' | 'chart' | 'list'
  query: string
  icon: string
  color: string
}

export interface AIGeneration {
  id: string
  prompt: string
  moduleName: string
  status: GenerationStatus
  schema?: GeneratedSchema
  forms?: GeneratedForm[]
  workflow?: GeneratedWorkflow
  reports?: GeneratedReport[]
  dashboardCards?: GeneratedDashboardCard[]
  error?: string
  generatedAt?: string
}

// ─── AI Chat ──────────────────────────────────────────────────────────────────

export interface ChatMessage {
  id: string
  role: 'user' | 'ai' | 'system'
  content: string
  time: string
  metadata?: {
    sqlGenerated?: string
    entitiesUsed?: string[]
    rulesTriggered?: string[]
    documentsReferenced?: string[]
    executionMs?: number
  }
}

export interface AIContext {
  activeModule?: string
  selectedEntities?: string[]
  includeRules: boolean
  includeKnowledge: boolean
  safeSQLMode: boolean
}
