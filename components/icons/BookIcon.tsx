/**
 * Book Icon Component
 * Custom icon giống với Figma design (vuesax/bulk/book)
 */

import React from 'react';
import Svg, { Path } from 'react-native-svg';

interface BookIconProps {
  size?: number;
  color?: string;
  focused?: boolean;
}

export const BookIcon: React.FC<BookIconProps> = ({ 
  size = 24, 
  color = '#576375',
  focused = false 
}) => {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      {/* Background paths with opacity 0.4 */}
      <Path
        d="M22 4.67V16.74C22 17.7 21.22 18.6 20.26 18.72L19.93 18.76C17.75 19.05 14.39 20.16 12.47 21.22C12.21 21.37 11.78 21.37 11.51 21.22L11.47 21.2C9.54997 20.14 6.20003 19.04 4.03003 18.76L3.73999 18.72C2.77999 18.6 2 17.7 2 16.74V4.66C2 3.47 2.96997 2.57 4.15997 2.67C6.25997 2.84 9.43997 3.9 11.22 5.01L11.47 5.16C11.76 5.34 12.24 5.34 12.53 5.16L12.7 5.05C14.48 3.95 17.65 2.89 19.75 2.72H19.83C21.02 2.62 22 3.51 22 4.67Z"
        fill={color}
        opacity={focused ? 1 : 0.4}
      />
      
      {/* Main paths */}
      <Path
        d="M12 5.49V20.49"
        stroke={color}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M7.75 8.49H5.5"
        stroke={color}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M8.5 11.49H5.5"
        stroke={color}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
};

