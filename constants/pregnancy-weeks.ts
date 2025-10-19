/**
 * Pregnancy Weeks Data
 * Dữ liệu chi tiết cho từng tuần thai kỳ (40 tuần)
 */

export interface PregnancyWeekData {
  week: number;
  weight: string;
  length: string;
  description: string;
  developmentHighlight: string;
}

/**
 * Dữ liệu 40 tuần thai kỳ
 * Nguồn: Y học thai sản và các nguồn tin cậy
 */
export const PREGNANCY_WEEKS_DATA: PregnancyWeekData[] = [
  // Tuần 0 (trước khi thụ thai)
  {
    week: 0,
    weight: '-',
    length: '-',
    description: 'Chưa thụ thai. Cơ thể đang chuẩn bị cho thai kỳ.',
    developmentHighlight: 'Giai đoạn chuẩn bị',
  },
  // Tuần 1-4: Thai nhi phát triển ban đầu
  {
    week: 1,
    weight: '-',
    length: '-',
    description: 'Tuần đầu tiên của chu kỳ kinh nguyệt. Cơ thể đang chuẩn bị rụng trứng.',
    developmentHighlight: 'Giai đoạn chuẩn bị thụ thai',
  },
  {
    week: 2,
    weight: '-',
    length: '-',
    description: 'Giai đoạn rụng trứng và thụ thai. Trứng được thụ tinh và bắt đầu hành trình.',
    developmentHighlight: 'Thụ tinh và làm tổ',
  },
  {
    week: 3,
    weight: '-',
    length: '< 0.1 cm',
    description: 'Thai nhi bắt đầu hình thành. Tế bào đang phân chia nhanh chóng.',
    developmentHighlight: 'Phôi bào bắt đầu phát triển',
  },
  {
    week: 4,
    weight: '< 1 g',
    length: '< 0.2 cm',
    description: 'Phôi thai hình thành nên. Mẹ có thể bắt đầu có dấu hiệu mang thai.',
    developmentHighlight: 'Phôi thai hình thành',
  },
  // Tuần 5-8: Hình thành các cơ quan chính
  {
    week: 5,
    weight: '< 1 g',
    length: '0.1-0.2 cm',
    description: 'Tim bé bắt đầu đập. Hệ thần kinh trung ương đang phát triển.',
    developmentHighlight: 'Tim bắt đầu đập',
  },
  {
    week: 6,
    weight: '< 1 g',
    length: '0.3-0.6 cm',
    description: 'Chồi tay chân bắt đầu xuất hiện. Mặt bé đang hình thành.',
    developmentHighlight: 'Chồi tay chân xuất hiện',
  },
  {
    week: 7,
    weight: '< 1 g',
    length: '0.8-1.0 cm',
    description: 'Bé có kích thước bằng hạt việt quất. Não đang phát triển nhanh.',
    developmentHighlight: 'Não phát triển nhanh',
  },
  {
    week: 8,
    weight: '1 g',
    length: '1.2-1.6 cm',
    description: 'Tay chân bé đang dài ra. Ngón tay ngón chân bắt đầu hình thành.',
    developmentHighlight: 'Ngón tay chân hình thành',
  },
  // Tuần 9-12: Hoàn thiện cơ quan
  {
    week: 9,
    weight: '2 g',
    length: '2.0-2.3 cm',
    description: 'Bé có thể cử động nhẹ. Cơ quan sinh dục đang hình thành.',
    developmentHighlight: 'Cơ quan sinh dục phát triển',
  },
  {
    week: 10,
    weight: '4 g',
    length: '3.0-3.5 cm',
    description: 'Bé không còn là phôi mà là thai nhi. Tay chân có thể uốn cong.',
    developmentHighlight: 'Chính thức là thai nhi',
  },
  {
    week: 11,
    weight: '7 g',
    length: '4.0-5.0 cm',
    description: 'Da bé trong suốt. Xương đang bắt đầu cứng lại.',
    developmentHighlight: 'Xương bắt đầu cứng',
  },
  {
    week: 12,
    weight: '14 g',
    length: '5.0-6.0 cm',
    description: 'Bé có thể há miệng, ngáp. Não đang phát triển mạnh.',
    developmentHighlight: 'Kết thúc tam cá nguyệt đầu',
  },
  // Tuần 13-16: Tam cá nguyệt thứ 2 bắt đầu
  {
    week: 13,
    weight: '23 g',
    length: '7.0-8.0 cm',
    description: 'Đầu bé đang to hơn cơ thể. Dây thanh quản hình thành.',
    developmentHighlight: 'Bắt đầu tam cá nguyệt thứ 2',
  },
  {
    week: 14,
    weight: '43 g',
    length: '8.5-9.5 cm',
    description: 'Bé có thể nhăn mặt. Gan bắt đầu tiết mật.',
    developmentHighlight: 'Cơ mặt phát triển',
  },
  {
    week: 15,
    weight: '70 g',
    length: '10.0-11.0 cm',
    description: 'Bé có thể nghe thấy giọng mẹ. Lông mày và tóc bắt đầu mọc.',
    developmentHighlight: 'Bé nghe được tiếng',
  },
  {
    week: 16,
    weight: '100 g',
    length: '11.0-12.0 cm',
    description: 'Đầu bé thẳng hơn. Cơ bắp phát triển mạnh.',
    developmentHighlight: 'Cơ bắp phát triển',
  },
  // Tuần 17-20: Cảm nhận thai động
  {
    week: 17,
    weight: '140 g',
    length: '13.0 cm',
    description: 'Bé có thể nghe được nhịp tim của mẹ. Mỡ bắt đầu tích tụ.',
    developmentHighlight: 'Nghe nhịp tim mẹ',
  },
  {
    week: 18,
    weight: '190 g',
    length: '14.0-15.0 cm',
    description: 'Mẹ có thể cảm nhận thai động. Bé đang ngáp và cử động nhiều.',
    developmentHighlight: 'Có thể cảm thai động',
  },
  {
    week: 19,
    weight: '240 g',
    length: '15.0-16.0 cm',
    description: 'Giác quan bé đang phát triển. Có thể phân biệt ánh sáng.',
    developmentHighlight: 'Giác quan phát triển',
  },
  {
    week: 20,
    weight: '300 g',
    length: '16.0-17.0 cm',
    description: 'Đây là mốc giữa thai kỳ. Bé đang nuốt nước ối.',
    developmentHighlight: 'Giữa thai kỳ',
  },
  // Tuần 21-24: Phát triển các giác quan
  {
    week: 21,
    weight: '360 g',
    length: '26.0-27.0 cm',
    description: 'Bé có thể nghe rõ giọng mẹ và nhạc. Chuyển động mạnh hơn.',
    developmentHighlight: 'Nghe rõ hơn',
  },
  {
    week: 22,
    weight: '430 g',
    length: '27.0-28.0 cm',
    description: 'Môi và mí mắt rõ hơn. Bé có chu kỳ ngủ - thức.',
    developmentHighlight: 'Chu kỳ ngủ thức',
  },
  {
    week: 23,
    weight: '501 g',
    length: '28.0-29.0 cm',
    description: 'Phổi đang phát triển. Da bé vẫn còn nhăn nheo.',
    developmentHighlight: 'Phổi phát triển',
  },
  {
    week: 24,
    weight: '600 g',
    length: '30.0 cm',
    description: 'Bé có nhiều cơ hội sống sót nếu sinh non. Não phát triển nhanh.',
    developmentHighlight: 'Khả năng sống sót tăng',
  },
  // Tuần 25-28: Kết thúc tam cá nguyệt 2
  {
    week: 25,
    weight: '660 g',
    length: '34.0 cm',
    description: 'Bé có thể mở mắt. Tóc đang mọc dài.',
    developmentHighlight: 'Mở mắt được',
  },
  {
    week: 26,
    weight: '760 g',
    length: '35.0 cm',
    description: 'Phổi đang tiết chất giúp hô hấp. Bé phản ứng với âm thanh.',
    developmentHighlight: 'Phổi trưởng thành hơn',
  },
  {
    week: 27,
    weight: '875 g',
    length: '36.0-37.0 cm',
    description: 'Kết thúc tam cá nguyệt thứ 2. Bé có thể nhận diện giọng mẹ.',
    developmentHighlight: 'Kết thúc tam cá nguyệt 2',
  },
  {
    week: 28,
    weight: '1000 g',
    length: '37.0-38.0 cm',
    description: 'Bắt đầu tam cá nguyệt cuối. Mi mắt đã hình thành.',
    developmentHighlight: 'Tam cá nguyệt cuối',
  },
  // Tuần 29-32: Tăng trưởng nhanh
  {
    week: 29,
    weight: '1150 g',
    length: '38.0-39.0 cm',
    description: 'Đầu bé đang lớn để chứa não đang phát triển.',
    developmentHighlight: 'Não phát triển mạnh',
  },
  {
    week: 30,
    weight: '1319 g',
    length: '39.0-40.0 cm',
    description: 'Da bé mịn hơn. Tủy xương sản xuất hồng cầu.',
    developmentHighlight: 'Da mịn màng hơn',
  },
  {
    week: 31,
    weight: '1502 g',
    length: '41.0 cm',
    description: 'Bé đang tập thở bằng nước ối. Cơ thể đang tích mỡ.',
    developmentHighlight: 'Tập thở',
  },
  {
    week: 32,
    weight: '1702 g',
    length: '42.0-43.0 cm',
    description: 'Lớp lông tơ bắt đầu rụng. Móng tay đã hoàn thiện.',
    developmentHighlight: 'Móng tay hoàn thiện',
  },
  // Tuần 33-36: Chuẩn bị chào đời
  {
    week: 33,
    weight: '1918 g',
    length: '43.0-44.0 cm',
    description: 'Xương đang cứng lại nhưng sọ vẫn mềm để dễ sinh.',
    developmentHighlight: 'Xương cứng lại',
  },
  {
    week: 34,
    weight: '2146 g',
    length: '45.0 cm',
    description: 'Hệ thần kinh trung ương trưởng thành. Phổi gần hoàn thiện.',
    developmentHighlight: 'Phổi gần hoàn thiện',
  },
  {
    week: 35,
    weight: '2383 g',
    length: '46.0-47.0 cm',
    description: 'Bé đang tăng cân nhanh. Thận đã hoàn thiện.',
    developmentHighlight: 'Tăng cân nhanh',
  },
  {
    week: 36,
    weight: '2622 g',
    length: '47.0-48.0 cm',
    description: 'Lớp mỡ bảo vệ đã hình thành. Bé có thể đã xoay đầu xuống.',
    developmentHighlight: 'Đầu xoay xuống',
  },
  // Tuần 37-40: Đủ tháng
  {
    week: 37,
    weight: '2859 g',
    length: '48.0-49.0 cm',
    description: 'Thai kỳ đủ tháng. Bé đã sẵn sàng chào đời bất cứ lúc nào.',
    developmentHighlight: 'Thai kỳ đủ tháng',
  },
  {
    week: 38,
    weight: '3083 g',
    length: '49.0-50.0 cm',
    description: 'Bé đang tăng 28g mỗi ngày. Cơ quan hoàn thiện.',
    developmentHighlight: 'Tăng cân đều đặn',
  },
  {
    week: 39,
    weight: '3288 g',
    length: '50.0-51.0 cm',
    description: 'Não đang hoàn thiện những phần cuối. Bé đã sẵn sàng.',
    developmentHighlight: 'Não hoàn thiện',
  },
  {
    week: 40,
    weight: '3462 g',
    length: '51.0-52.0 cm',
    description: 'Ngày dự sinh! Chúc mừng mẹ, bé sắp chào đời rồi!',
    developmentHighlight: 'Ngày dự sinh',
  },
];

/**
 * Get pregnancy week data by week number
 */
export const getWeekData = (week: number): PregnancyWeekData | null => {
  if (week < 0 || week > 40) {
    return null;
  }
  return PREGNANCY_WEEKS_DATA[week];
};

/**
 * Get all weeks as array for navigation
 */
export const getAllWeekNumbers = (): number[] => {
  return Array.from({ length: 41 }, (_, i) => i); // 0-40
};
