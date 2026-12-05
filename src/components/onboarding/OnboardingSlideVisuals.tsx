import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import {
  Award,
  BookOpen,
  Check,
  CheckCircle2,
  Layers,
  Sparkles,
  Volume2,
} from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import { ThemeColors } from '../../theme/colors';
import { SpeechService } from '../../services/speech';
import { AppLogo } from '../common/AppLogo';

interface SlideVisualProps {
  themeColors: ThemeColors;
  isDark: boolean;
  isEn: boolean;
}

interface SlideThreeVisualProps extends SlideVisualProps {
  grammarCount: number;
  vocabCount: number;
  phrasesCount: number;
  streakDays: number;
  favoritesCount: number;
  masteredPhrasesCount: number;
  completedLessonsCount: number;
}

/**
 * Frame 1 Visual:
 * Top badge pill -> luminous elevated app icon -> Dari quote + translation -> 3 feature chips (2 + 1)
 */
export function OnboardingWelcomeVisual({ themeColors, isDark, isEn }: SlideVisualProps) {
  const pillText = isDark ? '#C7D2FE' : themeColors.primary;
  const pillBorder = isDark ? 'rgba(129, 140, 248, 0.32)' : `${themeColors.primary}30`;

  return (
    <View style={styles.frame1Wrapper}>
      {/* Top Studio Pill */}
      <View
        style={[
          styles.studioBadge,
          {
            backgroundColor: themeColors.primaryLight,
            borderColor: pillBorder,
          },
        ]}
      >
        <Sparkles size={13} color={pillText} />
        <Text style={[styles.studioBadgeText, { color: pillText }]}>
          {isEn ? 'ENGLISH & DARI LEARNING STUDIO' : 'STUDIO FRANÇAIS & DARI'}
        </Text>
      </View>

      {/* Luminous Center App Icon Tile */}
      <View
        style={[
          styles.iconGlowOuter,
          {
            shadowColor: themeColors.primary,
            backgroundColor: themeColors.surface,
            borderColor: pillBorder,
          },
        ]}
      >
        <AppLogo size={62} />
      </View>

      {/* Featured Dari Quote & Interactive Audio Translation */}
      <TouchableOpacity
        activeOpacity={0.8}
        onPress={() => {
          try {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          } catch {
            // Ignore
          }
          SpeechService.speak(
            isEn
              ? 'Reading opens the doors of an infinite world.'
              : "Lire ouvre les portes d'un monde infini.",
            isEn ? 'en' : 'fr'
          );
        }}
        accessibilityRole="button"
        accessibilityLabel={
          isEn ? 'Tap to listen to pronunciation' : 'Touchez pour écouter la prononciation'
        }
        style={styles.quoteBlock}
      >
        <Text style={[styles.dariQuote, { color: themeColors.textPrimary }]}>
          خوانش درهای یک جهان نامحدود را می‌گشاید.
        </Text>
        <View style={styles.quoteListenRow}>
          <Volume2 size={13} color={pillText} />
          <Text style={[styles.quoteTranslation, { color: themeColors.textSecondary }]}>
            {isEn
              ? '“Reading opens the doors of an infinite world”'
              : "« Lire ouvre les portes d'un monde infini »"}
          </Text>
        </View>
      </TouchableOpacity>

      {/* 3 Feature Pills (2 top + 1 bottom, matching Frame 1) */}
      <View style={styles.chipsStack}>
        <View style={styles.chipsRow}>
          <View
            style={[
              styles.featureChip,
              {
                backgroundColor: themeColors.primaryLight,
                borderColor: pillBorder,
              },
            ]}
          >
            <Sparkles size={11} color={pillText} />
            <Text style={[styles.featureChipText, { color: pillText }]}>
              {isEn ? 'A1–B2 CEFR' : 'Niveaux A1–B2'}
            </Text>
          </View>

          <View
            style={[
              styles.featureChip,
              {
                backgroundColor: themeColors.surface,
                borderColor: themeColors.cardBorder,
              },
            ]}
          >
            <Volume2 size={11} color={themeColors.textSecondary} />
            <Text style={[styles.featureChipText, { color: themeColors.textSecondary }]}>
              {isEn ? 'Native Audio TTS' : 'Audio Natif TTS'}
            </Text>
          </View>
        </View>

        <View style={styles.chipsRow}>
          <View
            style={[
              styles.featureChip,
              {
                backgroundColor: themeColors.surface,
                borderColor: themeColors.cardBorder,
              },
            ]}
          >
            <Sparkles size={11} color={themeColors.accent} />
            <Text style={[styles.featureChipText, { color: themeColors.textSecondary }]}>
              {isEn ? '100% Offline Ready' : '100% Hors-ligne'}
            </Text>
          </View>
        </View>
      </View>
    </View>
  );
}

