import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import apiClient from '@/services/api'
import type {
  MetadataEntity, EntityField, Rule, KBDocument,
  AIGeneration, ChatMessage, AIContext, KBQueryResult,
  KBDocumentType
} from '@/types/ai'

function mapEntityToFrontend(e: any): MetadataEntity {
  return {
    id: e.id,
    name: e.name,
    label: e.label,
    description: e.description || '',
    tableName: e.table_name || e.tableName || '',
    module: e.module || '',
    createdAt: e.created_at || e.createdAt || '',
    updatedAt: e.updated_at || e.updatedAt || '',
    fields: (e.fields || []).map((f: any) => ({
      id: f.id,
      name: f.name,
      label: f.label || '',
      type: f.type,
      required: !!f.required,
      defaultValue: f.default_value !== undefined ? f.default_value : f.defaultValue,
      validationRule: f.validation_rule !== undefined ? f.validation_rule : f.validationRule,
      enumValues: f.enum_values !== undefined ? f.enum_values : f.enumValues,
      relatedEntity: f.related_entity !== undefined ? f.related_entity : f.relatedEntity,
      description: f.description || ''
    })),
    relationships: (e.relationships || []).map((r: any) => ({
      id: r.id,
      type: r.type,
      fromEntity: r.from_entity || r.fromEntity || '',
      toEntity: r.to_entity || r.toEntity || '',
      fieldName: r.field_name || r.fieldName || '',
      description: r.description || ''
    }))
  }
}

