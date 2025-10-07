/**
 * CustomDatePicker Component
 * Custom date picker with project design
 */

import {
  BorderRadius,
  FontSizes,
  PregnancyInfoColors,
  scaleSize,
  Spacing,
} from '@/constants/pregnancy-info';
import { LinearGradient } from 'expo-linear-gradient';
import React, { Component } from 'react';
import {
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import Svg, { Path } from 'react-native-svg';

interface CustomDatePickerProps {
  visible: boolean;
  date: Date | null;
  title: string;
  onConfirm: (date: Date) => void;
  onCancel: () => void;
}

interface CustomDatePickerState {
  selectedDate: Date;
  currentMonth: Date;
  showMonthPicker: boolean;
  showYearPicker: boolean;
}

// Arrow icons
const ChevronLeftIcon: React.FC = () => (
  <Svg width={scaleSize(24)} height={scaleSize(24)} viewBox="0 0 24 24" fill="none">
    <Path d="M15 18L9 12L15 6" stroke={PregnancyInfoColors.black} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
  </Svg>
);

const ChevronRightIcon: React.FC = () => (
  <Svg width={scaleSize(24)} height={scaleSize(24)} viewBox="0 0 24 24" fill="none">
    <Path d="M9 18L15 12L9 6" stroke={PregnancyInfoColors.black} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
  </Svg>
);

export class CustomDatePicker extends Component<CustomDatePickerProps, CustomDatePickerState> {
  private yearScrollViewRef: ScrollView | null = null;
  private yearItemLayouts: Map<number, number> = new Map();

  constructor(props: CustomDatePickerProps) {
    super(props);
    const initialDate = props.date || new Date();
    this.state = {
      selectedDate: initialDate,
      currentMonth: new Date(initialDate.getFullYear(), initialDate.getMonth(), 1),
      showMonthPicker: false,
      showYearPicker: false,
    };
  }

  componentDidUpdate(prevProps: CustomDatePickerProps) {
    if (this.props.date !== prevProps.date && this.props.date) {
      this.setState({
        selectedDate: this.props.date,
        currentMonth: new Date(this.props.date.getFullYear(), this.props.date.getMonth(), 1),
      });
    }
  }

  getDaysInMonth = (date: Date): number => {
    return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  };

  getFirstDayOfMonth = (date: Date): number => {
    return new Date(date.getFullYear(), date.getMonth(), 1).getDay();
  };

  handlePrevMonth = () => {
    this.setState(prevState => ({
      currentMonth: new Date(prevState.currentMonth.getFullYear(), prevState.currentMonth.getMonth() - 1, 1),
    }));
  };

  handleNextMonth = () => {
    this.setState(prevState => ({
      currentMonth: new Date(prevState.currentMonth.getFullYear(), prevState.currentMonth.getMonth() + 1, 1),
    }));
  };

  handleSelectDate = (day: number) => {
    const newDate = new Date(
      this.state.currentMonth.getFullYear(),
      this.state.currentMonth.getMonth(),
      day
    );
    this.setState({ selectedDate: newDate });
  };

  handleConfirm = () => {
    this.props.onConfirm(this.state.selectedDate);
  };

  handleShowMonthPicker = () => {
    this.setState({ showMonthPicker: true, showYearPicker: false });
  };

  handleShowYearPicker = () => {
    this.setState({ showYearPicker: true, showMonthPicker: false }, () => {
      // Scroll to current year after layout
      setTimeout(() => {
        if (this.yearScrollViewRef) {
          const currentYear = this.state.currentMonth.getFullYear();
          const scrollY = this.yearItemLayouts.get(currentYear);

          if (scrollY !== undefined) {
            console.log('Scroll to year:', currentYear, 'scrollY:', scrollY);
            this.yearScrollViewRef.scrollTo({ y: Math.max(0, scrollY - 100), animated: true });
          }
        }
      }, 500);
    });
  };

  handleSelectMonth = (month: number) => {
    this.setState(prevState => ({
      currentMonth: new Date(prevState.currentMonth.getFullYear(), month, 1),
      showMonthPicker: false,
    }));
  };

  handleSelectYear = (year: number) => {
    this.setState(prevState => ({
      currentMonth: new Date(year, prevState.currentMonth.getMonth(), 1),
      showYearPicker: false,
    }));
  };

  isSelectedDate = (day: number): boolean => {
    const { selectedDate, currentMonth } = this.state;
    return (
      selectedDate.getDate() === day &&
      selectedDate.getMonth() === currentMonth.getMonth() &&
      selectedDate.getFullYear() === currentMonth.getFullYear()
    );
  };

  isToday = (day: number): boolean => {
    const today = new Date();
    const { currentMonth } = this.state;
    return (
      today.getDate() === day &&
      today.getMonth() === currentMonth.getMonth() &&
      today.getFullYear() === currentMonth.getFullYear()
    );
  };

  renderMonthPicker = () => {
    const { currentMonth } = this.state;
    const months = [
      'Tháng 1', 'Tháng 2', 'Tháng 3', 'Tháng 4',
      'Tháng 5', 'Tháng 6', 'Tháng 7', 'Tháng 8',
      'Tháng 9', 'Tháng 10', 'Tháng 11', 'Tháng 12'
    ];

    return (
      <ScrollView style={styles.pickerContainer} showsVerticalScrollIndicator={false}>
        <View style={styles.pickerGrid}>
          {months.map((month, index) => (
            <View key={index} style={styles.pickerItem}>
              {currentMonth.getMonth() === index ? (
                <TouchableOpacity
                  style={[styles.pickerItemInner, { backgroundColor: 'transparent' }]}
                  onPress={() => this.handleSelectMonth(index)}
                  activeOpacity={0.7}>
                  <LinearGradient
                    colors={PregnancyInfoColors.gradient}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={styles.pickerItemGradient}>
                    <Text style={styles.pickerItemTextSelected}>{month}</Text>
                  </LinearGradient>
                </TouchableOpacity>
              ) : (
                <TouchableOpacity
                  style={styles.pickerItemInner}
                  onPress={() => this.handleSelectMonth(index)}
                  activeOpacity={0.7}>
                  <Text style={styles.pickerItemText}>{month}</Text>
                </TouchableOpacity>
              )}
            </View>
          ))}
        </View>
      </ScrollView>
    );
  };

  renderYearPicker = () => {
    const { currentMonth } = this.state;
    const currentYear = currentMonth.getFullYear();
    const years: number[] = [];

    // Generate years from 1900 to currentYear + 100
    const startYear = 1900;
    const endYear = currentYear + 100;
    for (let i = startYear; i <= endYear; i++) {
      years.push(i);
    }

    return (
      <ScrollView
        ref={(ref) => { this.yearScrollViewRef = ref; }}
        style={styles.pickerContainer}
        showsVerticalScrollIndicator={false}>
        <View style={styles.pickerGrid}>
          {years.map((year) => (
            <View
              key={year}
              style={styles.pickerItem}
              onLayout={(event) => {
                const { y } = event.nativeEvent.layout;
                this.yearItemLayouts.set(year, y);
              }}>
              {currentYear === year ? (
                <TouchableOpacity
                  style={[styles.pickerItemInner, { backgroundColor: 'transparent' }]}
                  onPress={() => this.handleSelectYear(year)}
                  activeOpacity={0.7}>
                  <LinearGradient
                    colors={PregnancyInfoColors.gradient}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={styles.pickerItemGradient}>
                    <Text style={styles.pickerItemTextSelected}>{year}</Text>
                  </LinearGradient>
                </TouchableOpacity>
              ) : (
                <TouchableOpacity
                  style={styles.pickerItemInner}
                  onPress={() => this.handleSelectYear(year)}
                  activeOpacity={0.7}>
                  <Text style={styles.pickerItemText}>{year}</Text>
                </TouchableOpacity>
              )}
            </View>
          ))}
        </View>
      </ScrollView>
    );
  };

  renderCalendar = () => {
    const { currentMonth } = this.state;
    const daysInMonth = this.getDaysInMonth(currentMonth);
    const firstDay = this.getFirstDayOfMonth(currentMonth);

    const days: (number | null)[] = [];

    // Add empty cells for days before the first day of month
    for (let i = 0; i < firstDay; i++) {
      days.push(null);
    }

    // Add days of the month
    for (let i = 1; i <= daysInMonth; i++) {
      days.push(i);
    }

    const weeks: (number | null)[][] = [];
    for (let i = 0; i < days.length; i += 7) {
      weeks.push(days.slice(i, i + 7));
    }

    return (
      <View style={styles.calendar}>
        {/* Weekday headers */}
        <View style={styles.weekdayRow}>
          {['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'].map((day, index) => (
            <View key={index} style={styles.weekdayCell}>
              <Text style={styles.weekdayText}>{day}</Text>
            </View>
          ))}
        </View>

        {/* Calendar days */}
        {weeks.map((week, weekIndex) => (
          <View key={weekIndex} style={styles.weekRow}>
            {week.map((day, dayIndex) => (
              <View key={dayIndex} style={styles.dayCell}>
                {day !== null && (
                  <TouchableOpacity
                    onPress={() => this.handleSelectDate(day)}
                    style={[
                      styles.dayButton,
                      this.isSelectedDate(day) && styles.selectedDay,
                      this.isToday(day) && !this.isSelectedDate(day) && styles.todayDay,
                    ]}
                    activeOpacity={0.7}>
                    {this.isSelectedDate(day) ? (
                      <LinearGradient
                        colors={PregnancyInfoColors.gradient}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 1 }}
                        style={styles.selectedDayGradient}>
                        <Text style={styles.selectedDayText}>{day}</Text>
                      </LinearGradient>
                    ) : (
                      <Text
                        style={[
                          styles.dayText,
                          this.isToday(day) && styles.todayText,
                        ]}>
                        {day}
                      </Text>
                    )}
                  </TouchableOpacity>
                )}
              </View>
            ))}
          </View>
        ))}
      </View>
    );
  };

  render() {
    const { visible, title, onCancel } = this.props;
    const { currentMonth, showMonthPicker, showYearPicker } = this.state;

    const monthNames = [
      'Tháng 1', 'Tháng 2', 'Tháng 3', 'Tháng 4', 'Tháng 5', 'Tháng 6',
      'Tháng 7', 'Tháng 8', 'Tháng 9', 'Tháng 10', 'Tháng 11', 'Tháng 12'
    ];

    return (
      <Modal
        visible={visible}
        transparent
        animationType="fade"
        onRequestClose={onCancel}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            {/* Header */}
            <View style={styles.header}>
              <Text style={styles.title}>{title}</Text>
            </View>

            {/* Month/Year selector */}
            <View style={styles.monthSelector}>
              <TouchableOpacity onPress={this.handlePrevMonth} style={styles.monthButton}>
                <ChevronLeftIcon />
              </TouchableOpacity>

              <View style={styles.monthYearContainer}>
                <TouchableOpacity onPress={this.handleShowMonthPicker} activeOpacity={0.7}>
                  <Text style={styles.monthText}>
                    {monthNames[currentMonth.getMonth()]}
                  </Text>
                </TouchableOpacity>
                <Text style={styles.monthText}> </Text>
                <TouchableOpacity onPress={this.handleShowYearPicker} activeOpacity={0.7}>
                  <Text style={styles.monthText}>
                    {currentMonth.getFullYear()}
                  </Text>
                </TouchableOpacity>
              </View>

              <TouchableOpacity onPress={this.handleNextMonth} style={styles.monthButton}>
                <ChevronRightIcon />
              </TouchableOpacity>
            </View>

            {/* Calendar / Month Picker / Year Picker */}
            {showMonthPicker ? this.renderMonthPicker() : showYearPicker ? this.renderYearPicker() : this.renderCalendar()}

            {/* Buttons */}
            <View style={styles.buttonContainer}>
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={onCancel}
                activeOpacity={0.8}>
                <Text style={styles.cancelButtonText}>Hủy</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.confirmButton}
                onPress={this.handleConfirm}
                activeOpacity={0.8}>
                <LinearGradient
                  colors={PregnancyInfoColors.gradient}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.confirmGradient}>
                  <Text style={styles.confirmButtonText}>Xác nhận</Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    );
  }
}




