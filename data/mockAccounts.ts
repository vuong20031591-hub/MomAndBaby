/**
 * Mock data for testing
 * Dữ liệu giả lập để test
 */

export interface MotherAccount {
  phoneNumber: string;
  fullName: string;
  avatar: string;
}

/**
 * Mock mother accounts
 */
export const mockMotherAccounts: MotherAccount[] = [
  {
    phoneNumber: '0397707745',
    fullName: 'Nguyễn Thị Mẹ',
    avatar: require('@/assets/images/find-mother-account/avatar.png'),
  },
];

/**
 * Find mother account by phone number
 */
export const findMotherAccount = (phoneNumber: string): MotherAccount | null => {
  const account = mockMotherAccounts.find(acc => acc.phoneNumber === phoneNumber);
  return account || null;
};