export const useAIStore = defineStore('ai', () => {

  // ── Metadata Engine ────────────────────────────────────────────────────────
  const entities = ref<MetadataEntity[]>([])
  const selectedEntityId = ref<string | null>(null)
  const selectedEntity = computed(() => entities.value.find(e => e.id === selectedEntityId.value) ?? null)

  async function addEntity(entity: MetadataEntity) {
    try {
      const payload = {
        name: entity.name,
        label: entity.label,
        table_name: entity.tableName,
        description: entity.description,
        module: entity.module || 'master-data'
      }
      const response = await apiClient.post('/metadata/entities', payload)
      const newEntity: MetadataEntity = mapEntityToFrontend(response.data)
      entities.value.push(newEntity)
    } catch (err) {
      console.error('Error adding entity:', err)
    }
  }

  async function updateEntity(id: string, patch: Partial<MetadataEntity>) {
    try {
      const payload = {
        label: patch.label,
        description: patch.description,
        module: patch.module
      }
      const response = await apiClient.put(`/metadata/entities/${id}`, payload)
      const idx = entities.value.findIndex(e => e.id === id)
      if (idx !== -1) {
        entities.value[idx] = { ...entities.value[idx], ...patch, updatedAt: response.data.updated_at }
      }
    } catch (err) {
      console.error('Error updating entity:', err)
    }
  }

  async function removeEntity(id: string) {
    try {
      await apiClient.delete(`/metadata/entities/${id}`)
      entities.value = entities.value.filter(e => e.id !== id)
      if (selectedEntityId.value === id) {
        selectedEntityId.value = entities.value[0]?.id ?? null
      }
    } catch (err) {
      console.error('Error removing entity:', err)
    }
  }

  async function addField(entityId: string, field: EntityField) {
    try {
      const payload = {
        name: field.name,
        label: field.label,
        type: field.type,
        required: field.required,
        default_value: field.defaultValue !== undefined ? String(field.defaultValue) : undefined,
        validation_rule: field.validationRule
      }
      const response = await apiClient.post(`/metadata/entities/${entityId}/fields`, payload)
      const e = entities.value.find(ent => ent.id === entityId)
      if (e) {
        e.fields.push({
          ...field,
          id: response.data.id
        })
      }
    } catch (err) {
      console.error('Error adding field:', err)
    }
  }

  async function removeField(entityId: string, fieldId: string) {
    try {
      await apiClient.delete(`/metadata/entities/${entityId}/fields/${fieldId}`)
      const e = entities.value.find(ent => ent.id === entityId)
      if (e) {
        e.fields = e.fields.filter(f => f.id !== fieldId)
      }
    } catch (err) {
      console.error('Error removing field:', err)
    }
  }

  // ── Rule Engine ────────────────────────────────────────────────────────────
  const rules = ref<Rule[]>([])

  async function addRule(rule: Rule) {
    try {
      const payload = {
        name: rule.name,
        description: rule.description,
        module: rule.module,
        enabled: rule.enabled,
        conditions: rule.conditions.map(c => ({
          entity: c.entity,
          field: c.field,
          operator: c.operator,
          value: c.value
        })),
        condition_logic: rule.conditionLogic,
        actions: rule.actions.map(a => ({
          type: a.type,
          params: a.params
        })),
        priority: rule.priority
      }
      const response = await apiClient.post('/rules', payload)
      rules.value.push({
        ...rule,
        id: response.data.id,
        createdAt: response.data.created_at,
        updatedAt: response.data.updated_at
      })
    } catch (err) {
      console.error('Error adding rule:', err)
    }
  }

  async function updateRule(id: string, patch: Partial<Rule>) {
    try {
      const payload = {
        name: patch.name,
        description: patch.description,
        enabled: patch.enabled,
        priority: patch.priority
      }
      const response = await apiClient.put(`/rules/${id}`, payload)
      const idx = rules.value.findIndex(r => r.id === id)
      if (idx !== -1) {
        rules.value[idx] = { ...rules.value[idx], ...patch, updatedAt: response.data.updated_at }
      }
    } catch (err) {
      console.error('Error updating rule:', err)
    }
  }

  async function toggleRule(id: string) {
    const r = rules.value.find(rule => rule.id === id)
    if (r) {
      await updateRule(id, { enabled: !r.enabled })
    }
  }

  async function removeRule(id: string) {
    try {
      await apiClient.delete(`/rules/${id}`)
      rules.value = rules.value.filter(r => r.id !== id)
    } catch (err) {
      console.error('Error removing rule:', err)
    }
  }

  // ── Knowledge Base ─────────────────────────────────────────────────────────
  const kbDocuments = ref<KBDocument[]>([])

  async function uploadKBDocument(file: File, description?: string, tags: string[] = []) {
    const tempId = Date.now().toString() + Math.random()
    const doc: KBDocument = {
      id: tempId,
      filename: file.name,
      type: file.name.split('.').pop()?.toLowerCase() as KBDocumentType,
      sizeMb: +(file.size / 1024 / 1024).toFixed(2),
      status: 'processing',
      tags: tags,
      uploadedAt: new Date().toISOString(),
    }
    kbDocuments.value.push(doc)

    try {
      const formData = new FormData()
      formData.append('file', file)
      if (description) formData.append('description', description)
      if (tags.length) formData.append('tags', tags.join(','))

      const response = await apiClient.post('/knowledge/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      })

      const d = response.data
      const idx = kbDocuments.value.findIndex(docItem => docItem.id === tempId)
      if (idx !== -1) {
        kbDocuments.value[idx] = {
          id: d.id,
          filename: d.filename,
          type: d.type,
          sizeMb: d.size_mb,
          status: d.status,
          chunkCount: d.chunk_count,
          description: d.description,
          tags: d.tags,
          uploadedAt: d.uploaded_at,
          processedAt: d.processed_at
        }
      }
    } catch (err) {
      console.error('Error uploading document:', err)
      const idx = kbDocuments.value.findIndex(docItem => docItem.id === tempId)
      if (idx !== -1) {
        kbDocuments.value[idx].status = 'error'
      }
    }
  }

  async function removeKBDocument(id: string) {
    try {
      await apiClient.delete(`/knowledge/documents/${id}`)
      kbDocuments.value = kbDocuments.value.filter(d => d.id !== id)
    } catch (err) {
      console.error('Error removing document:', err)
    }
  }

  // ── AI Studio ──────────────────────────────────────────────────────────────
  const generations = ref<AIGeneration[]>([])
  const currentGeneration = ref<AIGeneration | null>(null)

  function setCurrentGeneration(gen: AIGeneration | null) {
    currentGeneration.value = gen
  }
  function addGeneration(gen: AIGeneration) {
    generations.value.unshift(gen)
    currentGeneration.value = gen
  }
  function updateGeneration(id: string, patch: Partial<AIGeneration>) {
    const idx = generations.value.findIndex(g => g.id === id)
    if (idx !== -1) generations.value[idx] = { ...generations.value[idx], ...patch }
    if (currentGeneration.value?.id === id) currentGeneration.value = generations.value[idx]
  }

  async function generateModule(prompt: string): Promise<AIGeneration> {
    const newGen: AIGeneration = {
      id: Date.now().toString(),
      prompt: prompt,
      moduleName: 'Analyzing...',
      status: 'generating',
    }
    addGeneration(newGen)
    setCurrentGeneration(newGen)

    try {
      const payload = {
        prompt,
        include_schema: true,
        include_forms: true,
        include_workflow: true,
        include_reports: true,
        include_dashboard: true,
        metadata_context: { entities: entities.value },
        rules_context: rules.value
      }
      const response = await apiClient.post('/ai-studio/generate', payload)
      const data = response.data

      const result: AIGeneration = {
        id: newGen.id,
        prompt,
        moduleName: data.module_name,
        status: 'done',
        generatedAt: new Date(data.generated_at).toLocaleString(),
        schema: data.schema ? {
          entities: data.schema.entities.map((e: any) => ({
            name: e.name,
            tableName: e.table_name,
            sql: e.sql,
            fields: e.fields.map((f: any) => ({
              id: f.id,
              name: f.name,
              label: f.label,
              type: f.type,
              required: f.required,
              defaultValue: f.default_value
            }))
          }))
        } : undefined,
        forms: data.forms ? data.forms.map((f: any) => ({
          entityName: f.entity_name,
          formTitle: f.form_title,
          sections: f.sections.map((s: any) => ({
            title: s.title,
            fields: s.fields.map((fieldObj: any) => ({
              field: {
                id: fieldObj.field.id,
                name: fieldObj.field.name,
                label: fieldObj.field.label,
                type: fieldObj.field.type,
                required: fieldObj.field.required,
                defaultValue: fieldObj.field.default_value
              },
              colSpan: fieldObj.col_span
            }))
          }))
        })) : undefined,
        workflow: data.workflow ? {
          name: data.workflow.name,
          steps: data.workflow.steps.map((s: any) => ({
            id: s.id,
            name: s.name,
            type: s.type,
            config: s.config,
            nextSteps: s.next_steps
          }))
        } : undefined,
        reports: data.reports ? data.reports.map((r: any) => ({
          name: r.name,
          description: r.description,
          query: r.query,
          columns: r.columns || [],
          chartType: r.chart_type
        })) : undefined,
        dashboardCards: data.dashboard_cards ? data.dashboard_cards.map((c: any) => ({
          title: c.title,
          type: c.type,
          query: c.query,
          icon: c.icon,
          color: c.color
        })) : undefined
      }

      updateGeneration(newGen.id, result)
      setCurrentGeneration(result)
      return result
    } catch (error: any) {
      const failedResult: AIGeneration = {
        id: newGen.id,
        prompt,
        moduleName: 'Failed',
        status: 'error',
        error: error.response?.data?.detail || error.message || 'Generation failed',
        generatedAt: new Date().toLocaleString()
      }
      updateGeneration(newGen.id, failedResult)
      setCurrentGeneration(failedResult)
      return failedResult
    }
  }

  // ── AI Chat ────────────────────────────────────────────────────────────────
  const chatMessages = ref<ChatMessage[]>([])
  const aiContext = ref<AIContext>({
    activeModule: undefined,
    selectedEntities: [],
    includeRules: true,
    includeKnowledge: true,
    safeSQLMode: true,
  })

  function addChatMessage(msg: ChatMessage) { chatMessages.value.push(msg) }
  function clearChat() { chatMessages.value = [] }
  function updateContext(patch: Partial<AIContext>) {
    aiContext.value = { ...aiContext.value, ...patch }
  }

  async function sendChatRequest(messageText: string): Promise<ChatMessage> {
    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: messageText,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
    addChatMessage(userMsg)

    const payload = {
      messages: chatMessages.value.map(m => ({
        role: m.role === 'ai' ? 'assistant' : m.role,
        content: m.content
      })),
      active_module: aiContext.value.activeModule || undefined,
      metadata_context: entities.value,
      rules_context: aiContext.value.includeRules ? rules.value : undefined,
      knowledge_context: undefined,
      include_knowledge: aiContext.value.includeKnowledge,
      safe_sql_mode: aiContext.value.safeSQLMode,
      max_tokens: 1024
    }

    try {
      const response = await apiClient.post('/chat', payload)
      const { reply, model, sql_generated, entities_used, rules_triggered, documents_referenced, timestamp, execution_ms } = response.data

      const aiMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'ai',
        content: reply,
        time: new Date(timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        metadata: {
          sqlGenerated: sql_generated || undefined,
          entitiesUsed: entities_used || [],
          rulesTriggered: rules_triggered || [],
          documentsReferenced: documents_referenced || [],
          executionMs: execution_ms
        }
      }
      addChatMessage(aiMsg)
      return aiMsg
    } catch (error: any) {
      const errorMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'ai',
        content: `Error: ${error.response?.data?.detail || error.message || 'Failed to chat with AI'}`,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
      addChatMessage(errorMsg)
      return errorMsg
    }
  }

  // ── Sync ───────────────────────────────────────────────────────────────────
  async function fetchInitialData() {
    try {
      const [metaRes, rulesRes, kbRes] = await Promise.all([
        apiClient.get('/metadata/entities'),
        apiClient.get('/rules'),
        apiClient.get('/knowledge/documents')
      ])
      entities.value = metaRes.data.data.map(mapEntityToFrontend)
      rules.value = rulesRes.data.data.map((r: any) => ({
        id: r.id,
        name: r.name,
        description: r.description,
        module: r.module,
        enabled: r.enabled,
        conditions: r.conditions,
        conditionLogic: r.condition_logic || 'AND',
        actions: r.actions,
        priority: r.priority,
        createdAt: r.created_at,
        updatedAt: r.updated_at
      }))
      kbDocuments.value = kbRes.data.data.map((d: any) => ({
        id: d.id,
        filename: d.filename,
        type: d.type as KBDocumentType,
        sizeMb: d.size_mb,
        status: d.status,
        chunkCount: d.chunk_count,
        description: d.description,
        tags: d.tags || [],
        uploadedAt: d.uploaded_at,
        processedAt: d.processed_at
      }))
      if (entities.value.length > 0) {
        selectedEntityId.value = entities.value[0].id
      }
    } catch (err) {
      console.error('Error fetching initial AI store data:', err)
    }
  }

  async function saveGenerationToMetadata(gen: AIGeneration) {
    if (!gen.schema || !gen.schema.entities) return

    for (const ent of gen.schema.entities) {
      try {
        const entityId = ent.name.toLowerCase().replace(/ /g, '_')
        const entityExists = entities.value.some(e => e.id === entityId)

        const createPayload = {
          name: ent.name,
          label: ent.name.replace(/([A-Z])/g, ' $1').trim(),
          table_name: ent.tableName,
          description: `Generated module entity for ${gen.moduleName}`,
          module: 'master-data'
        }

        if (!entityExists) {
          // 1. Create the entity only if it does not exist
          await apiClient.post('/metadata/entities', createPayload)
        }

        // 2. Map fields to schema payload format
        const fieldsPayload = ent.fields.map(f => ({
          id: f.id || String(Math.random()),
          name: f.name,
          label: f.label || f.name.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase()),
          type: f.type,
          required: !!f.required,
          default_value: f.defaultValue !== undefined && f.defaultValue !== null && f.defaultValue !== 'null' && f.defaultValue !== '' ? String(f.defaultValue) : null,
          validation_rule: f.validationRule || null,
          enum_values: f.enumValues || null,
          related_entity: f.type === 'relation' ? 'User' : null,
          description: f.description || null
        }))

        // 3. Update entity with fields in one go
        await apiClient.put(`/metadata/entities/${entityId}`, {
          ...createPayload,
          fields: fieldsPayload
        })

      } catch (err) {
        console.error('Error saving generated entity to metadata:', err)
        throw err
      }
    }

    // Refresh entities in the store
    await fetchInitialData()
  }

  // Initialize data
  fetchInitialData()

  return {
    // Sync
    fetchInitialData,
    // Metadata
    entities, selectedEntityId, selectedEntity,
    addEntity, updateEntity, removeEntity, addField, removeField,
    // Rules
    rules, addRule, updateRule, toggleRule, removeRule,
    // Knowledge Base
    kbDocuments, uploadKBDocument, removeKBDocument,
    // AI Studio
    generations, currentGeneration, setCurrentGeneration, addGeneration, updateGeneration, generateModule, saveGenerationToMetadata,
    // Chat
    chatMessages, aiContext, addChatMessage, clearChat, updateContext, sendChatRequest,
  }
})
