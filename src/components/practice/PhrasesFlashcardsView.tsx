import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import {
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  CheckCircle,
  Shuffle,
} from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import { useApp } from '../../context/AppContext';
import { PHRASES } from '../../data/phrases';
import { Level, Phrase } from '../../types/phrase';
import { FlipCard } from '../phrases/FlipCard';

export type FlashcardStudyFilter = 'all' | 'unlearned' | 'review';

interface PhrasesFlashcardsViewProps {
  initialFilter?: FlashcardStudyFilter;
}

function buildDeck(
  level: Level | 'ALL',
  filter: FlashcardStudyFilter,
  masteredIds: string[],
  reviewIds: string[],
  shuffled: boolean
): Phrase[] {
  const list = PHRASES.filter((p) => {
    if (level !== 'ALL' && p.level !== level) return false;
    if (filter === 'unlearned') return !masteredIds.includes(p.id);
    if (filter === 'review') return reviewIds.includes(p.id);
    return true;
  });

  if (!shuffled) return list;
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export const PhrasesFlashcardsView: React.FC<PhrasesFlashcardsViewProps> = ({
  initialFilter = 'all',
}) => {
  const { themeColors, isDark, stats, markPhrase, isEn } = useApp();

  const [selectedLevel, setSelectedLevel] = useState<Level | 'ALL'>('ALL');
  const [studyFilter, setStudyFilter] = useState<FlashcardStudyFilter>(initialFilter);
  const [isShuffled, setIsShuffled] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [deck, setDeck] = useState<Phrase[]>(() =>
    buildDeck(
      'ALL',
      initialFilter,
      stats.masteredPhraseIds,
      stats.reviewPhraseIds,
      false
    )
  );

  const [prevInitialFilter, setPrevInitialFilter] = useState(initialFilter);
  if (initialFilter !== prevInitialFilter) {
    setPrevInitialFilter(initialFilter);
    setStudyFilter(initialFilter);
    setCurrentIndex(0);
    setDeck(
      buildDeck(
        selectedLevel,
        initialFilter,
        stats.masteredPhraseIds,
        stats.reviewPhraseIds,
        isShuffled
      )
    );
  }

  const applyConfiguration = (
    nextLevel: Level | 'ALL',
    nextFilter: FlashcardStudyFilter,
    nextShuffled: boolean
  ) => {
    try {
      Haptics.selectionAsync();
    } catch {
      // Ignore
    }
    setSelectedLevel(nextLevel);
    setStudyFilter(nextFilter);
    setIsShuffled(nextShuffled);
    setCurrentIndex(0);
    setDeck(
      buildDeck(
        nextLevel,
        nextFilter,
        stats.masteredPhraseIds,
        stats.reviewPhraseIds,
        nextShuffled
      )
    );
  };

  const currentPhrase = deck[currentIndex];

  const handleNext = () => {
    if (currentIndex < deck.length) {
      setCurrentIndex((prev) => prev + 1);
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex((prev) => prev - 1);
    }
  };

  const handleMastered = async () => {
    try {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch {
      // Ignore
    }
    if (currentPhrase) {
      await markPhrase(currentPhrase.id, true);
    }
    handleNext();
  };

  const handleReview = async () => {
    try {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    } catch {
      // Ignore
    }
    if (currentPhrase) {
      await markPhrase(currentPhrase.id, false);
    }
    handleNext();
  };

  const restartDeck = () => {
    setCurrentIndex(0);
    setDeck(
      buildDeck(
        selectedLevel,
        studyFilter,
        stats.masteredPhraseIds,
        stats.reviewPhraseIds,
        isShuffled
      )
    );
  };

  const isCompleted = deck.length > 0 && currentIndex >= deck.length;

  const studyFilters: { id: FlashcardStudyFilter; label: string }[] = [
    { id: 'all', label: isEn ? 'All Cards' : 'Toutes' },
    { id: 'unlearned', label: isEn ? 'Unlearned' : 'Non apprises' },
    {
      id: 'review',
      label: isEn
        ? `To Review (${stats.reviewPhraseIds.length})`
        : `À revoir (${stats.reviewPhraseIds.length})`,
    },
  ];

  return (
    <View style={styles.container}>
      {/* SMART STUDY FILTER & SHUFFLE BAR */}
      <View style={styles.studyFilterRow}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipsScroll}
        >
          {studyFilters.map((f) => {
            const active = studyFilter === f.id;
            return (
              <TouchableOpacity
                key={f.id}
                activeOpacity={0.8}
                onPress={() => applyConfiguration(selectedLevel, f.id, isShuffled)}
                style={[
                  styles.studyChip,
                  {
                    backgroundColor: active
                      ? themeColors.primaryLight
                      : themeColors.surface,
                    borderColor: active
                      ? themeColors.primary
                      : themeColors.cardBorder,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.studyChipText,
                    {
                      color: active
                        ? isDark
                          ? '#C7D2FE'
                          : themeColors.primary
                        : themeColors.textSecondary,
                      fontWeight: active ? '800' : '600',
                    },
                  ]}
                >
                  {f.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => applyConfiguration(selectedLevel, studyFilter, !isShuffled)}
          accessibilityRole="button"
          accessibilityLabel={isEn ? 'Shuffle cards' : 'Mélanger les cartes'}
          style={[
            styles.shuffleBtn,
            {
              backgroundColor: isShuffled
                ? themeColors.primary
                : themeColors.surface,
              borderColor: isShuffled
                ? themeColors.primary
                : themeColors.cardBorder,
            },
          ]}
        >
          <Shuffle
            size={15}
            color={isShuffled ? '#FFFFFF' : themeColors.textSecondary}
          />
        </TouchableOpacity>
      </View>

      {/* LEVEL CHIPS */}
      <View style={styles.filterRow}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipsScroll}
        >
          {(['ALL', 'A1', 'A2', 'B1', 'B2'] as const).map((lvl) => {
            const isSelected = selectedLevel === lvl;
            return (
              <TouchableOpacity
                key={lvl}
                activeOpacity={0.8}
                onPress={() => applyConfiguration(lvl, studyFilter, isShuffled)}
                style={[
                  styles.levelChip,
                  {
                    backgroundColor: isSelected ? themeColors.primary : themeColors.surface,
                    borderColor: isSelected ? themeColors.primary : themeColors.cardBorder,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.levelChipText,
                    {
                      color: isSelected ? '#FFFFFF' : themeColors.textSecondary,
                      fontWeight: isSelected ? '800' : '600',
                    },
                  ]}
                >
                  {lvl === 'ALL' ? (isEn ? 'All Levels' : 'Tous Niveaux') : lvl}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* PROGRESS TRACKER */}
      {deck.length > 0 && (
        <View style={styles.progressContainer}>
          <Text style={[styles.progressText, { color: themeColors.textSecondary }]}>
            {isEn ? 'Card ' : 'Carte '}
            <Text style={{ fontWeight: '800', color: themeColors.textPrimary }}>
              {Math.min(currentIndex + 1, deck.length)}
            </Text>
            {isEn ? ` of ${deck.length}` : ` sur ${deck.length}`}
          </Text>
          <View style={[styles.progressTrack, { backgroundColor: themeColors.surfaceSubtle }]}>
            <View
              style={[
                styles.progressFill,
                {
                  width: `${(Math.min(currentIndex + 1, deck.length) / deck.length) * 100}%`,
                  backgroundColor: themeColors.primary,
                },
              ]}
            />
          </View>
        </View>
      )}

      {/* FLASHCARD OR FINISHED / EMPTY SCREEN */}
      {deck.length === 0 ? (
        <View
          style={[
            styles.completedCard,
            { backgroundColor: themeColors.surface, borderColor: themeColors.cardBorder },
          ]}
        >
          <CheckCircle size={44} color={themeColors.accent} />
          <Text style={[styles.completedTitle, { color: themeColors.textPrimary }]}>
            {studyFilter === 'review'
              ? isEn
                ? 'Review Queue Clear!'
                : 'Aucune carte à revoir !'
              : studyFilter === 'unlearned'
                ? isEn
                  ? 'All Mastered!'
                  : 'Tout est maîtrisé !'
                : isEn
                  ? 'No phrases'
                  : 'Aucune phrase'}
          </Text>
          <Text style={[styles.completedSub, { color: themeColors.textSecondary }]}>
            {studyFilter === 'review'
              ? isEn
                ? 'No phrases are currently marked for review. Study all cards or unlearned cards instead.'
                : "Vous n'avez aucune phrase en attente de révision. Étudiez toutes les cartes ou les nouvelles cartes."
              : isEn
                ? 'Switch back to All Cards to practice the full deck.'
                : 'Revenez sur Toutes les cartes pour réviser le paquet complet.'}
          </Text>
          {studyFilter !== 'all' && (
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={() => applyConfiguration('ALL', 'all', isShuffled)}
              style={[styles.restartBtn, { backgroundColor: themeColors.primary }]}
            >
              <Text style={styles.restartBtnText}>
                {isEn ? 'Show All Cards' : 'Voir toutes les cartes'}
              </Text>
            </TouchableOpacity>
          )}
        </View>
      ) : isCompleted ? (
        <View
          style={[
            styles.completedCard,
            { backgroundColor: themeColors.surface, borderColor: themeColors.cardBorder },
          ]}
        >
          <CheckCircle size={48} color="#16A34A" />
          <Text style={[styles.completedTitle, { color: themeColors.textPrimary }]}>
            {isEn ? 'Congratulations!' : 'Félicitations !'}
          </Text>
          <Text style={[styles.completedSub, { color: themeColors.textSecondary }]}>
            {isEn
              ? 'You have reviewed every card in this selection.'
              : 'Vous avez révisé toutes les cartes de cette sélection.'}
          </Text>
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={restartDeck}
            style={[styles.restartBtn, { backgroundColor: themeColors.primary }]}
          >
            <RotateCcw size={16} color="#FFFFFF" />
            <Text style={styles.restartBtnText}>
              {isEn ? 'Practice Again' : 'Recommencer la pile'}
            </Text>
          </TouchableOpacity>
        </View>
      ) : (
        currentPhrase && (
          <View style={styles.cardWrapper}>
            <FlipCard
              key={currentPhrase.id}
              phrase={currentPhrase}
              onMastered={handleMastered}
              onReview={handleReview}
            />

            {/* PREV / NEXT NAVIGATION CONTROLS */}
            <View style={styles.navControls}>
              <TouchableOpacity
                disabled={currentIndex === 0}
                onPress={handlePrev}
                activeOpacity={0.75}
                style={[
                  styles.navBtn,
                  {
                    backgroundColor: themeColors.surface,
                    borderColor: themeColors.cardBorder,
                    opacity: currentIndex === 0 ? 0.35 : 1,
                  },
                ]}
              >
                <ChevronLeft size={18} color={themeColors.textPrimary} />
                <Text style={[styles.navBtnText, { color: themeColors.textPrimary }]}>
                  {isEn ? 'Previous' : 'Précédente'}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={handleNext}
                activeOpacity={0.75}
                style={[
                  styles.navBtn,
                  {
                    backgroundColor: themeColors.surface,
                    borderColor: themeColors.cardBorder,
                  },
                ]}
              >
                <Text style={[styles.navBtnText, { color: themeColors.textPrimary }]}>
                  {currentIndex >= deck.length - 1
                    ? isEn
                      ? 'Finish'
                      : 'Terminer'
                    : isEn
                      ? 'Next'
                      : 'Suivante'}
                </Text>
                <ChevronRight size={18} color={themeColors.textPrimary} />
              </TouchableOpacity>
            </View>
          </View>
        )
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingBottom: 24,
    width: '100%',
  },
  studyFilterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    marginBottom: 8,
    maxWidth: 440,
    alignSelf: 'center',
    width: '100%',
  },
  chipsScroll: {
    flexDirection: 'row',
    gap: 7,
  },
  studyChip: {
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 12,
    borderWidth: 1,
  },
  studyChipText: {
    fontSize: 12,
  },
  shuffleBtn: {
    width: 36,
    height: 34,
    borderRadius: 11,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterRow: {
    marginBottom: 12,
    maxWidth: 440,
    alignSelf: 'center',
    width: '100%',
  },
  levelChip: {
    paddingHorizontal: 13,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1,
  },
  levelChipText: {
    fontSize: 12.5,
  },
  progressContainer: {
    marginBottom: 12,
    maxWidth: 440,
    alignSelf: 'center',
    width: '100%',
  },
  progressText: {
    fontSize: 12.5,
    marginBottom: 6,
  },
  progressTrack: {
    height: 6,
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 3,
  },
  cardWrapper: {
    alignItems: 'center',
    width: '100%',
  },
  navControls: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    maxWidth: 440,
    marginTop: 8,
    gap: 12,
  },
  navBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 12,
    borderRadius: 14,
    borderWidth: 1,
  },
  navBtnText: {
    fontSize: 13.5,
    fontWeight: '700',
  },
  completedCard: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 32,
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 16,
    maxWidth: 440,
    alignSelf: 'center',
    width: '100%',
  },
  completedTitle: {
    fontSize: 20,
    fontWeight: '900',
    marginTop: 14,
    marginBottom: 6,
    textAlign: 'center',
  },
  completedSub: {
    fontSize: 13.5,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 20,
  },
  restartBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 22,
    paddingVertical: 13,
    borderRadius: 14,
  },
  restartBtnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
  },
});
