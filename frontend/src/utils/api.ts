import axios from 'axios';
import type { NotePublishRequest, NotePublishResponse } from '@/types/note';

const apiClient = axios.create({
  baseURL: '/api',
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const publishNote = async (
  request: NotePublishRequest
): Promise<NotePublishResponse> => {
  try {
    const response = await apiClient.post<NotePublishResponse>(
      '/note/publish',
      request
    );
    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error) && error.response) {
      return {
        success: false,
        noteId: 0,
        message: error.response.data?.message || '发布失败，请稍后重试',
        sanitizedHtml: '',
      };
    }
    return {
      success: false,
      noteId: 0,
      message: '网络错误，请检查网络连接',
      sanitizedHtml: '',
    };
  }
};

export default apiClient;
