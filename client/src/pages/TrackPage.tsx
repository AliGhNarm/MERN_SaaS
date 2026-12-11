import React from 'react';
import { useParams } from 'react-router-dom';
import { LiveTrackerView } from '@/components/tracker/LiveTrackerView';

export const TrackPage: React.FC = () => {
  const { trackingCode } = useParams<{ trackingCode: string }>();
  return (
    <main>
      <LiveTrackerView trackingCode={trackingCode || 'ME-2026-1001'} />
    </main>
  );
};
