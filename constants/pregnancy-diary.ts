/**
 * Pregnancy Diary Constants
 * Dữ liệu lịch khám thai kỳ theo tuần
 */

export interface PregnancyAppointment {
  id: string;
  date: string; // ISO date string
  description: string;
  completed?: boolean;
  result?: string; // Kết quả khám (nếu đã khám)
}

export interface PregnancyWeekPeriod {
  id: string;
  weekRange: string; // "5 - 8", "11 - 13", etc.
  description: string;
  appointments: PregnancyAppointment[];
}

/**
 * Dữ liệu lịch khám thai kỳ theo tuần
 * Nguồn: Bộ Y tế Việt Nam - Hướng dẫn khám thai định kỳ
 */
export const PREGNANCY_DIARY_DATA: PregnancyWeekPeriod[] = [
  {
    id: 'week-5-8',
    weekRange: '5 - 8',
    description:
      'Tính tuổi thai, tính BMI, xét nghiệm máu cơ bản (nhóm máu, bệnh lý), đánh giá nguy cơ sảy thai.',
    appointments: [
      {
        id: 'appt-1-1',
        date: '2025-01-15',
        description: 'Siêu âm thai, đánh giá sức khỏe',
      },
      {
        id: 'appt-1-2',
        date: '2025-01-22',
        description: 'Siêu âm đầu dò, xét nghiệm máu, xác định tim thai',
      },
      {
        id: 'appt-1-3',
        date: '2025-01-29',
        description: 'Siêu âm đánh giá phát triển, đo CRL',
      },
    ],
  },
  {
    id: 'week-11-13',
    weekRange: '11 - 13',
    description:
      'Siêu âm đo độ mờ da gáy (tầm soát hội chứng Down, Edward, Patau); Double test; đánh giá nguy cơ tiền sản giật.',
    appointments: [
      {
        id: 'appt-2-1',
        date: '2025-02-12',
        description: 'Siêu âm đo độ mờ da gáy (NT scan)',
      },
      {
        id: 'appt-2-2',
        date: '2025-02-19',
        description: 'Double test (xét nghiệm máu tầm soát)',
      },
      {
        id: 'appt-2-3',
        date: '2025-02-26',
        description: 'Đánh giá nguy cơ tiền sản giật',
      },
    ],
  },
  {
    id: 'week-16-22',
    weekRange: '16 - 22',
    description:
      'Kiểm tra thường quy; thực hiện Triple test (nếu chưa Double test); có thể chọc ối nếu cần đánh giá.',
    appointments: [
      {
        id: 'appt-3-1',
        date: '2025-03-19',
        description: 'Khám thai thường quy, đo huyết áp',
      },
      {
        id: 'appt-3-2',
        date: '2025-04-02',
        description: 'Triple test (nếu chưa Double test)',
      },
      {
        id: 'appt-3-3',
        date: '2025-04-16',
        description: 'Siêu âm hình thái thai nhi',
      },
    ],
  },
  {
    id: 'week-22-28',
    weekRange: '22 - 28',
    description:
      'Siêu âm 4D tầm soát dị tật thai nhi; tầm soát đái tháo đường; Tiêm vắc xin uốn ván mũi 1.',
    appointments: [
      {
        id: 'appt-4-1',
        date: '2025-04-30',
        description: 'Siêu âm 4D tầm soát dị tật',
      },
      {
        id: 'appt-4-2',
        date: '2025-05-14',
        description: 'Tầm soát đái tháo đường thai kỳ (OGTT)',
      },
      {
        id: 'appt-4-3',
        date: '2025-05-28',
        description: 'Tiêm vắc xin uốn ván mũi 1',
      },
    ],
  },
  {
    id: 'week-28-32',
    weekRange: '28 - 32',
    description:
      'Siêu âm quý 3 (phát hiện bất thường khởi phát muộn); theo dõi nguy cơ tiền sản giật; Tiêm vắc xin uốn ván mũi 2.',
    appointments: [
      {
        id: 'appt-5-1',
        date: '2025-06-11',
        description: 'Siêu âm quý 3, đánh giá phát triển thai',
      },
      {
        id: 'appt-5-2',
        date: '2025-06-25',
        description: 'Theo dõi nguy cơ tiền sản giật',
      },
      {
        id: 'appt-5-3',
        date: '2025-07-09',
        description: 'Tiêm vắc xin uốn ván mũi 2',
      },
    ],
  },
  {
    id: 'week-32-34',
    weekRange: '32 - 34',
    description:
      'Siêu âm (ước tính kích thước, ngôi thai, ối); xét nghiệm non-stress (NST).',
    appointments: [
      {
        id: 'appt-6-1',
        date: '2025-07-23',
        description: 'Siêu âm ước tính cân nặng thai, ngôi thai',
      },
      {
        id: 'appt-6-2',
        date: '2025-08-06',
        description: 'Xét nghiệm non-stress test (NST)',
      },
    ],
  },
  {
    id: 'week-34-36',
    weekRange: '34 - 36',
    description:
      'Kiểm tra thường quy; nuôi cấy dịch âm đạo tìm liên cầu khuẩn nhóm B.',
    appointments: [
      {
        id: 'appt-7-1',
        date: '2025-08-20',
        description: 'Khám thai thường quy',
      },
      {
        id: 'appt-7-2',
        date: '2025-09-03',
        description: 'Nuôi cấy dịch âm đạo (GBS)',
      },
    ],
  },
  {
    id: 'week-36-39',
    weekRange: '36 - 39',
    description:
      'Non-stress test; siêu âm chuẩn bị sinh; kiểm tra cổ tử cung; đánh giá khung xương chậu và tư vấn dấu hiệu sắp sinh.',
    appointments: [
      {
        id: 'appt-8-1',
        date: '2025-09-10',
        description: 'Non-stress test hàng tuần',
      },
      {
        id: 'appt-8-2',
        date: '2025-09-17',
        description: 'Siêu âm chuẩn bị sinh',
      },
      {
        id: 'appt-8-3',
        date: '2025-09-24',
        description: 'Kiểm tra cổ tử cung, đánh giá khung chậu',
      },
      {
        id: 'appt-8-4',
        date: '2025-10-01',
        description: 'Tư vấn dấu hiệu sắp sinh',
      },
    ],
  },
];

/**
 * Get pregnancy diary data for a specific week
 */
export const getPregnancyDiaryForWeek = (
  week: number
): PregnancyWeekPeriod | null => {
  // Find the period that contains this week
  for (const period of PREGNANCY_DIARY_DATA) {
    const [start, end] = period.weekRange.split(' - ').map(Number);
    if (week >= start && week <= end) {
      return period;
    }
  }
  return null;
};

/**
 * Get all pregnancy diary data
 */
export const getAllPregnancyDiary = (): PregnancyWeekPeriod[] => {
  return PREGNANCY_DIARY_DATA;
};

