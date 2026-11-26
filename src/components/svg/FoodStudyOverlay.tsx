import { useId, type JSX } from 'react';
import type { FoodType } from '../../content/foods';

export interface FoodStudyOverlayProps {
  activeFood: FoodType;
}

const FOOD_PATHS: Record<FoodType, readonly string[]> = {
  stroopwafel: [
    'M 60 160 A 100 100 0 1 0 260 160 A 100 100 0 1 0 60 160',
    'M 70 160 A 90 90 0 1 0 250 160 A 90 90 0 1 0 70 160',
    'M 40 110 L 210 280 M 50 70 L 250 270 M 80 45 L 275 240 M 115 30 L 285 200 M 155 20 L 295 160',
    'M 40 210 L 210 40 M 50 250 L 250 50 M 80 275 L 275 80 M 115 290 L 285 120 M 155 300 L 295 160',
  ],
  poffertjes: [
    'M 42 192 A 118 60 0 1 0 278 192 A 118 60 0 1 0 42 192',
    'M 75 170 Q 100 110 125 170 Q 100 186 75 170',
    'M 127 145 Q 153 83 179 145 Q 153 164 127 145',
    'M 185 172 Q 212 109 239 172 Q 212 192 185 172',
    'M 110 206 Q 137 142 164 206 Q 137 226 110 206',
    'M 172 219 Q 198 156 224 219 Q 198 237 172 219',
    'M 107 133 l 1 1 M 155 115 l 1 1 M 210 145 l 1 1 M 144 181 l 1 1',
  ],
  appeltaart: [
    'M 58 150 L 222 104 Q 252 116 262 146 Z',
    'M 58 150 V 222 L 262 218 V 146',
    'M 88 182 Q 103 164 118 182 Q 103 200 88 182 M 148 178 Q 164 160 180 178 Q 164 198 148 178 M 206 184 Q 220 168 236 184 Q 220 202 206 184',
    'M 70 140 Q 60 112 88 104 Q 82 82 110 82 Q 130 68 142 92 Q 164 96 152 122 Q 132 142 100 138 Q 84 148 70 140',
  ],
  tompouce: [
    'M 66 119 Q 64 109 77 106 L 214 86 Q 224 85 232 93 L 263 129 L 117 153 Z',
    'M 66 119 V 210 L 117 248 L 263 223 V 129 M 117 153 V 248',
    'M 67 136 L 117 171 L 262 147 M 67 192 L 117 229 L 262 205',
    'M 77 128 L 117 156 L 250 134 M 79 202 L 116 235 L 250 214',
    'M 94 114 Q 126 104 160 108 Q 186 107 219 99',
  ],
  friet: [
    'M 58 172 L 262 172 L 240 262 L 80 262 Z',
    'M 58 172 Q 160 188 262 172',
    'M 80 170 L 104 98 M 108 172 L 122 84 M 140 172 L 146 76 M 178 172 L 172 80 M 208 172 L 198 90 M 238 170 L 220 102',
    'M 116 130 Q 120 98 160 100 Q 204 98 206 130 Q 182 144 160 138 Q 136 146 116 130',
    'M 128 114 l 8 -4 M 176 110 l 7 3 M 150 122 l 6 -5 M 192 124 l 5 4',
  ],
};

export function FoodStudyOverlay({ activeFood }: FoodStudyOverlayProps): JSX.Element {
  const clipId = useId();
  return (
    <svg data-testid="food-study-overlay" data-food={activeFood} aria-hidden="true"
      viewBox="0 0 320 320" className="h-full w-full" fill="none"
      stroke="var(--color-gold)" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <defs><clipPath id={clipId}><circle cx="160" cy="160" r="102" /></clipPath></defs>
      <g data-testid="food-study-glow" className="golden-line-glow">
        <g key={activeFood}>
          <g clipPath={activeFood === 'stroopwafel' ? `url(#${clipId})` : undefined}>
            {FOOD_PATHS[activeFood].map((d) => <path key={d} d={d} className="js-draw-path" />)}
          </g>
          <path d="M 47 266 Q 160 285 273 266" stroke="var(--color-amber)" strokeDasharray="5 7" className="js-draw-path" />
        </g>
      </g>
    </svg>
  );
}
