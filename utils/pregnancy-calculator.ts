/**
 * Pregnancy Calculator Utilities
 * Tính toán các thông tin liên quan đến thai kỳ
 */

/**
 * Tính tuần thai hiện tại dựa trên ngày dự sinh
 * @param dueDate - Ngày dự sinh (string ISO hoặc Date)
 * @returns Tuần thai hiện tại (0-40)
 */
export const calculateCurrentWeek = (dueDate: string | Date): number => {
  const due = typeof dueDate === 'string' ? new Date(dueDate) : dueDate;
  const today = new Date();
  
  // Tính số ngày còn lại đến ngày dự sinh
  const daysRemaining = Math.ceil((due.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
  
  // Thai kỳ = 280 ngày (40 tuần)
  // Tuần hiện tại = 40 - (số ngày còn lại / 7)
  const weeksRemaining = daysRemaining / 7;
  const currentWeek = Math.max(0, Math.min(40, Math.round(40 - weeksRemaining)));
  
  return currentWeek;
};

/**
 * Tính ngày bắt đầu và kết thúc của một tuần thai cụ thể
 * @param week - Số tuần (0-40)
 * @param dueDate - Ngày dự sinh
 * @returns Object chứa startDate và endDate
 */
export const getWeekDateRange = (week: number, dueDate: string | Date): { startDate: Date; endDate: Date } => {
  const due = typeof dueDate === 'string' ? new Date(dueDate) : dueDate;
  
  // Tính ngày bắt đầu tuần (từ ngày dự sinh trừ đi số tuần còn lại)
  const weeksFromDue = 40 - week;
  const daysFromDue = weeksFromDue * 7;
  
  const startDate = new Date(due);
  startDate.setDate(startDate.getDate() - daysFromDue);
  
  const endDate = new Date(startDate);
  endDate.setDate(endDate.getDate() + 6); // Tuần có 7 ngày (0-6)
  
  return { startDate, endDate };
};

/**
 * Format date range cho hiển thị
 * Ví dụ: "29 thg 9 - 5 thg 10"
 * @param startDate - Ngày bắt đầu
 * @param endDate - Ngày kết thúc
 * @returns String format đẹp
 */
export const formatWeekDateRange = (startDate: Date, endDate: Date): string => {
  const monthNames = [
    'thg 1', 'thg 2', 'thg 3', 'thg 4', 'thg 5', 'thg 6',
    'thg 7', 'thg 8', 'thg 9', 'thg 10', 'thg 11', 'thg 12'
  ];
  
  const startDay = startDate.getDate();
  const startMonth = monthNames[startDate.getMonth()];
  
  const endDay = endDate.getDate();
  const endMonth = monthNames[endDate.getMonth()];
  
  if (startDate.getMonth() === endDate.getMonth()) {
    // Cùng tháng: "1-7 thg 10"
    return `${startDay}-${endDay} ${endMonth}`;
  } else {
    // Khác tháng: "29 thg 9 - 5 thg 10"
    return `${startDay} ${startMonth} - ${endDay} ${endMonth}`;
  }
};

/**
 * Tính số ngày còn lại đến ngày dự sinh
 * @param dueDate - Ngày dự sinh
 * @returns Số ngày còn lại (0-280)
 */
export const calculateDaysRemaining = (dueDate: string | Date): number => {
  const due = typeof dueDate === 'string' ? new Date(dueDate) : dueDate;
  const today = new Date();
  
  const daysRemaining = Math.ceil((due.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
  
  return Math.max(0, Math.min(280, daysRemaining));
};

/**
 * Tính ngày hiện tại trong tuần (1-7)
 * @param dueDate - Ngày dự sinh
 * @param currentWeek - Tuần hiện tại
 * @returns Ngày trong tuần (1-7)
 */
export const calculateCurrentDayInWeek = (dueDate: string | Date, currentWeek: number): number => {
  const { startDate } = getWeekDateRange(currentWeek, dueDate);
  const today = new Date();
  
  const daysDiff = Math.ceil((today.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24));
  
  // Đảm bảo kết quả trong khoảng 1-7
  return Math.max(1, Math.min(7, daysDiff + 1));
};

/**
 * Tính tam cá nguyệt (1, 2, hoặc 3)
 * @param week - Số tuần
 * @returns Tam cá nguyệt (1, 2, hoặc 3)
 */
export const calculateTrimester = (week: number): 1 | 2 | 3 => {
  if (week <= 12) return 1;
  if (week <= 26) return 2;
  return 3;
};

/**
 * Tính phần trăm hoàn thành thai kỳ
 * @param week - Số tuần
 * @returns Phần trăm (0-100)
 */
export const calculatePercentComplete = (week: number): number => {
  return Math.round((week / 40) * 100);
};

/**
 * Kiểm tra xem một tuần có phải là tuần hiện tại không
 * @param week - Số tuần cần kiểm tra
 * @param currentWeek - Tuần hiện tại
 * @returns true nếu là tuần hiện tại
 */
export const isCurrentWeek = (week: number, currentWeek: number): boolean => {
  return week === currentWeek;
};

/**
 * Tính ngày thụ thai ước tính
 * @param dueDate - Ngày dự sinh
 * @returns Ngày thụ thai
 */
export const calculateConceptionDate = (dueDate: string | Date): Date => {
  const due = typeof dueDate === 'string' ? new Date(dueDate) : dueDate;
  const conceptionDate = new Date(due);
  conceptionDate.setDate(conceptionDate.getDate() - 280); // 40 tuần = 280 ngày
  return conceptionDate;
};
