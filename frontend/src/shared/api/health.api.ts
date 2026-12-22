import apiClient from './apiClient'
import type { HealthResponse } from '../types/health'

export async function getHealth(): Promise<HealthResponse> {
  const { data } = await apiClient.get<HealthResponse>('/health')

  if (
    data?.status !== 'ok' ||
    typeof data.service !== 'string' ||
    typeof data.timestamp !== 'string' ||
    typeof data.uptime !== 'number'
  ) {
    throw new Error('Respuesta de diagnóstico inválida')
  }

  return data
}
