import { MaterialIcons } from '@expo/vector-icons';
import React from 'react';

export type IconName = React.ComponentProps<typeof MaterialIcons>['name'];

/** Biểu tượng Material (cùng bộ với "Material Symbols" của GUI.md). */
export function Icon(props: { name: IconName; size?: number; color?: string }) {
  return <MaterialIcons name={props.name} size={props.size ?? 24} color={props.color} />;
}
