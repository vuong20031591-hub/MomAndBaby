/**
 * Select Account Types
 */

export type AccountType = 'pregnant' | 'family';

export interface AccountOption {
  id: AccountType;
  title: string;
  description: string;
  backgroundColor: string;
  textColor: string;
  hasBackgroundImage?: boolean;
  backgroundImage?: any;
}

