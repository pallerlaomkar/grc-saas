import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../api/client';

export function useDashboard() {
  return useQuery({ queryKey: ['dashboard'], queryFn: () => api.get('/dashboard/summary').then(r => r.data) });
}

export function useAssets(params?: Record<string, any>) {
  return useQuery({ queryKey: ['assets', params], queryFn: () => api.get('/assets', { params }).then(r => r.data) });
}

export function useCreateAsset() {
  const qc = useQueryClient();
  return useMutation({ mutationFn: (data: any) => api.post('/assets', data), onSuccess: () => qc.invalidateQueries({ queryKey: ['assets'] }) });
}

export function useRisks(params?: Record<string, any>) {
  return useQuery({ queryKey: ['risks', params], queryFn: () => api.get('/risks', { params }).then(r => r.data) });
}

export function useRisk(id: string) {
  return useQuery({ queryKey: ['risk', id], queryFn: () => api.get(`/risks/${id}`).then(r => r.data), enabled: !!id });
}

export function useCreateRisk() {
  const qc = useQueryClient();
  return useMutation({ mutationFn: (data: any) => api.post('/risks', data), onSuccess: () => qc.invalidateQueries({ queryKey: ['risks'] }) });
}

export function useReassessRisk() {
  const qc = useQueryClient();
  return useMutation({ mutationFn: (id: string) => api.post(`/risks/${id}/reassess`), onSuccess: () => qc.invalidateQueries({ queryKey: ['risk'] }) });
}

export function useThreats() {
  return useQuery({ queryKey: ['threats'], queryFn: () => api.get('/risks/threats').then(r => r.data) });
}

export function useControls(params?: Record<string, any>) {
  return useQuery({ queryKey: ['controls', params], queryFn: () => api.get('/controls', { params }).then(r => r.data) });
}

export function useControl(id: string) {
  return useQuery({ queryKey: ['control', id], queryFn: () => api.get(`/controls/${id}`).then(r => r.data), enabled: !!id });
}

export function useSoaSummary() {
  return useQuery({ queryKey: ['soa-summary'], queryFn: () => api.get('/controls/soa-summary').then(r => r.data) });
}

export function useControlTest() {
  const qc = useQueryClient();
  return useMutation({ mutationFn: ({ id, ...data }: any) => api.post(`/controls/${id}/tests`, data), onSuccess: () => qc.invalidateQueries({ queryKey: ['control'] }) });
}

export function useIssues(params?: Record<string, any>) {
  return useQuery({ queryKey: ['issues', params], queryFn: () => api.get('/issues', { params }).then(r => r.data) });
}

export function useIssue(id: string) {
  return useQuery({ queryKey: ['issue', id], queryFn: () => api.get(`/issues/${id}`).then(r => r.data), enabled: !!id });
}

export function useTransitionIssue() {
  const qc = useQueryClient();
  return useMutation({ mutationFn: ({ id, ...data }: any) => api.patch(`/issues/${id}/transition`, data), onSuccess: () => qc.invalidateQueries({ queryKey: ['issue'] }) });
}

export function useCreateIssue() {
  const qc = useQueryClient();
  return useMutation({ mutationFn: (data: any) => api.post('/issues', data), onSuccess: () => qc.invalidateQueries({ queryKey: ['issues'] }) });
}

export function useFrameworks() {
  return useQuery({ queryKey: ['frameworks'], queryFn: () => api.get('/frameworks').then(r => r.data) });
}

export function useGapAnalysis(frameworkId: string) {
  return useQuery({ queryKey: ['gap-analysis', frameworkId], queryFn: () => api.get(`/frameworks/${frameworkId}/gap-analysis`).then(r => r.data), enabled: !!frameworkId });
}

export function useSuggestControls() {
  return useMutation({ mutationFn: (data: { threatId: string; assetId?: string }) => api.post('/mapping/suggest-controls', data).then(r => r.data) });
}

export function useClauses(frameworkId: string) {
  return useQuery({ queryKey: ['clauses', frameworkId], queryFn: () => api.get(`/frameworks/${frameworkId}/clauses`).then(r => r.data), enabled: !!frameworkId });
}

export function useTraceability(clauseId: string) {
  return useQuery({ queryKey: ['traceability', clauseId], queryFn: () => api.get(`/frameworks/clauses/${clauseId}/traceability`).then(r => r.data), enabled: !!clauseId });
}
