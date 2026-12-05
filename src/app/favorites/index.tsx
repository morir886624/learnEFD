import React, { useMemo, useState } from 'react';
import {
  FlatList,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import {
  Bookmark,
  BookOpen,
  Layers,
  List,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  CheckCircle,
} from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import { useApp } from '../../context/AppContext';
import { useResponsive } from '../../hooks/useResponsive';
import { PHRASES } from '../../data/phrases';
import { Level } from '../../types/phrase';
import { SearchBar } from '../../components/common/SearchBar';
import { PhraseCard } from '../../components/phrases/PhraseCard';
import { FlipCard } from '../../components/phrases/FlipCard';

type FavoritesViewMode = 'list' | 'cards';

export default function FavoritesScreen() {
  const { themeColors, isDark, favorites, stats, markPhrase, isEn } = useApp();
  const { contentMaxWidth } = useResponsive();

  const [viewMode, setViewMode] = useState<FavoritesViewMode>('list');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedLevel, setSelectedLevel] = useState<Level | 'ALL'>('ALL');
  const [cardIndex, setCardIndex] = useState(0);

  const allFavoritePhrases = useMemo(
    () => PHRASES.filter((p) => favorites.includes(p.id)),
    [favorites]
  );

  const filteredFavorites = useMemo(() => {
    return allFavoritePhrases.filter((item) => {
      if (selectedLevel !== 'ALL' && item.level !== selectedLevel) return false;
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase().trim();
      const matchPrimary = isEn
        ? item.en.toLowerCase().includes(q)
        : item.fr.toLowerCase().includes(q);
      return (
        matchPrimary ||
        item.dari.toLowerCase().includes(q) ||
        item.dariPhonetic.toLowerCase().includes(q)
      );
    });
  }, [allFavoritePhrases, selectedLevel, searchQuery, isEn]);

  const masteredInFavs = useMemo(
    () =>
      allFavoritePhrases.filter((p) => stats.masteredPhraseIds.includes(p.id))
        .length,
    [allFavoritePhrases, stats.masteredPhraseIds]
  );

  const currentCard = allFavoritePhrases[cardIndex];
  const isDeckDone =
    allFavoritePhrases.length > 0 && cardIndex >= allFavoritePhrases.length;

  const switchMode = (nextMode: FavoritesViewMode) => {
    if (nextMode === viewMode) return;
    try {
      Haptics.selectionAsync();
    } catch {
      // Ignore
    }
    setViewMode(nextMode);
    setCardIndex(0);
  };

  const handleCardMastered = async () => {
    try {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch {
      // Ignore
    }
    if (currentCard) {
      await markPhrase(currentCard.id, true);
    }
    setCardIndex((prev) => prev + 1);
  };

  const handleCardReview = async () => {
    try {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    } catch {
      // Ignore
    }
    if (currentCard) {
      await markPhrase(currentCard.id, false);
    }
    setCardIndex((prev) => prev + 1);
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: themeColors.background }]}>
      <View
        style={[
          styles.container,
          { maxWidth: contentMaxWidth, alignSelf: 'center', width: '100%' },
        ]}
      >
        {/* HEADER */}
        <View style={styles.header}>
          <View style={styles.headerTopRow}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.title, { color: themeColors.textPrimary }]}>
                {isEn ? 'My Favorites' : 'Mes Favoris'}
              </Text>
              <Text style={[styles.subtitle, { color: themeColors.textSecondary }]}>
                {allFavoritePhrases.length === 0
                  ? isEn
                    ? 'Save tricky or useful expressions to study here'
                    : 'Enregistrez vos phrases clés pour les réviser ici'
                  : isEn
                    ? `${allFavoritePhrases.length} saved • ${masteredInFavs} mastered`
                    : `${allFavoritePhrases.length} enregistrée(s) • ${masteredInFavs} maîtrisée(s)`}
              </Text>
            </View>
          </View>

          {/* MODE SWITCHER WHEN USER HAS FAVORITES */}
          {allFavoritePhrases.length > 0 && (
            <View
              style={[
                styles.modeSwitcher,
                {
                  backgroundColor: themeColors.surfaceSubtle,
                  borderColor: themeColors.cardBorder,
                },
              ]}
            >
              <TouchableOpacity
                activeOpacity={0.85}
                onPress={() => switchMode('list')}
                style={[
                  styles.modeBtn,
                  viewMode === 'list' && [
                    styles.modeBtnActive,
                    { backgroundColor: themeColors.primary },
                  ],
                ]}
              >
                <List
                  size={15}
                  color={viewMode === 'list' ? '#FFFFFF' : themeColors.textSecondary}
                />
                <Text
                  style={[
                    styles.modeBtnText,
                    {
                      color: viewMode === 'list' ? '#FFFFFF' : themeColors.textSecondary,
                      fontWeight: viewMode === 'list' ? '800' : '600',
                    },
                  ]}
                >
                  {isEn ? 'Reading List' : 'Liste'}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                activeOpacity={0.85}
                onPress={() => switchMode('cards')}
                style={[
                  styles.modeBtn,
                  viewMode === 'cards' && [
                    styles.modeBtnActive,
                    { backgroundColor: themeColors.primary },
                  ],
                ]}
              >
                <Layers
                  size={15}
                  color={viewMode === 'cards' ? '#FFFFFF' : themeColors.textSecondary}
                />
                <Text
                  style={[
                    styles.modeBtnText,
                    {
                      color: viewMode === 'cards' ? '#FFFFFF' : themeColors.textSecondary,
                      fontWeight: viewMode === 'cards' ? '800' : '600',
                    },
                  ]}
                >
                  {isEn ? '3D Study Deck' : 'Cartes 3D'}
                </Text>
              </TouchableOpacity>
            </View>
          )}
        </View>

        {/* RICH EMPTY STATE (WHEN NO FAVORITES YET) */}
        {allFavoritePhrases.length === 0 ? (
          <View
            style={[
              styles.emptyCard,
              {
                backgroundColor: themeColors.surface,
                borderColor: themeColors.cardBorder,
              },
            ]}
          >
            <View
              style={[
                styles.emptyIconCircle,
                {
                  backgroundColor: isDark
                    ? 'rgba(225, 29, 72, 0.16)'
                    : '#FFE4E6',
                },
              ]}
            >
              <Bookmark size={32} color="#E11D48" />
            </View>

            <Text style={[styles.emptyTitle, { color: themeColors.textPrimary }]}>
              {isEn ? 'Build Your Personal Study Deck' : 'Créez Votre Carnet Personnel'}
            </Text>
            <Text style={[styles.emptyText, { color: themeColors.textSecondary }]}>
              {isEn
                ? 'Tap the bookmark icon on any phrase in Explorer, Flashcards, Quiz, or Book Reader to collect it here and practice with 3D cards.'
                : "Touchez l'icône marque-page sur n'importe quelle phrase pour la retrouver ici et la réviser en mode Cartes 3D."}
            </Text>

            <View style={styles.emptyActions}>
              <TouchableOpacity
                activeOpacity={0.85}
                onPress={() =>
                  router.push({
                    pathname: '/phrases',
                    params: { mode: 'explorer', source: 'phrases' },
                  })
                }
                style={[
                  styles.primaryEmptyBtn,
                  { backgroundColor: themeColors.primary },
                ]}
              >
                <Text style={styles.primaryEmptyBtnText}>
                  {isEn ? 'Explore Everyday Phrases' : 'Explorer les phrases'}
                </Text>
                <ArrowRight size={16} color="#FFFFFF" />
              </TouchableOpacity>

              <TouchableOpacity
                activeOpacity={0.85}
                onPress={() => router.push('/reader')}
                style={[
                  styles.secondaryEmptyBtn,
                  {
                    backgroundColor: themeColors.surfaceSubtle,
                    borderColor: themeColors.cardBorder,
                  },
                ]}
              >
                <BookOpen size={16} color={themeColors.primary} />
                <Text
                  style={[
                    styles.secondaryEmptyBtnText,
                    { color: themeColors.textPrimary },
                  ]}
                >
                  {isEn ? 'Open Book Reader' : 'Ouvrir le Mode Livre'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        ) : viewMode === 'cards' ? (
          /* 3D STUDY DECK MODE FOR FAVORITES */
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.cardsModeScroll}
          >
            <View style={styles.progressContainer}>
              <Text style={[styles.progressLabel, { color: themeColors.textSecondary }]}>
                {isEn ? 'Card ' : 'Carte '}
                <Text style={{ fontWeight: '800', color: themeColors.textPrimary }}>
                  {Math.min(cardIndex + 1, allFavoritePhrases.length)}
                </Text>
                {isEn
                  ? ` of ${allFavoritePhrases.length}`
                  : ` sur ${allFavoritePhrases.length}`}
              </Text>
              <View
                style={[
                  styles.progressTrack,
                  { backgroundColor: themeColors.surfaceSubtle },
                ]}
              >
                <View
                  style={[
                    styles.progressFill,
                    {
                      width: `${(Math.min(cardIndex + 1, allFavoritePhrases.length) / allFavoritePhrases.length) * 100}%`,
                      backgroundColor: themeColors.primary,
                    },
                  ]}
                />
              </View>
            </View>

            {isDeckDone ? (
              <View
                style={[
                  styles.doneDeckCard,
                  {
                    backgroundColor: themeColors.surface,
                    borderColor: themeColors.cardBorder,
                  },
                ]}
              >
                <CheckCircle size={46} color="#16A34A" />
                <Text style={[styles.emptyTitle, { color: themeColors.textPrimary }]}>
                  {isEn ? 'Favorites Reviewed!' : 'Favoris Révisés !'}
                </Text>
                <Text style={[styles.emptyText, { color: themeColors.textSecondary }]}>
                  {isEn
                    ? 'You practiced every saved phrase in your favorites deck.'
                    : 'Vous avez parcouru toutes vos phrases favorites.'}
                </Text>
                <TouchableOpacity
                  activeOpacity={0.85}
                  onPress={() => setCardIndex(0)}
                  style={[
                    styles.primaryEmptyBtn,
                    { backgroundColor: themeColors.primary, marginTop: 14 },
                  ]}
                >
                  <RotateCcw size={16} color="#FFFFFF" />
                  <Text style={styles.primaryEmptyBtnText}>
                    {isEn ? 'Practice Again' : 'Recommencer'}
                  </Text>
                </TouchableOpacity>
              </View>
            ) : (
              currentCard && (
                <View style={styles.cardStage}>
                  <FlipCard
                    key={currentCard.id}
                    phrase={currentCard}
                    onMastered={handleCardMastered}
                    onReview={handleCardReview}
                  />

                  <View style={styles.navControls}>
                    <TouchableOpacity
                      disabled={cardIndex === 0}
                      onPress={() => setCardIndex((prev) => Math.max(0, prev - 1))}
                      style={[
                        styles.navBtn,
                        {
                          backgroundColor: themeColors.surface,
                          borderColor: themeColors.cardBorder,
                          opacity: cardIndex === 0 ? 0.35 : 1,
                        },
                      ]}
                    >
                      <ChevronLeft size={18} color={themeColors.textPrimary} />
                      <Text style={[styles.navBtnText, { color: themeColors.textPrimary }]}>
                        {isEn ? 'Previous' : 'Précédente'}
                      </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      onPress={() => setCardIndex((prev) => prev + 1)}
                      style={[
                        styles.navBtn,
                        {
                          backgroundColor: themeColors.surface,
                          borderColor: themeColors.cardBorder,
                        },
                      ]}
                    >
                      <Text style={[styles.navBtnText, { color: themeColors.textPrimary }]}>
                        {cardIndex >= allFavoritePhrases.length - 1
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
          </ScrollView>
        ) : (
          /* READING LIST MODE */
          <>
            <SearchBar
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholder={isEn ? 'Filter your favorites...' : 'Filtrer vos favoris...'}
            />

            <View style={styles.levelFilterWrap}>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.levelChipsRow}
              >
                {(['ALL', 'A1', 'A2', 'B1', 'B2'] as const).map((lvl) => {
                  const active = selectedLevel === lvl;
                  return (
                    <TouchableOpacity
                      key={lvl}
                      activeOpacity={0.8}
                      onPress={() => setSelectedLevel(lvl)}
                      style={[
                        styles.levelChip,
                        {
                          backgroundColor: active
                            ? themeColors.primary
                            : themeColors.surface,
                          borderColor: active
                            ? themeColors.primary
                            : themeColors.cardBorder,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.levelChipText,
                          {
                            color: active ? '#FFFFFF' : themeColors.textSecondary,
                            fontWeight: active ? '800' : '600',
                          },
                        ]}
                      >
                        {lvl === 'ALL' ? (isEn ? 'All' : 'Tous') : lvl}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            </View>

            <FlatList
              data={filteredFavorites}
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => <PhraseCard phrase={item} />}
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.listContent}
              ListEmptyComponent={
                <View style={styles.noFilterMatchBox}>
                  <Text style={[styles.emptyText, { color: themeColors.textSecondary }]}>
                    {isEn
                      ? 'No saved favorites match this filter.'
                      : 'Aucun favori ne correspond à ce filtre.'}
                  </Text>
                </View>
              }
            />
          </>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  container: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 10,
  },
  header: {
    marginBottom: 8,
  },
  headerTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  title: {
    fontSize: 22,
    fontWeight: '900',
    letterSpacing: -0.3,
  },
  subtitle: {
    fontSize: 13,
    fontWeight: '500',
    marginTop: 2,
  },
  modeSwitcher: {
    flexDirection: 'row',
    borderRadius: 14,
    borderWidth: 1,
    padding: 3,
    gap: 4,
  },
  modeBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 9,
    borderRadius: 11,
  },
  modeBtnActive: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  modeBtnText: {
    fontSize: 12.5,
  },
  levelFilterWrap: {
    marginBottom: 6,
  },
  levelChipsRow: {
    flexDirection: 'row',
    gap: 7,
  },
  levelChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
  },
  levelChipText: {
    fontSize: 12,
  },
  listContent: {
    paddingBottom: 24,
  },
  emptyCard: {
    borderRadius: 22,
    borderWidth: 1,
    padding: 28,
    alignItems: 'center',
    marginTop: 18,
  },
  emptyIconCircle: {
    width: 68,
    height: 68,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 18.5,
    fontWeight: '900',
    textAlign: 'center',
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 13.5,
    textAlign: 'center',
    lineHeight: 20,
    maxWidth: 320,
  },
  emptyActions: {
    width: '100%',
    maxWidth: 320,
    gap: 10,
    marginTop: 22,
  },
  primaryEmptyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 13,
    paddingHorizontal: 18,
    borderRadius: 14,
  },
  primaryEmptyBtnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
  },
  secondaryEmptyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    paddingHorizontal: 18,
    borderRadius: 14,
    borderWidth: 1,
  },
  secondaryEmptyBtnText: {
    fontSize: 13.5,
    fontWeight: '700',
  },
  cardsModeScroll: {
    paddingBottom: 28,
    paddingTop: 6,
  },
  progressContainer: {
    maxWidth: 440,
    alignSelf: 'center',
    width: '100%',
    marginBottom: 8,
  },
  progressLabel: {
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
  cardStage: {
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
  doneDeckCard: {
    borderRadius: 22,
    borderWidth: 1,
    padding: 32,
    alignItems: 'center',
    marginTop: 14,
    maxWidth: 440,
    alignSelf: 'center',
    width: '100%',
  },
  noFilterMatchBox: {
    padding: 32,
    alignItems: 'center',
  },
});
