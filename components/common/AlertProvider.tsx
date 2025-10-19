/**
 * Alert Provider
 * Wrap root app để hiển thị alerts globally
 */

import React from 'react';
import { CustomAlert, useAlert } from './CustomAlert';

export const AlertProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { alertProps } = useAlert();

  return (
    <>
      {children}
      <CustomAlert {...alertProps} />
    </>
  );
};
