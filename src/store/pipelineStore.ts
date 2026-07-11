import { create } from 'zustand'

export interface I18nDescription {
  key: string
  params?: Record<string, any>
}

export interface ToolNode {
  id: string
  toolId: string
  toolName: string
  path: string
  description?: I18nDescription
  params: any
  status?: 'pending' | 'processing' | 'done' | 'error'
  resultUrl?: string
  resultFile?: File
  resultWidth?: number
  resultHeight?: number
}

export interface ImageResource {
  id: string
  file: File
  originalName: string
  previewUrl: string
  size: number
  type: string
  width?: number
  height?: number
  workflow: ToolNode[]
}

interface PipelineState {
  images: ImageResource[]
  selectedIds: Set<string>
  activeNodeIndex: number | null // For UI to know which tool node is currently being edited

  // Image Management
  addImages: (files: File[]) => Promise<void>
  removeImage: (id: string) => void
  clearImages: () => void
  setSelectedIds: (ids: Set<string> | ((prev: Set<string>) => Set<string>)) => void

  // Workflow Management
  addToolToSelected: (tool: Omit<ToolNode, 'id' | 'status' | 'resultUrl' | 'resultFile'>) => void
  removeToolFromSelected: (nodeIndex: number) => void
  updateToolParamsForSelected: (toolId: string, params: any, description?: I18nDescription) => void
  setToolResult: (imageId: string, nodeIndex: number, resultFile: File, width?: number, height?: number) => void
  setActiveNodeIndex: (index: number | null) => void
  clearToolsForSelected: () => void
}

const getImageUrl = (file: File) => URL.createObjectURL(file)

const getImageDimensions = (file: File): Promise<{ width: number; height: number }> => {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => {
      resolve({ width: img.width, height: img.height })
      URL.revokeObjectURL(url)
    }
    img.onerror = () => {
      resolve({ width: 0, height: 0 })
      URL.revokeObjectURL(url)
    }
    img.src = url
  })
}

const generateId = () => {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID()
  }
  return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15)
}

