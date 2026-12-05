import React, { useMemo, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import {
  Flame,
  Layers,
  Award,
  BookOpen,
  Bookmark,
  Sparkles,
  ArrowRight,
  GraduationCap,
  Search,
  Play,
  CheckCircle2,
  Target,
  RotateCcw,
} from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import { useApp } from '../context/AppContext';
import { useResponsive } from '../hooks/useResponsive';
import { PHRASES } from '../data/phrases';
import { ALL_GRAMMAR_LESSONS } from '../data/grammar';
import { FRENCH_GRAMMAR_LESSONS } from '../data/frenchGrammar';
import { ALL_VOCABULARY_ITEMS } from '../data/vocabulary';
import { ALL_FRENCH_VOCABULARY_ITEMS } from '../data/frenchVocabulary';
import { PhraseCard } from '../components/phrases/PhraseCard';
import { AppLogo } from '../components/common/AppLogo';
import { LevelBadge } from '../components/common/Badge';

function getTimeGreeting(isEn: boolean): string {
  const hour = new Date().getHours();
  if (hour < 12) return isEn ? 'Good morning' : 'Bonjour';
  if (hour < 18) return isEn ? 'Good afternoon' : 'Bon après-midi';
  return isEn ? 'Good evening' : 'Bonsoir';
}

export default function HomeScreen() {
  const {
    themeColors,
    isDark,
    stats,
    favorites,
    grammarProgress,
    vocabularyProgress,
    settings,
    isEn,
  } = useApp();
  const { isTablet, contentMaxWidth } = useResponsive();

  const [phraseOfTheDay] = useState(() => {
    const today = new Date();
    const dayOfYear = Math.floor(
      (today.getTime() - new Date(today.getFullYear(), 0, 0).getTime()) / 1000 / 60 / 60 / 24
    );
    return PHRASES[dayOfYear % PHRASES.length];
  });

  const greeting = useMemo(() => getTimeGreeting(isEn), [isEn]);

  // Active curriculum data
  const activeGrammarLessons = isEn ? ALL_GRAMMAR_LESSONS : FRENCH_GRAMMAR_LESSONS;
  const activeVocabItems = isEn ? ALL_VOCABULARY_ITEMS : ALL_FRENCH_VOCABULARY_ITEMS;
  const vocabSource = isEn ? 'vocab-en' : 'vocab-fr';

  const completedGrammarCount = useMemo(
    () =>
      activeGrammarLessons.filter((l) =>
        grammarProgress.completedLessonIds.includes(l.id)
      ).length,
    [activeGrammarLessons, grammarProgress.completedLessonIds]
  );

  const nextGrammarLesson = useMemo(
    () =>
      activeGrammarLessons.find(
        (l) => !grammarProgress.completedLessonIds.includes(l.id)
      ) || activeGrammarLessons[0],
    [activeGrammarLessons, grammarProgress.completedLessonIds]
  );

  const masteredVocabCount = useMemo(
    () =>
      activeVocabItems.filter((item) =>
        vocabularyProgress.masteredWordIds.includes(item.id)
      ).length,
    [activeVocabItems, vocabularyProgress.masteredWordIds]
  );

  const totalPhrases = PHRASES.length;
  const masteredPhrasesCount = stats.masteredPhraseIds.length;
  const reviewPhrasesCount = stats.reviewPhraseIds.length;

  // Holistic mastery across all 3 pillars
  const totalItemsAll =
    activeGrammarLessons.length + activeVocabItems.length + totalPhrases;
  const masteredItemsAll =
    completedGrammarCount + masteredVocabCount + masteredPhrasesCount;
  const overallPercent =
    totalItemsAll > 0
      ? Math.min(100, Math.round((masteredItemsAll / totalItemsAll) * 100))
      : 0;

  // Daily goal progress
  const dailyTarget = settings.dailyGoalTarget || 5;
  const dailyDone = stats.dailyActionsCount || 0;
  const dailyGoalReached = dailyDone >= dailyTarget;
  const dailyPercent = Math.min(100, Math.round((dailyDone / dailyTarget) * 100));

  const courseAccent = isEn ? themeColors.enAccent : themeColors.frAccent;
  const courseBadgeBg = isDark
    ? isEn
      ? 'rgba(167, 139, 250, 0.16)'
      : 'rgba(96, 165, 250, 0.16)'
    : isEn
      ? themeColors.enLight
      : themeColors.frLight;

  const streakBg = isDark ? 'rgba(245, 158, 11, 0.16)' : '#FEF3C7';
  const streakBorder = isDark ? 'rgba(245, 158, 11, 0.4)' : '#F59E0B';
  const streakTextColor = isDark ? '#FBBF24' : '#B45309';

  const nextLessonTitle = nextGrammarLesson
    ? isEn
      ? 'titleEn' in nextGrammarLesson
        ? nextGrammarLesson.titleEn
        : ''
      : 'titleFr' in nextGrammarLesson
        ? nextGrammarLesson.titleFr
        : ''
    : '';

  const tapFeedback = () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch {
      // Ignore
    }
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: themeColors.background }]}>
      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { maxWidth: contentMaxWidth, alignSelf: 'center', width: '100%' },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* 1. PERSONALIZED TOP HEADER */}
        <View style={styles.header}>
          <View style={styles.brandRow}>
            <AppLogo size={46} />
            <View style={styles.greetingCol}>
              <Text style={[styles.greetingText, { color: themeColors.textSecondary }]}>
                {greeting} 👋
              </Text>
              <Text style={[styles.courseLabel, { color: themeColors.textPrimary }]}>
                {isEn ? 'English + دری' : 'Français + دری'}
              </Text>
            </View>
          </View>

          <View style={styles.headerRight}>
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => {
                tapFeedback();
                router.push('/settings');
              }}
              accessibilityRole="button"
              accessibilityLabel={isEn ? 'Language and theme settings' : 'Paramètres de langue et thème'}
              style={[
                styles.langChip,
                {
                  backgroundColor: courseBadgeBg,
                  borderColor: `${courseAccent}40`,
                },
              ]}
            >
              <Text style={styles.langEmoji}>{isEn ? '🇬🇧' : '🇫🇷'}</Text>
              <Text style={[styles.langChipText, { color: courseAccent }]}>
                {isEn ? 'EN' : 'FR'}
              </Text>
            </TouchableOpacity>

            <View
              style={[
                styles.streakPill,
                { backgroundColor: streakBg, borderColor: streakBorder },
              ]}
            >
              <Flame size={16} color={isDark ? '#FBBF24' : '#D97706'} />
              <Text style={[styles.streakText, { color: streakTextColor }]}>
                {stats.streakDays}{isEn ? 'd' : 'j'}
              </Text>
            </View>
          </View>
        </View>

        {/* 2. QUICK GLOBAL SEARCH TRIGGER */}
        <TouchableOpacity
          activeOpacity={0.85}
          onPress={() => {
            tapFeedback();
            router.push({
              pathname: '/phrases',
              params: { mode: 'explorer', source: 'phrases', focusSearch: '1' },
            });
          }}
          accessibilityRole="search"
          style={[
            styles.quickSearchBar,
            {
              backgroundColor: themeColors.surface,
              borderColor: themeColors.cardBorder,
            },
          ]}
        >
          <Search size={17} color={themeColors.textMuted} />
          <Text
            numberOfLines={1}
            style={[styles.quickSearchPlaceholder, { color: themeColors.textMuted }]}
          >
            {isEn
              ? 'Search phrases, everyday topics, or دری...'
              : 'Rechercher une phrase, un thème ou دری...'}
          </Text>
        </TouchableOpacity>

        {/* 3. PRIMARY FOCUS HERO: CONTINUE LEARNING + 2-MIN SESSIONS */}
        <View
          style={[
            styles.heroFocusCard,
            {
              backgroundColor: themeColors.surface,
              borderColor: `${themeColors.primary}55`,
            },
          ]}
        >
          <View style={styles.heroTopRow}>
            <View
              style={[
                styles.recommendedBadge,
                { backgroundColor: themeColors.primaryLight },
              ]}
            >
              <Sparkles size={13} color={isDark ? '#C7D2FE' : themeColors.primary} />
              <Text
                style={[
                  styles.recommendedText,
                  { color: isDark ? '#C7D2FE' : themeColors.primary },
                ]}
              >
                {completedGrammarCount === 0
                  ? isEn
                    ? 'START YOUR PATH'
                    : 'COMMENCER VOTRE PARCOURS'
                  : isEn
                    ? 'CONTINUE WHERE YOU LEFT OFF'
                    : 'REPRENDRE VOTRE COURS'}
              </Text>
            </View>
            {nextGrammarLesson && <LevelBadge level={nextGrammarLesson.level} />}
          </View>

          {nextGrammarLesson && (
            <>
              <Text style={[styles.heroUnitMeta, { color: themeColors.textMuted }]}>
                {isEn
                  ? `Grammar Unit ${nextGrammarLesson.unitNumber} • ${completedGrammarCount}/${activeGrammarLessons.length} completed`
                  : `Unité ${nextGrammarLesson.unitNumber} • ${completedGrammarCount}/${activeGrammarLessons.length} terminées`}
              </Text>
              <Text
                numberOfLines={2}
                style={[styles.heroLessonTitle, { color: themeColors.textPrimary }]}
              >
                {nextLessonTitle}
              </Text>
              {nextGrammarLesson.titleDari ? (
                <Text
                  numberOfLines={1}
                  style={[styles.heroDariSub, { color: themeColors.dariAccent }]}
                >
                  {nextGrammarLesson.titleDari}
                </Text>
              ) : null}

              <TouchableOpacity
                activeOpacity={0.88}
                onPress={() => {
                  tapFeedback();
                  router.push(`/grammar/${nextGrammarLesson.id}`);
                }}
                style={[
                  styles.primaryContinueBtn,
                  { backgroundColor: themeColors.primary },
                ]}
              >
                <View style={styles.playCircle}>
                  <Play size={14} color="#FFFFFF" fill="#FFFFFF" />
                </View>
                <Text style={styles.primaryContinueText}>
                  {completedGrammarCount === 0
                    ? isEn
                      ? 'Start Unit 1 Now'
                      : "Commencer l'Unité 1"
                    : isEn
                      ? 'Continue Lesson'
                      : 'Continuer la leçon'}
                </Text>
                <ArrowRight size={17} color="#FFFFFF" />
              </TouchableOpacity>
            </>
          )}

          {/* Quick 2-Minute Micro-Practice Actions */}
          <View
            style={[
              styles.microSessionRow,
              { borderTopColor: themeColors.cardBorder },
            ]}
          >
            <TouchableOpacity
              activeOpacity={0.82}
              onPress={() => {
                tapFeedback();
                router.push({
                  pathname: '/phrases',
                  params: { mode: 'flashcards', source: 'phrases' },
                });
              }}
              style={[
                styles.microActionPill,
                {
                  backgroundColor: themeColors.surfaceSubtle,
                  borderColor: themeColors.cardBorder,
                },
              ]}
            >
              <Layers size={15} color={themeColors.primary} />
              <Text style={[styles.microActionText, { color: themeColors.textPrimary }]}>
                {isEn ? '3D Flashcards' : 'Flashcards 3D'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.82}
              onPress={() => {
                tapFeedback();
                router.push({
                  pathname: '/phrases',
                  params: { mode: 'quiz', source: 'phrases' },
                });
              }}
              style={[
                styles.microActionPill,
                {
                  backgroundColor: themeColors.surfaceSubtle,
                  borderColor: themeColors.cardBorder,
                },
              ]}
            >
              <Award size={15} color={themeColors.accent} />
              <Text style={[styles.microActionText, { color: themeColors.textPrimary }]}>
                {isEn ? 'Quick Quiz' : 'Quiz Rapide'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* 4. DAILY GOAL & UNIFIED MASTERY CARD */}
        <View
          style={[
            styles.goalCard,
            {
              backgroundColor: themeColors.surface,
              borderColor: dailyGoalReached ? themeColors.accent : themeColors.cardBorder,
            },
          ]}
        >
          {/* Daily Goal Header */}
          <View style={styles.goalHeaderRow}>
            <View style={styles.goalTitleGroup}>
              {dailyGoalReached ? (
                <CheckCircle2 size={19} color={themeColors.accent} />
              ) : (
                <Target size={19} color={themeColors.primary} />
              )}
              <View>
                <Text style={[styles.goalTitle, { color: themeColors.textPrimary }]}>
                  {dailyGoalReached
                    ? isEn
                      ? 'Daily Goal Complete! 🎉'
                      : 'Objectif du jour atteint ! 🎉'
                    : isEn
                      ? "Today's Learning Goal"
                      : "Objectif d'aujourd'hui"}
                </Text>
                <Text style={[styles.goalSub, { color: themeColors.textMuted }]}>
                  {dailyGoalReached
                    ? isEn
                      ? 'Awesome consistency — keep exploring!'
                      : 'Super régularité — continuez sur votre lancée !'
                    : isEn
                      ? `${Math.max(0, dailyTarget - dailyDone)} more ${dailyTarget - dailyDone === 1 ? 'item' : 'items'} to hit your daily target`
                      : `Encore ${Math.max(0, dailyTarget - dailyDone)} étape(s) pour valider l'objectif`}
                </Text>
              </View>
            </View>

            <View
              style={[
                styles.goalCounterPill,
                {
                  backgroundColor: dailyGoalReached
                    ? themeColors.accentLight
                    : themeColors.primaryLight,
                },
              ]}
            >
              <Text
                style={[
                  styles.goalCounterText,
                  {
                    color: dailyGoalReached
                      ? isDark
                        ? '#6EE7B7'
                        : themeColors.accent
                      : isDark
                        ? '#C7D2FE'
                        : themeColors.primary,
                  },
                ]}
              >
                {dailyDone}/{dailyTarget}
              </Text>
            </View>
          </View>

          {/* Daily Goal Progress Bar */}
          <View style={[styles.progressBarTrack, { backgroundColor: themeColors.surfaceSubtle }]}>
            <View
              style={[
                styles.progressBarFill,
                {
                  width: `${Math.max(dailyDone > 0 ? 8 : 0, dailyPercent)}%`,
                  backgroundColor: dailyGoalReached ? themeColors.accent : themeColors.primary,
                },
              ]}
            />
          </View>

          {/* 3-Pillar Holistic Mastery Strip */}
          <View style={styles.pillarsRow}>
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => router.push('/grammar')}
              style={[styles.pillarBox, { backgroundColor: themeColors.surfaceSubtle }]}
            >
              <Text style={[styles.pillarValue, { color: courseAccent }]}>
                {completedGrammarCount}/{activeGrammarLessons.length}
              </Text>
              <Text style={[styles.pillarLabel, { color: themeColors.textSecondary }]}>
                {isEn ? 'Grammar' : 'Grammaire'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() =>
                router.push({
                  pathname: '/phrases',
                  params: { mode: 'explorer', source: vocabSource },
                })
              }
              style={[styles.pillarBox, { backgroundColor: themeColors.surfaceSubtle }]}
            >
              <Text style={[styles.pillarValue, { color: themeColors.accent }]}>
                {masteredVocabCount}/{activeVocabItems.length}
              </Text>
              <Text style={[styles.pillarLabel, { color: themeColors.textSecondary }]}>
                {isEn ? 'Vocabulary' : 'Vocabulaire'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() =>
                router.push({
                  pathname: '/phrases',
                  params: { mode: 'explorer', source: 'phrases' },
                })
              }
              style={[styles.pillarBox, { backgroundColor: themeColors.surfaceSubtle }]}
            >
              <Text style={[styles.pillarValue, { color: themeColors.primary }]}>
                {masteredPhrasesCount}/{totalPhrases}
              </Text>
              <Text style={[styles.pillarLabel, { color: themeColors.textSecondary }]}>
                {isEn ? 'Phrases' : 'Phrases'}
              </Text>
            </TouchableOpacity>

            <View style={[styles.pillarBox, { backgroundColor: themeColors.surfaceSubtle }]}>
              <Text style={[styles.pillarValue, { color: themeColors.warning }]}>
                {overallPercent}%
              </Text>
              <Text style={[styles.pillarLabel, { color: themeColors.textSecondary }]}>
                {isEn ? 'Total' : 'Global'}
              </Text>
            </View>
          </View>
        </View>

        {/* 5. STREAMLINED 2x2 LEARNING STUDIOS */}
        <Text style={[styles.sectionTitle, { color: themeColors.textPrimary }]}>
          {isEn ? 'Explore Studios' : "Espaces d'Apprentissage"}
        </Text>

        <View style={[styles.grid, isTablet && styles.gridTablet]}>
          {/* Grammar Hub */}
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() => {
              tapFeedback();
              router.push('/grammar');
            }}
            style={[
              styles.tile,
              { backgroundColor: themeColors.surface, borderColor: themeColors.cardBorder },
            ]}
          >
            <View
              style={[
                styles.tileIconCircle,
                { backgroundColor: isDark ? 'rgba(139, 92, 246, 0.18)' : '#EDE9FE' },
              ]}
            >
              <GraduationCap size={22} color={isDark ? '#C4B5FD' : '#7C3AED'} />
            </View>
            <Text style={[styles.tileTitle, { color: themeColors.textPrimary }]}>
              {isEn ? 'Grammar Course' : 'Cours de Grammaire'}
            </Text>
            <Text style={[styles.tileDesc, { color: themeColors.textSecondary }]}>
              {isEn
                ? `${activeGrammarLessons.length} structured units • EN + دری`
                : `${activeGrammarLessons.length} unités + conjugueur • FR + دری`}
            </Text>
          </TouchableOpacity>

          {/* Vocabulary Studio */}
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() => {
              tapFeedback();
              router.push({
                pathname: '/phrases',
                params: { mode: 'explorer', source: vocabSource },
              });
            }}
            style={[
              styles.tile,
              { backgroundColor: themeColors.surface, borderColor: themeColors.cardBorder },
            ]}
          >
            <View
              style={[
                styles.tileIconCircle,
                { backgroundColor: isDark ? 'rgba(16, 185, 129, 0.18)' : '#DCFCE7' },
              ]}
            >
              <Sparkles size={22} color={isDark ? '#6EE7B7' : '#059669'} />
            </View>
            <Text style={[styles.tileTitle, { color: themeColors.textPrimary }]}>
              {isEn ? 'Vocabulary Studio' : 'Studio Vocabulaire'}
            </Text>
            <Text style={[styles.tileDesc, { color: themeColors.textSecondary }]}>
              {isEn
                ? `${activeVocabItems.length} words, phrasal verbs & idioms`
                : `${activeVocabItems.length} mots, expressions & quiz`}
            </Text>
          </TouchableOpacity>

          {/* Book Reader Mode */}
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() => {
              tapFeedback();
              router.push('/reader');
            }}
            style={[
              styles.tile,
              { backgroundColor: themeColors.surface, borderColor: themeColors.cardBorder },
            ]}
          >
            <View style={[styles.tileIconCircle, { backgroundColor: themeColors.primaryLight }]}>
              <BookOpen
                size={22}
                color={isDark ? '#C7D2FE' : themeColors.primary}
              />
            </View>
            <Text style={[styles.tileTitle, { color: themeColors.textPrimary }]}>
              {isEn ? 'Book Reader' : 'Mode Livre'}
            </Text>
            <Text style={[styles.tileDesc, { color: themeColors.textSecondary }]}>
              {isEn
                ? 'Calm page-by-page paper reading'
                : 'Lecture confort page par page'}
            </Text>
          </TouchableOpacity>

          {/* Everyday Phrases */}
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() => {
              tapFeedback();
              router.push({
                pathname: '/phrases',
                params: { mode: 'explorer', source: 'phrases' },
              });
            }}
            style={[
              styles.tile,
              { backgroundColor: themeColors.surface, borderColor: themeColors.cardBorder },
            ]}
          >
            <View
              style={[
                styles.tileIconCircle,
                { backgroundColor: isDark ? 'rgba(14, 165, 233, 0.18)' : '#E0F2FE' },
              ]}
            >
              <Layers size={22} color={isDark ? '#7DD3FC' : '#0284C7'} />
            </View>
            <Text style={[styles.tileTitle, { color: themeColors.textPrimary }]}>
              {isEn ? 'Everyday Phrases' : 'Guide des Phrases'}
            </Text>
            <Text style={[styles.tileDesc, { color: themeColors.textSecondary }]}>
              {isEn
                ? '9 real-life topics & native audio'
                : '9 thèmes pratiques & audio natif'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* COMPACT SHORTCUT STRIP: FAVORITES & REVIEW DECK */}
        <View style={styles.shortcutStrip}>
          <TouchableOpacity
            activeOpacity={0.82}
            onPress={() => {
              tapFeedback();
              router.push('/favorites');
            }}
            style={[
              styles.shortcutPillCard,
              { backgroundColor: themeColors.surface, borderColor: themeColors.cardBorder },
            ]}
          >
            <Bookmark size={17} color="#E11D48" />
            <View style={{ flex: 1 }}>
              <Text style={[styles.shortcutTitle, { color: themeColors.textPrimary }]}>
                {isEn ? 'Saved Favorites' : 'Mes Favoris'}
              </Text>
              <Text style={[styles.shortcutSub, { color: themeColors.textMuted }]}>
                {isEn ? `${favorites.length} saved` : `${favorites.length} enregistrés`}
              </Text>
            </View>
            <ArrowRight size={15} color={themeColors.textMuted} />
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.82}
            onPress={() => {
              tapFeedback();
              router.push({
                pathname: '/phrases',
                params: {
                  mode: 'flashcards',
                  source: 'phrases',
                  filter: reviewPhrasesCount > 0 ? 'review' : 'unlearned',
                },
              });
            }}
            style={[
              styles.shortcutPillCard,
              { backgroundColor: themeColors.surface, borderColor: themeColors.cardBorder },
            ]}
          >
            <RotateCcw size={17} color={themeColors.warning} />
            <View style={{ flex: 1 }}>
              <Text style={[styles.shortcutTitle, { color: themeColors.textPrimary }]}>
                {isEn ? 'Smart Review' : 'Révision Ciblée'}
              </Text>
              <Text style={[styles.shortcutSub, { color: themeColors.textMuted }]}>
                {reviewPhrasesCount > 0
                  ? isEn
                    ? `${reviewPhrasesCount} due`
                    : `${reviewPhrasesCount} à revoir`
                  : isEn
                    ? 'New cards'
                    : 'Nouvelles cartes'}
              </Text>
            </View>
            <ArrowRight size={15} color={themeColors.textMuted} />
          </TouchableOpacity>
        </View>

        {/* 6. PHRASE OF THE DAY */}
        <View style={styles.podHeader}>
          <View style={styles.podTitleGroup}>
            <Sparkles size={18} color="#D97706" />
            <Text style={[styles.sectionTitle, { color: themeColors.textPrimary, marginBottom: 0 }]}>
              {isEn ? 'Phrase of the Day' : 'Phrase du Jour'}
            </Text>
          </View>
          <TouchableOpacity
            activeOpacity={0.75}
            onPress={() =>
              router.push({
                pathname: '/phrases',
                params: { mode: 'explorer', source: 'phrases' },
              })
            }
          >
            <Text style={[styles.seeAllLink, { color: themeColors.primary }]}>
              {isEn ? 'See all →' : 'Tout voir →'}
            </Text>
          </TouchableOpacity>
        </View>

        <PhraseCard phrase={phraseOfTheDay} />

        <View style={{ height: 28 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 10,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flexShrink: 1,
  },
  greetingCol: {
    flexShrink: 1,
  },
  greetingText: {
    fontSize: 12,
    fontWeight: '600',
  },
  courseLabel: {
    fontSize: 16.5,
    fontWeight: '900',
    letterSpacing: -0.3,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  langChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 999,
    borderWidth: 1,
  },
  langEmoji: {
    fontSize: 13,
  },
  langChipText: {
    fontSize: 11.5,
    fontWeight: '800',
  },
  streakPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 999,
    borderWidth: 1,
    gap: 4,
  },
  streakText: {
    fontSize: 12,
    fontWeight: '800',
  },
  quickSearchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    height: 44,
    paddingHorizontal: 14,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 14,
  },
  quickSearchPlaceholder: {
    fontSize: 13.5,
    fontWeight: '500',
    flex: 1,
  },
  heroFocusCard: {
    borderRadius: 22,
    borderWidth: 1.5,
    padding: 18,
    marginBottom: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 10,
    elevation: 3,
  },
  heroTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    marginBottom: 10,
  },
  recommendedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  recommendedText: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  heroUnitMeta: {
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 3,
  },
  heroLessonTitle: {
    fontSize: 19,
    fontWeight: '900',
    lineHeight: 25,
    letterSpacing: -0.3,
    marginBottom: 4,
  },
  heroDariSub: {
    fontSize: 15,
    fontWeight: '700',
    writingDirection: 'rtl',
    marginBottom: 12,
  },
  primaryContinueBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    height: 48,
    borderRadius: 14,
    marginTop: 6,
  },
  playCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.22)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryContinueText: {
    color: '#FFFFFF',
    fontSize: 14.5,
    fontWeight: '800',
  },
  microSessionRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: 1,
  },
  microActionPill: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 9,
    paddingHorizontal: 10,
    borderRadius: 12,
    borderWidth: 1,
  },
  microActionText: {
    fontSize: 12.5,
    fontWeight: '700',
  },
  goalCard: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 16,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  goalHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
    marginBottom: 10,
  },
  goalTitleGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  goalTitle: {
    fontSize: 14.5,
    fontWeight: '800',
  },
  goalSub: {
    fontSize: 11.5,
    marginTop: 1,
  },
  goalCounterPill: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  goalCounterText: {
    fontSize: 13,
    fontWeight: '900',
  },
  progressBarTrack: {
    height: 7,
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 12,
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 4,
  },
  pillarsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 7,
  },
  pillarBox: {
    flex: 1,
    paddingVertical: 9,
    paddingHorizontal: 4,
    borderRadius: 12,
    alignItems: 'center',
  },
  pillarValue: {
    fontSize: 13.5,
    fontWeight: '900',
  },
  pillarLabel: {
    fontSize: 10,
    fontWeight: '600',
    marginTop: 2,
    textAlign: 'center',
  },
  sectionTitle: {
    fontSize: 17.5,
    fontWeight: '800',
    marginBottom: 12,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 12,
  },
  gridTablet: {
    flexDirection: 'row',
  },
  tile: {
    flex: 1,
    minWidth: '47%',
    borderRadius: 18,
    borderWidth: 1,
    padding: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  tileIconCircle: {
    width: 42,
    height: 42,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  tileTitle: {
    fontSize: 14.5,
    fontWeight: '800',
    marginBottom: 3,
  },
  tileDesc: {
    fontSize: 12,
    lineHeight: 16,
  },
  shortcutStrip: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 22,
  },
  shortcutPillCard: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    paddingVertical: 12,
    paddingHorizontal: 13,
    borderRadius: 16,
    borderWidth: 1,
  },
  shortcutTitle: {
    fontSize: 13,
    fontWeight: '800',
  },
  shortcutSub: {
    fontSize: 11,
    fontWeight: '600',
    marginTop: 1,
  },
  podHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  podTitleGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  seeAllLink: {
    fontSize: 13,
    fontWeight: '800',
  },
});
