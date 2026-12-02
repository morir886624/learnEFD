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
  TrendingUp,
  Sparkles,
  ArrowRight,
  GraduationCap,
} from 'lucide-react-native';
import { useApp } from '../context/AppContext';
import { useResponsive } from '../hooks/useResponsive';
import { PHRASES } from '../data/phrases';
import { ALL_GRAMMAR_LESSONS, GRAMMAR_MODULES } from '../data/grammar';
import { FRENCH_GRAMMAR_LESSONS, FRENCH_GRAMMAR_MODULES } from '../data/frenchGrammar';
import { ALL_VOCABULARY_ITEMS, VOCABULARY_DECKS } from '../data/vocabulary';
import {
  ALL_FRENCH_VOCABULARY_ITEMS,
  FRENCH_VOCABULARY_DECKS,
} from '../data/frenchVocabulary';
import { PhraseCard } from '../components/phrases/PhraseCard';
import { AppLogo } from '../components/common/AppLogo';

export default function HomeScreen() {
  const { themeColors, stats, favorites, grammarProgress, vocabularyProgress, isEn } = useApp();
  const { isTablet, contentMaxWidth } = useResponsive();

  // Consistent phrase of the day initialized once on mount
  const [phraseOfTheDay] = useState(() => {
    const today = new Date();
    const dayOfYear = Math.floor(
      (today.getTime() - new Date(today.getFullYear(), 0, 0).getTime()) / 1000 / 60 / 60 / 24
    );
    return PHRASES[dayOfYear % PHRASES.length];
  });

  const totalCount = PHRASES.length;
  const a1Count = PHRASES.filter((p) => p.level === 'A1').length;
  const a2Count = PHRASES.filter((p) => p.level === 'A2').length;
  const b1Count = PHRASES.filter((p) => p.level === 'B1').length;
  const b2Count = PHRASES.filter((p) => p.level === 'B2').length;
  const masteredCount = stats.masteredPhraseIds.length;
  const progressPercent = Math.min(100, Math.round((masteredCount / totalCount) * 100));

  const activeGrammarLessons = isEn ? ALL_GRAMMAR_LESSONS : FRENCH_GRAMMAR_LESSONS;
  const activeGrammarModules = isEn ? GRAMMAR_MODULES : FRENCH_GRAMMAR_MODULES;
  const completedGrammarCount = useMemo(
    () =>
      activeGrammarLessons.filter((l) =>
        grammarProgress.completedLessonIds.includes(l.id)
      ).length,
    [activeGrammarLessons, grammarProgress.completedLessonIds]
  );

  const activeVocabItems = isEn ? ALL_VOCABULARY_ITEMS : ALL_FRENCH_VOCABULARY_ITEMS;
  const activeVocabDecks = isEn ? VOCABULARY_DECKS : FRENCH_VOCABULARY_DECKS;
  const masteredVocabCount = useMemo(
    () =>
      activeVocabItems.filter((item) =>
        vocabularyProgress.masteredWordIds.includes(item.id)
      ).length,
    [activeVocabItems, vocabularyProgress.masteredWordIds]
  );

  const vocabSource = isEn ? 'vocab-en' : 'vocab-fr';
  const grammarAccent = isEn ? themeColors.enAccent : '#7C3AED';
  const grammarBadgeBg = isEn ? themeColors.enLight : '#EDE9FE';

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: themeColors.background }]}>
      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { maxWidth: contentMaxWidth, alignSelf: 'center', width: '100%' },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* TOP BRAND HEADER */}
        <View style={styles.header}>
          <View style={styles.brandRow}>
            <AppLogo size={52} />
          </View>

          {/* Daily Streak Badge */}
          <View style={[styles.streakPill, { backgroundColor: '#FEF3C7', borderColor: '#F59E0B' }]}>
            <Flame size={20} color="#D97706" />
            <Text style={styles.streakText}>
              {isEn ? `${stats.streakDays} day streak` : `${stats.streakDays} j de suite`}
            </Text>
          </View>
        </View>

        {/* PROGRESS OVERVIEW CARD */}
        <View
          style={[
            styles.progressCard,
            {
              backgroundColor: themeColors.surface,
              borderColor: themeColors.cardBorder,
            },
          ]}
        >
          <View style={styles.progressHeader}>
            <View style={styles.progressTitleGroup}>
              <TrendingUp size={20} color={themeColors.primary} />
              <Text style={[styles.progressTitle, { color: themeColors.textPrimary }]}>
                {isEn ? 'Your Overall Progress' : 'Votre Progression globale'}
              </Text>
            </View>
            <Text style={[styles.percentLabel, { color: themeColors.primary }]}>
              {progressPercent}%
            </Text>
          </View>

          {/* Progress Bar */}
          <View style={[styles.progressBarTrack, { backgroundColor: themeColors.surfaceSubtle }]}>
            <View
              style={[
                styles.progressBarFill,
                { width: `${Math.max(5, progressPercent)}%`, backgroundColor: themeColors.primary },
              ]}
            />
          </View>

          {/* Level Badges & Counters */}
          <View style={styles.levelRow}>
            <View style={[styles.levelStatBox, { backgroundColor: themeColors.surfaceSubtle }]}>
              <Text style={[styles.levelStatNum, { color: '#16A34A' }]}>{a1Count}</Text>
              <Text style={[styles.levelStatName, { color: themeColors.textSecondary }]}>
                {isEn ? 'A1 Beginner' : 'A1 Débutant'}
              </Text>
            </View>
            <View style={[styles.levelStatBox, { backgroundColor: themeColors.surfaceSubtle }]}>
              <Text style={[styles.levelStatNum, { color: '#0284C7' }]}>{a2Count}</Text>
              <Text style={[styles.levelStatName, { color: themeColors.textSecondary }]}>
                {isEn ? 'A2 Elementary' : 'A2 Élémentaire'}
              </Text>
            </View>
            <View style={[styles.levelStatBox, { backgroundColor: themeColors.surfaceSubtle }]}>
              <Text style={[styles.levelStatNum, { color: '#7E22CE' }]}>{b1Count}</Text>
              <Text style={[styles.levelStatName, { color: themeColors.textSecondary }]}>
                {isEn ? 'B1 Interm.' : 'B1 Interm.'}
              </Text>
            </View>
            <View style={[styles.levelStatBox, { backgroundColor: themeColors.surfaceSubtle }]}>
              <Text style={[styles.levelStatNum, { color: '#D97706' }]}>{b2Count}</Text>
              <Text style={[styles.levelStatName, { color: themeColors.textSecondary }]}>
                {isEn ? 'B2 Advanced' : 'B2 Avancé'}
              </Text>
            </View>
            <View style={[styles.levelStatBox, { backgroundColor: themeColors.surfaceSubtle }]}>
              <Text style={[styles.levelStatNum, { color: themeColors.accent }]}>{masteredCount}</Text>
              <Text style={[styles.levelStatName, { color: themeColors.textSecondary }]}>
                {isEn ? 'Mastered' : 'Maîtrisées'}
              </Text>
            </View>
          </View>
        </View>

        {/* HERO GRAMMAR CARD (FOCUSED ON TARGET LANGUAGE) */}
        <TouchableOpacity
          activeOpacity={0.88}
          onPress={() => router.push('/grammar')}
          style={[
            styles.bookHeroCard,
            {
              backgroundColor: themeColors.surface,
              borderColor: grammarAccent,
              borderWidth: 1.5,
              marginBottom: 14,
            },
          ]}
        >
          <View style={styles.bookHeroTopRow}>
            <View style={[styles.bookBadgePill, { backgroundColor: grammarBadgeBg }]}>
              <GraduationCap size={16} color={grammarAccent} />
              <Text style={[styles.bookBadgeText, { color: grammarAccent }]}>
                {isEn ? '🇬🇧 COMPLETE ENGLISH GRAMMAR' : '🇫🇷 GRAMMAIRE FRANÇAISE COMPLÈTE'}
              </Text>
            </View>
            <View style={[styles.streakTag, { backgroundColor: themeColors.surfaceSubtle }]}>
              <Sparkles size={13} color="#D97706" />
              <Text style={[styles.streakTagText, { color: themeColors.textSecondary }]}>
                {isEn ? 'Murphy & Azar • EN + دری' : '2 Livres • FR + دری'}
              </Text>
            </View>
          </View>

          <Text style={[styles.bookHeroTitle, { color: themeColors.textPrimary }]}>
            {isEn
              ? 'English Grammar in Use & Understanding English Grammar'
              : 'Complete French All-in-One & Complete French Grammar'}
          </Text>
          <Text style={[styles.bookHeroDesc, { color: themeColors.textSecondary }]}>
            {isEn
              ? `${activeGrammarModules.length} modules, ${activeGrammarLessons.length} interactive units (A1–B2), visual timelines, native English audio, Dari explanations & practice drills.`
              : `${activeGrammarModules.length} modules, ${activeGrammarLessons.length} unités interactives (A1–B2), conjugueur 19 verbes sur 7 temps/modes, prononciation audio française et exercices corrigés.`}
          </Text>

          <View style={styles.bookHeroBottomRow}>
            <View style={[styles.bookActionPill, { backgroundColor: grammarAccent }]}>
              <Text style={styles.bookActionText}>
                {isEn ? 'Open grammar' : 'Ouvrir la grammaire'}
              </Text>
              <ArrowRight size={16} color="#FFFFFF" />
            </View>
            <Text style={[styles.bookCountNote, { color: themeColors.textMuted }]}>
              {isEn
                ? `${completedGrammarCount} / ${activeGrammarLessons.length} units mastered`
                : `${completedGrammarCount} / ${activeGrammarLessons.length} unités maîtrisées`}
            </Text>
          </View>
        </TouchableOpacity>

        {/* HERO VOCABULARY CARD (FOCUSED ON TARGET LANGUAGE) */}
        <TouchableOpacity
          activeOpacity={0.88}
          onPress={() =>
            router.push({
              pathname: '/phrases',
              params: { mode: 'explorer', source: vocabSource },
            })
          }
          style={[
            styles.bookHeroCard,
            {
              backgroundColor: themeColors.surface,
              borderColor: '#059669',
              borderWidth: 1.5,
              marginBottom: 14,
            },
          ]}
        >
          <View style={styles.bookHeroTopRow}>
            <View style={[styles.bookBadgePill, { backgroundColor: '#DCFCE7' }]}>
              <Sparkles size={16} color="#059669" />
              <Text style={[styles.bookBadgeText, { color: '#059669' }]}>
                {isEn ? '🇬🇧 ENGLISH VOCABULARY STUDIO' : '🇫🇷 STUDIO VOCABULAIRE FRANÇAIS'}
              </Text>
            </View>
            <View style={[styles.streakTag, { backgroundColor: themeColors.surfaceSubtle }]}>
              <Layers size={13} color="#059669" />
              <Text style={[styles.streakTagText, { color: themeColors.textSecondary }]}>
                {isEn
                  ? `${activeVocabDecks.length} Decks • Murphy & Azar`
                  : `${activeVocabDecks.length} Decks • Heminway`}
              </Text>
            </View>
          </View>

          <Text style={[styles.bookHeroTitle, { color: themeColors.textPrimary }]}>
            {isEn
              ? 'Thematic Vocabulary, Phrasal Verbs & Idioms'
              : 'Vocabulaire Thématique, Prépositions & Expressions'}
          </Text>
          <Text style={[styles.bookHeroDesc, { color: themeColors.textSecondary }]}>
            {isEn
              ? `${activeVocabItems.length} bilingual lexical cards (English • دری): phrasal verbs, irregular verbs, collocations, 3D Flashcards & Quizzes.`
              : `${activeVocabItems.length} fiches lexicales bilingues (Français • دری) : transitions, prépositions verbales (à/de), expressions idiomatiques, Flashcards 3D et Quiz.`}
          </Text>

          <View style={styles.bookHeroBottomRow}>
            <View style={[styles.bookActionPill, { backgroundColor: '#059669' }]}>
              <Text style={styles.bookActionText}>
                {isEn ? 'Explore vocabulary' : 'Explorer le vocabulaire'}
              </Text>
              <ArrowRight size={16} color="#FFFFFF" />
            </View>
            <Text style={[styles.bookCountNote, { color: themeColors.textMuted }]}>
              {isEn
                ? `${masteredVocabCount} words mastered`
                : `${masteredVocabCount} mots maîtrisés`}
            </Text>
          </View>
        </TouchableOpacity>

        {/* HERO BOOK READER CARD */}
        <TouchableOpacity
          activeOpacity={0.88}
          onPress={() => router.push('/reader')}
          style={[
            styles.bookHeroCard,
            {
              backgroundColor: themeColors.surface,
              borderColor: themeColors.primary,
            },
          ]}
        >
          <View style={styles.bookHeroTopRow}>
            <View style={[styles.bookBadgePill, { backgroundColor: themeColors.primaryLight }]}>
              <BookOpen size={16} color={themeColors.primary} />
              <Text style={[styles.bookBadgeText, { color: themeColors.primary }]}>
                {isEn ? 'BOOK READER MODE' : 'MODE LECTURE LIVRE'}
              </Text>
            </View>
            <View style={[styles.streakTag, { backgroundColor: themeColors.surfaceSubtle }]}>
              <Sparkles size={13} color={themeColors.secondary} />
              <Text style={[styles.streakTagText, { color: themeColors.textSecondary }]}>
                {isEn ? 'Comfort & Immersion' : 'Confort & Immersion'}
              </Text>
            </View>
          </View>

          <Text style={[styles.bookHeroTitle, { color: themeColors.textPrimary }]}>
            {isEn
              ? 'Read phrases page by page like a real book'
              : 'Lire les phrases comme dans un vrai livre'}
          </Text>
          <Text style={[styles.bookHeroDesc, { color: themeColors.textSecondary }]}>
            {isEn
              ? 'Turn pages one by one on warm sepia paper, listen to native English & Dari pronunciation, and master expressions at your own pace.'
              : 'Tournez les pages une à une sur papier doux ou sépia, écoutez la prononciation audio et retenez le vocabulaire à votre rythme.'}
          </Text>

          <View style={styles.bookHeroBottomRow}>
            <View style={[styles.bookActionPill, { backgroundColor: themeColors.primary }]}>
              <Text style={styles.bookActionText}>
                {isEn ? 'Open book' : 'Ouvrir le livre'}
              </Text>
              <ArrowRight size={16} color="#FFFFFF" />
            </View>
            <Text style={[styles.bookCountNote, { color: themeColors.textMuted }]}>
              {isEn ? `${PHRASES.length} phrases available` : `${PHRASES.length} phrases disponibles`}
            </Text>
          </View>
        </TouchableOpacity>

        {/* QUICK NAVIGATION TILES */}
        <Text style={[styles.sectionTitle, { color: themeColors.textPrimary }]}>
          {isEn ? 'Learning Activities' : "Activités d'apprentissage"}
        </Text>

        <View style={[styles.grid, isTablet && styles.gridTablet]}>
          {/* Grammar */}
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() => router.push('/grammar')}
            style={[
              styles.tile,
              { backgroundColor: themeColors.surface, borderColor: themeColors.cardBorder },
            ]}
          >
            <View style={[styles.tileIconCircle, { backgroundColor: '#EDE9FE' }]}>
              <GraduationCap size={24} color="#7C3AED" />
            </View>
            <Text style={[styles.tileTitle, { color: themeColors.textPrimary }]}>
              {isEn ? 'English Grammar' : 'Grammaire Française'}
            </Text>
            <Text style={[styles.tileDesc, { color: themeColors.textSecondary }]}>
              {isEn
                ? `${ALL_GRAMMAR_LESSONS.length} interactive units • Murphy & Azar`
                : `${FRENCH_GRAMMAR_LESSONS.length} unités interactives • Heminway`}
            </Text>
          </TouchableOpacity>

          {/* Vocabulary Studio */}
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() =>
              router.push({
                pathname: '/phrases',
                params: { mode: 'explorer', source: vocabSource },
              })
            }
            style={[
              styles.tile,
              { backgroundColor: themeColors.surface, borderColor: themeColors.cardBorder },
            ]}
          >
            <View style={[styles.tileIconCircle, { backgroundColor: '#DCFCE7' }]}>
              <Sparkles size={24} color="#059669" />
            </View>
            <Text style={[styles.tileTitle, { color: themeColors.textPrimary }]}>
              {isEn ? 'Vocabulary Studio' : 'Studio Vocabulaire'}
            </Text>
            <Text style={[styles.tileDesc, { color: themeColors.textSecondary }]}>
              {isEn
                ? `🇬🇧 Murphy & Azar (${ALL_VOCABULARY_ITEMS.length} words, 3D cards & Quiz)`
                : `🇫🇷 Heminway (${ALL_FRENCH_VOCABULARY_ITEMS.length} mots, 3D cards & Quiz)`}
            </Text>
          </TouchableOpacity>

          {/* Flashcards */}
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() =>
              router.push({
                pathname: '/phrases',
                params: { mode: 'flashcards', source: 'phrases' },
              })
            }
            style={[
              styles.tile,
              { backgroundColor: themeColors.surface, borderColor: themeColors.cardBorder },
            ]}
          >
            <View style={[styles.tileIconCircle, { backgroundColor: themeColors.primaryLight }]}>
              <Layers size={24} color={themeColors.primary} />
            </View>
            <Text style={[styles.tileTitle, { color: themeColors.textPrimary }]}>
              {isEn ? '3D Flashcards' : 'Flashcards 3D'}
            </Text>
            <Text style={[styles.tileDesc, { color: themeColors.textSecondary }]}>
              {isEn ? 'Spaced repetition & flip cards' : 'Répétition espacée & cartes interactives'}
            </Text>
          </TouchableOpacity>

          {/* Quiz */}
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() =>
              router.push({
                pathname: '/phrases',
                params: { mode: 'quiz', source: 'phrases' },
              })
            }
            style={[
              styles.tile,
              { backgroundColor: themeColors.surface, borderColor: themeColors.cardBorder },
            ]}
          >
            <View style={[styles.tileIconCircle, { backgroundColor: '#DCFCE7' }]}>
              <Award size={24} color="#16A34A" />
            </View>
            <Text style={[styles.tileTitle, { color: themeColors.textPrimary }]}>
              {isEn ? 'Quiz & Practice' : 'Quiz & Entraînement'}
            </Text>
            <Text style={[styles.tileDesc, { color: themeColors.textSecondary }]}>
              {isEn ? 'Bilingual quizzes A1–B2 (EN • دری)' : 'QCM bilingues A1–B2 (FR • دری)'}
            </Text>
          </TouchableOpacity>

          {/* Phrases / Explorer */}
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() =>
              router.push({
                pathname: '/phrases',
                params: { mode: 'explorer', source: 'phrases' },
              })
            }
            style={[
              styles.tile,
              { backgroundColor: themeColors.surface, borderColor: themeColors.cardBorder },
            ]}
          >
            <View style={[styles.tileIconCircle, { backgroundColor: '#E0F2FE' }]}>
              <BookOpen size={24} color="#0284C7" />
            </View>
            <Text style={[styles.tileTitle, { color: themeColors.textPrimary }]}>
              {isEn ? 'Phrase Guide' : 'Guide des Phrases'}
            </Text>
            <Text style={[styles.tileDesc, { color: themeColors.textSecondary }]}>
              {isEn ? '9 everyday topics & native audio' : '9 thèmes pratiques & audio natif'}
            </Text>
          </TouchableOpacity>

          {/* Favorites */}
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() => router.push('/favorites')}
            style={[
              styles.tile,
              { backgroundColor: themeColors.surface, borderColor: themeColors.cardBorder },
            ]}
          >
            <View style={[styles.tileIconCircle, { backgroundColor: '#FEE2E2' }]}>
              <Bookmark size={24} color="#E11D48" />
            </View>
            <Text style={[styles.tileTitle, { color: themeColors.textPrimary }]}>
              {isEn ? 'My Favorites' : 'Mes Favoris'}
            </Text>
            <Text style={[styles.tileDesc, { color: themeColors.textSecondary }]}>
              {isEn
                ? `${favorites.length} saved phrases`
                : `${favorites.length} phrases enregistrées`}
            </Text>
          </TouchableOpacity>
        </View>

        {/* PHRASE OF THE DAY */}
        <View style={styles.podHeader}>
          <Sparkles size={18} color="#D97706" />
          <Text style={[styles.sectionTitle, { color: themeColors.textPrimary, marginBottom: 0 }]}>
            {isEn ? 'Phrase of the Day (A1–B2)' : 'Phrase du Jour (A1–B2)'}
          </Text>
        </View>

        <PhraseCard phrase={phraseOfTheDay} />

        <View style={{ height: 30 }} />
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
    paddingTop: 12,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  streakPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 20,
    borderWidth: 1,
    gap: 6,
  },
  streakText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#B45309',
  },
  progressCard: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 16,
    marginBottom: 22,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  progressTitleGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  progressTitle: {
    fontSize: 15,
    fontWeight: '700',
  },
  percentLabel: {
    fontSize: 16,
    fontWeight: '800',
  },
  progressBarTrack: {
    height: 8,
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 14,
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 4,
  },
  levelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
  },
  levelStatBox: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 6,
    borderRadius: 12,
    alignItems: 'center',
  },
  levelStatNum: {
    fontSize: 18,
    fontWeight: '800',
  },
  levelStatName: {
    fontSize: 10,
    fontWeight: '600',
    marginTop: 2,
    textAlign: 'center',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    marginBottom: 12,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 24,
  },
  gridTablet: {
    flexDirection: 'row',
  },
  tile: {
    flex: 1,
    minWidth: '47%',
    borderRadius: 18,
    borderWidth: 1,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  tileIconCircle: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  tileTitle: {
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 4,
  },
  tileDesc: {
    fontSize: 12,
    lineHeight: 16,
  },
  podHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  bookHeroCard: {
    borderRadius: 20,
    borderWidth: 1.5,
    padding: 18,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 10,
    elevation: 3,
  },
  bookHeroTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  bookBadgePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  bookBadgeText: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  streakTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 10,
  },
  streakTagText: {
    fontSize: 11,
    fontWeight: '600',
  },
  bookHeroTitle: {
    fontSize: 17,
    fontWeight: '800',
    lineHeight: 22,
    marginBottom: 6,
  },
  bookHeroDesc: {
    fontSize: 13,
    lineHeight: 18,
    marginBottom: 14,
  },
  bookHeroBottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  bookActionPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 12,
  },
  bookActionText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  bookCountNote: {
    fontSize: 11,
    fontWeight: '600',
  },
});
