/**
 * Report Reasons Configuration
 * Map UI labels to backend enum values
 */

export interface ReportReason {
  id: string;
  label: string;
  backendValue: 'spam' | 'inappropriate' | 'harassment' | 'misinformation' | 'other';
  description?: string;
}

export const REPORT_REASONS: ReportReason[] = [
  {
    id: 'inappropriate',
    label: 'Nội dung không phù hợp',
    backendValue: 'inappropriate',
    description: 'Nội dung khỏa thân, bạo lực hoặc gây khó chịu',
  },
  {
    id: 'spam',
    label: 'Spam hoặc quảng cáo',
    backendValue: 'spam',
    description: 'Quảng cáo, lừa đảo hoặc spam',
  },
  {
    id: 'misinformation',
    label: 'Thông tin sai lệch',
    backendValue: 'misinformation',
    description: 'Tin giả hoặc thông tin gây hiểu lầm',
  },
  {
    id: 'harassment',
    label: 'Ngôn từ bạo lực',
    backendValue: 'harassment',
    description: 'Quấy rối, đe dọa hoặc kỳ thị',
  },
  {
    id: 'copyright',
    label: 'Vi phạm bản quyền',
    backendValue: 'inappropriate',
    description: 'Sử dụng nội dung không được phép',
  },
  {
    id: 'other',
    label: 'Lý do khác',
    backendValue: 'other',
    description: 'Vấn đề khác cần xem xét',
  },
];
