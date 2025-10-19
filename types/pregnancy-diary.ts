/**
 * Pregnancy Diary Types
 * TypeScript interfaces cho Sổ thai kỳ
 */

/**
 * Lịch khám thai
 */
export interface PregnancyAppointment {
  id: string;
  date: string; // ISO date string
  description: string;
  completed?: boolean;
  result?: string; // Kết quả khám (nếu đã khám)
  createdAt?: string;
  updatedAt?: string;
}

/**
 * Giai đoạn tuần thai
 */
export interface PregnancyWeekPeriod {
  id: string;
  weekRange: string; // "5 - 8", "11 - 13", etc.
  description: string;
  appointments: PregnancyAppointment[];
}

/**
 * Request tạo lịch khám mới
 */
export interface CreateAppointmentRequest {
  weekPeriodId: string;
  date: string;
  description: string;
}

/**
 * Request cập nhật kết quả khám
 */
export interface UpdateAppointmentResultRequest {
  appointmentId: string;
  result: string;
  completed: boolean;
}

/**
 * Response từ API
 */
export interface PregnancyDiaryResponse {
  success: boolean;
  data: PregnancyWeekPeriod[];
  message?: string;
}

