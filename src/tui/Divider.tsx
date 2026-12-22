import { ink } from './ink-host'; // #819: Ink parts from App, so lazy chunks sharing Divider import no Ink
import React from 'react';
import { theme } from './theme';

interface DividerProps {
  height: number;
}

/**
 * Vertical divider: a single-column "│" line spanning `height` rows.
 */
export function Divider({ height }: DividerProps): React.JSX.Element {
  const { Box, Text } = ink;
  return (
    <Box width={1} height={height} flexDirection="column">
      <Text {...theme.muted}>
        {Array.from({ length: Math.max(0, height) }, () => '│').join('\n')}
      </Text>
    </Box>
  );
}

export default Divider;
