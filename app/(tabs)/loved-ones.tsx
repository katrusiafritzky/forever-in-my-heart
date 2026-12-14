import React from 'react';

import { AppText } from '@/components/ui/AppText';
import { BrandMark } from '@/components/ui/BrandMark';
import { PhaseBadge } from '@/components/ui/PhaseBadge';
import { Screen } from '@/components/ui/Screen';

export default function LovedOnesScreen() {
  return (
    <Screen>
      <BrandMark />
      <PhaseBadge label="Placeholder — Phase 4/7 (not built)" />
      <AppText variant="title" weight="semibold">
        My Loved Ones
      </AppText>
      <AppText variant="body">
        Local contacts and collections will live here. Relationship fields are optional.
        Consent-based sharing is deferred. No real contacts are stored in Phase 1.
      </AppText>
      <AppText variant="caption" tone="muted">
        Planned later: local collections, optional relationship labels, consent-based sharing after
        review.
      </AppText>
    </Screen>
  );
}
