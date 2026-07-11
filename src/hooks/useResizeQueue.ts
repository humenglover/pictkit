import { useState, useRef, useCallback, useEffect } from 'react'
import { calculateResize } from '../utils/resize/aspectRatio'
import type { ResizeParams } from '../utils/resize/aspectRatio'

export interface ProcessedResizeResult {
  file: File
  url: string
  newWidth: number
  newHeight: number
  size: number
}

export interface QueueResult {
  file?: File
  url?: string
  newWidth?: number
  newHeight?: number
  size?: number
  isProcessing: boolean
  error?: string
}

// A simple in-memory LRU-like cache would be better, but Map is sufficient for a session
const resizeCache = new Map<string, ProcessedResizeResult>()

export function useResizeQueue() {
  const [results, setResults] = useState<Record<string, QueueResult>>({})
  
  // We keep track of the active worker instance
  const workerRef = useRef<Worker | null>(null)
  // Track ongoing promises
  const taskMap = useRef<Map<string, { resolve: (res: any) => void, reject: (err: any) => void }>>(new Map())

  useEffect(() => {
    // Initialize worker
    workerRef.current = new Worker(new URL('../workers/resize.worker.ts', import.meta.url), { type: 'module' })
    
    workerRef.current.onmessage = (e) => {
      const { id, success, blob, newW, newH, error } = e.data
      const task = taskMap.current.get(id)
      if (task) {
        if (success) {
          task.resolve({ blob, newW, newH })
        } else {
          task.reject(new Error(error))
        }
        taskMap.current.delete(id)
      }
    }

    return () => {
      workerRef.current?.terminate()
      workerRef.current = null
    }
  }, [])

  const processImage = useCallback(async (
    imgId: string, 
    sourceFile: File, 
    sourceW: number, 
    sourceH: number, 
    params: ResizeParams
  ) => {
    // Check if we even need to resize (e.g. 100% and exact original size)
    const { newW, newH } = calculateResize(sourceW, sourceH, params)
    
    if (newW === sourceW && newH === sourceH && params.resizeMode === 'percentage' && params.percentage === 100) {
      // No change needed
      const result = {
        file: sourceFile,
        url: URL.createObjectURL(sourceFile),
        newWidth: sourceW,
        newHeight: sourceH,
        size: sourceFile.size
      }
      setResults(prev => ({ ...prev, [imgId]: { ...result, isProcessing: false } }))
      return result
    }

    // Generate a cache key
    const cacheKey = `${imgId}-${sourceFile.size}-${newW}-${newH}-${params.algorithm}-${params.resizeMode}`
    
    if (resizeCache.has(cacheKey)) {
      const cached = resizeCache.get(cacheKey)!
      setResults(prev => ({ ...prev, [imgId]: { ...cached, isProcessing: false } }))
      return cached
    }

    setResults(prev => ({ ...prev, [imgId]: { ...prev[imgId], isProcessing: true, error: undefined } }))

    try {
      if (!workerRef.current) throw new Error("Worker not initialized")

      const taskId = `${imgId}-${Date.now()}`
      
      const p = new Promise<{blob: Blob, newW: number, newH: number}>((resolve, reject) => {
        taskMap.current.set(taskId, { resolve, reject })
      })

      workerRef.current.postMessage({
        id: taskId,
        file: sourceFile,
        newW,
        newH,
        algorithm: params.algorithm,
        mode: params.resizeMode
      })

      const { blob, newW: finalW, newH: finalH } = await p
      
      // Convert Blob back to File
      const extension = sourceFile.name.split('.').pop()
      const newName = sourceFile.name.replace(`.${extension}`, `_resized.${extension}`)
      const newFile = new File([blob], newName, { type: blob.type })
      
      const result: ProcessedResizeResult = {
        file: newFile,
        url: URL.createObjectURL(newFile),
        newWidth: finalW,
        newHeight: finalH,
        size: newFile.size
      }

      // Cache it
      resizeCache.set(cacheKey, result)
      
      setResults(prev => ({ ...prev, [imgId]: { ...result, isProcessing: false } }))
      return result
    } catch (err: any) {
      setResults(prev => ({ ...prev, [imgId]: { ...prev[imgId], isProcessing: false, error: err.message } }))
      throw err
    }
  }, [])

  return { results, processImage }
}
