import React from 'react';
import { Composition } from 'remotion';
import { AdpWealthReel, type AdpWealthReelProps } from './AdpWealthReel';
import { AutoEditedVideo } from './AutoEditedVideo';
import type { AutoEditedVideoProps, EditPlan } from './types';

export const DEFAULT_EDIT_PLAN: EditPlan = {
  preset: 'fully-motion-graphic',
  aspectRatio: '9:16',
  fps: 30,
  durationInFrames: 205,
  durationSec: 7,
  videoUrl: '',
  sfxBaseUrl: 'http://localhost:3456/sfx',
  sourceWidth: 1280,
  sourceHeight: 720,
  frameMode: 'blur-fit',
  colorGrade: 'minimal',
  sfxVolume: 0.75,
  hook: {
    enabled: true,
    title: '90% FASTER AUTO MOTION EDIT',
    subtitle: 'FULLY MOTION GRAPHIC',
    durationFrames: 68,
  },
  captions: [],
  scenes: [],
  zoomBeats: [{ startFrame: 0, endFrame: 60, fromScale: 1, toScale: 1.08 }],
  transitions: [{ frame: 95, type: 'slide', durationFrames: 12 }],
  statCard: {
    enabled: true,
    startFrame: 75,
    durationFrames: 65,
    label: 'RETENTION BOOST',
    value: '90%',
    bars: [38, 56, 72, 94],
  },
  mapCard: {
    enabled: false,
    startFrame: 130,
    durationFrames: 65,
    fromCity: 'Delhi',
    toCity: 'Bengaluru',
    label: 'Delhi → Bengaluru',
  },
  lowerThird: {
    enabled: true,
    startFrame: 45,
    durationFrames: 110,
    name: 'Creator Studio',
    role: '@autoedit.ai',
  },
  sfx: [],
};

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="AutoEditedVideo"
        component={AutoEditedVideo}
        durationInFrames={DEFAULT_EDIT_PLAN.durationInFrames}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{ editPlan: DEFAULT_EDIT_PLAN, isPreview: false }}
        calculateMetadata={({ props }) => {
          const plan = (props as AutoEditedVideoProps).editPlan || DEFAULT_EDIT_PLAN;
          const isVertical = plan.aspectRatio === '9:16';
          return {
            durationInFrames: Math.max(30, plan.durationInFrames || 205),
            fps: plan.fps || 30,
            width: isVertical ? 1080 : 1920,
            height: isVertical ? 1920 : 1080,
          };
        }}
      />
      <Composition
        id="AdpWealthReel"
        component={AdpWealthReel}
        durationInFrames={807}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={
          {
            videoUrl: 'http://localhost:3456/uploads/adp-wealth-clean.mp4',
            sfxBaseUrl: 'http://localhost:3456/sfx',
            isPreview: false,
          } satisfies AdpWealthReelProps
        }
      />
    </>
  );
};