/**
 * Frame 2 Visual:
 * Framed interactive preview card with 4 corner brackets, header pill, highlighted phrase box,
 * timeline progress strip, and 2 bottom micro-tags.
 */
export function OnboardingStudioVisual({ themeColors, isDark, isEn }: SlideVisualProps) {
  const accentText = isDark ? '#A5B4FC' : themeColors.primary;
  const frameBorder = isDark ? 'rgba(129, 140, 248, 0.45)' : `${themeColors.primary}55`;
  const bracketColor = isDark ? 'rgba(129, 140, 248, 0.65)' : `${themeColors.primary}70`;
  const highlightBg = isDark ? 'rgba(99, 102, 241, 0.28)' : themeColors.primaryLight;

  return (
    <View
      style={[
        styles.studioCard,
        {
          backgroundColor: themeColors.surface,
          borderColor: frameBorder,
          shadowColor: themeColors.primary,
        },
      ]}
    >
      {/* 4 Viewfinder Corner Brackets */}
      <View style={[styles.corner, styles.cornerTL, { borderColor: bracketColor }]} />
      <View style={[styles.corner, styles.cornerTR, { borderColor: bracketColor }]} />
      <View style={[styles.corner, styles.cornerBL, { borderColor: bracketColor }]} />
      <View style={[styles.corner, styles.cornerBR, { borderColor: bracketColor }]} />

      {/* Top Unit Pill */}
      <View
        style={[
          styles.unitHeaderPill,
          {
            backgroundColor: themeColors.surfaceSubtle,
            borderColor: themeColors.cardBorder,
          },
        ]}
      >
        <Text style={[styles.unitHeaderText, { color: themeColors.textSecondary }]}>
          {isEn ? 'Present Perfect  |  B1' : 'Passé Composé  |  A2'}
        </Text>
      </View>

      {/* Highlighted Grammar Phrase */}
      <View style={styles.highlightSentenceRow}>
        <Text style={[styles.sentenceRegular, { color: themeColors.textPrimary }]}>
          {isEn ? 'I ' : "J'"}
        </Text>
        <View
          style={[
            styles.highlightTokenBox,
            {
              backgroundColor: highlightBg,
              borderColor: frameBorder,
            },
          ]}
        >
          <Text style={[styles.sentenceHighlight, { color: accentText }]}>
            {isEn ? 'have learned' : 'ai appris'}
          </Text>
        </View>
        <Text style={[styles.sentenceRegular, { color: themeColors.textPrimary }]}>
          {isEn ? ' a lot.' : ' vite.'}
        </Text>
      </View>

      <Text style={[styles.studioDariSub, { color: themeColors.textSecondary }]}>
        {isEn
          ? 'من چیزهای زیادی یاد گرفته‌ام.'
          : 'من خیلی زود یاد گرفته‌ام.'}
      </Text>

      {/* Level / Audio Timeline Strip */}
      <View
        style={[
          styles.timelineStrip,
          {
            backgroundColor: themeColors.background,
            borderColor: themeColors.cardBorder,
          },
        ]}
      >
        <View style={styles.timelineMetaRow}>
          <Text style={[styles.timelineEdgeLabel, { color: themeColors.textMuted }]}>A1</Text>
          <View style={styles.timelineCenterBadge}>
            <View style={[styles.liveDot, { backgroundColor: themeColors.accent }]} />
            <Text style={[styles.timelineCenterText, { color: accentText }]}>
              {isEn ? 'EN + دری AUDIO' : 'FR + دری AUDIO'}
            </Text>
          </View>
          <Text style={[styles.timelineEdgeLabel, { color: themeColors.textMuted }]}>B2</Text>
        </View>

        <View style={[styles.timelineTrack, { backgroundColor: themeColors.surfaceSubtle }]}>
          <View
            style={[
              styles.timelineFill,
              {
                width: '66%',
                backgroundColor: themeColors.primary,
              },
            ]}
          />
          <View
            style={[
              styles.timelineThumb,
              {
                left: '64%',
                backgroundColor: themeColors.accent,
                borderColor: themeColors.surface,
              },
            ]}
          />
        </View>
      </View>

      {/* Bottom 2 Micro-Tags */}
      <View style={styles.microTagsRow}>
        <Text style={[styles.microTagText, { color: accentText }]}>
          {isEn ? '✦ Visual Timelines' : '✦ Conjugueur 19 Verbes'}
        </Text>
        <Text style={[styles.microTagDot, { color: themeColors.textMuted }]}>•</Text>
        <Text style={[styles.microTagText, { color: accentText }]}>
          {isEn ? '✦ 3D Flashcards' : '✦ Flashcards 3D'}
        </Text>
      </View>
    </View>
  );
}