export const usePipelineStore = create<PipelineState>((set) => ({
  images: [],
  selectedIds: new Set(),
  activeNodeIndex: null,

  addImages: async (files: File[]) => {
    const newResources: ImageResource[] = await Promise.all(
      files.map(async (file) => {
        const dims = await getImageDimensions(file)
        return {
          id: generateId(),
          file,
          originalName: file.name,
          previewUrl: getImageUrl(file),
          size: file.size,
          type: file.type,
          width: dims.width,
          height: dims.height,
          workflow: [] // Empty workflow initially
        }
      })
    )

    set((state) => {
      const newImages = [...state.images, ...newResources]
      // Auto-select newly added images if none were selected before, or just add them to selection
      const newSelectedIds = new Set(state.selectedIds)
      newResources.forEach(img => newSelectedIds.add(img.id))
      return { images: newImages, selectedIds: newSelectedIds }
    })
  },

  removeImage: (id: string) => {
    set((state) => {
      const img = state.images.find(i => i.id === id)
      if (img) {
        URL.revokeObjectURL(img.previewUrl)
        img.workflow.forEach(node => {
          if (node.resultUrl) URL.revokeObjectURL(node.resultUrl)
        })
      }
      const newSelectedIds = new Set(state.selectedIds)
      newSelectedIds.delete(id)
      return {
        images: state.images.filter(i => i.id !== id),
        selectedIds: newSelectedIds
      }
    })
  },

  clearImages: () => {
    set((state) => {
      state.images.forEach(img => {
        URL.revokeObjectURL(img.previewUrl)
        img.workflow.forEach(node => {
          if (node.resultUrl) URL.revokeObjectURL(node.resultUrl)
        })
      })
      return { images: [], selectedIds: new Set(), activeNodeIndex: null }
    })
  },

  setSelectedIds: (updater) => {
    set((state) => ({
      selectedIds: typeof updater === 'function' ? updater(state.selectedIds) : updater
    }))
  },

  addToolToSelected: (tool) => {
    set((state) => {
      let maxNewLength = 0
      const newImages = state.images.map(img => {
        if (!state.selectedIds.has(img.id)) return img
        
        // Append tool to workflow
        const newNode: ToolNode = {
          ...tool,
          id: generateId(),
          status: 'pending'
        }
        const newWorkflow = [...img.workflow, newNode]
        if (newWorkflow.length > maxNewLength) maxNewLength = newWorkflow.length
        return {
          ...img,
          workflow: newWorkflow
        }
      })
      
      const newActiveNodeIndex = maxNewLength > 0 ? maxNewLength - 1 : state.activeNodeIndex
      return { images: newImages, activeNodeIndex: newActiveNodeIndex }
    })
  },

  removeToolFromSelected: (nodeIndex: number) => {
    set((state) => {
      const newImages = state.images.map(img => {
        if (!state.selectedIds.has(img.id)) return img
        if (nodeIndex >= img.workflow.length) return img
        
        const newWorkflow = [...img.workflow]
        const removed = newWorkflow.splice(nodeIndex, 1)[0]
        if (removed?.resultUrl) URL.revokeObjectURL(removed.resultUrl)
        
        return { ...img, workflow: newWorkflow }
      })
      return { images: newImages, activeNodeIndex: null }
    })
  },

  clearToolsForSelected: () => {
    set((state) => {
      const newImages = state.images.map(img => {
        if (!state.selectedIds.has(img.id)) return img
        img.workflow.forEach(node => {
          if (node.resultUrl) URL.revokeObjectURL(node.resultUrl)
        })
        return { ...img, workflow: [] }
      })
      return { images: newImages, activeNodeIndex: null }
    })
  },

  updateToolParamsForSelected: (toolId: string, params: any, description?: I18nDescription) => {
    set((state) => {
      const newImages = state.images.map(img => {
        if (!state.selectedIds.has(img.id)) return img
        
        // Find the tool by activeNodeIndex, OR the last tool matching toolId
        const newWorkflow = [...img.workflow]
        let targetIndex = state.activeNodeIndex
        
        // Ensure the target node actually matches the toolId
        if (targetIndex !== null && targetIndex >= 0 && targetIndex < newWorkflow.length) {
          if (newWorkflow[targetIndex].toolId !== toolId) {
            targetIndex = null // Force fallback search
          }
        }

        if (targetIndex === null || targetIndex < 0 || targetIndex >= newWorkflow.length) {
           // Find last matching toolId
           targetIndex = -1
           for (let i = newWorkflow.length - 1; i >= 0; i--) {
             if (newWorkflow[i].toolId === toolId) {
               targetIndex = i
               break
             }
           }
        }

        if (targetIndex !== -1) {
          newWorkflow[targetIndex] = {
            ...newWorkflow[targetIndex],
            params,
            ...(description && { description }),
            status: 'pending' // Reset status when params change
          }
        }
        return { ...img, workflow: newWorkflow }
      })
      return { images: newImages }
    })
  },

  setToolResult: (imageId: string, nodeIndex: number, resultFile: File, width?: number, height?: number) => {
    const resultUrl = getImageUrl(resultFile)
    set((state) => {
      const newImages = state.images.map(img => {
        if (img.id !== imageId) return img
        if (nodeIndex >= img.workflow.length) return img
        
        const newWorkflow = [...img.workflow]
        const oldUrl = newWorkflow[nodeIndex].resultUrl
        if (oldUrl) URL.revokeObjectURL(oldUrl)

        newWorkflow[nodeIndex] = {
          ...newWorkflow[nodeIndex],
          resultFile,
          resultUrl,
          ...(width !== undefined && { resultWidth: width }),
          ...(height !== undefined && { resultHeight: height }),
          status: 'done'
        }
        return { ...img, workflow: newWorkflow }
      })
      return { images: newImages }
    })
  },

  setActiveNodeIndex: (index) => set({ activeNodeIndex: index })
}))
