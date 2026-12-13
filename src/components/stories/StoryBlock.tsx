import { memo } from 'react';
import { useWindowDimensions, View } from 'react-native';
import { Image } from 'expo-image';

import { AppText } from '@/components/ui/app-text';
import { GlassSurface } from '@/components/ui/glass-surface';
import { cn } from '@/lib/cn';
import { useImageSize } from '@/lib/use-image-size';
import { useTheme } from '@/theme/ThemeProvider';
import { layout } from '@/theme/scale';

type ParagraphProps = {
  text: string;
  dropCap?: boolean;
  scale?: number;
  className?: string;
};

const COMBINING = /[\p{Mn}\p{Mc}\p{Me}]/u;
const VIRAMA = 0x094d;

function firstCluster(text: string): string {
  if (text.length === 0) return '';
  let i = 1;
  while (i < text.length && COMBINING.test(text[i])) i += 1;
  while (text.charCodeAt(i - 1) === VIRAMA && i < text.length) {
    i += 1;
    while (i < text.length && COMBINING.test(text[i])) i += 1;
  }
  return text.slice(0, i);
}

export function ParagraphBlock({ text, dropCap, scale = 1, className }: ParagraphProps) {
  const { colors } = useTheme();

  const fontSize = Math.round(17 * scale);
  const lineHeight = Math.round(28 * scale);
  const fontStyle = { fontSize, lineHeight, color: colors.inkSoft };

  if (dropCap) {
    const first = firstCluster(text);
    const rest = text.slice(first.length);
    const dropSize = Math.round(40 * scale);
    return (
      <View className={cn('flex-row gap-3 mb-6 items-start', className)}>
        <GlassSurface
          borderRadius={14}
          intensity={55}
          tintOpacity={0.55}
          style={{ marginTop: 2 }}
          contentStyle={{ paddingHorizontal: 13, paddingVertical: 5 }}>
          <AppText
            variant="display"
            font="display-bold"
            style={{ fontSize: dropSize, lineHeight: Math.round(dropSize * 1.2), color: colors.accent }}>
            {first}
          </AppText>
        </GlassSurface>
        <AppText
          variant="body"
          tone="soft"
          className="flex-1"
          style={fontStyle}>
          {rest}
        </AppText>
      </View>
    );
  }

  return (
    <AppText
      variant="body"
      tone="soft"
      className={cn('mb-6', className)}
      style={fontStyle}>
      {text}
    </AppText>
  );
}

type HeadingProps = {
  text: string;
  scale?: number;
  className?: string;
};

export function HeadingBlock({ text, scale = 1, className }: HeadingProps) {
  const { colors } = useTheme();
  return (
    <View className={cn('mb-6 mt-8 items-center', className)}>
      <View className="flex-row items-center gap-3 w-full">
        <View className="flex-1 h-px" style={{ backgroundColor: colors.line }} />
        <AppText
          variant="headline"
          tone="ink"
          style={{ fontSize: Math.round(20 * scale) }}
          className="font-display-semibold px-2 text-center">
          {text}
        </AppText>
        <View className="flex-1 h-px" style={{ backgroundColor: colors.line }} />
      </View>
    </View>
  );
}

type ImageBlockProps = {
  source: any;
  alt: string;
  className?: string;
};

export function ImageBlock({ source, alt, className }: ImageBlockProps) {
  const { colors } = useTheme();
  const { size, onLoad } = useImageSize(source);
  const { width: screenW } = useWindowDimensions();
  const ratio = size.ratio > 0 && isFinite(size.ratio) ? size.ratio : 9 / 16;
  const width = Math.max(0, Math.min(screenW, layout.maxWidth) - 76);
  const height = Math.min(440, Math.round(width / ratio));

  return (
    <View className={cn('w-full mb-7 items-center', className)}>
      {width > 0 ? (
        <View
          style={{
            width,
            height,
            borderRadius: 22,
            overflow: 'hidden',
            backgroundColor: colors.surface2,
          }}>
          <Image
            source={source as any}
            onLoad={onLoad}
            style={{ width, height }}
            contentFit="cover"
            cachePolicy="memory-disk"
            accessibilityLabel={alt}
          />
        </View>
      ) : null}
    </View>
  );
}

type QuoteBlockProps = {
  text: string;
  cite?: string;
  scale?: number;
  className?: string;
};

export function QuoteBlock({ text, cite, scale = 1, className }: QuoteBlockProps) {
  const { colors } = useTheme();
  return (
    <GlassSurface
      borderRadius={20}
      intensity={54}
      tintOpacity={0.5}
      style={{ marginVertical: 20 }}
      contentStyle={{ paddingHorizontal: 18, paddingVertical: 15 }}>
      <AppText
        variant="quote"
        tone="ink"
        className="max-w-[560px] italic"
        style={{
          fontSize: Math.round(17 * scale),
          lineHeight: Math.round(27 * scale),
          color: colors.ink,
        }}>
        “{text}”
      </AppText>
      {cite && (
        <AppText
          variant="small"
          tone="muted"
          style={{ fontSize: Math.round(13 * scale) }}
          className="mt-2 text-right">
          — {cite}
        </AppText>
      )}
    </GlassSurface>
  );
}

export function DividerBlock({ className }: { className?: string }) {
  const { colors } = useTheme();
  return (
    <View className={cn('my-8 items-center justify-center flex-row gap-3', className)}>
      <View className="w-12 h-px" style={{ backgroundColor: colors.line }} />
      <AppText variant="caption" tone="muted" className="text-[13px] tracking-widest opacity-80">
        ✦  ❦  ✦
      </AppText>
      <View className="w-12 h-px" style={{ backgroundColor: colors.line }} />
    </View>
  );
}

export const StoryBlock = memo(function StoryBlock({
  block,
  scale = 1,
}: {
  block: any;
  scale?: number;
}) {
  if (block.kind === 'paragraph') {
    return <ParagraphBlock text={block.text} dropCap={block.dropCap} scale={scale} />;
  }
  if (block.kind === 'heading') {
    return <HeadingBlock text={block.text} scale={scale} />;
  }
  if (block.kind === 'image') {
    return <ImageBlock source={block.source} alt={block.alt} />;
  }
  if (block.kind === 'quote') {
    return <QuoteBlock text={block.text} cite={block.cite} scale={scale} />;
  }
  if (block.kind === 'divider') {
    return <DividerBlock />;
  }
  return null;
});
