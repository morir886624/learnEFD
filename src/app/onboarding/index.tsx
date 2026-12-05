import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BackHandler,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router, useFocusEffect } from 'expo-router';
import { ArrowLeft, ArrowRight, Sparkles } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import { useApp } from '../../context/AppContext';
import { useResponsive } from '../../hooks/useResponsive';
import { PHRASES } from '../../data/phrases';
import { ALL_GRAMMAR_LESSONS } from '../../data/grammar';
import { FRENCH_GRAMMAR_LESSONS } from '../../data/frenchGrammar';
import { ALL_VOCABULARY_ITEMS } from '../../data/vocabulary';
import { ALL_FRENCH_VOCABULARY_ITEMS } from '../../data/frenchVocabulary';
import { OnboardingBackground } from '../../components/onboarding/OnboardingBackground';
import {
  OnboardingStudioVisual,
  OnboardingSuiteVisual,
  OnboardingWelcomeVisual,
} from '../../components/onboarding/OnboardingSlideVisuals';

interface HeadlineSegment {
  text: string;
  highlight?: boolean;
}

interface SlideConfig {
  id: string;
  headlineLines: HeadlineSegment[][];
  sectionTitle: string;
  description: string;
  ctaLabel: string;
  isFinal?: boolean;
}

export default function OnboardingScreen() {
  const {
    themeColors,
    isDark,
    isEn,
    targetLanguage,
    setTargetLanguage,
    stats,
    favorites,
    grammarProgress,
    hasCompletedOnboarding,
    onboardingSession,
    completeOnboarding,
  } = useApp();

  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const { isTablet } = useResponsive();

  const [currentStep, setCurrentStep] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [prevSession, setPrevSession] = useState(onboardingSession);
  const pagerRef = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const currentStepRef = useRef(0);

  if (onboardingSession !== prevSession) {
    setPrevSession(onboardingSession);
    setCurrentStep(0);
    setIsSubmitting(false);
  }

  const activeGrammarLessons = isEn ? ALL_GRAMMAR_LESSONS : FRENCH_GRAMMAR_LESSONS;
  const activeVocabItems = isEn ? ALL_VOCABULARY_ITEMS : ALL_FRENCH_VOCABULARY_ITEMS;

  const completedLessonsCount = useMemo(
    () =>
      activeGrammarLessons.filter((lesson) =>
        grammarProgress.completedLessonIds.includes(lesson.id)
      ).length,
    [activeGrammarLessons, grammarProgress.completedLessonIds]
  );

  const slides: SlideConfig[] = useMemo(
    () =>
      isEn
        ? [
            {
              id: 'welcome',
              headlineLines: [
                [
                  { text: 'Master ' },
                  { text: 'English', highlight: true },
                  { text: ' With' },
                ],
                [
                  { text: 'Dari', highlight: true },
                  { text: ' Clarity' },
                ],
              ],
              sectionTitle: 'Inspire Every Conversation',
              description:
                'Build real English fluency with Dari explanations, everyday phrases, native pronunciation, and warm book-style reading.',
              ctaLabel: 'Get Started',
            },
            {
              id: 'studio',
              headlineLines: [
                [
                  { text: 'Interactive ' },
                  { text: 'Grammar', highlight: true },
                ],
                [
                  { text: 'for Every ' },
                  { text: 'Level', highlight: true },
                ],
              ],
              sectionTitle: 'Grammar & 3D Flashcards',
              description:
                'Structured Murphy & Azar units, visual timelines, 3D spaced-repetition flashcards, and bilingual quizzes tailored to your pace.',
              ctaLabel: 'Continue',
            },
            {
              id: 'suite',
              headlineLines: [
                [
                  { text: 'Read', highlight: true },
                  { text: ', ' },
                  { text: 'Practice', highlight: true },
                  { text: ' & ' },
                  { text: 'Grow', highlight: true },
                ],
                [
                  { text: 'Your ' },
                  { text: 'Fluency', highlight: true },
                  { text: ' Every' },
                ],
                [{ text: 'Day !', highlight: true }],
              ],
              sectionTitle: 'Your Progress Stays Safe',
              description:
                'Switch anytime between English and French in Settings without ever losing your streaks, favorites, mastered phrases, or lesson scores.',
              ctaLabel: 'Launch LearnEFD',
              isFinal: true,
            },
          ]
        : [
            {
              id: 'welcome',
              headlineLines: [
                [
                  { text: 'Maîtrisez le ' },
                  { text: 'Français', highlight: true },
                ],
                [
                  { text: 'Avec le ' },
                  { text: 'Dari', highlight: true },
                ],
              ],
              sectionTitle: 'Inspirez Chaque Conversation',
              description:
                'Apprenez le français naturellement grâce aux explications en dari, phrases du quotidien, prononciation audio et lecture confort.',
              ctaLabel: 'Commencer',
            },
            {
              id: 'studio',
              headlineLines: [
                [
                  { text: 'Grammaire', highlight: true },
                  { text: ' Interactive' },
                ],
                [
                  { text: 'pour Chaque ' },
                  { text: 'Niveau', highlight: true },
                ],
              ],
              sectionTitle: 'Grammaire & Flashcards 3D',
              description:
                'Leçons complètes structurées, conjugueur 19 verbes sur 7 temps, flashcards 3D à répétition espacée et QCM bilingues.',
              ctaLabel: 'Continuer',
            },
            {
              id: 'suite',
              headlineLines: [
                [
                  { text: 'Lisez', highlight: true },
                  { text: ', ' },
                  { text: 'Pratiquez', highlight: true },
                  { text: ' et' },
                ],
                [
                  { text: 'Progressez', highlight: true },
                  { text: ' Chaque' },
                ],
                [{ text: 'Jour !', highlight: true }],
              ],
              sectionTitle: 'Votre Progression Est Préservée',
              description:
                "Passez librement entre le français et l'anglais dans les options sans jamais perdre vos séries, favoris, phrases maîtrisées ni scores.",
              ctaLabel: 'Lancer LearnEFD',
              isFinal: true,
            },
          ],
    [isEn]
  );

  useEffect(() => {
    currentStepRef.current = currentStep;
  }, [currentStep]);

  // Reset horizontal pager to page 1 whenever a new onboarding session starts (e.g. after switching language in Settings)
  useEffect(() => {
    pagerRef.current?.scrollTo({ x: 0, animated: false });
  }, [onboardingSession]);

  // Keep horizontal scroll aligned on viewport resize / orientation change
  useEffect(() => {
    if (width > 0) {
      pagerRef.current?.scrollTo({ x: currentStepRef.current * width, animated: false });
    }
  }, [width]);

  const goToStep = useCallback(
    (index: number) => {
      const clamped = Math.max(0, Math.min(slides.length - 1, index));
      setCurrentStep(clamped);
      pagerRef.current?.scrollTo({ x: clamped * width, animated: true });
    },
    [slides.length, width]
  );

  // Handle Android hardware back button while onboarding is active
  useFocusEffect(
    useCallback(() => {
      if (Platform.OS !== 'android') return undefined;

      const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
        if (currentStep > 0) {
          goToStep(currentStep - 1);
          return true;
        }
        return !hasCompletedOnboarding;
      });

      return () => subscription.remove();
    }, [currentStep, goToStep, hasCompletedOnboarding])
  );

  const handleMomentumScrollEnd = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    if (width <= 0) return;
    const offsetX = event.nativeEvent.contentOffset.x;
    const nextIndex = Math.round(offsetX / width);
    if (nextIndex >= 0 && nextIndex < slides.length && nextIndex !== currentStep) {
      setCurrentStep(nextIndex);
    }
  };

  const handlePrimaryAction = async () => {
    if (isSubmitting) return;

    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } catch {
      // Ignore on unsupported devices/web
    }

    if (currentStep < slides.length - 1) {
      goToStep(currentStep + 1);
      return;
    }

    setIsSubmitting(true);
    try {
      await completeOnboarding();
      router.replace('/');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleBackStep = () => {
    if (currentStep <= 0) return;
    try {
      Haptics.selectionAsync();
    } catch {
      // Ignore
    }
    goToStep(currentStep - 1);
  };

  const handleSelectOnboardingLang = async (lang: 'en' | 'fr') => {
    if (lang === targetLanguage) return;
    try {
      Haptics.selectionAsync();
    } catch {
      // Ignore
    }
    await setTargetLanguage(lang);
  };

  const handleSkipOnboarding = async () => {
    if (isSubmitting) return;
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch {
      // Ignore
    }
    setIsSubmitting(true);
    try {
      await completeOnboarding();
      router.replace('/');
    } finally {
      setIsSubmitting(false);
    }
  };

  const activeSlide = slides[currentStep] ?? slides[0];
  const highlightColor = isDark ? '#818CF8' : themeColors.primary;
  const highlightShadow = isDark ? 'rgba(129, 140, 248, 0.35)' : `${themeColors.primary}2E`;

  return (
    <View style={[styles.root, { backgroundColor: themeColors.background }]}>
      <OnboardingBackground themeColors={themeColors} isDark={isDark} />

      {/* Top Utility Row */}
      <View
        style={[
          styles.topBar,
          {
            paddingTop: Math.max(insets.top + 8, 16),
          },
        ]}
      >
        <View style={styles.topBarInner}>
          {currentStep > 0 ? (
            <TouchableOpacity
              activeOpacity={0.75}
              onPress={handleBackStep}
              accessibilityRole="button"
              accessibilityLabel={isEn ? 'Previous page' : 'Page précédente'}
              style={[
                styles.backButton,
                {
                  backgroundColor: themeColors.surface,
                  borderColor: themeColors.cardBorder,
                },
              ]}
            >
              <ArrowLeft size={18} color={themeColors.textPrimary} />
            </TouchableOpacity>
          ) : (
            <View style={styles.backPlaceholder} />
          )}

          {/* Step Dots */}
          <View style={styles.dotsRow}>
            {slides.map((slide, idx) => {
              const isActive = idx === currentStep;
              return (
                <Pressable
                  key={slide.id}
                  onPress={() => goToStep(idx)}
                  hitSlop={8}
                  accessibilityRole="button"
                  accessibilityLabel={`${idx + 1} / ${slides.length}`}
                  style={[
                    styles.dot,
                    {
                      width: isActive ? 24 : 7,
                      backgroundColor: isActive ? themeColors.primary : themeColors.cardBorder,
                    },
                  ]}
                />
              );
            })}
          </View>

          {/* Interactive 1-Tap Language Switcher (EN / FR) */}
          <View
            style={[
              styles.langSwitchGroup,
              {
                backgroundColor: themeColors.surface,
                borderColor: themeColors.cardBorder,
              },
            ]}
          >
            {(['en', 'fr'] as const).map((lang) => {
              const selected = targetLanguage === lang;
              return (
                <TouchableOpacity
                  key={lang}
                  activeOpacity={0.8}
                  onPress={() => handleSelectOnboardingLang(lang)}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: selected }}
                  accessibilityLabel={lang === 'en' ? 'Learn English' : 'Apprendre le français'}
                  style={[
                    styles.langSwitchChip,
                    selected && { backgroundColor: themeColors.primary },
                  ]}
                >
                  <Text style={styles.langFlag}>{lang === 'en' ? '🇬🇧' : '🇫🇷'}</Text>
                  <Text
                    style={[
                      styles.langCode,
                      { color: selected ? '#FFFFFF' : themeColors.textSecondary },
                    ]}
                  >
                    {lang.toUpperCase()}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      </View>

      {/* Horizontal 3-Page Pager */}
      <ScrollView
        ref={pagerRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        bounces={false}
        scrollEventThrottle={16}
        onMomentumScrollEnd={handleMomentumScrollEnd}
        style={styles.pager}
        contentContainerStyle={styles.pagerContent}
      >
        {slides.map((slide, index) => (
          <View key={slide.id} style={[styles.slidePage, { width }]}>
            <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={[
                styles.slideScrollContent,
                { maxWidth: isTablet ? 520 : 420 },
              ]}
            >
              {/* TOP HEADLINE */}
              <View style={styles.headlineContainer}>
                {slide.headlineLines.map((line, lineIdx) => (
                  <Text
                    key={`${slide.id}-line-${lineIdx}`}
                    style={[
                      styles.headlineText,
                      isTablet && styles.headlineTextTablet,
                      { color: themeColors.textPrimary },
                    ]}
                  >
                    {line.map((seg, segIdx) => (
                      <Text
                        key={`${slide.id}-seg-${lineIdx}-${segIdx}`}
                        style={
                          seg.highlight
                            ? [
                                styles.headlineHighlight,
                                {
                                  color: highlightColor,
                                  textShadowColor: highlightShadow,
                                },
                              ]
                            : undefined
                        }
                      >
                        {seg.text}
                      </Text>
                    ))}
                  </Text>
                ))}
              </View>

              {/* CENTER SHOWCASE VISUAL */}
              <View style={styles.visualStage}>
                {index === 0 && (
                  <OnboardingWelcomeVisual
                    themeColors={themeColors}
                    isDark={isDark}
                    isEn={isEn}
                  />
                )}
                {index === 1 && (
                  <OnboardingStudioVisual
                    themeColors={themeColors}
                    isDark={isDark}
                    isEn={isEn}
                  />
                )}
                {index === 2 && (
                  <OnboardingSuiteVisual
                    themeColors={themeColors}
                    isDark={isDark}
                    isEn={isEn}
                    grammarCount={activeGrammarLessons.length}
                    vocabCount={activeVocabItems.length}
                    phrasesCount={PHRASES.length}
                    streakDays={stats.streakDays}
                    favoritesCount={favorites.length}
                    masteredPhrasesCount={stats.masteredPhraseIds.length}
                    completedLessonsCount={completedLessonsCount}
                  />
                )}
              </View>

              {/* LOWER SECTION TITLE & DESCRIPTION */}
              <View style={styles.copyBlock}>
                <Text style={[styles.sectionTitle, { color: themeColors.textPrimary }]}>
                  {slide.sectionTitle}
                </Text>
                <Text style={[styles.description, { color: themeColors.textSecondary }]}>
                  {slide.description}
                </Text>
              </View>
            </ScrollView>
          </View>
        ))}
      </ScrollView>

      {/* PINNED BOTTOM CTA BUTTON */}
      <View
        style={[
          styles.footer,
          {
            paddingBottom: Math.max(insets.bottom + 12, 22),
          },
        ]}
      >
        <TouchableOpacity
          activeOpacity={0.86}
          disabled={isSubmitting}
          onPress={handlePrimaryAction}
          accessibilityRole="button"
          accessibilityLabel={activeSlide.ctaLabel}
          style={[
            styles.ctaButton,
            {
              backgroundColor: themeColors.primary,
              shadowColor: themeColors.primary,
              maxWidth: isTablet ? 460 : 400,
              opacity: isSubmitting ? 0.75 : 1,
            },
          ]}
        >
          <Text style={styles.ctaText}>{activeSlide.ctaLabel}</Text>
          {activeSlide.isFinal ? (
            <Sparkles size={18} color="#FFFFFF" />
          ) : (
            <ArrowRight size={18} color="#FFFFFF" />
          )}
        </TouchableOpacity>

        {!activeSlide.isFinal ? (
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={handleSkipOnboarding}
            hitSlop={8}
            style={styles.skipButton}
          >
            <Text style={[styles.skipText, { color: themeColors.textMuted }]}>
              {isEn ? 'Skip intro' : "Passer l'introduction"}
            </Text>
          </TouchableOpacity>
        ) : (
          <View style={styles.skipSpacer} />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  topBar: {
    paddingHorizontal: 20,
    paddingBottom: 6,
    zIndex: 2,
  },
  topBarInner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    maxWidth: 520,
    width: '100%',
    alignSelf: 'center',
    minHeight: 36,
  },
  backButton: {
    width: 36,
    height: 36,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backPlaceholder: {
    width: 36,
    height: 36,
  },
  dotsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  dot: {
    height: 7,
    borderRadius: 4,
  },
  langSwitchGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 3,
    borderRadius: 999,
    borderWidth: 1,
    gap: 2,
  },
  langSwitchChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
  },
  langFlag: {
    fontSize: 12,
  },
  langCode: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.3,
  },
  pager: {
    flex: 1,
  },
  pagerContent: {
    flexGrow: 1,
  },
  slidePage: {
    flex: 1,
    alignItems: 'center',
  },
  slideScrollContent: {
    flexGrow: 1,
    width: '100%',
    alignSelf: 'center',
    paddingHorizontal: 24,
    paddingTop: 14,
    paddingBottom: 16,
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headlineContainer: {
    alignItems: 'center',
    marginBottom: 16,
  },
  headlineText: {
    fontSize: 30,
    lineHeight: 39,
    fontWeight: '900',
    textAlign: 'center',
    letterSpacing: -0.6,
  },
  headlineTextTablet: {
    fontSize: 36,
    lineHeight: 46,
  },
  headlineHighlight: {
    textShadowOffset: { width: 0, height: 3 },
    textShadowRadius: 10,
  },
  visualStage: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 14,
  },
  copyBlock: {
    alignItems: 'center',
    paddingHorizontal: 6,
    marginTop: 12,
  },
  sectionTitle: {
    fontSize: 17.5,
    fontWeight: '800',
    textAlign: 'center',
    marginBottom: 8,
    letterSpacing: -0.2,
  },
  description: {
    fontSize: 13.5,
    lineHeight: 20,
    textAlign: 'center',
    maxWidth: 330,
  },
  footer: {
    paddingHorizontal: 22,
    paddingTop: 8,
    alignItems: 'center',
  },
  ctaButton: {
    width: '100%',
    height: 54,
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.28,
    shadowRadius: 16,
    elevation: 6,
  },
  ctaText: {
    color: '#FFFFFF',
    fontSize: 15.5,
    fontWeight: '800',
    letterSpacing: 0.2,
  },
  skipButton: {
    marginTop: 10,
    paddingVertical: 4,
    paddingHorizontal: 12,
  },
  skipText: {
    fontSize: 12.5,
    fontWeight: '700',
  },
  skipSpacer: {
    height: 26,
  },
});
