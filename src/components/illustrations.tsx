import Svg, { Circle, Ellipse, G, Path, Rect, Text as SvgText } from 'react-native-svg';

import { OUTFITS, Person } from './figure';

import { fonts } from '@/constants/theme';
import { COACHING, EXERCISE_POSES, SIDE_STRETCH, SKIPPING } from '@/lib/poses';

function Bottle({ x, y, color }: { x: number; y: number; color: string }) {
  return (
    <G x={x} y={y}>
      <Rect x={2} y={0} width={8} height={6} rx={2} fill="#5b6b3a" />
      <Path d="M2 6h8c3 4 2 7 1 10l1 16c0 2-1 3-3 3H3c-2 0-3-1-3-3l1-16C0 13-1 10 2 6" fill={color} />
    </G>
  );
}

function Cloud({ x, y }: { x: number; y: number }) {
  return (
    <G x={x} y={y}>
      <Path d="M0 10c3-6 8-5 10-3 2-8 13-8 15-1 5-3 10 0 11 4z" fill="#d9f1fb" />
    </G>
  );
}

export function StartIllustration() {
  return (
    <Svg width="100%" height="100%" viewBox="0 0 260 200">
      <Path d="M8 158h244l-14-18H26z" fill="#e4e3f5" />
      <Path d="M212 58l-10 96M216 58v80M220 58l12 96" stroke="#b08a45" strokeWidth={4} />
      <Path d="M202 16h30l6 38h-42z" fill="#e4d5b4" />
      <Path d="M42 138v14M196 138v14" stroke="#8a5a34" strokeWidth={8} />
      <Rect x={36} y={56} width={166} height={60} rx={14} fill="#5d458f" />
      <Rect x={28} y={98} width={182} height={44} rx={12} fill="#7c62b3" />
      <Rect x={14} y={74} width={34} height={68} rx={16} fill="#8a70c0" />
      <Rect x={190} y={74} width={34} height={68} rx={16} fill="#8a70c0" />
      <Rect x={150} y={72} width={28} height={28} rx={4} fill="#f6cf5b" transform="rotate(6 164 86)" />
      <Rect x={136} y={84} width={26} height={16} rx={4} fill="#57a39b" />
      <Rect x={54} y={64} width={42} height={28} rx={3} fill="#3a3a44" />
      <Rect x={57} y={67} width={36} height={22} fill="#bfe6e8" />
      <Path d="M52 92h46l5 7H47z" fill="#c9c9d2" />
      <Path d="M34 188h192l-20-26H54z" fill="#8f97dc" />
      <Path d="M52 183h156l-13-16H65z" fill="#6166b8" />
      <G x={24} y={39}>
        <Person pose={SIDE_STRETCH} outfit={OUTFITS.yellow} />
      </G>
    </Svg>
  );
}

export function PaceIllustration() {
  return (
    <Svg width="100%" height="100%" viewBox="0 0 260 200">
      <Circle cx={212} cy={22} r={13} fill="#fdeca6" />
      <Cloud x={16} y={36} />
      <Cloud x={50} y={12} />
      <Cloud x={158} y={18} />
      <Cloud x={216} y={40} />
      <Path d="M138 150l84 34 34-18-86-36z" fill="#e9e8ec" />
      <Path
        d="M150 74l92 40M150 90l92 40M150 106l92 40M156 128l84 34"
        stroke="#eadcfb"
        strokeWidth={10}
        strokeLinecap="round"
      />
      <Path d="M168 70v70M224 96v78" stroke="#e0cdf8" strokeWidth={6} strokeLinecap="round" />
      <Ellipse cx={110} cy={186} rx={38} ry={9} fill="#e4e4e6" />
      <Ellipse cx={196} cy={188} rx={14} ry={5} fill="#d9d9dd" />
      <Bottle x={190} y={152} color="#c1dc4a" />
      <Path d="M70 101C40 210 185 205 145 97" stroke="#3b3b47" strokeWidth={1.5} fill="none" />
      <G x={6} y={29}>
        <Person pose={SKIPPING} outfit={OUTFITS.purple} />
      </G>
      <Path d="M66 100l8 2M141 96l8 2" stroke="#2d2d38" strokeWidth={5} strokeLinecap="round" />
    </Svg>
  );
}

export function ConsistentIllustration() {
  return (
    <Svg width="100%" height="100%" viewBox="0 0 260 200">
      <Ellipse cx={130} cy={160} rx={126} ry={36} fill="#f1f0f3" />
      <Path d="M8 166l130-22 40 20-130 28z" fill="#e9d2f3" />
      <Bottle x={96} y={86} color="#8089cf" />
      <G transform="rotate(20 140 112)">
        <Path d="M128 112h26" stroke="#8b93a1" strokeWidth={4} />
        <Rect x={122} y={102} width={9} height={20} rx={3} fill="#3f5260" />
        <Rect x={151} y={102} width={9} height={20} rx={3} fill="#3f5260" />
      </G>
      <G x={0} y={34}>
        <Person pose={EXERCISE_POSES['sit-up'][1]} outfit={OUTFITS.purple} />
      </G>
      <G x={116} y={34}>
        <Person pose={COACHING} outfit={OUTFITS.green} />
      </G>
      <Path d="M187 82l-26-15v26z" fill="#a877d6" />
      <Ellipse cx={161} cy={80} rx={5} ry={13} fill="#c9a7ea" />
      <SvgText x={96} y={42} fontFamily={fonts.bold} fontSize={20} fill="#9a63cf" transform="rotate(8 96 42)">
        Go!
      </SvgText>
      <SvgText x={104} y={76} fontFamily={fonts.bold} fontSize={20} fill="#9a63cf" transform="rotate(-12 104 76)">
        Go!
      </SvgText>
    </Svg>
  );
}
