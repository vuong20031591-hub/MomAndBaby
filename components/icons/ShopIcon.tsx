/**
 * Shop Icon Component
 * Custom icon giống với Figma design (vuesax/bulk/shop)
 */

import React from 'react';
import Svg, { Path } from 'react-native-svg';

interface ShopIconProps {
  size?: number;
  color?: string;
  focused?: boolean;
}

export const ShopIcon: React.FC<ShopIconProps> = ({ 
  size = 24, 
  color = '#576375',
  focused = false 
}) => {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      {/* Background path with opacity 0.4 */}
      <Path
        d="M3.01001 11.22V15.71C3.01001 20.2 4.81001 22 9.30001 22H14.69C19.18 22 20.98 20.2 20.98 15.71V11.22"
        stroke={color}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity={focused ? 1 : 0.4}
      />
      
      {/* Main paths */}
      <Path
        d="M12 12C13.83 12 15.18 10.51 15 8.68L14.34 2H9.67001L9.00001 8.68C8.82001 10.51 10.17 12 12 12Z"
        fill={color}
      />
      <Path
        d="M18.31 12C20.33 12 21.81 10.36 21.61 8.35L21.33 5.6C20.97 3 19.97 2 17.35 2H14.3L15 9.01C15.17 10.66 16.66 12 18.31 12Z"
        fill={color}
        opacity={focused ? 1 : 0.6}
      />
      <Path
        d="M5.64001 12C7.29001 12 8.78001 10.66 8.94001 9.01L9.16001 6.8L9.64001 2H6.59001C3.97001 2 2.97001 3 2.61001 5.6L2.34001 8.35C2.14001 10.36 3.62001 12 5.64001 12Z"
        fill={color}
        opacity={focused ? 1 : 0.6}
      />
      <Path
        d="M12 17C10.33 17 9.5 17.83 9.5 19.5V22H14.5V19.5C14.5 17.83 13.67 17 12 17Z"
        fill={color}
      />
    </Svg>
  );
};

