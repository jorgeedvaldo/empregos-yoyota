import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AppState, FlatList, RefreshControl, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';
import { SlidersHorizontal, Sparkles } from 'lucide-react-native';
import JobCard from '../components/JobCard';
import JobListFooter from '../components/JobListFooter';
import ScreenHeader from '../components/ScreenHeader';
import { COLORS, SIZES } from '../constants/theme';
import { usePreferences } from '../context/PreferencesContext';
import useJobs from '../hooks/useJobs';
import { getCategoryLabel } from '../utils/job';

const REFRESH_AFTER = 5 * 60 * 1000;
// Voltar dos detalhes de uma vaga não conta como nova visita.
const NEW_VISIT_AFTER = 30 * 60 * 1000;

const ForYouList = ({ navigation, categories }) => {
    const { lastVisit, updatePreferences } = usePreferences();
    const list = useJobs({ categories });
    const { jobs, loading, refreshing, error, hasMore, isScanning, loadMore, refresh } = list;
    const [newSince, setNewSince] = useState(null);

    // O app pode ficar dias em memória: ao voltar a este ecrã, procura vagas novas.
    const latest = useRef({});
    latest.current = { lastVisit, refresh };
    const loadedAt = useRef(Date.now());

    const onVisit = useCallback(() => {
        const now = Date.now();
        const previous = latest.current.lastVisit ? Date.parse(latest.current.lastVisit) : null;
        if (previous === null || now - previous > NEW_VISIT_AFTER) {
            setNewSince(previous);
            updatePreferences({ lastVisit: new Date(now).toISOString() });
        }
        if (now - loadedAt.current > REFRESH_AFTER) {
            loadedAt.current = now;
            latest.current.refresh();
        }
    }, [updatePreferences]);

    useFocusEffect(useCallback(() => {
        onVisit();
        const subscription = AppState.addEventListener('change', (state) => {
            if (state === 'active') onVisit();
        });
        return () => subscription.remove();
    }, [onVisit]));

    useEffect(() => {
        loadedAt.current = Date.now();
    }, [categories]);

    const openJob = useCallback((job) => navigation.navigate('JobDetails', { job }), [navigation]);

    return (
        <FlatList
            data={jobs}
            keyExtractor={(item) => item.id.toString()}
            renderItem={({ item }) => (
                <JobCard
                    job={item}
                    onPress={openJob}
                    isNew={newSince !== null && Date.parse(item.created_at) > newSince}
                />
            )}
            contentContainerStyle={styles.listContent}
            ListHeaderComponent={
                <Text style={styles.summary}>{categories.map(getCategoryLabel).join(' · ')}</Text>
            }
            ListFooterComponent={<JobListFooter list={list} />}
            onEndReached={() => {
                if (hasMore && !loading && !error && !isScanning) loadMore();
            }}
            onEndReachedThreshold={0.5}
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} colors={[COLORS.primary]} />}
        />
    );
};

const ForYouScreen = ({ navigation }) => {
    const { categories, ready } = usePreferences();
    const chooseCategories = () => navigation.navigate('Categories');

    return (
        <View style={styles.container}>
            <StatusBar style="light" />
            <ScreenHeader title="Para si">
                {categories.length > 0 && (
                    <TouchableOpacity
                        onPress={chooseCategories}
                        style={styles.editButton}
                        accessibilityRole="button"
                        accessibilityLabel="Alterar categorias"
                    >
                        <SlidersHorizontal size={22} color={COLORS.white} />
                    </TouchableOpacity>
                )}
            </ScreenHeader>
            {categories.length > 0 && <ForYouList navigation={navigation} categories={categories} />}
            {ready && categories.length === 0 && (
                <View style={styles.empty}>
                    <Sparkles size={48} color={COLORS.accent} />
                    <Text style={styles.emptyTitle}>Vagas à sua medida</Text>
                    <Text style={styles.emptyText}>
                        Escolha as suas categorias favoritas e encontre aqui as novas vagas dessas áreas.
                    </Text>
                    <TouchableOpacity style={styles.chooseButton} onPress={chooseCategories} accessibilityRole="button">
                        <Text style={styles.chooseButtonText}>Escolher categorias</Text>
                    </TouchableOpacity>
                </View>
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    editButton: {
        padding: 8,
        marginRight: -8,
    },
    listContent: {
        paddingTop: SIZES.medium,
        paddingBottom: SIZES.xxLarge,
    },
    summary: {
        color: COLORS.textLight,
        fontSize: SIZES.font,
        lineHeight: 20,
        marginHorizontal: SIZES.medium,
        marginBottom: SIZES.medium,
    },
    empty: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        padding: SIZES.xxLarge,
    },
    emptyTitle: {
        fontSize: 22,
        fontWeight: 'bold',
        color: COLORS.text,
        marginTop: SIZES.medium,
    },
    emptyText: {
        fontSize: SIZES.medium,
        lineHeight: 24,
        color: COLORS.textLight,
        textAlign: 'center',
        marginVertical: SIZES.medium,
    },
    chooseButton: {
        backgroundColor: COLORS.primary,
        borderRadius: 16,
        paddingVertical: 16,
        paddingHorizontal: SIZES.xxLarge,
    },
    chooseButtonText: {
        color: COLORS.white,
        fontSize: SIZES.medium,
        fontWeight: 'bold',
    },
});

export default ForYouScreen;