/**
 * Frame 3 Visual:
 * Elevated showcase card -> circular badge icon -> title & subtitle -> 3 horizontal mini-chips ->
 * inner saved-progress box with green/accent status badge.
 */
export function OnboardingSuiteVisual({
  themeColors,
  isDark,
  isEn,
  grammarCount,
  vocabCount,
  phrasesCount,
  streakDays,
  favoritesCount,
  masteredPhrasesCount,
  completedLessonsCount,
}: SlideThreeVisualProps) {
  const accentText = isDark ? '#6EE7B7' : themeColors.accent;
  const accentBg = isDark ? 'rgba(52, 211, 153, 0.16)' : themeColors.accentLight;
  const primaryIconColor = isDark ? '#A5B4FC' : themeColors.primary;

  return (
    <View
      style={[
        styles.suiteCard,
        {
          backgroundColor: themeColors.surface,
          borderColor: themeColors.cardBorder,
          shadowColor: '#000',
        },
      ]}
    >
      {/* Top Circular Check Badge */}
      <View style={[styles.suiteCircleIcon, { backgroundColor: accentBg }]}>
        <CheckCircle2 size={24} color={accentText} />
      </View>

      {/* Title & Subtitle */}
      <Text style={[styles.suiteCardTitle, { color: themeColors.textPrimary }]}>
        {isEn ? 'All-in-One Learning Suite' : "Suite Complète d'Apprentissage"}
      </Text>
      <Text style={[styles.suiteCardSubtitle, { color: themeColors.textMuted }]}>
        {isEn
          ? `${grammarCount} Units • ${vocabCount} Words • ${phrasesCount} Phrases`
          : `${grammarCount} Unités • ${vocabCount} Mots • ${phrasesCount} Phrases`}
      </Text>

      {/* 3 Horizontal Mini Feature Pills */}
      <View style={styles.miniPillsRow}>
        <View
          style={[
            styles.miniPill,
            {
              backgroundColor: themeColors.background,
              borderColor: themeColors.cardBorder,
            },
          ]}
        >
          <BookOpen size={13} color={primaryIconColor} />
          <Text style={[styles.miniPillText, { color: themeColors.textPrimary }]}>
            {isEn ? 'Reader' : 'Livre'}
          </Text>
        </View>

        <View
          style={[
            styles.miniPill,
            {
              backgroundColor: themeColors.background,
              borderColor: themeColors.cardBorder,
            },
          ]}
        >
          <Layers size={13} color={accentText} />
          <Text style={[styles.miniPillText, { color: themeColors.textPrimary }]}>
            {isEn ? 'Vocab' : 'Vocab'}
          </Text>
        </View>

        <View
          style={[
            styles.miniPill,
            {
              backgroundColor: themeColors.background,
              borderColor: themeColors.cardBorder,
            },
          ]}
        >
          <Award size={13} color={themeColors.warning} />
          <Text style={[styles.miniPillText, { color: themeColors.textPrimary }]}>
            {isEn ? 'Quizzes' : 'Quiz'}
          </Text>
        </View>
      </View>

      {/* Inner Saved Progress Preview Box */}
      <View
        style={[
          styles.innerSummaryBox,
          {
            backgroundColor: themeColors.background,
            borderColor: themeColors.cardBorder,
          },
        ]}
      >
        <View style={styles.innerSummaryHeader}>
          <Text style={[styles.innerSummaryLabel, { color: themeColors.textMuted }]}>
            {isEn ? 'Saved Learning Progress' : 'Progression Sauvegardée'}
          </Text>
          <View style={[styles.readyBadge, { backgroundColor: accentBg }]}>
            <Check size={10} color={accentText} strokeWidth={3} />
            <Text style={[styles.readyBadgeText, { color: accentText }]}>
              {isEn ? 'Always Kept' : 'Toujours Gardée'}
            </Text>
          </View>
        </View>

        <Text style={[styles.innerSummaryBody, { color: themeColors.textSecondary }]}>
          {isEn
            ? `Streak: ${streakDays}d • ${favoritesCount} Favorites • ${masteredPhrasesCount} Mastered • ${completedLessonsCount} Units Done`
            : `Série : ${streakDays}j • ${favoritesCount} Favoris • ${masteredPhrasesCount} Maîtrisées • ${completedLessonsCount} Unités`}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  // Frame 1
  frame1Wrapper: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  studioBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
    marginBottom: 22,
  },
  studioBadgeText: {
    fontSize: 10.5,
    fontWeight: '800',
    letterSpacing: 0.9,
  },
  iconGlowOuter: {
    width: 88,
    height: 88,
    borderRadius: 24,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 22,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.24,
    shadowRadius: 22,
    elevation: 8,
  },
  quoteBlock: {
    alignItems: 'center',
    paddingHorizontal: 12,
    marginBottom: 18,
  },
  dariQuote: {
    fontSize: 21,
    fontWeight: '700',
    lineHeight: 34,
    textAlign: 'center',
    writingDirection: 'rtl',
    marginBottom: 4,
  },
  quoteTranslation: {
    fontSize: 12.5,
    fontStyle: 'italic',
    textAlign: 'center',
    lineHeight: 18,
  },
  quoteListenRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
  },
  chipsStack: {
    alignItems: 'center',
    gap: 8,
  },
  chipsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    flexWrap: 'wrap',
    gap: 8,
  },
  featureChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
  },
  featureChipText: {
    fontSize: 11,
    fontWeight: '700',
  },

  // Frame 2
  studioCard: {
    width: '100%',
    maxWidth: 344,
    borderRadius: 22,
    borderWidth: 1.5,
    paddingHorizontal: 18,
    paddingVertical: 20,
    alignItems: 'center',
    position: 'relative',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.12,
    shadowRadius: 18,
    elevation: 5,
  },
  corner: {
    position: 'absolute',
    width: 14,
    height: 14,
  },
  cornerTL: {
    top: 10,
    left: 10,
    borderTopWidth: 2,
    borderLeftWidth: 2,
    borderTopLeftRadius: 4,
  },
  cornerTR: {
    top: 10,
    right: 10,
    borderTopWidth: 2,
    borderRightWidth: 2,
    borderTopRightRadius: 4,
  },
  cornerBL: {
    bottom: 10,
    left: 10,
    borderBottomWidth: 2,
    borderLeftWidth: 2,
    borderBottomLeftRadius: 4,
  },
  cornerBR: {
    bottom: 10,
    right: 10,
    borderBottomWidth: 2,
    borderRightWidth: 2,
    borderBottomRightRadius: 4,
  },
  unitHeaderPill: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 999,
    borderWidth: 1,
    marginBottom: 18,
  },
  unitHeaderText: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.2,
  },
  highlightSentenceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    flexWrap: 'wrap',
    marginBottom: 8,
  },
  sentenceRegular: {
    fontSize: 20,
    fontWeight: '700',
  },
  highlightTokenBox: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
    borderWidth: 1,
    marginHorizontal: 2,
  },
  sentenceHighlight: {
    fontSize: 20,
    fontWeight: '800',
  },
  studioDariSub: {
    fontSize: 13.5,
    fontWeight: '600',
    textAlign: 'center',
    writingDirection: 'rtl',
    marginBottom: 18,
  },
  timelineStrip: {
    width: '100%',
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 14,
  },
  timelineMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  timelineEdgeLabel: {
    fontSize: 10.5,
    fontWeight: '700',
  },
  timelineCenterBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  timelineCenterText: {
    fontSize: 10.5,
    fontWeight: '800',
    letterSpacing: 0.4,
  },
  timelineTrack: {
    height: 6,
    borderRadius: 3,
    position: 'relative',
    justifyContent: 'center',
  },
  timelineFill: {
    height: '100%',
    borderRadius: 3,
  },
  timelineThumb: {
    position: 'absolute',
    width: 12,
    height: 12,
    borderRadius: 6,
    borderWidth: 2,
  },
  microTagsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  microTagText: {
    fontSize: 10.5,
    fontWeight: '700',
  },
  microTagDot: {
    fontSize: 10,
  },

  // Frame 3
  suiteCard: {
    width: '100%',
    maxWidth: 344,
    borderRadius: 22,
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 18,
    alignItems: 'center',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.08,
    shadowRadius: 18,
    elevation: 4,
  },
  suiteCircleIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  suiteCardTitle: {
    fontSize: 15,
    fontWeight: '800',
    textAlign: 'center',
    marginBottom: 3,
  },
  suiteCardSubtitle: {
    fontSize: 11,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 14,
  },
  miniPillsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    gap: 8,
    marginBottom: 14,
  },
  miniPill: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingVertical: 8,
    paddingHorizontal: 6,
    borderRadius: 12,
    borderWidth: 1,
  },
  miniPillText: {
    fontSize: 11.5,
    fontWeight: '700',
  },
  innerSummaryBox: {
    width: '100%',
    borderRadius: 14,
    borderWidth: 1,
    padding: 12,
  },
  innerSummaryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
    gap: 8,
  },
  innerSummaryLabel: {
    fontSize: 10.5,
    fontWeight: '700',
  },
  readyBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 6,
  },
  readyBadgeText: {
    fontSize: 10,
    fontWeight: '800',
  },
  innerSummaryBody: {
    fontSize: 11.5,
    lineHeight: 17,
    fontWeight: '600',
  },
});
