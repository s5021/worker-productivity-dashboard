import {
    WorkerMetrics,
    WorkstationMetrics,
    FactoryMetrics,
    Worker,
    Workstation,
    Event,
    ApiResponse,
  } from './types';
  
  const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
  
  class ApiService {
    private async fetchApi<T>(endpoint: string): Promise<ApiResponse<T>> {
      try {
        const response = await fetch(`${API_BASE_URL}${endpoint}`);
        
        if (!response.ok) {
          throw new Error(`API error: ${response.statusText}`);
        }
        
        return await response.json();
      } catch (error) {
        console.error(`Error fetching ${endpoint}:`, error);
        throw error;
      }
    }
  
    // Health Check
    async healthCheck(): Promise<ApiResponse<any>> {
      return this.fetchApi('/health');
    }
  
    // Factory Metrics
    async getFactoryMetrics(): Promise<FactoryMetrics> {
      const response = await this.fetchApi<FactoryMetrics>('/metrics/factory');
      return response.data!;
    }
  
    // Workers Metrics
    async getWorkersMetrics(): Promise<WorkerMetrics[]> {
      const response = await this.fetchApi<WorkerMetrics[]>('/metrics/workers');
      return response.data!;
    }
  
    async getWorkerMetrics(workerId: string): Promise<WorkerMetrics> {
      const response = await this.fetchApi<WorkerMetrics>(`/metrics/workers/${workerId}`);
      return response.data!;
    }
  
    // Workstations Metrics
    async getWorkstationsMetrics(): Promise<WorkstationMetrics[]> {
      const response = await this.fetchApi<WorkstationMetrics[]>('/metrics/workstations');
      return response.data!;
    }
  
    async getWorkstationMetrics(stationId: string): Promise<WorkstationMetrics> {
      const response = await this.fetchApi<WorkstationMetrics>(`/metrics/workstations/${stationId}`);
      return response.data!;
    }
  
    // Workers
    async getWorkers(): Promise<Worker[]> {
      const response = await this.fetchApi<Worker[]>('/workers');
      return response.data!;
    }
  
    async getWorker(workerId: string): Promise<Worker> {
      const response = await this.fetchApi<Worker>(`/workers/${workerId}`);
      return response.data!;
    }
  
    // Workstations
    async getWorkstations(): Promise<Workstation[]> {
      const response = await this.fetchApi<Workstation[]>('/workstations');
      return response.data!;
    }
  
    async getWorkstation(stationId: string): Promise<Workstation> {
      const response = await this.fetchApi<Workstation>(`/workstations/${stationId}`);
      return response.data!;
    }
  
    // Events
    async getRecentEvents(limit: number = 20): Promise<Event[]> {
      const response = await this.fetchApi<Event[]>(`/events/recent?limit=${limit}`);
      return response.data!;
    }
  
    // Ingest Event
    async ingestEvent(event: any): Promise<ApiResponse<any>> {
      try {
        const response = await fetch(`${API_BASE_URL}/events/ingest`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(event),
        });
        
        return await response.json();
      } catch (error) {
        console.error('Error ingesting event:', error);
        throw error;
      }
    }
  }
  
  export default new ApiService();