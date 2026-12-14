export type PresetId =
  | 'fully-motion-graphic'
  | 'text-animation'
  | 'podcast-feel'
  | 'cinematic-feel'
  | 'gaming-feel'
  | 'simple-captions'
  | 'vox-documentary';

export type AspectRatio = '9:16' | '16:9';

export type ColorGrade =
  | 'minimal'
  | 'cinematic'
  | 'teal-orange'
  | 'luxury-dark'
  | 'editorial-warm'
  | 'none';

export type FrameMode = 'cover' | 'blur-fit';

export type MotionIntensity = 'auto' | 'minimal' | 'balanced' | 'full';

export type VideoGenre = 'storytelling' | 'explainer' | 'talking-head' | 'gaming';

export interface GenreInfo {
  genre: VideoGenre;
  label: string;
  recommendedTheme: PresetId;
  recommendedIntensity: Exclude<MotionIntensity, 'auto'>;
  effectiveIntensity?: Exclude<MotionIntensity, 'auto'>;
  reason: string;
}

export type SceneVisualType =
  | 'hook'
  | 'vs-battle'
  | 'nested-umbrella'
  | 'no-stamp'
  | 'line-chart'
  | 'dual-curve'
  | 'checklist-gauge'
  | 'outro-cta'
  | 'broll-card'
  | 'kinetic-burst'
  | 'motion-ui'
  | 'stat-chart'
  | 'animated-map'
  | 'newspaper-card'
  | 'speaker-focus';

export type SceneLayout =
  | 'full-broll'
  | 'pip-stage'
  | 'floating-card'
  | 'full-video';

export interface SceneItem {
  id: string;
  startFrame: number;
  endFrame: number;
  spokenText: string;
  headline: string;
  highlightWord: string;
  visualType: SceneVisualType;
  layout: SceneLayout;
  motionBadge: string;
  searchQuery: string;
  assetUrl: string;
  assetSource: string;
  cardData?: Record<string, unknown>;
  userLockedVisual?: boolean;
}

export interface CaptionWord {
  text: string;
  startMs: number;
  endMs: number;
  highlight: boolean;
}

export interface CaptionPhrase {
  id: string;
  startMs: number;
  endMs: number;
  words: CaptionWord[];
}

export interface ZoomBeat {
  startFrame: number;
  endFrame: number;
  fromScale: number;
  toScale: number;
}

export interface TransitionCue {
  frame: number;
  type: 'slide' | 'bokeh' | 'light-leak' | 'ink' | 'zoom-blur' | 'glitch';
  durationFrames: number;
}

export interface SfxCue {
  frame: number;
  file:
    | 'impact.wav'
    | 'whoosh.wav'
    | 'pop.wav'
    | 'riser.wav'
    | 'glitch.wav'
    | 'typewriter.wav'
    | 'shimmer.wav';
  volume: number;
}

export interface EditPlan {
  preset: PresetId;
  aspectRatio: AspectRatio;
  fps: number;
  durationInFrames: number;
  durationSec: number;
  motionIntensity?: MotionIntensity;
  genreInfo?: GenreInfo;
  videoUrl: string;
  sfxBaseUrl: string;
  sourceWidth: number;
  sourceHeight: number;
  frameMode: FrameMode;
  colorGrade: ColorGrade;
  sfxVolume: number;
  brandName?: string;
  brandTagline?: string;
  bgmUrl?: string;
  bgmVolume?: number;
  hook: {
    enabled: boolean;
    title: string;
    subtitle: string;
    durationFrames: number;
  };
  captions: CaptionPhrase[];
  scenes: SceneItem[];
  zoomBeats: ZoomBeat[];
  transitions: TransitionCue[];
  statCard: {
    enabled: boolean;
    startFrame: number;
    durationFrames: number;
    label: string;
    value: string;
    bars: number[];
  };
  mapCard: {
    enabled: boolean;
    startFrame: number;
    durationFrames: number;
    fromCity: string;
    toCity: string;
    label: string;
  };
  lowerThird: {
    enabled: boolean;
    startFrame: number;
    durationFrames: number;
    name: string;
    role: string;
  };
  sfx: SfxCue[];
}

export type AutoEditedVideoProps = {
  editPlan: EditPlan;
  isPreview?: boolean;
};
