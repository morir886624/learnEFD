import React from 'react';
import { Redirect } from 'expo-router';
import { useApp } from '../../context/AppContext';

export default function VocabularyScreen() {
  const { isEn } = useApp();
  const source = isEn ? 'vocab-en' : 'vocab-fr';
  return <Redirect href={{ pathname: '/phrases', params: { mode: 'explorer', source } }} />;
}