const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: Spacing.xl,
  },
  modalContent: {
    backgroundColor: PregnancyInfoColors.white,
    borderRadius: BorderRadius.lg,
    width: '100%',
    maxWidth: scaleSize(360),
    paddingBottom: Spacing.xl,
  },
  header: {
    paddingVertical: Spacing.lg,
    paddingHorizontal: Spacing.xl,
    borderBottomWidth: 1,
    borderBottomColor: PregnancyInfoColors.neutralLight,
  },
  title: {
    fontSize: FontSizes.xl,
    fontWeight: '600',
    color: PregnancyInfoColors.black,
    textAlign: 'center',
  },
  monthSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.lg,
  },
  monthButton: {
    padding: Spacing.sm,
  },
  monthYearContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  monthText: {
    fontSize: FontSizes.xl,
    fontWeight: '600',
    color: PregnancyInfoColors.black,
  },
  calendar: {
    paddingHorizontal: Spacing.xl,
  },
  weekdayRow: {
    flexDirection: 'row',
    marginBottom: Spacing.sm,
  },
  weekdayCell: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: Spacing.sm,
  },
  weekdayText: {
    fontSize: scaleSize(12),
    fontWeight: '600',
    color: PregnancyInfoColors.neutral,
  },
  weekRow: {
    flexDirection: 'row',
    marginBottom: Spacing.xs,
  },
  dayCell: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: Spacing.xs,
  },
  dayButton: {
    width: scaleSize(36),
    height: scaleSize(36),
    borderRadius: scaleSize(18),
    alignItems: 'center',
    justifyContent: 'center',
  },
  selectedDay: {
    overflow: 'hidden',
  },
  selectedDayGradient: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: scaleSize(18),
  },
  selectedDayText: {
    fontSize: FontSizes.md,
    fontWeight: '600',
    color: PregnancyInfoColors.white,
  },
  todayDay: {
    borderWidth: 1,
    borderColor: PregnancyInfoColors.primary,
  },
  dayText: {
    fontSize: FontSizes.md,
    color: PregnancyInfoColors.black,
  },
  todayText: {
    color: PregnancyInfoColors.primary,
    fontWeight: '600',
  },
  buttonContainer: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.lg,
    gap: Spacing.md,
  },
  cancelButton: {
    flex: 1,
    paddingVertical: scaleSize(14),
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: PregnancyInfoColors.neutral,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelButtonText: {
    fontSize: FontSizes.md,
    fontWeight: '600',
    color: PregnancyInfoColors.neutral,
  },
  confirmButton: {
    flex: 1,
    borderRadius: BorderRadius.md,
    overflow: 'hidden',
  },
  confirmGradient: {
    paddingVertical: scaleSize(14),
    alignItems: 'center',
    justifyContent: 'center',
  },
  confirmButtonText: {
    fontSize: FontSizes.md,
    fontWeight: '600',
    color: PregnancyInfoColors.white,
  },
  pickerContainer: {
    maxHeight: scaleSize(300),
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.lg,
  },
  pickerGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -Spacing.xs,
  },
  pickerItem: {
    width: `${100 / 3}%` as any,
    paddingVertical: scaleSize(12),
    paddingHorizontal: Spacing.xs,
    marginBottom: Spacing.md,
  },
  pickerItemInner: {
    borderRadius: BorderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: PregnancyInfoColors.neutralLight,
    paddingVertical: scaleSize(12),
    minHeight: scaleSize(44),
    overflow: 'hidden',
  },
  pickerItemGradient: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: BorderRadius.md,
  },
  pickerItemText: {
    fontSize: FontSizes.md,
    color: PregnancyInfoColors.black,
  },
  pickerItemTextSelected: {
    fontSize: FontSizes.md,
    fontWeight: '600',
    color: PregnancyInfoColors.white,
  },
});
